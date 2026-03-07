import { IsString, IsEmail, IsOptional } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class SendEmailDto {
  @ApiProperty({ example: 'user@example.com' })
  @IsEmail()
  to: string;

  @ApiProperty({ example: 'Subject line' })
  @IsString()
  subject: string;

  @ApiPropertyOptional({ example: '<p>HTML content</p>' })
  @IsOptional()
  @IsString()
  html?: string;

  @ApiPropertyOptional({ example: 'Plain text content' })
  @IsOptional()
  @IsString()
  text?: string;
}
