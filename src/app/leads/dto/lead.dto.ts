import {
  IsString,
  IsOptional,
  IsEnum,
  IsNumber,
  IsObject,
  IsDateString,
} from 'class-validator';

export class UpdateLeadDto {
  @IsOptional()
  @IsString()
  message?: string;

  @IsOptional()
  @IsString()
  messageTranslated?: string;

  @IsOptional()
  @IsEnum([
    'high_interest',
    'price_request',
    'problem_match',
    'enterprise_request',
    'support',
    'general',
  ])
  intent?:
    | 'high_interest'
    | 'price_request'
    | 'problem_match'
    | 'enterprise_request'
    | 'support'
    | 'general';

  @IsOptional()
  @IsNumber()
  confidenceScore?: number;

  @IsOptional()
  @IsEnum(['new', 'contacted', 'qualified', 'converted', 'lost', 'spam'])
  status?: 'new' | 'contacted' | 'qualified' | 'converted' | 'lost' | 'spam';

  @IsOptional()
  @IsObject()
  extractedData?: {
    name?: string;
    email?: string;
    phone?: string;
    company?: string;
    budget?: string;
    timeline?: string;
  };
}

export class UpdateLeadStatusDto {
  @IsEnum(['new', 'contacted', 'qualified', 'converted', 'lost', 'spam'])
  status: 'new' | 'contacted' | 'qualified' | 'converted' | 'lost' | 'spam';
}

export class CreateInteractionDto {
  @IsEnum(['reply', 'create_invoice', 'add_note', 'status_change'])
  type: 'reply' | 'create_invoice' | 'add_note' | 'status_change';

  @IsOptional()
  @IsString()
  content?: string;

  @IsOptional()
  @IsObject()
  metadata?: Record<string, any>;
}

export class ConvertToInvoiceDto {
  @IsOptional()
  @IsString()
  clientName?: string;

  @IsOptional()
  @IsString()
  clientEmail?: string;

  @IsOptional()
  @IsString()
  clientPhone?: string;

  @IsOptional()
  @IsString()
  clientAddress?: string;

  @IsOptional()
  @IsDateString()
  dueDate?: string;
}
