# Billing Module Documentation

The Billing module manages subscription plans, payment methods, and subscription lifecycle for users. It integrates with external payment providers (Xendit, Midtrans) through the Payment Client API.

---

## Overview

The billing module provides:

- Subscription plan management
- User subscription lifecycle (create, update, cancel, pause, resume)
- Payment method management
- Integration with Xendit and Midtrans payment providers
- Webhook handling for payment events

---

## Endpoints

All endpoints except `/billing/plans` require JWT authentication.

### Plans

| Method | Endpoint         | Description                      |
| ------ | ---------------- | -------------------------------- |
| GET    | `/billing/plans` | Get available subscription plans |

### Subscription

| Method | Endpoint                           | Description                     |
| ------ | ---------------------------------- | ------------------------------- |
| GET    | `/billing/subscription`            | Get current user's subscription |
| POST   | `/billing/subscription`            | Create or change subscription   |
| POST   | `/billing/subscription/cancel`     | Cancel subscription             |
| POST   | `/billing/subscription/reactivate` | Reactivate subscription         |

### Payment Subscription (Xendit/Midtrans)

| Method | Endpoint                               | Description                              |
| ------ | -------------------------------------- | ---------------------------------------- |
| POST   | `/billing/subscription/payment`        | Create subscription via payment provider |
| POST   | `/billing/subscription/payment/cancel` | Cancel payment subscription              |
| POST   | `/billing/subscription/payment/pause`  | Pause payment subscription               |
| POST   | `/billing/subscription/payment/resume` | Resume payment subscription              |
| POST   | `/billing/subscription/payment-link`   | Create payment link for subscription     |

### Payment Methods

| Method | Endpoint                               | Description                      |
| ------ | -------------------------------------- | -------------------------------- |
| GET    | `/billing/payment-methods`             | Get user's payment methods       |
| POST   | `/billing/payment-methods`             | Add payment method               |
| DELETE | `/billing/payment-methods/:id`         | Remove payment method            |
| PATCH  | `/billing/payment-methods/:id/default` | Set default payment method       |
| POST   | `/billing/payment-methods/save`        | Save payment method via provider |

### History

| Method | Endpoint           | Description              |
| ------ | ------------------ | ------------------------ |
| GET    | `/billing/history` | Get subscription history |

---

## Subscription Plans

The system includes four default subscription plans:

| Plan       | Price            | Features                                                                                                                             |
| ---------- | ---------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| Free       | Rp 0             | Up to 50 leads/month, Basic AI detection, 1 invoice/month, Email support                                                             |
| Starter    | Rp 149,000/month | Up to 500 leads/month, Advanced AI detection, Unlimited invoices, Priority support, Basic analytics                                  |
| Pro        | Rp 299,000/month | Unlimited leads, Advanced AI detection, Unlimited invoices, Priority support, Advanced analytics, Custom branding, API access        |
| Enterprise | Rp 799,000/month | Everything in Pro, Dedicated support, Custom integrations, SLA guarantee, Advanced security, Team collaboration, White-label options |

---

## Request/Response Examples

### Get Plans

```http
GET /billing/plans
```

**Response:**

```json
{
  "data": [
    {
      "id": "uuid",
      "name": "Pro",
      "price": 299000,
      "priceDisplay": "Rp 299.000/month",
      "description": "For professional sellers",
      "features": [
        "Unlimited leads",
        "Advanced AI lead detection",
        "Unlimited invoices",
        ...
      ],
      "cta": "Start Free Trial",
      "popular": true,
      "billingPeriod": "monthly",
      "isActive": true
    }
  ]
}
```

### Create Subscription via Payment Link

```http
POST /billing/subscription/payment-link
```

**Request Body:**

```json
{
  "planId": "uuid",
  "provider": "XENDIT",
  "customerEmail": "customer@example.com",
  "customerName": "John Doe",
  "description": "Subscription to Pro plan",
  "successRedirectUrl": "https://yoursite.com/payment/success",
  "failureRedirectUrl": "https://yoursite.com/payment/failed",
  "xenditOptions": {
    "invoiceDuration": 86400
  }
}
```

**Response:**

```json
{
  "subscription": {
    "id": "uuid",
    "userId": "uuid",
    "planId": "uuid",
    "status": "active",
    "startDate": "2026-03-08T12:00:00.000Z",
    "endDate": "2027-03-08T12:00:00.000Z",
    "nextBillingDate": "2026-04-08T12:00:00.000Z",
    "amount": 299000,
    ...
  },
  "checkoutUrl": "https://checkout.xendit.co/web/..."
}
```

### Save Payment Method (Xendit)

```http
POST /billing/payment-methods/save
```

**Request Body:**

```json
{
  "provider": "XENDIT",
  "xenditChannelCode": "CARDS",
  "xenditChannelProperties": {
    "cardDetails": {
      "cardNumber": "5200000000001005",
      "expiryMonth": "09",
      "expiryYear": "2028",
      "cvn": "321",
      "cardholderFirstName": "John",
      "cardholderLastName": "Doe",
      "cardholderEmail": "john@example.com"
    }
  },
  "customer": {
    "referenceId": "cust-123",
    "type": "INDIVIDUAL",
    "givenNames": "John",
    "surname": "Doe",
    "email": "john@example.com",
    "mobileNumber": "+621234567890"
  },
  "country": "ID",
  "currency": "IDR"
}
```

**Response:**

