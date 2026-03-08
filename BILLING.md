# Billing Module Documentation

Base URL: `http://localhost:3000/api`

All API endpoints (except webhooks) require authentication via JWT Bearer token.

## Headers

| Header          | Required | Description          |
| --------------- | -------- | -------------------- |
| `Authorization` | Yes      | `Bearer <jwt_token>` |
| `Content-Type`  | Yes      | `application/json`   |

---

## Subscription Plans

### Get Available Plans

```http
GET /billing/plans
```

**Response:**

```json
{
  "data": [
    {
      "id": "uuid",
      "name": "Free",
      "price": 0,
      "priceDisplay": "Free",
      "description": "Perfect for getting started",
      "features": [
        "Up to 50 leads per month",
        "Basic AI lead detection",
        "1 invoice per month",
        "Email support"
      ],
      "cta": "Get Started",
      "popular": false,
      "isActive": true,
      "billingPeriod": "monthly",
      "createdAt": "2026-03-08T12:00:00.000Z",
      "updatedAt": "2026-03-08T12:00:00.000Z"
    },
    {
      "id": "uuid",
      "name": "Starter",
      "price": 149000,
      "priceDisplay": "Rp 149.000/month",
      "description": "For growing businesses",
      "features": [
        "Up to 500 leads per month",
        "Advanced AI lead detection",
        "Unlimited invoices",
        "Priority email support",
        "Basic analytics"
      ],
      "cta": "Start Free Trial",
      "popular": false,
      "isActive": true,
      "billingPeriod": "monthly"
    },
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
        "Priority support",
        "Advanced analytics",
        "Custom branding",
        "API access"
      ],
      "cta": "Start Free Trial",
      "popular": true,
      "isActive": true,
      "billingPeriod": "monthly"
    },
    {
      "id": "uuid",
      "name": "Enterprise",
      "price": 799000,
      "priceDisplay": "Rp 799.000/month",
      "description": "For large teams",
      "features": [
        "Everything in Pro",
        "Dedicated support",
        "Custom integrations",
        "SLA guarantee",
        "Advanced security",
        "Team collaboration",
        "White-label options"
      ],
      "cta": "Contact Sales",
      "popular": false,
      "isActive": true,
      "billingPeriod": "monthly"
    }
  ]
}
```

---

## Subscriptions

### Get Current Subscription

```http
GET /billing/subscription
```

**Response:**

```json
{
  "id": "uuid",
  "userId": "uuid",
  "planId": "uuid",
  "status": "active",
  "startDate": "2026-03-01T00:00:00.000Z",
  "endDate": "2027-03-01T00:00:00.000Z",
  "nextBillingDate": "2026-04-01T00:00:00.000Z",
  "amount": 299000,
  "stripeSubscriptionId": "sub_...",
  "stripeCustomerId": "cus_...",
  "canceledAt": null,
  "cancelAtPeriodEnd": false,
  "createdAt": "2026-03-01T00:00:00.000Z",
  "updatedAt": "2026-03-08T12:00:00.000Z",
  "plan": {
    "id": "uuid",
    "name": "Pro",
    "price": 299000,
    "priceDisplay": "Rp 299.000/month"
  }
}
```

### Create Subscription (Stripe)

```http
POST /billing/subscription
```

**Request Body:**

```json
{
  "planId": "uuid",
  "paymentMethodId": "pm_...",
  "trialDays": true
}
```

**Parameters:**

| Field             | Type    | Required | Description                   |
| ----------------- | ------- | -------- | ----------------------------- |
| `planId`          | string  | Yes      | Plan ID from `/billing/plans` |
| `paymentMethodId` | string  | No       | Payment method ID (Stripe)    |
| `trialDays`       | boolean | No       | Enable trial period           |

**Response:**

```json
{
  "subscription": {
    "id": "uuid",
    "userId": "uuid",
    "planId": "uuid",
    "status": "active",
    "startDate": "2026-03-08T12:00:00.000Z",
    "nextBillingDate": "2026-04-08T12:00:00.000Z",
    "amount": 299000,
    "stripeSubscriptionId": "sub_...",
    "createdAt": "2026-03-08T12:00:00.000Z"
  },
  "checkoutUrl": "https://..."
}
```

### Cancel Subscription

```http
POST /billing/subscription/cancel
```

**Request Body:**

```json
{
  "cancelAtPeriodEnd": true
}
```

