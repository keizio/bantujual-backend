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
