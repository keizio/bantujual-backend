import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { MailtrapClient } from 'mailtrap';
import { SendEmailDto } from '../dto/send-email.dto';

@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);
  private client: MailtrapClient;

  constructor(private configService: ConfigService) {
    this.client = new MailtrapClient({
      token:
        this.configService.get<string>('MAILTRAP_API_KEY', { infer: true }) ??
        '',
    });
  }

  async sendEmail(sendEmailDto: SendEmailDto): Promise<void> {
    const { to, subject, html, text } = sendEmailDto;
    const fromEmail =
      this.configService.get<string>('MAIL_FROM', { infer: true }) ??
      'noreply@chatnota.solutip.com';
    const fromName =
      this.configService.get<string>('MAIL_FROM_NAME', { infer: true }) ??
      'Chat Nota';

    try {
      const result = await this.client.send({
        from: { name: fromName, email: fromEmail },
        to: [{ email: to }],
        subject,
        html,
        text,
      });

      const messageId = Array.isArray(result.message_ids)
        ? result.message_ids[0]
        : 'unknown';
      this.logger.log(`Email sent to ${to}: ${messageId}`);
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : 'Unknown error';
      this.logger.error(`Failed to send email to ${to}: ${errorMessage}`);
      throw error;
    }
  }

  async sendWelcomeEmail(to: string, firstName: string): Promise<void> {
    const appUrl =
      this.configService.get<string>('APP_URL', { infer: true }) ??
      'https://chatnota.solutip.com';
    const safeFirstName = firstName || 'User';

    await this.sendEmail({
      to,
      subject: 'Welcome to Chat Nota!',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h1 style="color: #4F46E5;">Welcome to Chat Nota!</h1>
          <p>Hi ${safeFirstName},</p>
          <p>Thank you for joining Chat Nota. We're excited to have you on board!</p>
          <p>With Chat Nota, you can:</p>
          <ul>
            <li>Manage your invoices effortlessly</li>
            <li>Track leads from social media</li>
            <li>Automate your workflow with AI</li>
            <li>Get insights with analytics</li>
          </ul>
          <p><a href="${appUrl}" style="background-color: #4F46E5; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px;">Get Started</a></p>
          <p>If you have any questions, reply to this email or visit our support page.</p>
          <p>Best regards,<br>The Chat Nota Team</p>
        </div>
      `,
      text: `Welcome to Chat Nota!\n\nHi ${safeFirstName},\n\nThank you for joining Chat Nota. We're excited to have you on board!\n\nWith Chat Nota, you can:\n- Manage your invoices effortlessly\n- Track leads from social media\n- Automate your workflow with AI\n- Get insights with analytics\n\nVisit ${appUrl} to get started.\n\nBest regards,\nThe Chat Nota Team`,
    });
  }

  async sendPasswordResetEmail(
    to: string,
    firstName: string,
    resetToken: string,
  ): Promise<void> {
    const appUrl =
      this.configService.get<string>('APP_URL', { infer: true }) ??
      'https://chatnota.solutip.com';
    const safeFirstName = firstName || 'User';
    const resetUrl = `${appUrl}/reset-password?token=${resetToken}`;

    await this.sendEmail({
      to,
      subject: 'Reset Your Password - Chat Nota',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h1 style="color: #4F46E5;">Reset Your Password</h1>
          <p>Hi ${safeFirstName},</p>
          <p>We received a request to reset your password. Click the button below to create a new password:</p>
          <p><a href="${resetUrl}" style="background-color: #4F46E5; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px;">Reset Password</a></p>
          <p>Or copy and paste this link into your browser:</p>
          <p>${resetUrl}</p>
          <p>This link will expire in 1 hour.</p>
          <p>If you didn't request a password reset, please ignore this email or contact support if you have concerns.</p>
          <p>Best regards,<br>The Chat Nota Team</p>
        </div>
      `,
      text: `Reset Your Password\n\nHi ${safeFirstName},\n\nWe received a request to reset your password. Visit the link below to create a new password:\n\n${resetUrl}\n\nThis link will expire in 1 hour.\n\nIf you didn't request a password reset, please ignore this email.\n\nBest regards,\nThe Chat Nota Team`,
    });
  }
}
