import {
  IsOptional,
  IsObject,
  IsString,
  IsNumber,
  IsBoolean,
  IsArray,
  IsEnum,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class TaxZoneDto {
  @ApiProperty({ example: '550e8400-e29b-41d4-a716-446655440000' })
  @IsString()
  id: string;

  @ApiProperty({ example: 'Indonesia' })
  @IsString()
  name: string;

  @ApiProperty({ example: 'ID' })
  @IsString()
  country: string;

  @ApiProperty({ example: 'DKI Jakarta', required: false })
  @IsOptional()
  @IsString()
  state?: string;

  @ApiProperty({ example: '10001', required: false })
  @IsOptional()
  @IsString()
  postalCode?: string;

  @ApiProperty({ example: 10 })
  @IsNumber()
  rate: number;

  @ApiProperty({ example: true })
  @IsBoolean()
  isActive: boolean;
}

export class ShippingRuleDto {
  @ApiProperty({ example: '550e8400-e29b-41d4-a716-446655440000' })
  @IsString()
  id: string;

  @ApiProperty({ example: 'Jabodetabek Regular' })
  @IsString()
  name: string;

  @ApiProperty({ example: 'ID' })
  @IsString()
  country: string;

  @ApiProperty({ example: 'DKI Jakarta', required: false })
  @IsOptional()
  @IsString()
  state?: string;

  @ApiProperty({ example: '10001', required: false })
  @IsOptional()
  @IsString()
  postalCode?: string;

  @ApiProperty({ example: 'regular' })
  @IsString()
  method: string;

  @ApiProperty({ example: 10000 })
  @IsNumber()
  rate: number;

  @ApiProperty({ example: 100000, required: false })
  @IsOptional()
  @IsNumber()
  freeShippingThreshold?: number;

  @ApiProperty({ example: '2-3 days' })
  @IsString()
  estimatedDays: string;

  @ApiProperty({ example: true })
  @IsBoolean()
  isActive: boolean;
}

export class TaxProviderDto {
  @ApiProperty({
    example: 'stripe',
    enum: ['stripe', 'taxjar', 'avalara', 'manual'],
  })
  @IsEnum(['stripe', 'taxjar', 'avalara', 'manual'])
  provider: 'stripe' | 'taxjar' | 'avalara' | 'manual';

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  apiKey?: string;

  @ApiProperty({ example: true })
  @IsBoolean()
  enabled: boolean;
}

export class UpdateSettingsDto {
  @ApiProperty({ required: false })
  @IsOptional()
  @IsObject()
  business?: {
    name?: string;
    logo?: string;
    address?: string;
    phone?: string;
    email?: string;
    website?: string;
    taxId?: string;
  };

  @ApiProperty({ required: false })
  @IsOptional()
  @IsObject()
  invoice?: {
    prefix?: string;
    nextNumber?: number;
    defaultDueDays?: number;
    defaultTaxRate?: number;
    defaultPaymentTerms?: string;
    notes?: string;
    footerText?: string;
  };

  @ApiProperty({ required: false })
  @IsOptional()
  @IsObject()
  ai?: {
    confidenceThreshold?: number;
    autoReply?: boolean;
    autoCreateLead?: boolean;
    sentimentAnalysis?: boolean;
    activeProvider?: string;
    fallbackProviders?: string[];
  };

  @ApiProperty({ required: false })
  @IsOptional()
  @IsObject()
  notifications?: {
    newLead?: boolean;
    invoicePaid?: boolean;
    invoiceOverdue?: boolean;
    weeklyReport?: boolean;
  };

  @ApiProperty({ required: false })
  @IsOptional()
  @IsObject()
  banking?: {
    bankName?: string;
    accountNumber?: string;
    accountName?: string;
    swiftCode?: string;
  };

  @ApiProperty({ required: false, type: [TaxZoneDto] })
  @IsOptional()
  @IsArray()
  taxZones?: TaxZoneDto[];

  @ApiProperty({ required: false, type: [ShippingRuleDto] })
  @IsOptional()
  @IsArray()
  shippingRules?: ShippingRuleDto[];

  @ApiProperty({ required: false })
  @IsOptional()
  @IsObject()
  taxProvider?: TaxProviderDto;
}

export class UpdateBusinessDto {
  @ApiProperty({ example: 'Chat Nota', required: false })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiProperty({ example: 'https://example.com/logo.png', required: false })
  @IsOptional()
  @IsString()
  logo?: string;

  @ApiProperty({ example: 'Jakarta, Indonesia', required: false })
  @IsOptional()
  @IsString()
  address?: string;

  @ApiProperty({ example: '+62812345678', required: false })
  @IsOptional()
  @IsString()
  phone?: string;

  @ApiProperty({ example: 'hello@brightflow.id', required: false })
  @IsOptional()
  @IsString()
  email?: string;

  @ApiProperty({ example: 'https://brightflow.id', required: false })
  @IsOptional()
  @IsString()
  website?: string;

  @ApiProperty({ example: '01234567890', required: false })
  @IsOptional()
  @IsString()
  taxId?: string;
}

export class UpdateInvoiceSettingsDto {
  @ApiProperty({ example: 'INV', required: false })
  @IsOptional()
  @IsString()
  prefix?: string;

  @ApiProperty({ example: 1001, required: false })
  @IsOptional()
  @IsNumber()
  nextNumber?: number;

  @ApiProperty({ example: 30, required: false })
  @IsOptional()
  @IsNumber()
  defaultDueDays?: number;

  @ApiProperty({ example: 10, required: false })
  @IsOptional()
  @IsNumber()
  defaultTaxRate?: number;

  @ApiProperty({ example: 'Net 30', required: false })
  @IsOptional()
  @IsString()
  defaultPaymentTerms?: string;

  @ApiProperty({ example: 'Thank you for your business', required: false })
  @IsOptional()
  @IsString()
  notes?: string;

  @ApiProperty({ example: 'Payment due within 30 days', required: false })
  @IsOptional()
  @IsString()
  footerText?: string;
}

export class UpdateAiSettingsDto {
  @ApiProperty({ example: 0.7, required: false })
  @IsOptional()
  @IsNumber()
  confidenceThreshold?: number;

  @ApiProperty({ example: true, required: false })
  @IsOptional()
  @IsBoolean()
  autoReply?: boolean;

  @ApiProperty({ example: true, required: false })
  @IsOptional()
  @IsBoolean()
  autoCreateLead?: boolean;

  @ApiProperty({ example: true, required: false })
  @IsOptional()
  @IsBoolean()
  sentimentAnalysis?: boolean;
}

export class UpdateNotificationsDto {
  @ApiProperty({ example: true, required: false })
  @IsOptional()
  @IsBoolean()
  newLead?: boolean;

  @ApiProperty({ example: true, required: false })
  @IsOptional()
  @IsBoolean()
  invoicePaid?: boolean;

  @ApiProperty({ example: true, required: false })
  @IsOptional()
  @IsBoolean()
  invoiceOverdue?: boolean;

  @ApiProperty({ example: false, required: false })
  @IsOptional()
  @IsBoolean()
  weeklyReport?: boolean;
}

export class UpdateBankingDto {
  @ApiProperty({ example: 'Bank Central Asia', required: false })
  @IsOptional()
  @IsString()
  bankName?: string;

  @ApiProperty({ example: '1234567890', required: false })
  @IsOptional()
  @IsString()
  accountNumber?: string;

  @ApiProperty({ example: 'PT Chat Nota', required: false })
  @IsOptional()
  @IsString()
  accountName?: string;

  @ApiProperty({ example: 'BCAIDJA', required: false })
  @IsOptional()
  @IsString()
  swiftCode?: string;
}
