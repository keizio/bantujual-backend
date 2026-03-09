import {
  Injectable,
  Logger,
  NotFoundException,
  InternalServerErrorException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import {
  SubscriptionPlan,
  Subscription,
  SubscriptionHistory,
  PaymentMethod,
} from '../entities';
import {
  CreateSubscriptionDto,
  CancelSubscriptionDto,
  CreatePaymentMethodDto,
  CreatePaymentSubscriptionDto,
  CreatePaymentLinkDto,
  SavePaymentMethodDto,
} from '../dto/billing.dto';
import { PaymentClientService } from '../../payment/services/payment-client.service';
import {
  PaymentProvider,
  BillingCycle,
} from '../../payment/dto/payment-client.dto';

@Injectable()
export class BillingService {
  private readonly logger = new Logger(BillingService.name);

  constructor(
    @InjectRepository(SubscriptionPlan)
    private planRepository: Repository<SubscriptionPlan>,
    @InjectRepository(Subscription)
    private subscriptionRepository: Repository<Subscription>,
    @InjectRepository(SubscriptionHistory)
    private historyRepository: Repository<SubscriptionHistory>,
    @InjectRepository(PaymentMethod)
    private paymentMethodRepository: Repository<PaymentMethod>,
    private paymentClientService: PaymentClientService,
  ) {}

  async getPlans(): Promise<SubscriptionPlan[]> {
    this.logger.debug('Fetching all active subscription plans');
    const plans = await this.planRepository.find({
      where: { isActive: true },
      order: { price: 'ASC' },
    });
    this.logger.debug(`Found ${plans.length} active subscription plans`);
    return plans;
  }

  async getFreePlan(): Promise<SubscriptionPlan | null> {
    this.logger.debug('Fetching Free plan');
    const plan = await this.planRepository.findOne({
      where: { name: 'Free', isActive: true },
    });
    this.logger.debug(`Free plan found: ${plan ? plan.id : 'none'}`);
    return plan;
  }

  private detectCardBrand(cardNumber: string): string {
    const cleaned = cardNumber.replace(/\D/g, '');

    if (/^4/.test(cleaned)) {
      return 'Visa';
    }
    if (/^5[1-5]/.test(cleaned) || /^2[2-7]/.test(cleaned)) {
      return 'Mastercard';
    }
    if (/^3[47]/.test(cleaned)) {
      return 'Amex';
    }
    if (/^6(?:011|5)/.test(cleaned)) {
      return 'Discover';
    }
    if (/^3(?:0[0-5]|[68])/.test(cleaned)) {
      return 'Diners';
    }
    if (/^(?:2131|1800|35)/.test(cleaned)) {
      return 'JCB';
    }
    if (/^62/.test(cleaned)) {
      return 'UnionPay';
    }

    return 'unknown';
  }

  private extractLast4(cardNumber: string): string {
    const cleaned = cardNumber.replace(/\D/g, '');
    return cleaned.slice(-4);
  }

  async createFreeSubscription(userId: string): Promise<Subscription> {
    this.logger.log(`Creating free subscription for user ${userId}`);

    const freePlan = await this.getFreePlan();
    if (!freePlan) {
      this.logger.error('Free plan not found in database');
      throw new NotFoundException('Free plan not found');
    }

    this.logger.debug(`Free plan: ${freePlan.id}, price: ${freePlan.price}`);

    const existingSubscription = await this.getCurrentSubscription(userId);
    if (existingSubscription) {
      this.logger.log(
        `User ${userId} already has subscription ${existingSubscription.id}, returning existing`,
      );
      return existingSubscription;
    }

    const startDate = new Date();
    const endDate = new Date();
    endDate.setMonth(endDate.getMonth() + 1);

    this.logger.debug(
      `Subscription period: ${startDate.toISOString()} to ${endDate.toISOString()}`,
    );

    const subscription = this.subscriptionRepository.create({
      userId,
      planId: freePlan.id,
      status: 'active',
      startDate,
      endDate,
      nextBillingDate: endDate,
      amount: freePlan.price,
    });

    await this.subscriptionRepository.save(subscription);
    this.logger.debug(`Saved subscription: ${subscription.id}`);

    await this.createHistoryEntry(
      userId,
      freePlan.name,
      'active',
      Number(freePlan.price),
      undefined,
      undefined,
      undefined,
      'free_subscription_created',
    );

    this.logger.log(
      `Created free subscription ${subscription.id} for user ${userId}`,
    );
    return subscription;
  }

  async getPlanById(planId: string): Promise<SubscriptionPlan> {
    this.logger.debug(`Fetching plan by ID: ${planId}`);
    const plan = await this.planRepository.findOne({ where: { id: planId } });
    if (!plan) {
      this.logger.warn(`Plan not found: ${planId}`);
      throw new NotFoundException(`Plan with ID ${planId} not found`);
    }
    this.logger.debug(`Found plan: ${plan.name}, price: ${plan.price}`);
    return plan;
  }

  async getCurrentSubscription(userId: string): Promise<Subscription | null> {
    this.logger.debug(`Fetching current subscription for user: ${userId}`);
    const subscription = await this.subscriptionRepository.findOne({
      where: { userId },
      relations: ['plan'],
      order: { createdAt: 'DESC' },
    });
    this.logger.debug(
      `Current subscription for user ${userId}: ${subscription ? subscription.id : 'none'}`,
    );
    return subscription;
  }

  async createOrUpdateSubscription(
    userId: string,
    dto: CreateSubscriptionDto,
  ): Promise<{ subscription: Subscription; checkoutUrl?: string }> {
    return this.createPaymentSubscription(userId, {
      planId: dto.planId,
      provider: 'XENDIT',
    } as CreatePaymentSubscriptionDto);
  }

  async cancelSubscription(
    userId: string,
    dto: CancelSubscriptionDto,
  ): Promise<Subscription> {
    return this.cancelPaymentSubscription(userId);
  }

  async reactivateSubscription(userId: string): Promise<Subscription> {
    return this.resumePaymentSubscription(userId);
  }

  async getSubscriptionHistory(userId: string): Promise<SubscriptionHistory[]> {
    this.logger.debug(`Fetching subscription history for user: ${userId}`);
    const history = await this.historyRepository.find({
      where: { userId },
      order: { createdAt: 'DESC' },
    });
    this.logger.debug(
      `Found ${history.length} history entries for user ${userId}`,
    );
    return history;
  }

  async getPaymentMethods(userId: string): Promise<PaymentMethod[]> {
    this.logger.debug(`Fetching payment methods for user: ${userId}`);
    const methods = await this.paymentMethodRepository.find({
      where: { userId, isActive: true },
      order: { isDefault: 'DESC', createdAt: 'DESC' },
    });
    this.logger.debug(
      `Found ${methods.length} payment methods for user ${userId}`,
    );
    return methods;
  }

  async addPaymentMethod(
    userId: string,
    dto: CreatePaymentMethodDto,
  ): Promise<PaymentMethod> {
    this.logger.log(
      `Adding payment method for user ${userId}, brand: ${dto.cardBrand}, last4: ${dto.last4}, setAsDefault: ${dto.setAsDefault}`,
    );

    if (dto.setAsDefault) {
      this.logger.debug(`Setting as default, clearing existing defaults`);
      await this.paymentMethodRepository.update(
        { userId, isDefault: true },
        { isDefault: false },
      );
    }

    const paymentMethod = this.paymentMethodRepository.create({
      userId,
      type: 'card',
      provider: 'payment_app',
      last4: dto.last4 || '****',
      brand: dto.cardBrand || 'unknown',
      isDefault: dto.setAsDefault || false,
      tokenId: dto.tokenId,
    });

    const saved = await this.paymentMethodRepository.save(paymentMethod);
    this.logger.log(`Saved payment method ${saved.id} for user ${userId}`);
    return saved;
  }

  async removePaymentMethod(
    userId: string,
    paymentMethodId: string,
  ): Promise<void> {
    this.logger.log(
      `Removing payment method ${paymentMethodId} for user ${userId}`,
    );
    const paymentMethod = await this.paymentMethodRepository.findOne({
      where: { id: paymentMethodId, userId },
    });

    if (!paymentMethod) {
      this.logger.warn(
        `Payment method ${paymentMethodId} not found for user ${userId}`,
      );
      throw new NotFoundException('Payment method not found');
    }

    await this.paymentMethodRepository.update(paymentMethodId, {
      isActive: false,
    });
    this.logger.log(
      `Removed payment method ${paymentMethodId} for user ${userId}`,
    );
  }

  async setDefaultPaymentMethod(
    userId: string,
    paymentMethodId: string,
  ): Promise<PaymentMethod> {
    this.logger.log(
      `Setting payment method ${paymentMethodId} as default for user ${userId}`,
    );
    const paymentMethod = await this.paymentMethodRepository.findOne({
      where: { id: paymentMethodId, userId, isActive: true },
    });

    if (!paymentMethod) {
      this.logger.warn(
        `Payment method ${paymentMethodId} not found for user ${userId}`,
      );
      throw new NotFoundException('Payment method not found');
    }

    this.logger.debug(
      `Clearing existing default payment methods for user ${userId}`,
    );
    await this.paymentMethodRepository.update(
      { userId, isDefault: true },
      { isDefault: false },
    );

    await this.paymentMethodRepository.update(paymentMethodId, {
      isDefault: true,
    });

    const updated = await this.paymentMethodRepository.findOne({
      where: { id: paymentMethodId },
    });
    if (!updated) {
      this.logger.error(
        `Failed to retrieve updated payment method ${paymentMethodId}`,
      );
      throw new InternalServerErrorException(
        'Failed to retrieve updated payment method',
      );
    }
    return updated;
  }

  async createPaymentSubscription(
    userId: string,
    dto: CreatePaymentSubscriptionDto,
  ): Promise<{ subscription: Subscription; checkoutUrl?: string }> {
    this.logger.log(
      `Creating payment subscription for user ${userId}, plan: ${dto.planId}, provider: ${dto.provider}`,
    );

    const plan = await this.getPlanById(dto.planId);
    this.logger.debug(`Plan details: ${plan.name}, price: ${plan.price}`);

    if (!this.paymentClientService.isConfigured()) {
      this.logger.error('Payment client is not configured');
      throw new InternalServerErrorException('Payment app is not configured');
    }
    this.logger.debug('Payment client is configured');

    const existingSubscription = await this.getCurrentSubscription(userId);
    this.logger.debug(
      `Existing subscription: ${existingSubscription ? existingSubscription.id : 'none'}`,
    );

    const startDate = new Date();
    const endDate = new Date();
    endDate.setMonth(endDate.getMonth() + 1);

    this.logger.log(
      `Calling payment API to create subscription: amount=${plan.price}, provider=${dto.provider}, billingCycle=MONTHLY`,
    );
    this.logger.debug(
      `Payment API request: applicationSubscriptionId=${existingSubscription?.id}, xenditPaymentMethod=${dto.xenditPaymentMethod}, midtransPaymentMethod=${dto.midtransPaymentMethod}`,
    );

    const paymentSubscription =
      await this.paymentClientService.createSubscription({
        amount: Number(plan.price),
        provider: dto.provider as PaymentProvider,
        applicationSubscriptionId: existingSubscription?.id,
        xenditPaymentMethod: dto.xenditPaymentMethod,
        midtransPaymentMethod: dto.midtransPaymentMethod,
        midtransBankCode: dto.midtransBankCode,
        billingCycle: BillingCycle.MONTHLY,
        intervalCount: 1,
        customerEmail: dto.customerEmail,
        customerPhone: dto.customerPhone,
        description: `Subscription to ${plan.name} plan`,
        startDate: startDate.toISOString(),
        endDate: endDate.toISOString(),
        metadata: { userId, planId: plan.id },
      });

    this.logger.log(
      `Payment API response: externalSubscriptionId=${paymentSubscription.externalSubscriptionId}, status=${paymentSubscription.status}, checkoutUrl=${paymentSubscription.checkoutUrl}`,
    );
    this.logger.debug(
      `Payment API full response: ${JSON.stringify(paymentSubscription)}`,
    );

    let subscription: Subscription;

    const providerSpecificData = {
      provider: dto.provider,
      paymentMethod:
        dto.provider === 'XENDIT'
          ? dto.xenditPaymentMethod || 'CARD'
          : dto.midtransPaymentMethod || 'credit_card',
      billingCycle: 'MONTHLY' as const,
      intervalCount: 1,
      externalSubscriptionId: paymentSubscription.externalSubscriptionId,
      xenditSubscriptionId:
        dto.provider === 'XENDIT'
          ? paymentSubscription.externalSubscriptionId
          : undefined,
      midtransSubscriptionId:
        dto.provider === 'MIDTRANS'
          ? paymentSubscription.externalSubscriptionId
          : undefined,
    };

    if (existingSubscription) {
      this.logger.log(
        `Updating existing subscription ${existingSubscription.id} with new payment subscription`,
      );
      await this.subscriptionRepository.update(existingSubscription.id, {
        planId: plan.id,
        status: 'pending',
        startDate: new Date(paymentSubscription.startDate),
        endDate: paymentSubscription.endDate
          ? new Date(paymentSubscription.endDate)
          : undefined,
        nextBillingDate: paymentSubscription.nextBillingDate
          ? new Date(paymentSubscription.nextBillingDate)
          : undefined,
        amount: plan.price,
        ...providerSpecificData,
      });
      subscription = (await this.subscriptionRepository.findOne({
        where: { id: existingSubscription.id },
      })) as Subscription;
    } else {
      this.logger.log(`Creating new subscription for user ${userId}`);
      subscription = this.subscriptionRepository.create({
        userId,
        planId: plan.id,
        status: 'pending',
        startDate: new Date(paymentSubscription.startDate),
        endDate: paymentSubscription.endDate
          ? new Date(paymentSubscription.endDate)
          : undefined,
        nextBillingDate: paymentSubscription.nextBillingDate
          ? new Date(paymentSubscription.nextBillingDate)
          : undefined,
        amount: plan.price,
        ...providerSpecificData,
      });
      await this.subscriptionRepository.save(subscription);
    }

    this.logger.debug(`Saved subscription: ${subscription.id}`);

    const mappedStatus = this.mapPaymentStatusToSubscription(
      paymentSubscription.status,
    );
    await this.createHistoryEntry(
      userId,
      plan.name,
      mappedStatus,
      Number(plan.price),
      paymentSubscription.externalSubscriptionId,
      dto.provider,
      providerSpecificData.paymentMethod,
      'payment_subscription_created',
    );

    this.logger.log(
      `Successfully created payment subscription ${subscription.id} for user ${userId}, checkoutUrl: ${paymentSubscription.checkoutUrl}`,
    );

    return {
      subscription,
      checkoutUrl: paymentSubscription.checkoutUrl,
    };
  }

  async cancelPaymentSubscription(userId: string): Promise<Subscription> {
    this.logger.log(`Cancelling subscription for user ${userId}`);

    const subscription = await this.getCurrentSubscription(userId);
    if (!subscription) {
      this.logger.warn(`No active subscription found for user ${userId}`);
      throw new NotFoundException('No active subscription found');
    }

    this.logger.debug(
      `Found subscription: ${subscription.id}, status: ${subscription.status}, provider: ${subscription.provider}`,
    );

    if (!this.paymentClientService.isConfigured()) {
      this.logger.error('Payment client is not configured');
      throw new InternalServerErrorException('Payment app is not configured');
    }

    if (
      subscription.provider === 'XENDIT' &&
      subscription.xenditSubscriptionId
    ) {
      this.logger.log(
        `Cancelling Xendit subscription: ${subscription.xenditSubscriptionId}`,
      );
      try {
        await this.paymentClientService.cancelSubscription(
          subscription.xenditSubscriptionId,
        );
        this.logger.log(
          `Successfully cancelled Xendit subscription ${subscription.xenditSubscriptionId}`,
        );
      } catch (error) {
        this.logger.warn(
          `Failed to cancel Xendit subscription: ${error.message}`,
        );
      }
    } else if (
      subscription.provider === 'MIDTRANS' &&
      subscription.midtransSubscriptionId
    ) {
      this.logger.log(
        `Cancelling Midtrans subscription: ${subscription.midtransSubscriptionId}`,
      );
      try {
        await this.paymentClientService.cancelSubscription(
          subscription.midtransSubscriptionId,
        );
        this.logger.log(
          `Successfully cancelled Midtrans subscription ${subscription.midtransSubscriptionId}`,
        );
      } catch (error) {
        this.logger.warn(
          `Failed to cancel Midtrans subscription: ${error.message}`,
        );
      }
    }

    await this.subscriptionRepository.update(subscription.id, {
      status: 'cancelled',
      canceledAt: new Date(),
    });
    this.logger.debug(
      `Updated subscription ${subscription.id} status to cancelled`,
    );

    await this.createHistoryEntry(
      userId,
      subscription.plan?.name || 'Unknown',
      'cancelled',
      Number(subscription.amount),
      subscription.externalSubscriptionId,
      subscription.provider,
      subscription.paymentMethod,
      'payment_subscription_cancelled',
    );

    const updated = await this.getCurrentSubscription(userId);
    if (!updated) {
      this.logger.error(
        `Failed to retrieve updated subscription for user ${userId}`,
      );
      throw new InternalServerErrorException(
        'Failed to retrieve updated subscription',
      );
    }
    this.logger.log(`Successfully cancelled subscription ${subscription.id}`);
    return updated;
  }

  async pausePaymentSubscription(userId: string): Promise<Subscription> {
    this.logger.log(`Pausing subscription for user ${userId}`);

    const subscription = await this.getCurrentSubscription(userId);
    if (!subscription) {
      this.logger.warn(`No active subscription found for user ${userId}`);
      throw new NotFoundException('No active subscription found');
    }

    this.logger.debug(
      `Found subscription: ${subscription.id}, status: ${subscription.status}, provider: ${subscription.provider}`,
    );

    if (!this.paymentClientService.isConfigured()) {
      this.logger.error('Payment client is not configured');
      throw new InternalServerErrorException('Payment app is not configured');
    }

    const externalSubId =
      subscription.provider === 'XENDIT'
        ? subscription.xenditSubscriptionId
        : subscription.midtransSubscriptionId;

    if (externalSubId) {
      this.logger.log(
        `Pausing payment subscription: ${externalSubId}, provider: ${subscription.provider}`,
      );
      if (subscription.provider === 'XENDIT') {
        await this.paymentClientService.pauseSubscription(externalSubId);
        this.logger.log(
          `Successfully paused Xendit subscription ${externalSubId}`,
        );
      } else if (subscription.provider === 'MIDTRANS') {
        await this.paymentClientService.pauseSubscription(externalSubId);
        this.logger.log(
          `Successfully paused Midtrans subscription ${externalSubId}`,
        );
      }
    } else {
      this.logger.warn(`No external subscription ID found for pausing`);
    }

    await this.subscriptionRepository.update(subscription.id, {
      status: 'paused',
    });
    this.logger.debug(
      `Updated subscription ${subscription.id} status to paused`,
    );

    await this.createHistoryEntry(
      userId,
      subscription.plan?.name || 'Unknown',
      'paused',
      Number(subscription.amount),
      subscription.externalSubscriptionId,
      subscription.provider,
      subscription.paymentMethod,
      'payment_subscription_paused',
    );

    const updated = await this.getCurrentSubscription(userId);
    if (!updated) {
      this.logger.error(
        `Failed to retrieve updated subscription for user ${userId}`,
      );
      throw new InternalServerErrorException(
        'Failed to retrieve updated subscription',
      );
    }
    this.logger.log(`Successfully paused subscription ${subscription.id}`);
    return updated;
  }

  async resumePaymentSubscription(userId: string): Promise<Subscription> {
    this.logger.log(`Resuming subscription for user ${userId}`);

    const subscription = await this.getCurrentSubscription(userId);
    if (!subscription) {
      this.logger.warn(`No subscription found for user ${userId}`);
      throw new NotFoundException('No subscription found');
    }

    this.logger.debug(
      `Found subscription: ${subscription.id}, status: ${subscription.status}, provider: ${subscription.provider}`,
    );

    if (!this.paymentClientService.isConfigured()) {
      this.logger.error('Payment client is not configured');
      throw new InternalServerErrorException('Payment app is not configured');
    }

    const externalSubId =
      subscription.provider === 'XENDIT'
        ? subscription.xenditSubscriptionId
        : subscription.midtransSubscriptionId;

    if (externalSubId) {
      this.logger.log(
        `Resuming payment subscription: ${externalSubId}, provider: ${subscription.provider}`,
      );
      if (subscription.provider === 'XENDIT') {
        await this.paymentClientService.resumeSubscription(externalSubId);
        this.logger.log(
          `Successfully resumed Xendit subscription ${externalSubId}`,
        );
      } else if (subscription.provider === 'MIDTRANS') {
        await this.paymentClientService.resumeSubscription(externalSubId);
        this.logger.log(
          `Successfully resumed Midtrans subscription ${externalSubId}`,
        );
      }
    } else {
      this.logger.warn(`No external subscription ID found for resuming`);
    }

    await this.subscriptionRepository.update(subscription.id, {
      status: 'active',
    });
    this.logger.debug(
      `Updated subscription ${subscription.id} status to active`,
    );

    await this.createHistoryEntry(
      userId,
      subscription.plan?.name || 'Unknown',
      'active',
      Number(subscription.amount),
      subscription.externalSubscriptionId,
      subscription.provider,
      subscription.paymentMethod,
      'payment_subscription_resumed',
    );

    const updated = await this.getCurrentSubscription(userId);
    if (!updated) {
      this.logger.error(
        `Failed to retrieve updated subscription for user ${userId}`,
      );
      throw new InternalServerErrorException(
        'Failed to retrieve updated subscription',
      );
    }
    this.logger.log(`Successfully resumed subscription ${subscription.id}`);
    return updated;
  }

  async createPaymentLink(
    userId: string,
    dto: CreatePaymentLinkDto,
  ): Promise<{ subscription: Subscription; checkoutUrl?: string }> {
    this.logger.log(
      `Creating payment link for user ${userId}, plan: ${dto.planId}, provider: ${dto.provider}`,
    );

    const plan = await this.getPlanById(dto.planId);
    this.logger.debug(`Plan details: ${plan.name}, price: ${plan.price}`);

    if (!this.paymentClientService.isConfigured()) {
      this.logger.error('Payment client is not configured');
      throw new InternalServerErrorException('Payment app is not configured');
    }
    this.logger.debug('Payment client is configured');

    const existingSubscription = await this.getCurrentSubscription(userId);
    this.logger.debug(
      `Existing subscription: ${existingSubscription ? existingSubscription.id : 'none'}`,
    );

    const startDate = new Date();
    const endDate = new Date();
    endDate.setMonth(endDate.getMonth() + 1);

    this.logger.log(
      `Calling payment API to create payment link: amount=${plan.price}, provider=${dto.provider}`,
    );
    this.logger.debug(
      `Payment API request: customerEmail=${dto.customerEmail}, customerPhone=${dto.customerPhone}, customerName=${dto.customerName}`,
    );

    const paymentSubscription =
      await this.paymentClientService.createPaymentLink({
        amount: Number(plan.price),
        provider: dto.provider as PaymentProvider,
        applicationOrderId: existingSubscription?.id,
        customerEmail: dto.customerEmail,
        customerPhone: dto.customerPhone,
        customerName: dto.customerName,
        description: dto.description || `Subscription to ${plan.name} plan`,
        successRedirectUrl: dto.successRedirectUrl,
        failureRedirectUrl: dto.failureRedirectUrl,
        metadata: { userId, planId: plan.id },
        xenditOptions: dto.xenditOptions,
        midtransOptions: dto.midtransOptions,
      });

    this.logger.log(
      `Payment API response: externalId=${paymentSubscription.externalId}, status=${paymentSubscription.status}, checkoutUrl=${paymentSubscription.checkoutUrl}`,
    );
    this.logger.debug(
      `Payment API full response: ${JSON.stringify(paymentSubscription)}`,
    );

    let subscription: Subscription;

    const providerData = {
      provider: dto.provider,
      externalSubscriptionId: paymentSubscription.externalId,
      xenditSubscriptionId:
        dto.provider === 'XENDIT' ? paymentSubscription.externalId : undefined,
      midtransSubscriptionId:
        dto.provider === 'MIDTRANS'
          ? paymentSubscription.externalId
          : undefined,
      billingCycle: 'MONTHLY' as const,
      intervalCount: 1,
    };

    if (existingSubscription) {
      this.logger.log(
        `Updating existing subscription ${existingSubscription.id} with new payment link`,
      );
      await this.subscriptionRepository.update(existingSubscription.id, {
        planId: plan.id,
        status: 'pending',
        startDate: new Date(paymentSubscription.createdAt),
        amount: plan.price,
        ...providerData,
      });
      subscription = (await this.subscriptionRepository.findOne({
        where: { id: existingSubscription.id },
      })) as Subscription;
    } else {
      this.logger.log(`Creating new subscription for user ${userId}`);
      subscription = this.subscriptionRepository.create({
        userId,
        planId: plan.id,
        status: 'pending',
        startDate: new Date(paymentSubscription.createdAt),
        endDate,
        nextBillingDate: endDate,
        amount: plan.price,
        ...providerData,
      });
      await this.subscriptionRepository.save(subscription);
    }

    const mappedStatus = this.mapPaymentStatusToSubscription(
      paymentSubscription.status,
    );
    await this.createHistoryEntry(
      userId,
      plan.name,
      mappedStatus,
      Number(plan.price),
      paymentSubscription.externalId,
      dto.provider,
      undefined,
      'payment_link_created',
    );

    return {
      subscription,
      checkoutUrl: paymentSubscription.checkoutUrl,
    };
  }

  async savePaymentMethod(
    userId: string,
    dto: SavePaymentMethodDto,
  ): Promise<{
    paymentTokenId?: string;
    savedTokenId?: string;
    status: string;
    message: string;
  }> {
    this.logger.log(
      `Saving payment method for user ${userId}, provider: ${dto.provider}`,
    );
    this.logger.debug(
      `Payment method request: xenditChannelCode=${dto.xenditChannelCode}, country=${dto.country}, currency=${dto.currency}`,
    );

    if (!this.paymentClientService.isConfigured()) {
      this.logger.error('Payment client is not configured');
      throw new InternalServerErrorException('Payment app is not configured');
    }

    this.logger.log(`Calling payment API to save payment method`);
    const result = await this.paymentClientService.savePaymentMethod({
      provider: dto.provider as PaymentProvider,
      xenditChannelCode: dto.xenditChannelCode,
      xenditChannelProperties: dto.xenditChannelProperties,
      customer: dto.customer,
      country: dto.country,
      currency: dto.currency,
      cardNumber: dto.cardNumber,
      cardExpMonth: dto.cardExpMonth,
      cardExpYear: dto.cardExpYear,
    });

    this.logger.log(
      `Payment API response: status=${result.status}, message=${result.message}`,
    );
    this.logger.debug(`Payment API full response: ${JSON.stringify(result)}`);

    if (result.status === 'SUCCESS' || result.status === 'ACTIVE') {
      this.logger.debug(
        `Payment method saved successfully, adding to user records`,
      );
      const existingMethods = await this.getPaymentMethods(userId);
      const isDefault = dto.setAsDefault ?? existingMethods.length === 0;

      const cardBrand = dto.cardNumber
        ? this.detectCardBrand(dto.cardNumber)
        : 'unknown';
      const last4 = dto.cardNumber ? this.extractLast4(dto.cardNumber) : '****';

      await this.addPaymentMethod(userId, {
        tokenId: result.paymentTokenId || result.savedTokenId || '',
        cardBrand,
        last4,
        setAsDefault: isDefault,
      } as CreatePaymentMethodDto);
      this.logger.log(
        `Saved payment method for user ${userId}, isDefault: ${isDefault}`,
      );
    } else {
      this.logger.warn(
        `Payment method save failed for user ${userId}: ${result.message}`,
      );
    }

    return result;
  }

  async handlePaymentWebhook(payload: any): Promise<void> {
    this.logger.log(`Received payment webhook: ${JSON.stringify(payload)}`);
    const {
      paymentId,
      externalId,
      applicationOrderId,
      status,
      amount,
      currency,
      provider,
      paymentMethod,
      customerEmail,
      description,
      metadata,
      processedAt,
    } = payload;

    this.logger.debug(
      `Payment webhook payload: paymentId=${paymentId}, externalId=${externalId}, applicationOrderId=${applicationOrderId}, status=${status}`,
    );

    if (!applicationOrderId) {
      this.logger.warn(
        'No applicationOrderId in payment webhook payload, skipping',
      );
      return;
    }

    const subscription = await this.subscriptionRepository.findOne({
      where: { id: applicationOrderId },
      relations: ['plan'],
    });

    if (!subscription) {
      this.logger.warn(
        `Subscription not found for applicationOrderId: ${applicationOrderId}`,
      );
      this.logger.log(
        `Payment ${externalId || paymentId} status: ${status}, amount: ${amount}`,
      );
      return;
    }

    this.logger.debug(
      `Found subscription: ${subscription.id}, current status: ${subscription.status}`,
    );

    const mappedStatus = this.mapPaymentStatusToSubscription(status);
    this.logger.debug(`Mapped status from '${status}' to '${mappedStatus}'`);

    const updateData: any = {
      status: mappedStatus,
    };

    if (mappedStatus === 'active') {
      const newEndDate = new Date();
      newEndDate.setMonth(newEndDate.getMonth() + 1);
      updateData.endDate = newEndDate;
      updateData.nextBillingDate = newEndDate;
    }

    await this.subscriptionRepository.update(subscription.id, updateData);
    this.logger.debug(
      `Updated subscription ${subscription.id} to status: ${mappedStatus}`,
    );

    await this.createHistoryEntry(
      subscription.userId,
      subscription.plan?.name || 'Unknown',
      mappedStatus === 'active'
        ? 'active'
        : mappedStatus === 'cancelled'
          ? 'cancelled'
          : 'active',
      Number(amount || subscription.amount),
      externalId || paymentId,
      provider as 'XENDIT' | 'MIDTRANS',
      paymentMethod,
      `payment_webhook_${status?.toLowerCase() || 'unknown'}`,
    );

    this.logger.log(
      `Processed payment webhook for subscription ${subscription.id}: ${status} -> ${mappedStatus}`,
    );
  }

  async handleSubscriptionWebhook(payload: any): Promise<void> {
    this.logger.log(
      `Received subscription webhook: ${JSON.stringify(payload)}`,
    );
    const {
      subscriptionId,
      status,
      applicationSubscriptionId,
      nextBillingDate,
      startDate,
      endDate,
    } = payload;

    this.logger.debug(
      `Subscription webhook payload: subscriptionId=${subscriptionId}, status=${status}, applicationSubscriptionId=${applicationSubscriptionId}`,
    );

    if (!applicationSubscriptionId) {
      this.logger.warn(
        'No applicationSubscriptionId in subscription webhook payload, skipping',
      );
      return;
    }

    const subscription = await this.subscriptionRepository.findOne({
      where: { id: applicationSubscriptionId },
      relations: ['plan'],
    });

    if (!subscription) {
      this.logger.warn(`Subscription not found: ${applicationSubscriptionId}`);
      return;
    }

    this.logger.debug(
      `Found subscription: ${subscription.id}, current status: ${subscription.status}`,
    );

    const mappedStatus = this.mapPaymentStatusToSubscription(status);
    this.logger.debug(`Mapped status from '${status}' to '${mappedStatus}'`);

    const updateData: any = {
      status: mappedStatus,
    };

    if (mappedStatus === 'active') {
      const newEndDate = new Date();
      newEndDate.setMonth(newEndDate.getMonth() + 1);
      updateData.endDate = newEndDate;
      updateData.nextBillingDate = nextBillingDate
        ? new Date(nextBillingDate)
        : newEndDate;
    }

    if (startDate) {
      updateData.startDate = new Date(startDate);
    }
    if (endDate) {
      updateData.endDate = new Date(endDate);
    }
    if (nextBillingDate) {
      updateData.nextBillingDate = new Date(nextBillingDate);
    }

    await this.subscriptionRepository.update(subscription.id, updateData);
    this.logger.debug(
      `Updated subscription ${subscription.id} to status: ${mappedStatus}`,
    );

    await this.createHistoryEntry(
      subscription.userId,
      subscription.plan?.name || 'Unknown',
      mappedStatus === 'active'
        ? 'active'
        : mappedStatus === 'cancelled'
          ? 'cancelled'
          : 'active',
      Number(subscription.amount),
      subscription.externalSubscriptionId,
      subscription.provider,
      subscription.paymentMethod,
      `subscription_webhook_${status?.toLowerCase() || 'unknown'}`,
    );

    this.logger.log(
      `Processed subscription webhook for ${subscription.id}: ${status} -> ${mappedStatus}`,
    );
  }

  private mapPaymentStatusToSubscription(
    status: string,
  ): Subscription['status'] {
    this.logger.debug(`Mapping payment status: '${status}'`);
    let mappedStatus: Subscription['status'];
    switch (status) {
      case 'ACTIVE':
        mappedStatus = 'active';
        break;
      case 'PAUSED':
        mappedStatus = 'paused';
        break;
      case 'CANCELLED':
        mappedStatus = 'cancelled';
        break;
      case 'EXPIRED':
        mappedStatus = 'expired';
        break;
      case 'FAILED':
        mappedStatus = 'failed';
        break;
      case 'PENDING':
        mappedStatus = 'pending';
        break;
      default:
        mappedStatus = 'pending';
    }
    this.logger.debug(`Mapped to: '${mappedStatus}'`);
    return mappedStatus;
  }

  private async createHistoryEntry(
    userId: string,
    plan: string,
    status: SubscriptionHistory['status'],
    amount: number,
    externalSubscriptionId: string | undefined,
    provider: 'XENDIT' | 'MIDTRANS' | undefined,
    paymentMethod: string | undefined,
    eventType: string,
  ): Promise<void> {
    const history = this.historyRepository.create({
      userId,
      plan,
      status,
      startDate: new Date(),
      amount,
      stripeSubscriptionId: externalSubscriptionId,
      xenditSubscriptionId:
        provider === 'XENDIT' ? externalSubscriptionId : undefined,
      midtransSubscriptionId:
        provider === 'MIDTRANS' ? externalSubscriptionId : undefined,
      externalSubscriptionId,
      provider,
      paymentMethod,
      eventType,
    });
    await this.historyRepository.save(history);
  }

  async seedDefaultPlans(): Promise<void> {
    const existingPlans = await this.planRepository.count();
    if (existingPlans > 0) return;

    const plans: Partial<SubscriptionPlan>[] = [
      {
        name: 'Free',
        price: 0,
        priceDisplay: 'Free',
        description: 'Perfect for getting started',
        features: [
          'Up to 50 leads per month',
          'Basic AI lead detection',
          '1 invoice per month',
          'Email support',
        ],
        cta: 'Get Started',
        popular: false,
        billingPeriod: 'monthly',
      },
      {
        name: 'Starter',
        price: 149000,
        priceDisplay: 'Rp 149.000/month',
        description: 'For growing businesses',
        features: [
          'Up to 500 leads per month',
          'Advanced AI lead detection',
          'Unlimited invoices',
          'Priority email support',
          'Basic analytics',
        ],
        cta: 'Start Free Trial',
        popular: false,
        billingPeriod: 'monthly',
      },
      {
        name: 'Pro',
        price: 299000,
        priceDisplay: 'Rp 299.000/month',
        description: 'For professional sellers',
        features: [
          'Unlimited leads',
          'Advanced AI lead detection',
          'Unlimited invoices',
          'Priority support',
          'Advanced analytics',
          'Custom branding',
          'API access',
        ],
        cta: 'Start Free Trial',
        popular: true,
        billingPeriod: 'monthly',
      },
      {
        name: 'Enterprise',
        price: 799000,
        priceDisplay: 'Rp 799.000/month',
        description: 'For large teams',
        features: [
          'Everything in Pro',
          'Dedicated support',
          'Custom integrations',
          'SLA guarantee',
          'Advanced security',
          'Team collaboration',
          'White-label options',
        ],
        cta: 'Contact Sales',
        popular: false,
        billingPeriod: 'monthly',
      },
    ];

    await this.planRepository.save(plans);
    this.logger.log('Default subscription plans seeded');
  }
}
