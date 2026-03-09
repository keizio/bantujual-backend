import {
  Controller,
  Post,
  Body,
  Headers,
  HttpCode,
  HttpStatus,
  Logger,
  UnauthorizedException,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiHeaders,
} from '@nestjs/swagger';
import { ConfigService } from '@nestjs/config';
import { BillingService } from '../services/billing.service';

interface SubscriptionWebhookPayload {
  subscriptionId?: string;
  applicationSubscriptionId?: string;
  externalSubscriptionId?: string;
  status?: string;
  provider?: string;
  paymentMethod?: string;
  billingCycle?: string;
  nextBillingDate?: string;
  startDate?: string;
  endDate?: string;
  amount?: number;
  currency?: string;
  customerEmail?: string;
  description?: string;
  metadata?: Record<string, any>;
  createdAt?: string;
  updatedAt?: string;
}

interface PaymentWebhookPayload {
  paymentId?: string;
  applicationOrderId?: string;
  externalId?: string;
  amount?: number;
  currency?: string;
  status?: string;
  provider?: string;
  paymentMethod?: string;
  customerEmail?: string;
  description?: string;
  metadata?: Record<string, any>;
  processedAt?: string;
}

@ApiTags('Billing Webhooks')
@Controller('billing/webhooks')
export class BillingWebhookController {
  private readonly logger = new Logger(BillingWebhookController.name);

  constructor(
    private readonly billingService: BillingService,
    private readonly configService: ConfigService,
  ) {}

  @Post('subscription')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Handle subscription webhook events' })
  @ApiResponse({ status: 200, description: 'Subscription webhook processed' })
  @ApiHeaders([
    { name: 'x-api-key', description: 'Application API key' },
    { name: 'x-subscription-id', description: 'Subscription UUID' },
  ])
  async handleSubscriptionWebhook(
    @Headers('x-api-key') apiKey: string,
    @Headers('x-subscription-id') subscriptionId: string,
    @Body() payload: SubscriptionWebhookPayload,
  ) {
    const isValid = this.verifyApiKey(apiKey);

    if (!isValid) {
      this.logger.warn('Invalid subscription webhook API key');
      throw new UnauthorizedException('Invalid API key');
    }

    this.logger.log(
      `Processing subscription webhook: ${subscriptionId || payload.applicationSubscriptionId}, status: ${payload.status}`,
    );

    await this.billingService.handleSubscriptionWebhook(payload);

    return { received: true };
  }

  @Post('payment')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Handle payment-only webhook events' })
  @ApiResponse({ status: 200, description: 'Payment webhook processed' })
  @ApiHeaders([
    { name: 'x-api-key', description: 'Application API key' },
    { name: 'x-payment-id', description: 'Payment UUID' },
  ])
  async handlePaymentWebhook(
    @Headers('x-api-key') apiKey: string,
    @Headers('x-payment-id') paymentId: string,
    @Body() payload: PaymentWebhookPayload,
  ) {
    const isValid = this.verifyApiKey(apiKey);

    if (!isValid) {
      this.logger.warn('Invalid payment webhook API key');
      throw new UnauthorizedException('Invalid API key');
    }

    this.logger.log(
      `Processing payment webhook: ${paymentId || payload.paymentId || payload.externalId}, status: ${payload.status}`,
    );

    if (paymentId || payload.paymentId || payload.externalId) {
      await this.billingService.handlePaymentWebhook(payload);
    }

    return { received: true };
  }

  private verifyApiKey(apiKey: string): boolean {
    const expectedApiKey = this.configService.get<string>('PAYMENT_APP_KEY');
    if (!expectedApiKey) {
      this.logger.warn('Payment app API key not configured');
      return false;
    }
    if (!apiKey) {
      this.logger.warn('Payment app API key missing');
      return false;
    }
    return apiKey === expectedApiKey;
  }
}