**Parameters:**

| Field               | Type    | Required | Description                     |
| ------------------- | ------- | -------- | ------------------------------- |
| `cancelAtPeriodEnd` | boolean | No       | Cancel at end of billing period |

**Response:**

```json
{
  "id": "uuid",
  "userId": "uuid",
  "planId": "uuid",
  "status": "active",
  "cancelAtPeriodEnd": true,
  "canceledAt": "2026-03-08T12:00:00.000Z"
}
```

### Reactivate Subscription

```http
POST /billing/subscription/reactivate
```

**Response:**

```json
{
  "id": "uuid",
  "userId": "uuid",
  "planId": "uuid",
  "status": "active",
  "cancelAtPeriodEnd": false
}
```

---

## Payment Subscription (Xendit/Midtrans)

### Create Payment Subscription

```http
POST /billing/subscription/payment
```

**Request Body:**

```json
{
  "planId": "uuid",
  "provider": "XENDIT",
  "xenditPaymentMethod": "BCA",
  "customerEmail": "customer@example.com",
  "customerPhone": "+62812345678",
  "successUrl": "https://yourapp.com/billing/success",
  "cancelUrl": "https://yourapp.com/billing/cancel"
}
```

**Parameters:**

| Field                   | Type   | Required | Description                   |
| ----------------------- | ------ | -------- | ----------------------------- |
| `planId`                | string | Yes      | Plan ID from `/billing/plans` |
| `provider`              | string | Yes      | `XENDIT` or `MIDTRANS`        |
| `xenditPaymentMethod`   | string | No       | Xendit payment method         |
| `midtransPaymentMethod` | string | No       | Midtrans payment method       |
| `midtransBankCode`      | string | No       | Bank code for bank transfer   |
| `customerEmail`         | string | No       | Customer email                |
| `customerPhone`         | string | No       | Customer phone                |
| `successUrl`            | string | No       | Redirect URL on success       |
| `cancelUrl`             | string | No       | Redirect URL on cancel        |

**Xendit Payment Methods:**

| Method                                                              | Type          |
| ------------------------------------------------------------------- | ------------- |
| `BCA`, `BRI`, `BNI`, `MANDIRI`, `PERMATA`, `CIMB`, `DANAMON`, `BSI` | Bank Transfer |
| `OVO`, `DANA`, `LINKAJA`, `SHOPEEPAY`, `GRABPAY`, `PAYMAYA`         | E-Wallet      |
| `CARD`                                                              | Credit Card   |
| `QRIS`                                                              | QR Code       |

**Midtrans Payment Methods:**

| Method                               | Bank Code                                                           |
| ------------------------------------ | ------------------------------------------------------------------- |
| `bank_transfer`                      | `bca`, `bni`, `bri`, `mandiri`, `permata`, `cimb`, `danamon`, `bsi` |
| `gopay`, `shopeepay`, `qris`, `dana` | E-Wallet/QR                                                         |
| `credit_card`                        | Credit Card                                                         |
| `indomaret`, `alfamart`              | OTC                                                                 |
| `akulaku`, `kredivo`                 | Cardless                                                            |

**Response:**

```json
{
  "subscription": {
    "id": "uuid",
    "status": "active",
    "amount": 299000,
    "stripeSubscriptionId": "sub_..."
  },
  "checkoutUrl": "https://xendit-url..."
}
```

### Cancel Payment Subscription

```http
POST /billing/subscription/payment/cancel
```

**Response:**

```json
{
  "id": "uuid",
  "status": "cancelled",
  "canceledAt": "2026-03-08T12:00:00.000Z"
}
```

### Pause Payment Subscription

```http
POST /billing/subscription/payment/pause
```

**Response:**

```json
{
  "id": "uuid",
  "status": "paused"
}
```

### Resume Payment Subscription

```http
POST /billing/subscription/payment/resume
```

**Response:**

```json
{
  "id": "uuid",
  "status": "active"
}
```

---

## Subscription History

### Get Subscription History

```http
GET /billing/history
```

**Response:**

```json
{
  "data": [
    {
      "id": "uuid",
      "userId": "uuid",
      "plan": "Pro",
      "status": "active",
      "startDate": "2026-03-01T00:00:00.000Z",
      "amount": 299000,
      "stripeSubscriptionId": "sub_...",
      "eventType": "payment_subscription_created",
      "createdAt": "2026-03-01T00:00:00.000Z"
    }
  ]
}
```

