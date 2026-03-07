import {
  Controller,
  Post,
  Body,
  Headers,
  Req,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import type { Request } from 'express';

@Controller('webhooks')
export class WebhooksController {
  @Post('stripe')
  @HttpCode(HttpStatus.OK)
  async handleStripeWebhook(
    @Req() req: Request,
    @Headers('stripe-signature') signature: string,
    @Body() body: any,
  ) {
    const event = body;

    switch (event.type) {
      case 'invoice.paid':
        await this.handleInvoicePaid(event.data.object);
        break;
      case 'invoice.payment_failed':
        await this.handlePaymentFailed(event.data.object);
        break;
      case 'customer.subscription.created':
        await this.handleSubscriptionCreated(event.data.object);
        break;
      case 'customer.subscription.deleted':
        await this.handleSubscriptionDeleted(event.data.object);
        break;
    }

    return { received: true };
  }

  @Post('xendit')
  @HttpCode(HttpStatus.OK)
  async handleXenditWebhook(@Body() body: any) {
    switch (body.type) {
      case 'payment.paid':
        await this.handlePaymentPaid(body);
        break;
      case 'payment.failed':
        await this.handlePaymentFailed(body);
        break;
      case 'payment.expired':
        await this.handlePaymentExpired(body);
        break;
    }

    return { received: true };
  }

  @Post('midtrans')
  @HttpCode(HttpStatus.OK)
  async handleMidtransWebhook(@Body() body: any) {
    const { transaction_status, order_id } = body;

    switch (transaction_status) {
      case 'capture':
      case 'settlement':
        await this.handlePaymentPaid(body);
        break;
      case 'deny':
      case 'expire':
        await this.handlePaymentFailed(body);
        break;
      case 'pending':
        await this.handlePaymentPending(body);
        break;
    }

    return { received: true };
  }

  @Post('social/instagram')
  @HttpCode(HttpStatus.OK)
  async handleInstagramWebhook(@Body() payload: any) {
    for (const entry of payload.entry || []) {
      for (const message of entry.messaging || []) {
        await this.processSocialMessage('instagram', message);
      }
    }
    return { success: true };
  }

  @Post('social/whatsapp')
  @HttpCode(HttpStatus.OK)
  async handleWhatsAppWebhook(@Body() payload: any) {
    for (const entry of payload.entry || []) {
      for (const change of entry.changes || []) {
        const message = change.value?.messages?.[0];
        if (message) {
          await this.processSocialMessage('whatsapp', message);
        }
      }
    }
    return { success: true };
  }

  @Post('social/twitter')
  @HttpCode(HttpStatus.OK)
  async handleTwitterWebhook(@Body() payload: any) {
    for (const tweet of payload.tweet_create_events || []) {
      await this.processTwitterMessage(tweet);
    }
    return { success: true };
  }

  private async handleInvoicePaid(invoice: any) {
    console.log('Invoice paid:', invoice.id);
  }

  private async handlePaymentFailed(data: any) {
    console.log('Payment failed:', data.id || data.order_id);
  }

  private async handlePaymentPaid(data: any) {
    console.log('Payment paid:', data.id || data.order_id);
  }

  private async handlePaymentExpired(data: any) {
    console.log('Payment expired:', data.id || data.order_id);
  }

  private async handlePaymentPending(data: any) {
    console.log('Payment pending:', data.id || data.order_id);
  }

  private async handleSubscriptionCreated(subscription: any) {
    console.log('Subscription created:', subscription.id);
  }

  private async handleSubscriptionDeleted(subscription: any) {
    console.log('Subscription deleted:', subscription.id);
  }

  private async processSocialMessage(platform: string, message: any) {
    console.log(`Processing ${platform} message:`, message);
  }

  private async processTwitterMessage(tweet: any) {
    console.log('Processing tweet:', tweet.id_str);
  }
}
