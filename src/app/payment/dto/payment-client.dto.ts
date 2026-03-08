import {
  IsString,
  IsNumber,
  IsOptional,
  IsEnum,
  IsEmail,
  IsObject,
  IsArray,
  ValidateNested,
  Min,
  IsNotEmpty,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export enum PaymentProvider {
  XENDIT = 'XENDIT',
  MIDTRANS = 'MIDTRANS',
}

export enum PaymentStatus {
  PENDING = 'PENDING',
  SUCCESS = 'SUCCESS',
  FAILED = 'FAILED',
  EXPIRED = 'EXPIRED',
}

export enum SubscriptionStatus {
  ACTIVE = 'ACTIVE',
  PAUSED = 'PAUSED',
  CANCELLED = 'CANCELLED',
  EXPIRED = 'EXPIRED',
  FAILED = 'FAILED',
}

export enum BillingCycle {
  DAILY = 'DAILY',
  WEEKLY = 'WEEKLY',
  MONTHLY = 'MONTHLY',
  YEARLY = 'YEARLY',
}

export class CreatePaymentDto {
  @ApiProperty({ example: 100000 })
  @IsNumber()
  @Min(1)
  amount: number;

  @ApiProperty({ enum: PaymentProvider, example: PaymentProvider.XENDIT })
  @IsEnum(PaymentProvider)
  provider: PaymentProvider;

  @ApiPropertyOptional({ example: 'order-123' })
  @IsOptional()
  @IsString()
  applicationOrderId?: string;

  @ApiPropertyOptional({ example: 'IDR' })
  @IsOptional()
  @IsString()
  currency?: string;

  @ApiPropertyOptional({ example: 'EWALLET' })
  @IsOptional()
  @IsString()
  xenditPaymentMethod?: string;

  @ApiPropertyOptional({ example: 'gopay' })
  @IsOptional()
  @IsString()
  midtransPaymentMethod?: string;

  @ApiPropertyOptional({ example: 'bca' })
  @IsOptional()
  @IsString()
  midtransBankCode?: string;

  @ApiPropertyOptional({ example: 'customer@example.com' })
  @IsOptional()
  @IsEmail()
  customerEmail?: string;

  @ApiPropertyOptional({ example: '+62812345678' })
  @IsOptional()
  @IsString()
  customerPhone?: string;

  @ApiPropertyOptional({ example: 'Payment for order 123' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({ example: { orderId: '123' } })
  @IsOptional()
  @IsObject()
  metadata?: Record<string, any>;
}

export class PaymentResponse {
  @ApiProperty({ example: '550e8400-e29b-41d4-a716-446655440000' })
  @IsString()
  id: string;

  @ApiProperty({ example: 'app-123' })
  @IsString()
  applicationId: string;

  @ApiPropertyOptional({ example: 'order-123' })
  @IsOptional()
  @IsString()
  applicationOrderId?: string;

  @ApiProperty({ example: 'ext-pay-123' })
  @IsString()
  externalId: string;

  @ApiProperty({ example: 100000 })
  @IsNumber()
  amount: number;

  @ApiProperty({ example: 'IDR' })
  @IsString()
  currency: string;

  @ApiProperty({ enum: PaymentStatus })
  @IsEnum(PaymentStatus)
  status: PaymentStatus;

  @ApiProperty({ enum: PaymentProvider })
  @IsEnum(PaymentProvider)
  provider: PaymentProvider;

  @ApiProperty({ example: 'EWALLET' })
  @IsString()
  paymentMethod: string;

  @ApiPropertyOptional({ example: 'customer@example.com' })
  @IsOptional()
  @IsEmail()
  customerEmail?: string;

  @ApiPropertyOptional({ example: 'Payment for order 123' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({ example: 'https://checkout.xendit.co/123' })
  @IsOptional()
  @IsString()
  checkoutUrl?: string;

  @ApiPropertyOptional({ example: { orderId: '123' } })
  @IsOptional()
  @IsObject()
  metadata: Record<string, any>;

  @ApiProperty({ example: '2024-01-01T00:00:00Z' })
  @IsString()
  createdAt: string;

  @ApiPropertyOptional({ example: '2024-01-01T00:05:00Z' })
  @IsOptional()
  @IsString()
  processedAt?: string;
}

export class CreateSubscriptionDto {
  @ApiProperty({ example: 99000 })
  @IsNumber()
  @Min(1)
  amount: number;

  @ApiProperty({ enum: PaymentProvider, example: PaymentProvider.XENDIT })
  @IsEnum(PaymentProvider)
  provider: PaymentProvider;

  @ApiPropertyOptional({ example: 'subscription-123' })
  @IsOptional()
  @IsString()
  applicationSubscriptionId?: string;

  @ApiPropertyOptional({ example: 'EWALLET' })
  @IsOptional()
  @IsString()
  xenditPaymentMethod?: string;

  @ApiPropertyOptional({ example: 'gopay' })
  @IsOptional()
  @IsString()
  midtransPaymentMethod?: string;

  @ApiPropertyOptional({ example: 'bca' })
  @IsOptional()
  @IsString()
  midtransBankCode?: string;

  @ApiPropertyOptional({ enum: BillingCycle, example: BillingCycle.MONTHLY })
  @IsOptional()
  @IsEnum(BillingCycle)
  billingCycle?: BillingCycle;

  @ApiPropertyOptional({ example: 1 })
  @IsOptional()
  @IsNumber()
  intervalCount?: number;

  @ApiPropertyOptional({ example: 'customer@example.com' })
  @IsOptional()
  @IsEmail()
  customerEmail?: string;

  @ApiPropertyOptional({ example: '+62812345678' })
  @IsOptional()
  @IsString()
  customerPhone?: string;

  @ApiPropertyOptional({ example: 'Monthly subscription' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({ example: '2024-01-01' })
  @IsOptional()
  @IsString()
  startDate?: string;

  @ApiPropertyOptional({ example: '2025-01-01' })
  @IsOptional()
  @IsString()
  endDate?: string;

  @ApiPropertyOptional({ example: { planId: 'premium' } })
  @IsOptional()
  @IsObject()
  metadata?: Record<string, any>;
}

export class SubscriptionResponse {
  @ApiProperty({ example: '550e8400-e29b-41d4-a716-446655440000' })
  @IsString()
  id: string;

  @ApiProperty({ example: 'app-123' })
  @IsString()
  applicationId: string;

  @ApiPropertyOptional({ example: 'subscription-123' })
  @IsOptional()
  @IsString()
  applicationSubscriptionId?: string;

  @ApiProperty({ example: 'ext-sub-123' })
  @IsString()
  externalSubscriptionId: string;

  @ApiProperty({ example: 99000 })
  @IsNumber()
  amount: number;

  @ApiProperty({ example: 'IDR' })
  @IsString()
  currency: string;

  @ApiProperty({ enum: SubscriptionStatus })
  @IsEnum(SubscriptionStatus)
  status: SubscriptionStatus;

  @ApiProperty({ enum: PaymentProvider })
  @IsEnum(PaymentProvider)
  provider: PaymentProvider;

  @ApiProperty({ example: 'EWALLET' })
  @IsString()
  paymentMethod: string;

  @ApiProperty({ enum: BillingCycle })
  @IsEnum(BillingCycle)
  billingCycle: BillingCycle;

  @ApiProperty({ example: 1 })
  @IsNumber()
  intervalCount: number;

  @ApiProperty({ example: '2024-01-01' })
  @IsString()
  startDate: string;

  @ApiPropertyOptional({ example: '2024-02-01' })
  @IsOptional()
  @IsString()
  nextBillingDate?: string;

  @ApiPropertyOptional({ example: '2025-01-01' })
  @IsOptional()
  @IsString()
  endDate?: string;

  @ApiPropertyOptional({ example: 'https://checkout.xendit.co/123' })
  @IsOptional()
  @IsString()
  checkoutUrl?: string;

  @ApiPropertyOptional({ example: { planId: 'premium' } })
  @IsOptional()
  @IsObject()
  metadata: Record<string, any>;

  @ApiProperty({ example: '2024-01-01T00:00:00Z' })
  @IsString()
  createdAt: string;
}

export class UpdateSubscriptionDto {
  @ApiPropertyOptional({ example: 149000 })
  @IsOptional()
  @IsNumber()
  @Min(1)
  amount?: number;

  @ApiPropertyOptional({ enum: BillingCycle, example: BillingCycle.MONTHLY })
  @IsOptional()
  @IsEnum(BillingCycle)
  billingCycle?: BillingCycle;

  @ApiPropertyOptional({ example: 3 })
  @IsOptional()
  @IsNumber()
  intervalCount?: number;

  @ApiPropertyOptional({ example: '2025-01-01' })
  @IsOptional()
  @IsString()
  endDate?: string;
}

export class XenditOptions {
  @ApiPropertyOptional({ example: 86400 })
  @IsOptional()
  @IsNumber()
  invoiceDuration?: number;

  @ApiPropertyOptional({ example: 'https://yoursite.com/payment/success' })
  @IsOptional()
  @IsString()
  successRedirectUrl?: string;

  @ApiPropertyOptional({ example: 'https://yoursite.com/payment/failed' })
  @IsOptional()
  @IsString()
  failureRedirectUrl?: string;
}

export class MidtransExpiryOptions {
  @ApiPropertyOptional({ example: 60 })
  @IsOptional()
  @IsNumber()
  duration?: number;

  @ApiPropertyOptional({ example: 'minutes' })
  @IsOptional()
  @IsString()
  unit?: 'minutes' | 'hours' | 'days';

  @ApiPropertyOptional({ example: '2026-04-01T12:00:00Z' })
  @IsOptional()
  @IsString()
  startTime?: string;
}

export class MidtransOptions {
  @ApiPropertyOptional({ example: ['credit_card', 'gopay', 'shopeepay'] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  enabledPayments?: string[];

  @ApiPropertyOptional({ example: 'https://yoursite.com/payment/success' })
  @IsOptional()
  @IsString()
  finishUrl?: string;

  @ApiPropertyOptional({ example: 'https://yoursite.com/payment/pending' })
  @IsOptional()
  @IsString()
  unfinishUrl?: string;

  @ApiPropertyOptional({ example: 'https://yoursite.com/payment/error' })
  @IsOptional()
  @IsString()
  errorUrl?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @ValidateNested()
  @Type(() => MidtransExpiryOptions)
  expiry?: MidtransExpiryOptions;
}

export class CreatePaymentLinkDto {
  @ApiProperty({ example: 50000 })
  @IsNumber()
  @Min(1)
  amount: number;

  @ApiProperty({ enum: PaymentProvider, example: PaymentProvider.XENDIT })
  @IsEnum(PaymentProvider)
  provider: PaymentProvider;

  @ApiPropertyOptional({ example: 'ORDER-12345' })
  @IsOptional()
  @IsString()
  applicationOrderId?: string;

  @ApiPropertyOptional({ example: 'IDR' })
  @IsOptional()
  @IsString()
  currency?: string;

  @ApiPropertyOptional({ example: 'customer@example.com' })
  @IsOptional()
  @IsEmail()
  customerEmail?: string;

  @ApiPropertyOptional({ example: '+62812345678' })
  @IsOptional()
  @IsString()
  customerPhone?: string;

  @ApiPropertyOptional({ example: 'John Doe' })
  @IsOptional()
  @IsString()
  customerName?: string;

  @ApiPropertyOptional({ example: 'Payment description' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({ example: 'https://yoursite.com/payment/success' })
  @IsOptional()
  @IsString()
  successRedirectUrl?: string;

  @ApiPropertyOptional({ example: 'https://yoursite.com/payment/failed' })
  @IsOptional()
  @IsString()
  failureRedirectUrl?: string;

  @ApiPropertyOptional({ example: {} })
  @IsOptional()
  @IsObject()
  metadata?: Record<string, any>;

  @ApiPropertyOptional()
  @IsOptional()
  @ValidateNested()
  @Type(() => XenditOptions)
  xenditOptions?: XenditOptions;

  @ApiPropertyOptional()
  @IsOptional()
  @ValidateNested()
  @Type(() => MidtransOptions)
  midtransOptions?: MidtransOptions;
}

export class XenditCardDetails {
  @ApiProperty({ example: '5200000000001005' })
  @IsString()
  @IsNotEmpty()
  cardNumber: string;

  @ApiProperty({ example: '09' })
  @IsString()
  @IsNotEmpty()
  expiryMonth: string;

  @ApiProperty({ example: '2028' })
  @IsString()
  @IsNotEmpty()
  expiryYear: string;

  @ApiProperty({ example: '321' })
  @IsString()
  @IsNotEmpty()
  cvn: string;

  @ApiPropertyOptional({ example: 'John' })
  @IsOptional()
  @IsString()
  cardholderFirstName?: string;

  @ApiPropertyOptional({ example: 'Doe' })
  @IsOptional()
  @IsString()
  cardholderLastName?: string;

  @ApiPropertyOptional({ example: 'john@example.com' })
  @IsOptional()
  @IsEmail()
  cardholderEmail?: string;
}

export class XenditChannelProperties {
  @ApiPropertyOptional()
  @IsOptional()
  @ValidateNested()
  @Type(() => XenditCardDetails)
  cardDetails?: XenditCardDetails;
}

export class XenditCustomer {
  @ApiPropertyOptional({ example: 'cust-123' })
  @IsOptional()
  @IsString()
  referenceId?: string;

  @ApiPropertyOptional({ example: 'INDIVIDUAL' })
  @IsOptional()
  @IsString()
  type?: string;

  @ApiPropertyOptional({ example: 'John' })
  @IsOptional()
  @IsString()
  givenNames?: string;

  @ApiPropertyOptional({ example: 'Doe' })
  @IsOptional()
  @IsString()
  surname?: string;

  @ApiPropertyOptional({ example: 'john@example.com' })
  @IsOptional()
  @IsEmail()
  email?: string;

  @ApiPropertyOptional({ example: '+621234567890' })
  @IsOptional()
  @IsString()
  mobileNumber?: string;
}

export class SavePaymentMethodDto {
  @ApiProperty({ enum: PaymentProvider, example: PaymentProvider.XENDIT })
  @IsEnum(PaymentProvider)
  provider: PaymentProvider;

  @ApiPropertyOptional({ example: 'CARDS' })
  @IsOptional()
  @IsString()
  xenditChannelCode?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @ValidateNested()
  @Type(() => XenditChannelProperties)
  xenditChannelProperties?: XenditChannelProperties;

  @ApiPropertyOptional()
  @IsOptional()
  @ValidateNested()
  @Type(() => XenditCustomer)
  customer?: XenditCustomer;

  @ApiPropertyOptional({ example: 'ID' })
  @IsOptional()
  @IsString()
  country?: string;

  @ApiPropertyOptional({ example: 'IDR' })
  @IsOptional()
  @IsString()
  currency?: string;

  @ApiPropertyOptional({ example: '5200000000001005' })
  @IsOptional()
  @IsString()
  cardNumber?: string;

  @ApiPropertyOptional({ example: '09' })
  @IsOptional()
  @IsString()
  cardExpMonth?: string;

  @ApiPropertyOptional({ example: '2028' })
  @IsOptional()
  @IsString()
  cardExpYear?: string;
}

export class SavePaymentMethodResponse {
  @ApiPropertyOptional({ example: 'pt-56ef1da0-6c92-490a-9ea8-803eaf404ce1' })
  @IsOptional()
  @IsString()
  paymentTokenId?: string;

  @ApiPropertyOptional({
    example: '4811117d16c884-2cc7-4624-b0a8-10273b7f6cc8',
  })
  @IsOptional()
  @IsString()
  savedTokenId?: string;

  @ApiProperty({ example: 'SUCCESS' })
  @IsString()
  status: string;

  @ApiProperty({ example: 'Payment method saved successfully' })
  @IsString()
  message: string;
}

export class PaymentWebhookPayload {
  @ApiProperty({ example: '550e8400-e29b-41d4-a716-446655440000' })
  @IsString()
  paymentId: string;

  @ApiPropertyOptional({ example: 'order-123' })
  @IsOptional()
  @IsString()
  applicationOrderId?: string;

  @ApiProperty({ example: 'ext-pay-123' })
  @IsString()
  externalId: string;

  @ApiProperty({ example: 100000 })
  @IsNumber()
  amount: number;

  @ApiProperty({ example: 'IDR' })
  @IsString()
  currency: string;

  @ApiProperty({ enum: PaymentStatus })
  @IsEnum(PaymentStatus)
  status: PaymentStatus;

  @ApiProperty({ enum: PaymentProvider })
  @IsEnum(PaymentProvider)
  provider: PaymentProvider;

  @ApiProperty({ example: 'EWALLET' })
  @IsString()
  paymentMethod: string;

  @ApiPropertyOptional({ example: 'customer@example.com' })
  @IsOptional()
  @IsEmail()
  customerEmail?: string;

  @ApiPropertyOptional({ example: 'Payment for order 123' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({ example: { orderId: '123' } })
  @IsOptional()
  @IsObject()
  metadata: Record<string, any>;

  @ApiPropertyOptional({ example: '2024-01-01T00:05:00Z' })
  @IsOptional()
  @IsString()
  processedAt?: string;
}

export class SubscriptionWebhookPayload {
  @ApiProperty({ example: '550e8400-e29b-41d4-a716-446655440000' })
  @IsString()
  subscriptionId: string;

  @ApiPropertyOptional({ example: 'subscription-123' })
  @IsOptional()
  @IsString()
  applicationSubscriptionId?: string;

  @ApiProperty({ example: 'ext-sub-123' })
  @IsString()
  externalSubscriptionId: string;

  @ApiProperty({ example: 99000 })
  @IsNumber()
  amount: number;

  @ApiProperty({ example: 'IDR' })
  @IsString()
  currency: string;

  @ApiProperty({ enum: SubscriptionStatus })
  @IsEnum(SubscriptionStatus)
  status: SubscriptionStatus;

  @ApiProperty({ enum: PaymentProvider })
  @IsEnum(PaymentProvider)
  provider: PaymentProvider;

  @ApiProperty({ example: 'EWALLET' })
  @IsString()
  paymentMethod: string;

  @ApiPropertyOptional({ example: 'customer@example.com' })
  @IsOptional()
  @IsEmail()
  customerEmail?: string;

  @ApiPropertyOptional({ example: 'Monthly subscription' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ enum: BillingCycle })
  @IsEnum(BillingCycle)
  billingCycle: BillingCycle;

  @ApiPropertyOptional({ example: '2024-02-01' })
  @IsOptional()
  @IsString()
  nextBillingDate?: string;

  @ApiPropertyOptional({ example: { planId: 'premium' } })
  @IsOptional()
  @IsObject()
  metadata: Record<string, any>;
}
