import {
  IsString,
  IsOptional,
  IsEnum,
  IsNumber,
  IsObject,
  IsDateString,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class UpdateLeadDto {
  @ApiProperty({ example: 'I am interested in your product', required: false })
  @IsOptional()
  @IsString()
  message?: string;

  @ApiProperty({ example: 'Saya tertarik dengan produk Anda', required: false })
  @IsOptional()
  @IsString()
  messageTranslated?: string;

  @ApiProperty({
    enum: [
      'high_interest',
      'price_request',
      'problem_match',
      'enterprise_request',
      'support',
      'general',
    ],
    required: false,
  })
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

  @ApiProperty({ example: 0.85, required: false })
  @IsOptional()
  @IsNumber()
  confidenceScore?: number;

  @ApiProperty({
    enum: ['new', 'contacted', 'qualified', 'converted', 'lost', 'spam'],
    required: false,
  })
  @IsOptional()
  @IsEnum(['new', 'contacted', 'qualified', 'converted', 'lost', 'spam'])
  status?: 'new' | 'contacted' | 'qualified' | 'converted' | 'lost' | 'spam';

  @ApiProperty({ required: false })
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
  @ApiProperty({
    enum: ['new', 'contacted', 'qualified', 'converted', 'lost', 'spam'],
  })
  @IsEnum(['new', 'contacted', 'qualified', 'converted', 'lost', 'spam'])
  status: 'new' | 'contacted' | 'qualified' | 'converted' | 'lost' | 'spam';
}

export class CreateInteractionDto {
  @ApiProperty({
    enum: ['reply', 'create_invoice', 'add_note', 'status_change'],
  })
  @IsEnum(['reply', 'create_invoice', 'add_note', 'status_change'])
  type: 'reply' | 'create_invoice' | 'add_note' | 'status_change';

  @ApiProperty({ example: 'Thank you for your interest!', required: false })
  @IsOptional()
  @IsString()
  content?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsObject()
  metadata?: Record<string, any>;
}

export class ConvertToInvoiceDto {
  @ApiProperty({ example: 'PT Maju Jaya', required: false })
  @IsOptional()
  @IsString()
  clientName?: string;

  @ApiProperty({ example: 'client@example.com', required: false })
  @IsOptional()
  @IsString()
  clientEmail?: string;

  @ApiProperty({ example: '+62812345678', required: false })
  @IsOptional()
  @IsString()
  clientPhone?: string;

  @ApiProperty({ example: 'Jakarta, Indonesia', required: false })
  @IsOptional()
  @IsString()
  clientAddress?: string;

  @ApiProperty({ example: '2024-12-31', required: false })
  @IsOptional()
  @IsDateString()
  dueDate?: string;
}

export class CreateLeadDto {
  @ApiProperty()
  @IsString()
  userId: string;

  @ApiProperty({
    enum: ['instagram', 'whatsapp', 'twitter', 'tiktok', 'facebook'],
  })
  @IsEnum(['instagram', 'whatsapp', 'twitter', 'tiktok', 'facebook'])
  platform: 'instagram' | 'whatsapp' | 'twitter' | 'tiktok' | 'facebook';

  @ApiProperty()
  @IsString()
  platformMessageId: string;

  @ApiProperty()
  @IsString()
  authorName: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  authorUsername?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  authorAvatar?: string;

  @ApiProperty()
  @IsString()
  message: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  originalMessage?: string;

  @ApiProperty({
    enum: [
      'high_interest',
      'price_request',
      'problem_match',
      'enterprise_request',
      'support',
      'general',
    ],
  })
  @IsEnum([
    'high_interest',
    'price_request',
    'problem_match',
    'enterprise_request',
    'support',
    'general',
  ])
  intent:
    | 'high_interest'
    | 'price_request'
    | 'problem_match'
    | 'enterprise_request'
    | 'support'
    | 'general';

  @ApiProperty()
  @IsNumber()
  confidenceScore: number;

  @ApiProperty({ required: false })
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