---

## Payment Methods

### Get Payment Methods

```http
GET /billing/payment-methods
```

**Response:**

```json
{
  "data": [
    {
      "id": "uuid",
      "userId": "uuid",
      "type": "card",
      "provider": "payment_app",
      "last4": "****",
      "brand": "unknown",
      "expiryMonth": 12,
      "expiryYear": 2027,
      "isDefault": true,
      "isActive": true,
      "createdAt": "2026-03-08T12:00:00.000Z",
      "updatedAt": "2026-03-08T12:00:00.000Z"
    }
  ]
}
```

### Add Payment Method

```http
POST /billing/payment-methods
```

**Request Body:**

```json
{
  "stripePaymentMethodId": "pm_...",
  "setAsDefault": true
}
```

**Parameters:**

| Field                   | Type    | Required | Description                   |
| ----------------------- | ------- | -------- | ----------------------------- |
| `stripePaymentMethodId` | string  | Yes      | Payment method ID             |
| `setAsDefault`          | boolean | No       | Set as default payment method |

**Response:**

```json
{
  "id": "uuid",
  "userId": "uuid",
  "type": "card",
  "provider": "payment_app",
  "last4": "****",
  "brand": "unknown",
  "isDefault": true,
  "isActive": true,
  "createdAt": "2026-03-08T12:00:00.000Z"
}
```

### Remove Payment Method

```http
DELETE /billing/payment-methods/:id
```

**Parameters:**

| Param | Type   | Description       |
| ----- | ------ | ----------------- |
| `id`  | string | Payment method ID |

**Response:**

```json
{
  "message": "Payment method removed successfully"
}
```

### Set Default Payment Method

```http
PATCH /billing/payment-methods/:id/default
```

**Parameters:**

| Param | Type   | Description       |
| ----- | ------ | ----------------- |
| `id`  | string | Payment method ID |

**Response:**

```json
{
  "id": "uuid",
  "userId": "uuid",
  "isDefault": true
}
```

---

## Webhooks

### Payment App Webhook

```http
POST /billing/webhook/payment
```

Receive subscription status updates from the payment app.

**Webhook Payload:**

```json
{
  "subscriptionId": "uuid",
  "applicationSubscriptionId": "uuid",
  "externalSubscriptionId": "sub_...",
  "amount": 299000,
  "currency": "IDR",
  "status": "ACTIVE",
  "provider": "XENDIT",
  "paymentMethod": "BCA",
  "customerEmail": "customer@example.com",
  "billingCycle": "MONTHLY",
  "nextBillingDate": "2026-04-08T00:00:00.000Z",
  "metadata": {}
}
```

**Subscription Status:**

| Status      | Description            |
| ----------- | ---------------------- |
| `ACTIVE`    | Subscription active    |
| `PAUSED`    | Subscription paused    |
| `CANCELLED` | Subscription cancelled |
| `EXPIRED`   | Subscription expired   |
| `FAILED`    | Payment failed         |

**Response:**

```json
{
  "received": true
}
```

---

## Status Codes

### Subscription Status

| Status      | Description                              |
| ----------- | ---------------------------------------- |
| `active`    | Subscription is active                   |
| `trialing`  | Subscription is in trial period          |
| `cancelled` | Subscription has been cancelled          |
| `expired`   | Subscription has expired                 |
| `past_due`  | Payment failed, subscription is past due |
| `paused`    | Subscription is paused                   |

### Error Response

```json
{
  "statusCode": 400,
  "message": "Error message",
  "error": "Bad Request"
}
```

**Common Error Codes:**

| Code | Description                                      |
| ---- | ------------------------------------------------ |
| 400  | Bad Request - Invalid input                      |
| 401  | Unauthorized - Invalid or missing token          |
| 404  | Not Found - Resource not found                   |
| 422  | Unprocessable Entity - Validation error          |
| 500  | Internal Server Error                            |
| 503  | Service Unavailable - Payment app not configured |

---

## Environment Variables

The billing module requires the following environment variables:

| Variable          | Description                       |
| ----------------- | --------------------------------- |
| `PAYMENT_APP_KEY` | API key for payment app           |
| `PAYMENT_APP_URL` | Base URL for payment app API      |
| `DATABASE_*`      | PostgreSQL database configuration |
| `JWT_SECRET`      | Secret for JWT tokens             |
