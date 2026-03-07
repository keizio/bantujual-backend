import { Injectable, Logger } from '@nestjs/common';

interface NotificationPayload {
  type: string;
  userId: string;
  data?: Record<string, any>;
}

@Injectable()
export class NotificationsService {
  private readonly logger = new Logger(NotificationsService.name);

  async send(userId: string, payload: NotificationPayload) {
    this.logger.log(`Sending notification to user ${userId}:`, payload);
    return { sent: true };
  }

  async sendEmail(userId: string, subject: string, body: string) {
    this.logger.log(`Sending email to user ${userId}: ${subject}`);
    return { sent: true };
  }

  async sendPush(userId: string, title: string, body: string) {
    this.logger.log(`Sending push to user ${userId}: ${title}`);
    return { sent: true };
  }

  async sendSms(userId: string, message: string) {
    this.logger.log(`Sending SMS to user ${userId}: ${message}`);
    return { sent: true };
  }
}
