import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsBoolean,
  IsEnum,
} from 'class-validator';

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
  stripePaymentMethodId: string;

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
