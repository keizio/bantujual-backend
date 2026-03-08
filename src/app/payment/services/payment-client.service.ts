import { Injectable, Logger, HttpException, HttpStatus } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios, { AxiosInstance } from 'axios';

export type PaymentProvider = 'XENDIT' | 'MIDTRANS';
export type PaymentStatus = 'PENDING' | 'SUCCESS' | 'FAILED' | 'EXPIRED';
export type SubscriptionStatus =
  | 'ACTIVE'
  | 'PAUSED'
  | 'CANCELLED'
  | 'EXPIRED'
  | 'FAILED';
export type BillingCycle = 'DAILY' | 'WEEKLY' | 'MONTHLY' | 'YEARLY';

export interface CreatePaymentDto {
  amount: number;
  provider: PaymentProvider;
  applicationOrderId?: string;
  currency?: string;
  xenditPaymentMethod?: string;
  midtransPaymentMethod?: string;
  midtransBankCode?: string;
  customerEmail?: string;
  customerPhone?: string;
  description?: string;
  metadata?: Record<string, any>;
}

export interface PaymentResponse {
  id: string;
  applicationId: string;
  applicationOrderId?: string;
  externalId: string;
  amount: number;
  currency: string;
  status: PaymentStatus;
  provider: PaymentProvider;
  paymentMethod: string;
  customerEmail?: string;
  description?: string;
  checkoutUrl?: string;
  metadata: Record<string, any>;
  createdAt: string;
  processedAt?: string;
}

export interface CreateSubscriptionDto {
  amount: number;
  provider: PaymentProvider;
  applicationSubscriptionId?: string;
  xenditPaymentMethod?: string;
  midtransPaymentMethod?: string;
  midtransBankCode?: string;
  billingCycle?: BillingCycle;
  intervalCount?: number;
  customerEmail?: string;
  customerPhone?: string;
  description?: string;
  startDate?: string;
  endDate?: string;
  metadata?: Record<string, any>;
}

export interface SubscriptionResponse {
  id: string;
  applicationId: string;
  applicationSubscriptionId?: string;
  externalSubscriptionId: string;
  amount: number;
  currency: string;
  status: SubscriptionStatus;
  provider: PaymentProvider;
  paymentMethod: string;
  billingCycle: BillingCycle;
  intervalCount: number;
  startDate: string;
  nextBillingDate?: string;
  endDate?: string;
  checkoutUrl?: string;
  metadata: Record<string, any>;
  createdAt: string;
}

export interface UpdateSubscriptionDto {
  amount?: number;
  billingCycle?: BillingCycle;
  intervalCount?: number;
  endDate?: string;
}

export interface PaymentWebhookPayload {
  paymentId: string;
  applicationOrderId?: string;
  externalId: string;
  amount: number;
  currency: string;
  status: PaymentStatus;
  provider: PaymentProvider;
  paymentMethod: string;
  customerEmail?: string;
  description?: string;
  metadata: Record<string, any>;
  processedAt?: string;
}

export interface SubscriptionWebhookPayload {
  subscriptionId: string;
  applicationSubscriptionId?: string;
  externalSubscriptionId: string;
  amount: number;
  currency: string;
  status: SubscriptionStatus;
  provider: PaymentProvider;
  paymentMethod: string;
  customerEmail?: string;
  description?: string;
  billingCycle: BillingCycle;
  nextBillingDate?: string;
  metadata: Record<string, any>;
}

@Injectable()
export class PaymentClientService {
  private readonly logger = new Logger(PaymentClientService.name);
  private readonly client: AxiosInstance;
  private readonly apiKey: string;
  private readonly baseUrl: string;

  constructor(private configService: ConfigService) {
    this.apiKey = this.configService.get<string>('PAYMENT_APP_KEY', '');
    this.baseUrl = this.configService.get<string>('PAYMENT_APP_URL', '');

    if (!this.apiKey || !this.baseUrl) {
      this.logger.warn('Payment app credentials not configured');
    }

    this.client = axios.create({
      baseURL: this.baseUrl,
      headers: {
        'X-API-Key': this.apiKey,
        'Content-Type': 'application/json',
      },
      timeout: 30000,
    });
  }

  isConfigured(): boolean {
    return !!(this.apiKey && this.baseUrl);
  }

