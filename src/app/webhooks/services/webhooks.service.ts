import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createHmac, timingSafeEqual } from 'crypto';
import { InvoicesService } from '../../invoices/services/invoices.service';
import { LeadsService } from '../../leads/services/leads.service';
import { LeadDetectionService } from '../../leads/services/lead-detection.service';
import { NotificationsService } from '../../notifications/services/notifications.service';
import { IntegrationsService } from '../../integrations/services/integrations.service';
import {
  StripeInvoice,
  StripeSubscription,
  StripeCheckoutSession,
  XenditPayment,
  MidtransTransaction,
  InstagramWebhookPayload,
  WhatsAppWebhookPayload,
  TwitterWebhookPayload,
  FacebookWebhookPayload,
} from '../../../common/interfaces/webhook.interface';

@Injectable()
export class WebhooksService {
  private readonly logger = new Logger(WebhooksService.name);

  constructor(
    private configService: ConfigService,
    private invoicesService: InvoicesService,
    private leadsService: LeadsService,
    private leadDetectionService: LeadDetectionService,
    private notificationsService: NotificationsService,
    private integrationsService: IntegrationsService,
  ) {}

  async handleStripeWebhook(
    eventType: string,
    data: StripeInvoice | StripeSubscription | StripeCheckoutSession,
  ): Promise<void> {
    this.logger.log(`Processing Stripe webhook: ${eventType}`);

    switch (eventType) {
      case 'invoice.paid':
        await this.handleStripeInvoicePaid(data as StripeInvoice);
        break;
      case 'invoice.payment_failed':
        await this.handleStripePaymentFailed(data as StripeInvoice);
        break;
      case 'customer.subscription.created':
        await this.handleStripeSubscriptionCreated(data as StripeSubscription);
        break;
      case 'customer.subscription.updated':
        await this.handleStripeSubscriptionUpdated(data as StripeSubscription);
        break;
      case 'customer.subscription.deleted':
        await this.handleStripeSubscriptionDeleted(data as StripeSubscription);
        break;
      case 'checkout.session.completed':
        await this.handleStripeCheckoutCompleted(data as StripeCheckoutSession);
        break;
      case 'invoice.paid_out':
      case 'invoice.payment_action_required':
        this.logger.log(`Unhandled Stripe event: ${eventType}`);
        break;
      default:
        this.logger.warn(`Unknown Stripe event type: ${eventType}`);
    }
  }

  private async handleStripeInvoicePaid(invoice: StripeInvoice): Promise<void> {
    const userInvoice = await this.invoicesService.findByStripeInvoiceId(
      invoice.id,
    );

    if (userInvoice) {
      await this.invoicesService.markAsPaid(userInvoice.id, userInvoice.userId);
      await this.notificationsService.send(userInvoice.userId, {
        type: 'invoice_paid',
        userId: userInvoice.userId,
        data: {
          invoiceNumber: userInvoice.invoiceNumber,
          amount: invoice.amount_paid,
          status: invoice.status,
        },
      });
      this.logger.log(
        `Invoice ${userInvoice.invoiceNumber} marked as paid via Stripe`,
      );
    } else {
      this.logger.warn(`Invoice not found for Stripe ID: ${invoice.id}`);
    }
  }

  private async handleStripePaymentFailed(
    invoice: StripeInvoice,
  ): Promise<void> {
    const userInvoice = await this.invoicesService.findByStripeInvoiceId(
      invoice.id,
    );

    if (userInvoice) {
      await this.notificationsService.send(userInvoice.userId, {
        type: 'invoice_payment_failed',
        userId: userInvoice.userId,
        data: {
          invoiceNumber: userInvoice.invoiceNumber,
          status: invoice.status,
        },
      });
      this.logger.log(
        `Payment failed for invoice ${userInvoice.invoiceNumber}`,
      );
    }
  }

  private async handleStripeSubscriptionCreated(
    subscription: StripeSubscription,
  ): Promise<void> {
    const userId = subscription.metadata?.userId;
    if (userId) {
      await this.notificationsService.send(userId, {
        type: 'subscription_created',
        userId,
        data: {
          subscriptionId: subscription.id,
          status: subscription.status,
        },
      });
      this.logger.log(`Subscription created: ${subscription.id}`);
    }
  }

