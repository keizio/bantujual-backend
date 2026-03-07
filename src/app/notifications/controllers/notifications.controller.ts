import { Controller, Post, Body, Request, UseGuards } from '@nestjs/common';
import { NotificationsService } from '../services/notifications.service';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';

@Controller('notifications')
@UseGuards(JwtAuthGuard)
export class NotificationsController {
  constructor(private readonly notificationsService: NotificationsService) {}

  @Post('send')
  async send(
    @Request() req: any,
    @Body() body: { type: string; data?: Record<string, any> },
  ) {
    return this.notificationsService.send(req.user.id, {
      type: body.type,
      userId: req.user.id,
      data: body.data,
    });
  }

  @Post('email')
  async sendEmail(
    @Request() req: any,
    @Body() body: { subject: string; body: string },
  ) {
    return this.notificationsService.sendEmail(
      req.user.id,
      body.subject,
      body.body,
    );
  }

  @Post('push')
  async sendPush(
    @Request() req: any,
    @Body() body: { title: string; body: string },
  ) {
    return this.notificationsService.sendPush(
      req.user.id,
      body.title,
      body.body,
    );
  }

  @Post('sms')
  async sendSms(@Request() req: any, @Body() body: { message: string }) {
    return this.notificationsService.sendSms(req.user.id, body.message);
  }
}
