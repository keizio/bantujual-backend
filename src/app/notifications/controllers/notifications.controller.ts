import { Controller, Post, Body, UseGuards } from '@nestjs/common';
import { NotificationsService } from '../services/notifications.service';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { Auth } from '../../../common/decorators/auth.decorator';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiBody,
} from '@nestjs/swagger';
import type { IAuthenticatedRequest } from 'src/common/interfaces/auth-request.interface';

@ApiTags('Notifications')
@ApiBearerAuth('JWT-auth')
@Controller('notifications')
@UseGuards(JwtAuthGuard)
export class NotificationsController {
  constructor(private readonly notificationsService: NotificationsService) {}

  @Post('send')
  @ApiOperation({ summary: 'Send a notification' })
  @ApiResponse({ status: 201, description: 'Notification sent' })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        type: { type: 'string', example: 'invoice_created' },
        data: { type: 'object', example: {} },
      },
    },
  })
  async send(
    @Auth() req: IAuthenticatedRequest,
    @Body() body: { type: string; data?: Record<string, any> },
  ) {
    return this.notificationsService.send(req.user.id, {
      type: body.type,
      userId: req.user.id,
      data: body.data,
    });
  }

  @Post('email')
  @ApiOperation({ summary: 'Send an email notification' })
  @ApiResponse({ status: 201, description: 'Email sent' })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        subject: { type: 'string', example: 'Invoice Created' },
        body: { type: 'string', example: 'Your invoice has been created' },
      },
    },
  })
  async sendEmail(
    @Auth() req: IAuthenticatedRequest,
    @Body() body: { subject: string; body: string },
  ) {
    return this.notificationsService.sendEmail(
      req.user.id,
      body.subject,
      body.body,
    );
  }

  @Post('push')
  @ApiOperation({ summary: 'Send a push notification' })
  @ApiResponse({ status: 201, description: 'Push notification sent' })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        title: { type: 'string', example: 'New Lead' },
        body: { type: 'string', example: 'You have a new lead!' },
      },
    },
  })
  async sendPush(
    @Auth() req: IAuthenticatedRequest,
    @Body() body: { title: string; body: string },
  ) {
    return this.notificationsService.sendPush(
      req.user.id,
      body.title,
      body.body,
    );
  }

  @Post('sms')
  @ApiOperation({ summary: 'Send an SMS notification' })
  @ApiResponse({ status: 201, description: 'SMS sent' })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        message: { type: 'string', example: 'Your invoice is due soon' },
      },
    },
  })
  async sendSms(
    @Auth() req: IAuthenticatedRequest,
    @Body() body: { message: string },
  ) {
    return this.notificationsService.sendSms(req.user.id, body.message);
  }
}