  private async handleStripeSubscriptionDeleted(
    subscription: StripeSubscription,
  ): Promise<void> {
    const userId = subscription.metadata?.userId;
    if (userId) {
      await this.notificationsService.send(userId, {
        type: 'subscription_deleted',
        userId,
        data: {
          subscriptionId: subscription.id,
        },
      });
      this.logger.log(`Subscription deleted: ${subscription.id}`);
    }
  }

  private async handleStripeSubscriptionUpdated(
    subscription: StripeSubscription,
  ): Promise<void> {
    const userId = subscription.metadata?.userId;
    if (userId) {
      await this.notificationsService.send(userId, {
        type: 'subscription_updated',
        userId,
        data: {
          subscriptionId: subscription.id,
          status: subscription.status,
          cancelAtPeriodEnd: subscription.cancel_at_period_end,
        },
      });
      this.logger.log(
        `Subscription updated: ${subscription.id}, status: ${subscription.status}`,
      );
    }
  }

  private async handleStripeCheckoutCompleted(
    session: StripeCheckoutSession,
  ): Promise<void> {
    const userId = session.metadata?.userId || session.customer_email;
    if (userId) {
      await this.notificationsService.send(userId, {
        type: 'checkout_completed',
        userId,
        data: {
          sessionId: session.id,
          subscriptionId: session.subscription,
          paymentStatus: session.payment_status,
        },
      });
      this.logger.log(
        `Checkout completed: ${session.id}, subscription: ${session.subscription}`,
      );
    }
  }

  async handleXenditWebhook(
    type: string,
    payment: XenditPayment,
  ): Promise<void> {
    this.logger.log(`Processing Xendit webhook: ${type}`);

    switch (type) {
      case 'payment.capture':
      case 'payment.paid':
        await this.handleXenditPaymentPaid(payment);
        break;
      case 'payment.failure':
      case 'payment.failed':
        await this.handleXenditPaymentFailed(payment);
        break;
      case 'payment.expiry':
      case 'payment.expired':
        await this.handleXenditPaymentExpired(payment);
        break;
      case 'payment.authorization':
        await this.handleXenditPaymentAuthorized(payment);
        break;
      case 'payment.pending':
        await this.handleXenditPaymentPending(payment);
        break;
      case 'refund.succeeded':
        await this.handleXenditRefundSucceeded(payment);
        break;
      case 'refund.failed':
        await this.handleXenditRefundFailed(payment);
        break;
      default:
        this.logger.warn(`Unknown Xendit event type: ${type}`);
    }
  }

  private async handleXenditPaymentPaid(payment: XenditPayment): Promise<void> {
    const invoice = await this.invoicesService.findByXenditExternalId(
      payment.external_id,
    );

    if (invoice) {
      await this.invoicesService.markAsPaid(invoice.id, invoice.userId);
      await this.notificationsService.send(invoice.userId, {
        type: 'invoice_paid',
        userId: invoice.userId,
        data: {
          invoiceNumber: invoice.invoiceNumber,
          amount: payment.amount,
          paymentId: payment.id,
        },
      });
      this.logger.log(
        `Invoice ${invoice.invoiceNumber} marked as paid via Xendit`,
      );
    } else {
      this.logger.warn(
        `Invoice not found for Xendit external ID: ${payment.external_id}`,
      );
    }
  }

  private async handleXenditPaymentFailed(
    payment: XenditPayment,
  ): Promise<void> {
    const invoice = await this.invoicesService.findByXenditExternalId(
      payment.external_id,
    );

    if (invoice) {
      await this.notificationsService.send(invoice.userId, {
        type: 'invoice_payment_failed',
        userId: invoice.userId,
        data: {
          invoiceNumber: invoice.invoiceNumber,
          paymentId: payment.id,
        },
      });
      this.logger.log(`Payment failed for invoice ${invoice.invoiceNumber}`);
    }
  }

  private async handleXenditPaymentExpired(
    payment: XenditPayment,
  ): Promise<void> {
    const invoice = await this.invoicesService.findByXenditExternalId(
      payment.external_id,
    );

    if (invoice) {
      await this.notificationsService.send(invoice.userId, {
        type: 'invoice_expired',
        userId: invoice.userId,
        data: {
          invoiceNumber: invoice.invoiceNumber,
        },
      });
      this.logger.log(`Payment expired for invoice ${invoice.invoiceNumber}`);
    }
  }