  async createPayment(dto: CreatePaymentDto): Promise<PaymentResponse> {
    if (!this.isConfigured()) {
      throw new HttpException(
        'Payment app not configured',
        HttpStatus.SERVICE_UNAVAILABLE,
      );
    }

    try {
      const response = await this.client.post('/payments', dto);
      return response.data.data;
    } catch (error) {
      this.logger.error(`Failed to create payment: ${error.message}`);
      if (error.response?.data) {
        throw new HttpException(
          error.response.data.message || 'Payment creation failed',
          error.response.status || HttpStatus.BAD_REQUEST,
        );
      }
      throw new HttpException(
        'Failed to create payment',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  async getPayment(paymentId: string): Promise<PaymentResponse> {
    if (!this.isConfigured()) {
      throw new HttpException(
        'Payment app not configured',
        HttpStatus.SERVICE_UNAVAILABLE,
      );
    }

    try {
      const response = await this.client.get(`/payments/${paymentId}`);
      return response.data.data;
    } catch (error) {
      this.logger.error(`Failed to get payment: ${error.message}`);
      if (error.response?.status === 404) {
        throw new HttpException('Payment not found', HttpStatus.NOT_FOUND);
      }
      throw new HttpException(
        'Failed to get payment',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  async listPayments(): Promise<PaymentResponse[]> {
    if (!this.isConfigured()) {
      throw new HttpException(
        'Payment app not configured',
        HttpStatus.SERVICE_UNAVAILABLE,
      );
    }

    try {
      const response = await this.client.get('/payments');
      return response.data.data;
    } catch (error) {
      this.logger.error(`Failed to list payments: ${error.message}`);
      throw new HttpException(
        'Failed to list payments',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  async createSubscription(
    dto: CreateSubscriptionDto,
  ): Promise<SubscriptionResponse> {
    if (!this.isConfigured()) {
      throw new HttpException(
        'Payment app not configured',
        HttpStatus.SERVICE_UNAVAILABLE,
      );
    }

    try {
      const response = await this.client.post('/subscriptions', dto);
      return response.data.data;
    } catch (error) {
      this.logger.error(`Failed to create subscription: ${error.message}`);
      if (error.response?.data) {
        throw new HttpException(
          error.response.data.message || 'Subscription creation failed',
          error.response.status || HttpStatus.BAD_REQUEST,
        );
      }
      throw new HttpException(
        'Failed to create subscription',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  async getSubscription(subscriptionId: string): Promise<SubscriptionResponse> {
    if (!this.isConfigured()) {
      throw new HttpException(
        'Payment app not configured',
        HttpStatus.SERVICE_UNAVAILABLE,
      );
    }

    try {
      const response = await this.client.get(
        `/subscriptions/${subscriptionId}`,
      );
      return response.data.data;
    } catch (error) {
      this.logger.error(`Failed to get subscription: ${error.message}`);
      if (error.response?.status === 404) {
        throw new HttpException('Subscription not found', HttpStatus.NOT_FOUND);
      }
      throw new HttpException(
        'Failed to get subscription',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  async listSubscriptions(): Promise<SubscriptionResponse[]> {
    if (!this.isConfigured()) {
      throw new HttpException(
        'Payment app not configured',
        HttpStatus.SERVICE_UNAVAILABLE,
      );
    }

    try {
      const response = await this.client.get('/subscriptions');
      return response.data.data;
    } catch (error) {
      this.logger.error(`Failed to list subscriptions: ${error.message}`);
      throw new HttpException(
        'Failed to list subscriptions',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  async updateSubscription(
    subscriptionId: string,
    dto: UpdateSubscriptionDto,
  ): Promise<SubscriptionResponse> {
    if (!this.isConfigured()) {
      throw new HttpException(
        'Payment app not configured',
        HttpStatus.SERVICE_UNAVAILABLE,
      );
    }

    try {
      const response = await this.client.put(
        `/subscriptions/${subscriptionId}`,
        dto,
      );
      return response.data.data;
    } catch (error) {
      this.logger.error(`Failed to update subscription: ${error.message}`);
      if (error.response?.status === 404) {
        throw new HttpException('Subscription not found', HttpStatus.NOT_FOUND);
      }
      throw new HttpException(
        'Failed to update subscription',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  async pauseSubscription(
    subscriptionId: string,
  ): Promise<SubscriptionResponse> {
    if (!this.isConfigured()) {
      throw new HttpException(
        'Payment app not configured',
        HttpStatus.SERVICE_UNAVAILABLE,
      );
    }

    try {
      const response = await this.client.post(
        `/subscriptions/${subscriptionId}/pause`,
      );
      return response.data.data;
    } catch (error) {
      this.logger.error(`Failed to pause subscription: ${error.message}`);
      throw new HttpException(
        'Failed to pause subscription',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  async resumeSubscription(
    subscriptionId: string,
  ): Promise<SubscriptionResponse> {
    if (!this.isConfigured()) {
      throw new HttpException(
        'Payment app not configured',
        HttpStatus.SERVICE_UNAVAILABLE,
      );
    }

    try {
      const response = await this.client.post(
        `/subscriptions/${subscriptionId}/resume`,
      );
      return response.data.data;
    } catch (error) {
      this.logger.error(`Failed to resume subscription: ${error.message}`);
      throw new HttpException(
        'Failed to resume subscription',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  async cancelSubscription(subscriptionId: string): Promise<void> {
    if (!this.isConfigured()) {
      throw new HttpException(
        'Payment app not configured',
        HttpStatus.SERVICE_UNAVAILABLE,
      );
    }

    try {
      await this.client.delete(`/subscriptions/${subscriptionId}`);
    } catch (error) {
      this.logger.error(`Failed to cancel subscription: ${error.message}`);
      if (error.response?.status === 404) {
        throw new HttpException('Subscription not found', HttpStatus.NOT_FOUND);
      }
      throw new HttpException(
        'Failed to cancel subscription',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
}
