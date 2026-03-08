import { IsString, IsOptional, MinLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class UpdateUserDto {
  @ApiProperty({ example: 'John', required: false })
  @IsOptional()
  @IsString()
  firstName?: string;

  @ApiProperty({ example: 'Doe', required: false })
  @IsOptional()
  @IsString()
  lastName?: string;

  @ApiProperty({ example: 'https://example.com/avatar.jpg', required: false })
  @IsOptional()
  @IsString()
  avatar?: string;

  @ApiProperty({ enum: ['stripe', 'xendit', 'midtrans'], required: false })
  @IsOptional()
  preferredPaymentProvider?: 'stripe' | 'xendit' | 'midtrans';

  @ApiProperty({ required: false })
  @IsOptional()
  preferences?: {
    language: string;
    timezone: string;
    notifications: {
      email: boolean;
      push: boolean;
      sms: boolean;
    };
  };
}

export class ChangePasswordDto {
  @ApiProperty({ example: 'oldPassword123' })
  @IsString()
  @MinLength(8)
  currentPassword: string;

  @ApiProperty({ example: 'newPassword123' })
  @IsString()
  @MinLength(8)
  newPassword: string;
}

export class Setup2FaDto {
  @ApiProperty({ example: '123456' })
  @IsString()
  code: string;
}

export class Enable2FaDto {
  @ApiProperty({ example: '123456' })
  @IsString()
  code: string;
}

export class Disable2FaDto {
  @ApiProperty({ example: '123456' })
  @IsString()
  code: string;
}

export class TwoFactorStatusDto {
  @ApiProperty({ example: true })
  enabled: boolean;

  @ApiProperty({ example: 'base32secretkey' })
  secret?: string;

  @ApiProperty({ example: 'otpauth://totp/...' })
  otpauthUrl?: string;
}

export class SessionResponseDto {
  id: string;
  device: string;
  ipAddress: string;
  userAgent: string;
  isActive: boolean;
  expiresAt: Date;
  createdAt: Date;
}
