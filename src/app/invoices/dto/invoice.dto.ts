import {
  IsString,
  IsEmail,
  IsOptional,
  IsNumber,
  IsArray,
  ValidateNested,
  IsEnum,
  IsDateString,
  Min,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';

export class CreateInvoiceItemDto {
  @ApiProperty({ example: 'Web Development Service' })
  @IsString()
  description: string;

  @ApiProperty({ example: 1 })
  @IsNumber()
  @Min(1)
  quantity: number;

  @ApiProperty({ example: 100000 })
  @IsNumber()
  @Min(0)
  unitPrice: number;
}

export class CreateInvoiceDto {
  @ApiProperty({ example: 'client@example.com' })
  @IsEmail()
  clientEmail: string;

  @ApiProperty({ example: 'PT Maju Jaya' })
  @IsString()
  clientName: string;

  @ApiProperty({ example: '+62812345678', required: false })
  @IsOptional()
  @IsString()
  clientPhone?: string;

  @ApiProperty({ example: 'Jakarta, Indonesia', required: false })
  @IsOptional()
  @IsString()
  clientAddress?: string;

  @ApiProperty({ type: [CreateInvoiceItemDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateInvoiceItemDto)
  items: CreateInvoiceItemDto[];

  @ApiProperty({ example: 10, required: false })
  @IsOptional()
  @IsNumber()
  taxRate?: number;

  @ApiProperty({ example: 0, required: false })
  @IsOptional()
  @IsNumber()
  discountAmount?: number;

  @ApiProperty({ example: '2024-12-31', required: false })
  @IsOptional()
  @IsDateString()
  dueDate?: string;

  @ApiProperty({ example: 'Thank you for your business', required: false })
  @IsOptional()
  @IsString()
  notes?: string;

  @ApiProperty({ example: 'lead-123', required: false })
  @IsOptional()
  @IsString()
  leadId?: string;
}

export class UpdateInvoiceDto {
  @ApiProperty({ example: 'client@example.com', required: false })
  @IsOptional()
  @IsEmail()
  clientEmail?: string;

  @ApiProperty({ example: 'PT Maju Jaya', required: false })
  @IsOptional()
  @IsString()
  clientName?: string;

  @ApiProperty({ example: '+62812345678', required: false })
  @IsOptional()
  @IsString()
  clientPhone?: string;

  @ApiProperty({ example: 'Jakarta, Indonesia', required: false })
  @IsOptional()
  @IsString()
  clientAddress?: string;

  @ApiProperty({ example: 10, required: false })
  @IsOptional()
  @IsNumber()
  taxRate?: number;

  @ApiProperty({ example: 0, required: false })
  @IsOptional()
  @IsNumber()
  discountAmount?: number;

  @ApiProperty({
    enum: ['draft', 'pending', 'paid', 'overdue', 'cancelled'],
    required: false,
  })
  @IsOptional()
  @IsEnum(['draft', 'pending', 'paid', 'overdue', 'cancelled'])
  status?: 'draft' | 'pending' | 'paid' | 'overdue' | 'cancelled';

  @ApiProperty({ example: '2024-12-31', required: false })
  @IsOptional()
  @IsDateString()
  dueDate?: string;

  @ApiProperty({ example: 'Thank you for your business', required: false })
  @IsOptional()
  @IsString()
  notes?: string;
}
