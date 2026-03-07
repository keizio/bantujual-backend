import {
  IsOptional,
  IsObject,
  IsString,
  IsNumber,
  IsBoolean,
} from 'class-validator';

export class UpdateSettingsDto {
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

  @IsOptional()
  @IsObject()
  ai?: {
    confidenceThreshold?: number;
    autoReply?: boolean;
    autoCreateLead?: boolean;
    sentimentAnalysis?: boolean;
  };

  @IsOptional()
  @IsObject()
  notifications?: {
    newLead?: boolean;
    invoicePaid?: boolean;
    invoiceOverdue?: boolean;
    weeklyReport?: boolean;
  };

  @IsOptional()
  @IsObject()
  banking?: {
    bankName?: string;
    accountNumber?: string;
    accountName?: string;
    swiftCode?: string;
  };
}

export class UpdateBusinessDto {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsString()
  logo?: string;

  @IsOptional()
  @IsString()
  address?: string;

  @IsOptional()
  @IsString()
  phone?: string;

  @IsOptional()
  @IsString()
  email?: string;

  @IsOptional()
  @IsString()
  website?: string;

  @IsOptional()
  @IsString()
  taxId?: string;
}

export class UpdateInvoiceSettingsDto {
  @IsOptional()
  @IsString()
  prefix?: string;

  @IsOptional()
  @IsNumber()
  nextNumber?: number;

  @IsOptional()
  @IsNumber()
  defaultDueDays?: number;

  @IsOptional()
  @IsNumber()
  defaultTaxRate?: number;

  @IsOptional()
  @IsString()
  defaultPaymentTerms?: string;

  @IsOptional()
  @IsString()
  notes?: string;

  @IsOptional()
  @IsString()
  footerText?: string;
}

export class UpdateAiSettingsDto {
  @IsOptional()
  @IsNumber()
  confidenceThreshold?: number;

  @IsOptional()
  @IsBoolean()
  autoReply?: boolean;

  @IsOptional()
  @IsBoolean()
  autoCreateLead?: boolean;

  @IsOptional()
  @IsBoolean()
  sentimentAnalysis?: boolean;
}

export class UpdateNotificationsDto {
  @IsOptional()
  @IsBoolean()
  newLead?: boolean;

  @IsOptional()
  @IsBoolean()
  invoicePaid?: boolean;

  @IsOptional()
  @IsBoolean()
  invoiceOverdue?: boolean;

  @IsOptional()
  @IsBoolean()
  weeklyReport?: boolean;
}

export class UpdateBankingDto {
  @IsOptional()
  @IsString()
  bankName?: string;

  @IsOptional()
  @IsString()
  accountNumber?: string;

  @IsOptional()
  @IsString()
  accountName?: string;

  @IsOptional()
  @IsString()
  swiftCode?: string;
}
