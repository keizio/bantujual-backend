export interface StripeInvoice {
  id: string;
  customer_email?: string;
  amount_paid: number;
  status: string;
  subscription?: string;
  metadata?: Record<string, string>;
}

export interface StripeSubscription {
  id: string;
  customer: string;
  status: string;
  current_period_end?: number;
  cancel_at_period_end?: boolean;
  metadata?: Record<string, string>;
}

export interface StripeCheckoutSession {
  id: string;
  object: string;
  customer?: string;
  customer_email?: string;
  subscription?: string;
  payment_status: string;
  status: string;
  metadata?: Record<string, string>;
}

export interface XenditPayment {
  id: string;
  external_id: string;
  amount: number;
  status: string;
  payment_type?: string;
  reference_id?: string;
}

export interface XenditRefund {
  id: string;
  payment_id: string;
  amount: number;
  status: string;
  reason?: string;
  reference_id?: string;
}

export interface MidtransTransaction {
  order_id: string;
  transaction_status: string;
  gross_amount: string;
}

export interface InstagramMessaging {
  sender: { id: string };
  recipient?: { id: string };
  message?: { text: string; mid: string };
}

export interface InstagramWebhookEntry {
  id: string;
  messaging: InstagramMessaging[];
}

export interface InstagramWebhookPayload {
  object: string;
  entry: InstagramWebhookEntry[];
}

export interface WhatsAppMessage {
  from: string;
  id: string;
  type: string;
  text?: { body: string };
}

export interface WhatsAppChange {
  value: {
    messages?: Array<{
      from: string;
      id: string;
      type: string;
      text?: { body: string };
    }>;
  };
}

export interface WhatsAppWebhookEntry {
  changes: WhatsAppChange[];
}

export interface WhatsAppWebhookPayload {
  object: string;
  entry: WhatsAppWebhookEntry[];
}

export interface TwitterTweet {
  id_str: string;
  text: string;
  user: {
    id_str: string;
    screen_name: string;
  };
  entities?: {
    mentions: Array<{ id_str: string; screen_name: string }>;
  };
}

export interface TwitterWebhookPayload {
  tweet_create_events?: TwitterTweet[];
}