  private async handleXenditPaymentPending(
    payment: XenditPayment,
  ): Promise<void> {
    const invoice = await this.invoicesService.findByXenditExternalId(
      payment.external_id,
    );

    if (invoice) {
      await this.notificationsService.send(invoice.userId, {
        type: 'invoice_pending',
        userId: invoice.userId,
        data: {
          invoiceNumber: invoice.invoiceNumber,
          paymentId: payment.id,
        },
      });
      this.logger.log(`Payment pending for invoice ${invoice.invoiceNumber}`);
    }
  }

  private async handleXenditPaymentAuthorized(
    payment: XenditPayment,
  ): Promise<void> {
    const invoice = await this.invoicesService.findByXenditExternalId(
      payment.external_id,
    );

    if (invoice) {
      await this.notificationsService.send(invoice.userId, {
        type: 'invoice_authorized',
        userId: invoice.userId,
        data: {
          invoiceNumber: invoice.invoiceNumber,
          paymentId: payment.id,
        },
      });
      this.logger.log(
        `Payment authorized for invoice ${invoice.invoiceNumber}`,
      );
    }
  }

  private async handleXenditRefundSucceeded(
    payment: XenditPayment,
  ): Promise<void> {
    const invoice = await this.invoicesService.findByXenditExternalId(
      payment.external_id,
    );

    if (invoice) {
      await this.notificationsService.send(invoice.userId, {
        type: 'invoice_refunded',
        userId: invoice.userId,
        data: {
          invoiceNumber: invoice.invoiceNumber,
          paymentId: payment.id,
          amount: payment.amount,
        },
      });
      this.logger.log(`Refund succeeded for invoice ${invoice.invoiceNumber}`);
    }
  }

  private async handleXenditRefundFailed(
    payment: XenditPayment,
  ): Promise<void> {
    const invoice = await this.invoicesService.findByXenditExternalId(
      payment.external_id,
    );

    if (invoice) {
      await this.notificationsService.send(invoice.userId, {
        type: 'invoice_refund_failed',
        userId: invoice.userId,
        data: {
          invoiceNumber: invoice.invoiceNumber,
          paymentId: payment.id,
        },
      });
      this.logger.log(`Refund failed for invoice ${invoice.invoiceNumber}`);
    }
  }

  async handleMidtransWebhook(transaction: MidtransTransaction): Promise<void> {
    const { order_id, transaction_status, gross_amount } = transaction;
    this.logger.log(
      `Processing Midtrans webhook: ${order_id} - ${transaction_status}`,
    );

    switch (transaction_status) {
      case 'capture':
      case 'settlement':
        await this.handleMidtransPaymentPaid(order_id, gross_amount);
        break;
      case 'deny':
        await this.handleMidtransPaymentFailed(order_id);
        break;
      case 'expire':
        await this.handleMidtransPaymentExpired(order_id);
        break;
      case 'pending':
        await this.handleMidtransPaymentPending(order_id);
        break;
      case 'cancel':
        await this.handleMidtransPaymentCancelled(order_id);
        break;
      case 'refund':
      case 'partial_refund':
        await this.handleMidtransPaymentRefunded(order_id, gross_amount);
        break;
      default:
        this.logger.warn(
          `Unknown Midtrans transaction status: ${transaction_status}`,
        );
    }
  }

  private async handleMidtransPaymentPaid(
    orderId: string,
    amount: string,
  ): Promise<void> {
    const invoice = await this.invoicesService.findByMidtransOrderId(orderId);

    if (invoice) {
      await this.invoicesService.markAsPaid(invoice.id, invoice.userId);
      await this.notificationsService.send(invoice.userId, {
        type: 'invoice_paid',
        userId: invoice.userId,
        data: {
          invoiceNumber: invoice.invoiceNumber,
          amount: parseFloat(amount),
          orderId,
        },
      });
      this.logger.log(
        `Invoice ${invoice.invoiceNumber} marked as paid via Midtrans`,
      );
    } else {
      this.logger.warn(`Invoice not found for Midtrans order ID: ${orderId}`);
    }
  }

  private async handleMidtransPaymentFailed(orderId: string): Promise<void> {
    const invoice = await this.invoicesService.findByMidtransOrderId(orderId);

    if (invoice) {
      await this.notificationsService.send(invoice.userId, {
        type: 'invoice_payment_failed',
        userId: invoice.userId,
        data: {
          invoiceNumber: invoice.invoiceNumber,
          orderId,
        },
      });
      this.logger.log(`Payment denied for invoice ${invoice.invoiceNumber}`);
    }
  }

