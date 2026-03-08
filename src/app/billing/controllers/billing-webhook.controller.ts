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
import { createHmac, timingSafeEqual } from 'crypto';
import { BillingService } from '../services/billing.service';

interface PaymentWebhookPayload {
  subscriptionId?: string;
  paymentId?: string;
  applicationSubscriptionId?: string;
  applicationOrderId?: string;
  externalId?: string;
  externalSubscriptionId?: string;
  amount?: number;
  currency?: string;
  status?: string;
  provider?: string;
  paymentMethod?: string;
  customerEmail?: string;
  description?: string;
  billingCycle?: string;
  nextBillingDate?: string;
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

  @Post('payment')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Handle payment app webhook events' })
  @ApiResponse({ status: 200, description: 'Webhook processed' })
  @ApiHeaders([
    { name: 'x-api-key', description: 'Application API key' },
    { name: 'x-payment-id', description: 'Payment UUID' },
    { name: 'x-subscription-id', description: 'Subscription UUID' },
  ])
  async handlePaymentWebhook(
    @Headers('x-api-key') apiKey: string,
    @Headers('x-payment-id') paymentId: string,
    @Headers('x-subscription-id') subscriptionId: string,
    @Body() payload: PaymentWebhookPayload,
  ) {
    const isValid = this.verifyApiKey(apiKey);

    if (!isValid) {
      this.logger.warn('Invalid payment app webhook API key');
      throw new UnauthorizedException('Invalid API key');
    }

    this.logger.log(
      `Processing billing webhook: ${paymentId || subscriptionId}`,
    );

    if (subscriptionId || payload.applicationSubscriptionId) {
      await this.billingService.handlePaymentWebhook(payload);
    } else if (paymentId || payload.paymentId) {
      this.logger.log(
        `Payment ${paymentId || payload.paymentId} status: ${payload.status}`,
      );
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