```json
{
  "paymentTokenId": "pt-56ef1da0-6c92-490a-9ea8-803eaf404ce1",
  "status": "SUCCESS",
  "message": "Payment method saved successfully"
}
```

### Save Payment Method (Midtrans)

```http
POST /billing/payment-methods/save
```

**Request Body:**

```json
{
  "provider": "MIDTRANS",
  "cardNumber": "5200000000001005",
  "cardExpMonth": "09",
  "cardExpYear": "2028"
}
```

**Response:**

```json
{
  "savedTokenId": "4811117d16c884-2cc7-4624-b0a8-10273b7f6cc8",
  "status": "SUCCESS",
  "message": "Payment method saved successfully"
}
```

---

## Payment Provider Options

### Xendit Options

| Field                | Type   | Description                        |
| -------------------- | ------ | ---------------------------------- |
| `invoiceDuration`    | number | Invoice expiry in seconds (min 60) |
| `successRedirectUrl` | string | Override success redirect URL      |
| `failureRedirectUrl` | string | Override failure redirect URL      |

### Midtrans Options

| Field              | Type     | Description                             |
| ------------------ | -------- | --------------------------------------- |
| `enabledPayments`  | string[] | Payment methods to show                 |
| `finishUrl`        | string   | URL after payment completion            |
| `unfinishUrl`      | string   | URL if payment not completed            |
| `errorUrl`         | string   | URL on payment error                    |
| `expiry.duration`  | number   | Expiry duration                         |
| `expiry.unit`      | string   | Expiry unit: `minutes`, `hours`, `days` |
| `expiry.startTime` | string   | Start time for expiry (ISO8601)         |

### Xendit Payment Methods

| Method                                                              | Type          |
| ------------------------------------------------------------------- | ------------- |
| `BCA`, `BRI`, `BNI`, `MANDIRI`, `PERMATA`, `CIMB`, `DANAMON`, `BSI` | Bank Transfer |
| `OVO`, `DANA`, `LINKAJA`, `SHOPEEPAY`, `GRABPAY`, `PAYMAYA`         | E-Wallet      |
| `CARD`                                                              | Credit Card   |
| `QRIS`                                                              | QR Code       |

### Midtrans Payment Methods

| Method                               | Type          |
| ------------------------------------ | ------------- |
| `bank_transfer` (with bank code)     | Bank Transfer |
| `gopay`, `shopeepay`, `qris`, `dana` | E-Wallet/QR   |
| `credit_card`                        | Credit Card   |
| `indomaret`, `alfamart`              | OTC           |
| `akulaku`, `kredivo`                 | Cardless      |

---

## Webhook Handling

The billing module processes webhooks from payment providers to update subscription status.

### Webhook Endpoint

```http
POST /billing/webhooks/payment
```

**Headers:**

| Header              | Required | Description         |
| ------------------- | -------- | ------------------- |
| `X-API-Key`         | Yes      | Application API key |
| `X-Payment-Id`      | No       | Payment UUID        |
| `X-Subscription-Id` | No       | Subscription UUID   |

### Subscription Webhook Payload

```json
{
  "subscriptionId": "uuid",
  "applicationSubscriptionId": "uuid",
  "externalSubscriptionId": "sub-...",
  "amount": 100000,
  "currency": "IDR",
  "status": "ACTIVE",
  "provider": "XENDIT",
  "paymentMethod": "BCA",
  "customerEmail": "customer@example.com",
  "description": "Monthly subscription",
  "billingCycle": "MONTHLY",
  "nextBillingDate": "2026-05-01T00:00:00.000Z",
  "metadata": {}
}
```

### Payment Webhook Payload

```json
{
  "paymentId": "uuid",
  "applicationOrderId": "ORDER-12345",
  "externalId": "payment-...",
  "amount": 50000,
  "currency": "IDR",
  "status": "SUCCESS",
  "provider": "XENDIT",
  "paymentMethod": "BCA",
  "customerEmail": "customer@example.com",
  "description": "Payment description",
  "metadata": {},
  "processedAt": "2026-03-08T12:05:00.000Z"
}
```

### Status Mapping

| Provider Status | Subscription Status |
| --------------- | ------------------- |
| `ACTIVE`        | `active`            |
| `PAUSED`        | `cancelled`         |
| `CANCELLED`     | `cancelled`         |
| `EXPIRED`       | `cancelled`         |
| `FAILED`        | `past_due`          |

### Payment Status

| Status    | Description                       |
| --------- | --------------------------------- |
| `PENDING` | Payment created, awaiting payment |
| `SUCCESS` | Payment completed                 |
| `FAILED`  | Payment failed                    |
| `EXPIRED` | Payment expired                   |

---

## Environment Configuration

```env
# Payment App Configuration
PAYMENT_APP_URL=https://api.yourdomain.com/v1
PAYMENT_APP_KEY=your-api-key
```

---

## Error Responses

```json
{
  "status": "error",
  "message": "Error message",
  "code": "ERROR_CODE"
}
```

**Common Error Codes:**

| Code                         | Description                 |
| ---------------------------- | --------------------------- |
| `PLAN_NOT_FOUND`             | Subscription plan not found |
| `SUBSCRIPTION_NOT_FOUND`     | Subscription not found      |
| `PAYMENT_METHOD_NOT_FOUND`   | Payment method not found    |
| `PAYMENT_APP_NOT_CONFIGURED` | Payment app not configured  |
| `PAYMENT_FAILED`             | Payment processing failed   |