  private async handleMidtransPaymentExpired(orderId: string): Promise<void> {
    const invoice = await this.invoicesService.findByMidtransOrderId(orderId);

    if (invoice) {
      await this.notificationsService.send(invoice.userId, {
        type: 'invoice_expired',
        userId: invoice.userId,
        data: {
          invoiceNumber: invoice.invoiceNumber,
        },
      });
      this.logger.log(`Payment expired for invoice ${invoice.invoiceNumber}`);
    }
  }

  private async handleMidtransPaymentPending(orderId: string): Promise<void> {
    const invoice = await this.invoicesService.findByMidtransOrderId(orderId);

    if (invoice) {
      await this.notificationsService.send(invoice.userId, {
        type: 'invoice_pending',
        userId: invoice.userId,
        data: {
          invoiceNumber: invoice.invoiceNumber,
        },
      });
      this.logger.log(`Payment pending for invoice ${invoice.invoiceNumber}`);
    }
  }

  private async handleMidtransPaymentCancelled(orderId: string): Promise<void> {
    const invoice = await this.invoicesService.findByMidtransOrderId(orderId);

    if (invoice) {
      await this.notificationsService.send(invoice.userId, {
        type: 'invoice_cancelled',
        userId: invoice.userId,
        data: {
          invoiceNumber: invoice.invoiceNumber,
        },
      });
      this.logger.log(`Payment cancelled for invoice ${invoice.invoiceNumber}`);
    }
  }

  private async handleMidtransPaymentRefunded(
    orderId: string,
    amount: string,
  ): Promise<void> {
    const invoice = await this.invoicesService.findByMidtransOrderId(orderId);

    if (invoice) {
      await this.notificationsService.send(invoice.userId, {
        type: 'invoice_refunded',
        userId: invoice.userId,
        data: {
          invoiceNumber: invoice.invoiceNumber,
          amount: parseFloat(amount),
          orderId,
        },
      });
      this.logger.log(`Payment refunded for invoice ${invoice.invoiceNumber}`);
    }
  }

  async handleInstagramWebhook(
    payload: InstagramWebhookPayload,
  ): Promise<void> {
    this.logger.log('Processing Instagram webhook');

    for (const entry of payload.entry || []) {
      const instagramAccountId = entry.id;

      for (const messagingEvent of entry.messaging || []) {
        const senderId = messagingEvent.sender?.id;
        const messageId = messagingEvent.message?.mid;
        const messageText = messagingEvent.message?.text;
        const postback = messagingEvent.postback;
        const attachments = messagingEvent.message?.attachments;

        if (postback && senderId) {
          await this.processInstagramPostback(
            instagramAccountId,
            senderId,
            postback,
          );
          continue;
        }

        if (!messageText && (!attachments || attachments.length === 0)) {
          continue;
        }

        if (senderId && messageId) {
          await this.createLeadFromInstagramMessage(
            instagramAccountId,
            senderId,
            messageId,
            messageText,
            attachments,
          );
        }
      }
    }
  }

  private async processInstagramPostback(
    instagramAccountId: string,
    senderId: string,
    postback: { mid: string; title: string; payload?: string },
  ): Promise<void> {
    const integration = await this.integrationsService.findByPlatformUserId(
      'instagram',
      instagramAccountId,
    );

    if (!integration) {
      this.logger.warn(
        `No integration found for Instagram account: ${instagramAccountId}`,
      );
      return;
    }

    const messageText = `Postback: ${postback.title} (${postback.payload || 'no payload'})`;
    const analysis = await this.leadDetectionService.processMessage(
      'instagram',
      messageText,
      { id: senderId },
    );

    this.logger.log(`Instagram postback from ${senderId}: ${postback.title}`);

    if (!analysis.isSpam) {
      await this.leadsService.create({
        userId: integration.userId,
        platform: 'instagram',
        platformMessageId: postback.mid,
        authorName: senderId,
        authorUsername: senderId,
        message: messageText,
        intent: analysis.intent,
        confidenceScore: analysis.confidence,
        extractedData: analysis.extractedData,
      });

      await this.notificationsService.send(integration.userId, {
        type: 'new_lead',
        userId: integration.userId,
        data: {
          platform: 'instagram',
          senderId,
          message: messageText,
          intent: analysis.intent,
          confidence: analysis.confidence,
        },
      });
    }
  }

