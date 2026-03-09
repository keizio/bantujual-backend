import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsBoolean,
  IsEnum,
  IsNumber,
  ValidateNested,
  IsEmail,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateSubscriptionDto {
  @IsString()
  @IsNotEmpty()
  planId: string;

  @IsString()
  @IsOptional()
  paymentMethodId?: string;

  @IsBoolean()
  @IsOptional()
  trialDays?: boolean;
}

export class CancelSubscriptionDto {
  @IsBoolean()
  @IsOptional()
  cancelAtPeriodEnd?: boolean;
}

export class CreatePaymentMethodDto {
  @IsString()
  @IsNotEmpty()
  tokenId: string;

  @IsString()
  @IsOptional()
  last4?: string;

  @IsString()
  @IsOptional()
  cardBrand?: string;

  @IsBoolean()
  @IsOptional()
  setAsDefault?: boolean;
}

export class SetDefaultPaymentMethodDto {
  @IsBoolean()
  @IsOptional()
  isDefault?: boolean;
}

export class UpdateSubscriptionDto {
  @IsString()
  @IsOptional()
  planId?: string;

  @IsBoolean()
  @IsOptional()
  cancelAtPeriodEnd?: boolean;
}

export class XenditCardDetailsDto {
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

export class XenditCustomerDto {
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

export class XenditChannelPropertiesDto {
  @ApiPropertyOptional()
  @IsOptional()
  @ValidateNested()
  @Type(() => XenditCardDetailsDto)
  cardDetails?: XenditCardDetailsDto;
}

export class MidtransExpiryDto {
  @ApiPropertyOptional({ example: 60 })
  @IsOptional()
  @IsNumber()
  duration?: number;

  @ApiPropertyOptional({
    enum: ['minutes', 'hours', 'days'],
    example: 'minutes',
  })
  @IsOptional()
  @IsEnum(['minutes', 'hours', 'days'])
  unit?: 'minutes' | 'hours' | 'days';

  @ApiPropertyOptional({ example: '2026-04-01T12:00:00Z' })
  @IsOptional()
  @IsString()
  startTime?: string;
}

export class XenditOptionsDto {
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

export class MidtransOptionsDto {
  @ApiPropertyOptional({ example: ['credit_card', 'gopay', 'shopeepay'] })
  @IsOptional()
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
  @Type(() => MidtransExpiryDto)
  expiry?: MidtransExpiryDto;
}

export class CreatePaymentSubscriptionDto {
  @IsString()
  @IsNotEmpty()
  planId: string;

  @IsEnum(['XENDIT', 'MIDTRANS'])
  provider: 'XENDIT' | 'MIDTRANS';

  @IsString()
  @IsOptional()
  xenditPaymentMethod?: string;

  @IsString()
  @IsOptional()
  midtransPaymentMethod?: string;

  @IsString()
  @IsOptional()
  midtransBankCode?: string;

  @IsString()
  @IsOptional()
  customerEmail?: string;

  @IsString()
  @IsOptional()
  customerPhone?: string;

  @IsString()
  @IsOptional()
  successUrl?: string;

  @IsString()
  @IsOptional()
  cancelUrl?: string;
}

export class SavePaymentMethodDto {
  @ApiProperty({ enum: ['XENDIT', 'MIDTRANS'], example: 'XENDIT' })
  @IsEnum(['XENDIT', 'MIDTRANS'])
  provider: 'XENDIT' | 'MIDTRANS';

  @ApiPropertyOptional({ example: 'CARDS' })
  @IsOptional()
  @IsString()
  xenditChannelCode?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @ValidateNested()
  @Type(() => XenditChannelPropertiesDto)
  xenditChannelProperties?: XenditChannelPropertiesDto;

  @ApiPropertyOptional()
  @IsOptional()
  @ValidateNested()
  @Type(() => XenditCustomerDto)
  customer?: XenditCustomerDto;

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

  @ApiPropertyOptional({ example: true })
  @IsOptional()
  @IsBoolean()
  setAsDefault?: boolean;
}

export class CreatePaymentLinkDto {
  @ApiProperty({ example: '550e8400-e29b-41d4-a716-446655440000' })
  @IsString()
  @IsNotEmpty()
  planId: string;

  @ApiProperty({ enum: ['XENDIT', 'MIDTRANS'], example: 'XENDIT' })
  @IsEnum(['XENDIT', 'MIDTRANS'])
  provider: 'XENDIT' | 'MIDTRANS';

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

  @ApiPropertyOptional({ example: 'Subscription to Pro plan' })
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

  @ApiPropertyOptional()
  @IsOptional()
  @ValidateNested()
  @Type(() => XenditOptionsDto)
  xenditOptions?: XenditOptionsDto;

  @ApiPropertyOptional()
  @IsOptional()
  @ValidateNested()
  @Type(() => MidtransOptionsDto)
  midtransOptions?: MidtransOptionsDto;
}
