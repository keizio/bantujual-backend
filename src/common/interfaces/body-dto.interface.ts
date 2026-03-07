export interface RefreshTokenDto {
  refreshToken: string;
}

export interface ForgotPasswordDto {
  email: string;
}

export interface ResetPasswordDto {
  token: string;
  newPassword: string;
}

export interface ConnectIntegrationDto {
  accessToken: string;
  refreshToken?: string;
  expiresAt?: string;
  credentials?: Record<string, unknown>;
}

export interface UploadAvatarDto {
  avatarUrl: string;
}

export interface NotificationData {
  type: string;
  data?: Record<string, unknown>;
}

export interface SendEmailDto {
  subject: string;
  body: string;
}

export interface SendPushDto {
  title: string;
  body: string;
}

export interface SendSmsDto {
  message: string;
}