  private async createLeadFromInstagramMessage(
    instagramAccountId: string,
    senderId: string,
    messageId: string,
    messageText?: string,
    attachments?: Array<{ type: string; payload: { url?: string } }>,
  ): Promise<void> {
    const integration = await this.integrationsService.findByPlatformUserId(
      'instagram',
      instagramAccountId,
    );

    if (!integration) {
      this.logger.warn(
        `No integration found for Instagram account: ${instagramAccountId}`,
      );
      return;
    }

    let processedMessage = messageText || '';
    const creds = integration.credentials as Record<string, any> | null;
    const senderUsername = creds?.instagramUsername || senderId;

    if (attachments && attachments.length > 0) {
      const attachmentInfo = attachments
        .map((a) => `[${a.type}: ${a.payload?.url || 'no url'}]`)
        .join(', ');
      processedMessage = messageText
        ? `${messageText} ${attachmentInfo}`
        : attachmentInfo;
    }

    const analysis = await this.leadDetectionService.processMessage(
      'instagram',
      processedMessage,
      { id: senderId, username: senderUsername },
    );

    this.logger.log(
      `Instagram lead detected: ${senderId}, intent: ${analysis.intent}, confidence: ${analysis.confidence}`,
    );

    if (!analysis.isSpam) {
      const lead = await this.leadsService.create({
        userId: integration.userId,
        platform: 'instagram',
        platformMessageId: messageId,
        authorName: senderUsername,
        authorUsername: senderUsername,
        message: processedMessage,
        intent: analysis.intent,
        confidenceScore: analysis.confidence,
        extractedData: analysis.extractedData,
      });

      await this.notificationsService.send(integration.userId, {
        type: 'new_lead',
        userId: integration.userId,
        data: {
          platform: 'instagram',
          leadId: lead.id,
          senderId,
          message: processedMessage,
          intent: analysis.intent,
          confidence: analysis.confidence,
        },
      });
    }
  }

  async handleFacebookWebhook(payload: FacebookWebhookPayload): Promise<void> {
    this.logger.log('Processing Facebook Messenger webhook');

    for (const entry of payload.entry || []) {
      const pageId = entry.id;

      for (const messagingEvent of entry.messaging || []) {
        const senderId = messagingEvent.sender?.id;
        const messageId = messagingEvent.message?.mid;
        const messageText = messagingEvent.message?.text;
        const postback = messagingEvent.postback;
        const attachments = messagingEvent.message?.attachments;

        if (postback && senderId) {
          await this.processFacebookPostback(pageId, senderId, postback);
          continue;
        }

        if (!messageText && (!attachments || attachments.length === 0)) {
          continue;
        }

        if (senderId && messageId) {
          await this.createLeadFromFacebookMessage(
            pageId,
            senderId,
            messageId,
            messageText,
            attachments,
          );
        }
      }
    }
  }

  private async processFacebookPostback(
    pageId: string,
    senderId: string,
    postback: { mid: string; title: string; payload?: string },
  ): Promise<void> {
    const integration = await this.integrationsService.findByPlatformUserId(
      'facebook',
      pageId,
    );

    if (!integration) {
      this.logger.warn(`No integration found for Facebook page: ${pageId}`);
      return;
    }

    const messageText = `Postback: ${postback.title} (${postback.payload || 'no payload'})`;
    const analysis = await this.leadDetectionService.processMessage(
      'facebook',
      messageText,
      { id: senderId },
    );

    this.logger.log(`Facebook postback from ${senderId}: ${postback.title}`);

    if (!analysis.isSpam) {
      await this.leadsService.create({
        userId: integration.userId,
        platform: 'facebook',
        platformMessageId: postback.mid,
        authorName: senderId,
        message: messageText,
        intent: analysis.intent,
        confidenceScore: analysis.confidence,
        extractedData: analysis.extractedData,
      });

      await this.notificationsService.send(integration.userId, {
        type: 'new_lead',
        userId: integration.userId,
        data: {
          platform: 'facebook',
          senderId,
          message: messageText,
          intent: analysis.intent,
          confidence: analysis.confidence,
        },
      });
    }
  }

