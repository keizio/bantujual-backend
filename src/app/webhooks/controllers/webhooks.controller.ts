import {
  Controller,
  Post,
  Body,
  Headers,
  HttpCode,
  HttpStatus,
  Logger,
  UnauthorizedException,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiHeaders,
} from '@nestjs/swagger';
import { WebhooksService } from '../services/webhooks.service';
import {
  StripeInvoice,
  StripeSubscription,
  StripeCheckoutSession,
  XenditPayment,
  MidtransTransaction,
  InstagramWebhookPayload,
  WhatsAppWebhookPayload,
  TwitterWebhookPayload,
} from '../../../common/interfaces/webhook.interface';

interface StripeWebhookBody {
  type: string;
  data: {
    object: StripeInvoice | StripeSubscription | StripeCheckoutSession;
  };
}

interface XenditWebhookBody extends XenditPayment {
  type: string;
}

@ApiTags('Webhooks')
@Controller('webhooks')
export class WebhooksController {
  private readonly logger = new Logger(WebhooksController.name);

  constructor(private readonly webhooksService: WebhooksService) {}

  @Post('stripe')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Handle Stripe webhook events' })
  @ApiResponse({ status: 200, description: 'Webhook processed' })
  @ApiHeaders([{ name: 'stripe-signature', description: 'Stripe signature' }])
  async handleStripeWebhook(
    @Headers('stripe-signature') signature: string,
    @Body() body: unknown,
  ) {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
    const parsedBody =
      typeof body === 'string' ? JSON.parse(body) : (body as StripeWebhookBody);
    const payload = JSON.stringify(parsedBody);
    const isValid = this.webhooksService.verifyStripeSignature(
      payload,
      signature,
    );

    if (!isValid) {
      this.logger.warn('Invalid Stripe webhook signature');
      throw new UnauthorizedException('Invalid Stripe signature');
    }

    const event = parsedBody as StripeWebhookBody;
    await this.webhooksService.handleStripeWebhook(
      event.type,
      event.data.object,
    );

    return { received: true };
  }

  @Post('xendit')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Handle Xendit webhook events' })
  @ApiResponse({ status: 200, description: 'Webhook processed' })
  async handleXenditWebhook(
    @Headers('x-callback-token') callbackToken: string,
    @Body() body: unknown,
  ) {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
    const parsedBody =
      typeof body === 'string' ? JSON.parse(body) : (body as XenditWebhookBody);
    const payload = JSON.stringify(parsedBody);
    const isValid = this.webhooksService.verifyXenditSignature(
      payload,
      callbackToken,
    );

    if (!isValid) {
      this.logger.warn('Invalid Xendit webhook signature');
      throw new UnauthorizedException('Invalid Xendit signature');
    }

    const webhookBody = parsedBody as XenditWebhookBody;
    await this.webhooksService.handleXenditWebhook(
      webhookBody.type,
      webhookBody,
    );

    return { received: true };
  }

  @Post('midtrans')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Handle Midtrans webhook events' })
  @ApiResponse({ status: 200, description: 'Webhook processed' })
  async handleMidtransWebhook(
    @Headers('x-midtrans-signature') signature: string,
    @Body() body: unknown,
  ) {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
    const parsedBody =
      typeof body === 'string'
        ? JSON.parse(body)
        : (body as MidtransTransaction);
    const payload = JSON.stringify(parsedBody);
    const isValid = this.webhooksService.verifyMidtransSignature(
      payload,
      signature,
    );

    if (!isValid) {
      this.logger.warn('Invalid Midtrans webhook signature');
      throw new UnauthorizedException('Invalid Midtrans signature');
    }

    const webhookBody = parsedBody as MidtransTransaction;
    await this.webhooksService.handleMidtransWebhook(webhookBody);

    return { received: true };
  }

  @Post('social/instagram')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Handle Instagram webhook events' })
  @ApiResponse({ status: 200, description: 'Webhook processed' })
  async handleInstagramWebhook(@Body() payload: any) {
    const webhookPayload = payload as InstagramWebhookPayload;
    await this.webhooksService.handleInstagramWebhook(webhookPayload);
    return { success: true };
  }

  @Post('social/whatsapp')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Handle WhatsApp webhook events' })
  @ApiResponse({ status: 200, description: 'Webhook processed' })
  async handleWhatsAppWebhook(@Body() payload: any) {
    const webhookPayload = payload as WhatsAppWebhookPayload;
    await this.webhooksService.handleWhatsAppWebhook(webhookPayload);
    return { success: true };
  }

  @Post('social/twitter')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Handle Twitter webhook events' })
  @ApiResponse({ status: 200, description: 'Webhook processed' })
  async handleTwitterWebhook(@Body() payload: any) {
    const webhookPayload = payload as TwitterWebhookPayload;
    await this.webhooksService.handleTwitterWebhook(webhookPayload);
    return { success: true };
  }

  @Post('social/facebook')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Handle Facebook webhook events' })
  @ApiResponse({ status: 200, description: 'Webhook processed' })
  handleFacebookWebhook(@Body() payload: unknown) {
    this.logger.log('Facebook webhook received:', JSON.stringify(payload));
    return { success: true };
  }

  @Post('social/tiktok')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Handle TikTok webhook events' })
  @ApiResponse({ status: 200, description: 'Webhook processed' })
  handleTikTokWebhook(@Body() payload: unknown) {
    this.logger.log('TikTok webhook received:', JSON.stringify(payload));
    return { success: true };
  }
}
