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
    return this.planRepository.find({
      where: { isActive: true },
      order: { price: 'ASC' },
    });
  }

  async getFreePlan(): Promise<SubscriptionPlan | null> {
    return this.planRepository.findOne({
      where: { name: 'Free', isActive: true },
    });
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
    const freePlan = await this.getFreePlan();
    if (!freePlan) {
      throw new NotFoundException('Free plan not found');
    }

    const existingSubscription = await this.getCurrentSubscription(userId);
    if (existingSubscription) {
      return existingSubscription;
    }

    const startDate = new Date();
    const endDate = new Date();
    endDate.setFullYear(endDate.getFullYear() + 1);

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

    this.logger.log(`Created free subscription for user ${userId}`);
    return subscription;
  }

  async getPlanById(planId: string): Promise<SubscriptionPlan> {
    const plan = await this.planRepository.findOne({ where: { id: planId } });
    if (!plan) {
      throw new NotFoundException(`Plan with ID ${planId} not found`);
    }
    return plan;
  }

  async getCurrentSubscription(userId: string): Promise<Subscription | null> {
    return this.subscriptionRepository.findOne({
      where: { userId },
      relations: ['plan'],
      order: { createdAt: 'DESC' },
    });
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
    return this.historyRepository.find({
      where: { userId },
      order: { createdAt: 'DESC' },
    });
  }

  async getPaymentMethods(userId: string): Promise<PaymentMethod[]> {
    return this.paymentMethodRepository.find({
      where: { userId, isActive: true },
      order: { isDefault: 'DESC', createdAt: 'DESC' },
    });
  }

  async addPaymentMethod(
    userId: string,
    dto: CreatePaymentMethodDto,
  ): Promise<PaymentMethod> {
    if (dto.setAsDefault) {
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

    return this.paymentMethodRepository.save(paymentMethod);
  }

  async removePaymentMethod(
    userId: string,
    paymentMethodId: string,
  ): Promise<void> {
    const paymentMethod = await this.paymentMethodRepository.findOne({
      where: { id: paymentMethodId, userId },
    });

    if (!paymentMethod) {
      throw new NotFoundException('Payment method not found');
    }

    await this.paymentMethodRepository.update(paymentMethodId, {
      isActive: false,
    });
  }

  async setDefaultPaymentMethod(
    userId: string,
    paymentMethodId: string,
  ): Promise<PaymentMethod> {
    const paymentMethod = await this.paymentMethodRepository.findOne({
      where: { id: paymentMethodId, userId, isActive: true },
    });

    if (!paymentMethod) {
      throw new NotFoundException('Payment method not found');
    }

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
    const plan = await this.getPlanById(dto.planId);

    if (!this.paymentClientService.isConfigured()) {
      throw new InternalServerErrorException('Payment app is not configured');
    }

    const existingSubscription = await this.getCurrentSubscription(userId);

    const startDate = new Date();
    const endDate = new Date();
    endDate.setFullYear(endDate.getFullYear() + 1);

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
      await this.subscriptionRepository.update(existingSubscription.id, {
        planId: plan.id,
        status: this.mapPaymentStatusToSubscription(paymentSubscription.status),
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
      subscription = this.subscriptionRepository.create({
        userId,
        planId: plan.id,
        status: this.mapPaymentStatusToSubscription(paymentSubscription.status),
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

    await this.createHistoryEntry(
      userId,
      plan.name,
      'active',
      Number(plan.price),
      paymentSubscription.externalSubscriptionId,
      dto.provider,
      providerSpecificData.paymentMethod,
      'payment_subscription_created',
    );

    return {
      subscription,
      checkoutUrl: paymentSubscription.checkoutUrl,
    };
  }

  async cancelPaymentSubscription(userId: string): Promise<Subscription> {
    const subscription = await this.getCurrentSubscription(userId);
    if (!subscription) {
      throw new NotFoundException('No active subscription found');
    }

    if (!this.paymentClientService.isConfigured()) {
      throw new InternalServerErrorException('Payment app is not configured');
    }

    if (
      subscription.provider === 'XENDIT' &&
      subscription.xenditSubscriptionId
    ) {
      try {
        await this.paymentClientService.cancelSubscription(
          subscription.xenditSubscriptionId,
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
      try {
        await this.paymentClientService.cancelSubscription(
          subscription.midtransSubscriptionId,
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
      throw new InternalServerErrorException(
        'Failed to retrieve updated subscription',
      );
    }
    return updated;
  }

  async pausePaymentSubscription(userId: string): Promise<Subscription> {
    const subscription = await this.getCurrentSubscription(userId);
    if (!subscription) {
      throw new NotFoundException('No active subscription found');
    }

    if (!this.paymentClientService.isConfigured()) {
      throw new InternalServerErrorException('Payment app is not configured');
    }

    const externalSubId =
      subscription.provider === 'XENDIT'
        ? subscription.xenditSubscriptionId
        : subscription.midtransSubscriptionId;

    if (externalSubId) {
      if (subscription.provider === 'XENDIT') {
        await this.paymentClientService.pauseSubscription(externalSubId);
      } else if (subscription.provider === 'MIDTRANS') {
        await this.paymentClientService.pauseSubscription(externalSubId);
      }
    }

    await this.subscriptionRepository.update(subscription.id, {
      status: 'paused',
    });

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
      throw new InternalServerErrorException(
        'Failed to retrieve updated subscription',
      );
    }
    return updated;
  }

  async resumePaymentSubscription(userId: string): Promise<Subscription> {
    const subscription = await this.getCurrentSubscription(userId);
    if (!subscription) {
      throw new NotFoundException('No subscription found');
    }

    if (!this.paymentClientService.isConfigured()) {
      throw new InternalServerErrorException('Payment app is not configured');
    }

    const externalSubId =
      subscription.provider === 'XENDIT'
        ? subscription.xenditSubscriptionId
        : subscription.midtransSubscriptionId;

    if (externalSubId) {
      if (subscription.provider === 'XENDIT') {
        await this.paymentClientService.resumeSubscription(externalSubId);
      } else if (subscription.provider === 'MIDTRANS') {
        await this.paymentClientService.resumeSubscription(externalSubId);
      }
    }

    await this.subscriptionRepository.update(subscription.id, {
      status: 'active',
    });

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
      throw new InternalServerErrorException(
        'Failed to retrieve updated subscription',
      );
    }
    return updated;
  }

  async createPaymentLink(
    userId: string,
    dto: CreatePaymentLinkDto,
  ): Promise<{ subscription: Subscription; checkoutUrl?: string }> {
    const plan = await this.getPlanById(dto.planId);

    if (!this.paymentClientService.isConfigured()) {
      throw new InternalServerErrorException('Payment app is not configured');
    }

    const existingSubscription = await this.getCurrentSubscription(userId);

    const startDate = new Date();
    const endDate = new Date();
    endDate.setFullYear(endDate.getFullYear() + 1);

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
      await this.subscriptionRepository.update(existingSubscription.id, {
        planId: plan.id,
        status: this.mapPaymentStatusToSubscription(paymentSubscription.status),
        startDate: new Date(paymentSubscription.createdAt),
        amount: plan.price,
        ...providerData,
      });
      subscription = (await this.subscriptionRepository.findOne({
        where: { id: existingSubscription.id },
      })) as Subscription;
    } else {
      subscription = this.subscriptionRepository.create({
        userId,
        planId: plan.id,
        status: this.mapPaymentStatusToSubscription(paymentSubscription.status),
        startDate: new Date(paymentSubscription.createdAt),
        endDate,
        nextBillingDate: endDate,
        amount: plan.price,
        ...providerData,
      });
      await this.subscriptionRepository.save(subscription);
    }

    await this.createHistoryEntry(
      userId,
      plan.name,
      'active',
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
    if (!this.paymentClientService.isConfigured()) {
      throw new InternalServerErrorException('Payment app is not configured');
    }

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

    if (result.status === 'SUCCESS' || result.status === 'ACTIVE') {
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
    }

    return result;
  }

  async handlePaymentWebhook(payload: any): Promise<void> {
    const { subscriptionId, status, applicationSubscriptionId } = payload;

    if (!applicationSubscriptionId) {
      this.logger.warn('No applicationSubscriptionId in webhook payload');
      return;
    }

    const subscription = await this.subscriptionRepository.findOne({
      where: { id: applicationSubscriptionId },
    });

    if (!subscription) {
      this.logger.warn(`Subscription not found: ${applicationSubscriptionId}`);
      return;
    }

    const mappedStatus = this.mapPaymentStatusToSubscription(status);

    await this.subscriptionRepository.update(subscription.id, {
      status: mappedStatus,
      nextBillingDate: payload.nextBillingDate
        ? new Date(payload.nextBillingDate)
        : undefined,
    });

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
      `payment_webhook_${status.toLowerCase()}`,
    );

    this.logger.log(
      `Processed payment webhook for subscription ${subscription.id}: ${status}`,
    );
  }

  private mapPaymentStatusToSubscription(
    status: string,
  ): Subscription['status'] {
    switch (status) {
      case 'ACTIVE':
        return 'active';
      case 'PAUSED':
        return 'paused';
      case 'CANCELLED':
        return 'cancelled';
      case 'EXPIRED':
        return 'expired';
      case 'FAILED':
        return 'failed';
      default:
        return 'trialing';
    }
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