  private async createLeadFromFacebookMessage(
    pageId: string,
    senderId: string,
    messageId: string,
    messageText?: string,
    attachments?: Array<{
      type: string;
      payload: { url?: string; sticker_id?: string };
    }>,
  ): Promise<void> {
    const integration = await this.integrationsService.findByPlatformUserId(
      'facebook',
      pageId,
    );

    if (!integration) {
      this.logger.warn(`No integration found for Facebook page: ${pageId}`);
      return;
    }

    let processedMessage = messageText || '';
    const creds = integration.credentials as Record<string, any> | null;
    const senderUsername = creds?.facebookUserName || senderId;

    if (attachments && attachments.length > 0) {
      const attachmentInfo = attachments
        .map((a) => {
          if (a.type === 'image')
            return `[Image: ${a.payload?.url || 'no url'}]`;
          if (a.type === 'video')
            return `[Video: ${a.payload?.url || 'no url'}]`;
          if (a.type === 'audio') return '[Audio]';
          if (a.type === 'file') return `[File: ${a.payload?.url || 'no url'}]`;
          if (a.type === 'fallback') return '[Link preview]';
          if (a.type === 'sticker')
            return `[Sticker: ${a.payload?.sticker_id}]`;
          return `[${a.type}]`;
        })
        .join(', ');
      processedMessage = messageText
        ? `${messageText} ${attachmentInfo}`
        : attachmentInfo;
    }

    const analysis = await this.leadDetectionService.processMessage(
      'facebook',
      processedMessage,
      { id: senderId, username: senderUsername },
    );

    this.logger.log(
      `Facebook Messenger lead detected: ${senderId}, intent: ${analysis.intent}, confidence: ${analysis.confidence}`,
    );

    if (!analysis.isSpam) {
      const lead = await this.leadsService.create({
        userId: integration.userId,
        platform: 'facebook',
        platformMessageId: messageId,
        authorName: senderUsername,
        authorUsername: senderUsername,
        message: processedMessage,
        intent: analysis.intent,
        confidenceScore: analysis.confidence,
        extractedData: analysis.extractedData,
      });

      await this.notificationsService.send(integration.userId, {
        type: 'new_lead',
        userId: integration.userId,
        data: {
          platform: 'facebook',
          leadId: lead.id,
          senderId,
          message: processedMessage,
          intent: analysis.intent,
          confidence: analysis.confidence,
        },
      });
    }
  }

  async handleWhatsAppWebhook(payload: WhatsAppWebhookPayload): Promise<void> {
    this.logger.log('Processing WhatsApp webhook');

    for (const entry of payload.entry || []) {
      for (const change of entry.changes || []) {
        const messages = change.value?.messages;
        if (!messages) continue;

        for (const message of messages) {
          const messageText = message.text?.body;
          const from = message.from;
          const messageId = message.id;

          if (messageText && from) {
            const analysis = await this.leadDetectionService.processMessage(
              'whatsapp',
              messageText,
              { id: from },
            );

            this.logger.log(
              `WhatsApp lead detected: ${from}, intent: ${analysis.intent}, confidence: ${analysis.confidence}`,
            );

            if (!analysis.isSpam) {
              await this.notificationsService.send('system', {
                type: 'new_lead',
                userId: 'system',
                data: {
                  platform: 'whatsapp',
                  senderId: from,
                  messageId,
                  message: messageText,
                  intent: analysis.intent,
                  confidence: analysis.confidence,
                },
              });
            }
          }
        }
      }
    }
  }

  async handleTwitterWebhook(payload: TwitterWebhookPayload): Promise<void> {
    this.logger.log('Processing Twitter webhook');

    for (const tweet of payload.tweet_create_events || []) {
      const tweetText = tweet.text;
      const tweetId = tweet.id_str;
      const user = tweet.user;

      if (tweetText && user) {
        const analysis = await this.leadDetectionService.processMessage(
          'twitter',
          tweetText,
          {
            id: user.id_str,
            username: user.screen_name,
            name: user.screen_name,
          },
        );

        this.logger.log(
          `Twitter lead detected: ${user.screen_name}, intent: ${analysis.intent}, confidence: ${analysis.confidence}`,
        );

        if (!analysis.isSpam) {
          await this.notificationsService.send('system', {
            type: 'new_lead',
            userId: 'system',
            data: {
              platform: 'twitter',
              tweetId,
              username: user.screen_name,
              message: tweetText,
              intent: analysis.intent,
              confidence: analysis.confidence,
            },
          });
        }
      }
    }
  }

  verifyStripeSignature(payload: string, signature: string): boolean {
    const webhookSecret = this.configService.get<string>(
      'STRIPE_WEBHOOK_SECRET',
    );
    if (!webhookSecret) {
      this.logger.warn('Stripe webhook secret not configured');
      return false;
    }

    if (!signature) {
      this.logger.warn('Stripe signature missing');
      return false;
    }

    try {
      const elements = signature.split(',');
      let timestamp = '';
      const signatures: string[] = [];

      for (const element of elements) {
        const [key, value] = element.split('=');
        if (key === 't') {
          timestamp = value;
        } else if (key.startsWith('v1')) {
          signatures.push(value);
        }
      }

      if (!timestamp || signatures.length === 0) {
        this.logger.warn('Stripe signature format invalid');
        return false;
      }

      const signedPayload = `${timestamp}.${payload}`;
      const expectedSignature = createHmac('sha256', webhookSecret)
        .update(signedPayload)
        .digest('hex');

      for (const sig of signatures) {
        if (timingSafeEqual(Buffer.from(sig), Buffer.from(expectedSignature))) {
          return true;
        }
      }

      this.logger.warn('Stripe signature does not match');
      return false;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error';
      this.logger.error(
        `Stripe signature verification failed: ${errorMessage}`,
      );
      return false;
    }
  }

  verifyXenditSignature(payload: string, signature: string): boolean {
    const webhookSecret = this.configService.get<string>(
      'XENDIT_WEBHOOK_SECRET',
    );
    if (!webhookSecret) {
      this.logger.warn('Xendit webhook secret not configured');
      return false;
    }

    if (!signature) {
      this.logger.warn('Xendit signature missing');
      return false;
    }

    try {
      const computedSignature = createHmac('sha256', webhookSecret)
        .update(payload)
        .digest('hex');
      return timingSafeEqual(
        Buffer.from(signature),
        Buffer.from(computedSignature),
      );
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error';
      this.logger.error(
        `Xendit signature verification failed: ${errorMessage}`,
      );
      return false;
    }
  }

  verifyMidtransSignature(payload: string, signature: string): boolean {
    const serverKey = this.configService.get<string>('MIDTRANS_SERVER_KEY');
    if (!serverKey) {
      this.logger.warn('Midtrans server key not configured');
      return false;
    }

    if (!signature) {
      this.logger.warn('Midtrans signature missing');
      return false;
    }

    try {
      interface MidtransPayload {
        order_id: string;
        status_code: string;
        gross_amount: string;
      }
      const parsedBody = JSON.parse(payload) as MidtransPayload;
      const { order_id, status_code, gross_amount } = parsedBody;
      const signatureData = `${order_id}${status_code}${gross_amount}${serverKey}`;
      const computedSignature = createHmac('sha512', serverKey)
        .update(signatureData)
        .digest('hex');
      return timingSafeEqual(
        Buffer.from(signature),
        Buffer.from(computedSignature),
      );
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error';
      this.logger.error(
        `Midtrans signature verification failed: ${errorMessage}`,
      );
      return false;
    }
  }

  verifyFacebookWebhookToken(verifyToken: string): boolean {
    const expectedToken = this.configService.get<string>(
      'FACEBOOK_WEBHOOK_VERIFY_TOKEN',
    );
    if (!expectedToken) {
      this.logger.warn('Facebook webhook verify token not configured');
      return false;
    }
    return verifyToken === expectedToken;
  }

  verifyInstagramWebhookToken(verifyToken: string): boolean {
    const expectedToken = this.configService.get<string>(
      'INSTAGRAM_WEBHOOK_VERIFY_TOKEN',
    );
    if (!expectedToken) {
      this.logger.warn('Instagram webhook verify token not configured');
      return false;
    }
    return verifyToken === expectedToken;
  }

  getFacebookWebhookVerifyToken(): string {
    return (
      this.configService.get<string>('FACEBOOK_WEBHOOK_VERIFY_TOKEN') || ''
    );
  }

  getInstagramWebhookVerifyToken(): string {
    return (
      this.configService.get<string>('INSTAGRAM_WEBHOOK_VERIFY_TOKEN') || ''
    );
  }
}
