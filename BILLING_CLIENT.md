# Billing Client API Documentation

Base URL: `https://api.yourdomain.com/v1`

All endpoints require authentication via JWT Bearer token.

## Headers

| Header        | Required | Description        |
| ------------- | -------- | ------------------ |
| Authorization | Yes      | Bearer JWT token   |
| Content-Type  | Yes      | `application/json` |

---

## Subscription Plans

### Get Available Plans

Retrieve all available subscription plans.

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
        "Priority support",
        "Advanced analytics",
        "Custom branding",
        "API access"
      ],
      "cta": "Start Free Trial",
      "popular": true,
      "isActive": true,
      "billingPeriod": "monthly",
      "billingInterval": 1,
      "createdAt": "2026-03-08T12:00:00.000Z",
      "updatedAt": "2026-03-08T12:00:00.000Z"
    }
  ]
}
```

---

## Subscriptions

### Get Current Subscription

Get the authenticated user's current subscription.

```http
GET /billing/subscription
```

**Response:**

```json
{
  "id": "uuid",
  "userId": "uuid",
  "planId": "uuid",
  "plan": {
    "id": "uuid",
    "name": "Pro",
    "price": 299000,
    "priceDisplay": "Rp 299.000/month"
  },
  "status": "active",
  "startDate": "2026-01-01T00:00:00.000Z",
  "endDate": "2027-01-01T00:00:00.000Z",
  "nextBillingDate": "2026-04-01T00:00:00.000Z",
  "amount": 299000,
  "externalSubscriptionId": "sub-xxx",
  "provider": "XENDIT",
  "paymentMethod": "CARD",
  "billingCycle": "MONTHLY",
  "intervalCount": 1,
  "cancelAtPeriodEnd": false,
  "createdAt": "2026-01-01T00:00:00.000Z",
  "updatedAt": "2026-03-08T12:00:00.000Z"
}
```

### Create Subscription

Create a new subscription via Xendit or Midtrans.

```http
POST /billing/subscription/payment
```

**Request Body:**

```json
{
  "planId": "uuid",
  "provider": "XENDIT",
  "xenditPaymentMethod": "CARD",
  "customerEmail": "customer@example.com",
  "customerPhone": "+62812345678",
  "successUrl": "https://yoursite.com/payment/success",
  "cancelUrl": "https://yoursite.com/payment/cancel"
}
```

**Parameters:**

| Field                   | Type   | Required | Description                            |
| ----------------------- | ------ | -------- | -------------------------------------- |
| `planId`                | string | Yes      | Subscription plan ID                   |
| `provider`              | string | Yes      | `XENDIT` or `MIDTRANS`                 |
| `xenditPaymentMethod`   | string | No       | Xendit payment method (for XENDIT)     |
| `midtransPaymentMethod` | string | No       | Midtrans payment method (for MIDTRANS) |
| `midtransBankCode`      | string | No       | Bank code for bank transfer            |
| `customerEmail`         | string | No       | Customer email                         |
| `customerPhone`         | string | No       | Customer phone number                  |
| `successUrl`            | string | No       | URL after successful payment           |
| `cancelUrl`             | string | No       | URL after cancelled payment            |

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
    "userId": "uuid",
    "planId": "uuid",
    "status": "active",
    "startDate": "2026-03-08T12:00:00.000Z",
    "endDate": "2027-03-08T12:00:00.000Z",
    "nextBillingDate": "2026-04-08T12:00:00.000Z",
    "amount": 299000,
    "externalSubscriptionId": "sub-xxx",
    "provider": "XENDIT",
    "paymentMethod": "CARD",
    "billingCycle": "MONTHLY",
    "intervalCount": 1,
    "createdAt": "2026-03-08T12:00:00.000Z",
    "updatedAt": "2026-03-08T12:00:00.000Z"
  },
  "checkoutUrl": "https://checkout.xendit.co/web/xxx"
}
```

### Cancel Subscription

Cancel the current subscription.

```http
POST /billing/subscription/payment/cancel
```

**Response:**

```json
{
  "id": "uuid",
  "userId": "uuid",
  "planId": "uuid",
  "status": "cancelled",
  "startDate": "2026-01-01T00:00:00.000Z",
  "endDate": "2027-01-01T00:00:00.000Z",
  "amount": 299000,
  "provider": "XENDIT",
  "paymentMethod": "CARD",
  "canceledAt": "2026-03-08T12:00:00.000Z",
  "createdAt": "2026-01-01T00:00:00.000Z",
  "updatedAt": "2026-03-08T12:00:00.000Z"
}
```

### Pause Subscription

Pause the current subscription (Xendit/Midtrans).

```http
POST /billing/subscription/payment/pause
```

**Response:**

```json
{
  "id": "uuid",
  "userId": "uuid",
  "planId": "uuid",
  "status": "paused",
  "startDate": "2026-01-01T00:00:00.000Z",
  "amount": 299000,
  "provider": "XENDIT",
  "paymentMethod": "CARD",
  "createdAt": "2026-01-01T00:00:00.000Z",
  "updatedAt": "2026-03-08T12:00:00.000Z"
}
```

### Resume Subscription

Resume a paused subscription.

```http
POST /billing/subscription/payment/resume
```

**Response:**

```json
{
  "id": "uuid",
  "userId": "uuid",
  "planId": "uuid",
  "status": "active",
  "startDate": "2026-01-01T00:00:00.000Z",
  "amount": 299000,
  "provider": "XENDIT",
  "paymentMethod": "CARD",
  "createdAt": "2026-01-01T00:00:00.000Z",
  "updatedAt": "2026-03-08T12:00:00.000Z"
}
```

### Create Payment Link

Create a payment link for subscription checkout.

```http
POST /billing/subscription/payment-link
```

**Request Body:**

```json
{
  "planId": "uuid",
  "provider": "XENDIT",
  "customerEmail": "customer@example.com",
  "customerPhone": "+62812345678",
  "customerName": "John Doe",
  "description": "Subscription to Pro plan",
  "successRedirectUrl": "https://yoursite.com/payment/success",
  "failureRedirectUrl": "https://yoursite.com/payment/failed",
  "xenditOptions": {
    "invoiceDuration": 86400
  },
  "midtransOptions": {
    "enabledPayments": ["credit_card", "gopay"],
    "expiry": {
      "duration": 60,
      "unit": "minutes"
    }
  }
}
```

**Parameters:**

| Field                | Type   | Required | Description                  |
| -------------------- | ------ | -------- | ---------------------------- |
| `planId`             | string | Yes      | Subscription plan ID         |
| `provider`           | string | Yes      | `XENDIT` or `MIDTRANS`       |
| `customerEmail`      | string | No       | Customer email               |
| `customerPhone`      | string | No       | Customer phone number        |
| `customerName`       | string | No       | Customer name                |
| `description`        | string | No       | Payment description          |
| `successRedirectUrl` | string | No       | URL after successful payment |
| `failureRedirectUrl` | string | No       | URL after failed payment     |
| `xenditOptions`      | object | No       | Xendit-specific options      |
| `midtransOptions`    | object | No       | Midtrans-specific options    |

**Xendit Options (`xenditOptions`):**

| Field                | Type   | Description                        |
| -------------------- | ------ | ---------------------------------- |
| `invoiceDuration`    | number | Invoice expiry in seconds (min 60) |
| `successRedirectUrl` | string | Override success redirect URL      |
| `failureRedirectUrl` | string | Override failure redirect URL      |

**Midtrans Options (`midtransOptions`):**

| Field              | Type   | Description                             |
| ------------------ | ------ | --------------------------------------- |
| `enabledPayments`  | array  | Payment methods to show                 |
| `finishUrl`        | string | URL after payment completion            |
| `unfinishUrl`      | string | URL if payment not completed            |
| `errorUrl`         | string | URL on payment error                    |
| `expiry.duration`  | number | Expiry duration                         |
| `expiry.unit`      | string | Expiry unit: `minutes`, `hours`, `days` |
| `expiry.startTime` | string | Start time for expiry (ISO8601)         |

**Response:**

```json
{
  "subscription": {
    "id": "uuid",
    "userId": "uuid",
    "planId": "uuid",
    "status": "pending",
    "startDate": "2026-03-08T12:00:00.000Z",
    "amount": 299000,
    "provider": "XENDIT",
    "createdAt": "2026-03-08T12:00:00.000Z",
    "updatedAt": "2026-03-08T12:00:00.000Z"
  },
  "checkoutUrl": "https://checkout.xendit.co/web/xxx"
}
```

---

## Payment Methods

### Get Payment Methods

Get all saved payment methods for the authenticated user.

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
      "provider": "XENDIT",
      "last4": "1005",
      "brand": "Visa",
      "expiryMonth": 9,
      "expiryYear": 2028,
      "isDefault": true,
      "isActive": true,
      "createdAt": "2026-03-08T12:00:00.000Z",
      "updatedAt": "2026-03-08T12:00:00.000Z"
    }
  ]
}
```

### Add Payment Method

Add a payment method manually.

```http
POST /billing/payment-methods
```

**Request Body:**

```json
{
  "tokenId": "tok_xxx",
  "last4": "1005",
  "cardBrand": "Visa",
  "setAsDefault": true
}
```

**Parameters:**

| Field          | Type    | Required | Description                   |
| -------------- | ------- | -------- | ----------------------------- |
| `tokenId`      | string  | Yes      | Payment token from provider   |
| `last4`        | string  | No       | Last 4 digits of card         |
| `cardBrand`    | string  | No       | Card brand (Visa, Mastercard) |
| `setAsDefault` | boolean | No       | Set as default payment method |

**Response:**

```json
{
  "id": "uuid",
  "userId": "uuid",
  "type": "card",
  "provider": "payment_app",
  "last4": "1005",
  "brand": "Visa",
  "isDefault": true,
  "isActive": true,
  "createdAt": "2026-03-08T12:00:00.000Z",
  "updatedAt": "2026-03-08T12:00:00.000Z"
}
```

### Save Payment Method

Save a payment method via Xendit or Midtrans for future subscriptions.

```http
POST /billing/payment-methods/save
```

#### Xendit - Save Card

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
  "currency": "IDR",
  "setAsDefault": true
}
```

#### Xendit Parameters

| Field                     | Type    | Required | Description                 |
| ------------------------- | ------- | -------- | --------------------------- |
| `provider`                | string  | Yes      | `XENDIT`                    |
| `xenditChannelCode`       | string  | Yes      | Payment channel code        |
| `xenditChannelProperties` | object  | No       | Channel-specific properties |
| `customer`                | object  | No       | Customer information        |
| `country`                 | string  | No       | Country code (default: ID)  |
| `currency`                | string  | No       | Currency (default: IDR)     |
| `setAsDefault`            | boolean | No       | Set as default              |

**Xendit Channel Codes:**

| Code        | Type               |
| ----------- | ------------------ |
| `CARDS`     | Credit/Debit Card  |
| `OVO`       | OVO E-Wallet       |
| `DANA`      | DANA E-Wallet      |
| `LINKAJA`   | LinkAja E-Wallet   |
| `SHOPEEPAY` | ShopeePay E-Wallet |
| `GRABPAY`   | GrabPay E-Wallet   |
| `PAYMAYA`   | PayMaya E-Wallet   |

**Xendit Card Details:**

| Field                 | Type   | Required | Description             |
| --------------------- | ------ | -------- | ----------------------- |
| `cardNumber`          | string | Yes      | Card number (16 digits) |
| `expiryMonth`         | string | Yes      | Expiry month (MM)       |
| `expiryYear`          | string | Yes      | Expiry year (YYYY)      |
| `cvn`                 | string | Yes      | CVV/CVC                 |
| `cardholderFirstName` | string | No       | Cardholder first name   |
| `cardholderLastName`  | string | No       | Cardholder last name    |
| `cardholderEmail`     | string | No       | Cardholder email        |

#### Midtrans - Save Card

```json
{
  "provider": "MIDTRANS",
  "cardNumber": "5200000000001005",
  "cardExpMonth": "09",
  "cardExpYear": "2028",
  "setAsDefault": true
}
```

#### Midtrans Parameters

| Field          | Type    | Required | Description             |
| -------------- | ------- | -------- | ----------------------- |
| `provider`     | string  | Yes      | `MIDTRANS`              |
| `cardNumber`   | string  | Yes      | Card number (16 digits) |
| `cardExpMonth` | string  | Yes      | Expiry month (MM)       |
| `cardExpYear`  | string  | Yes      | Expiry year (YYYY)      |
| `setAsDefault` | boolean | No       | Set as default          |

**Response:**

```json
{
  "paymentTokenId": "pt-56ef1da0-6c92-490a-9ea8-803eaf404ce1",
  "pm_id": "pm-1234567890",
  "status": "SUCCESS",
  "message": "Payment method saved successfully"
}
```

### Remove Payment Method

Remove a payment method.

```http
DELETE /billing/payment-methods/:id
```

**Parameters:**

| Parameter | Type   | Description       |
| --------- | ------ | ----------------- |
| `id`      | string | Payment method ID |

**Response:**

```json
{
  "message": "Payment method removed successfully"
}
```

### Set Default Payment Method

Set a payment method as the default.

```http
PATCH /billing/payment-methods/:id/default
```

**Parameters:**

| Parameter | Type   | Description       |
| --------- | ------ | ----------------- |
| `id`      | string | Payment method ID |

**Response:**

```json
{
  "id": "uuid",
  "userId": "uuid",
  "type": "card",
  "provider": "XENDIT",
  "last4": "1005",
  "brand": "Visa",
  "isDefault": true,
  "isActive": true,
  "createdAt": "2026-03-08T12:00:00.000Z",
  "updatedAt": "2026-03-08T12:00:00.000Z"
}
```

---

## Subscription History

### Get Subscription History

Get the subscription history for the authenticated user.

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
      "startDate": "2026-01-01T00:00:00.000Z",
      "endDate": "2027-01-01T00:00:00.000Z",
      "amount": 299000,
      "externalSubscriptionId": "sub-xxx",
      "provider": "XENDIT",
      "paymentMethod": "CARD",
      "eventType": "payment_subscription_created",
      "createdAt": "2026-01-01T00:00:00.000Z"
    }
  ]
}
```

---

## Webhooks

Receive subscription status updates from the payment client.

### Webhook Endpoint

```http
POST /billing/webhook
```

**Webhook Headers:**

| Header              | Description                        |
| ------------------- | ---------------------------------- |
| X-Webhook-Signature | Webhook signature for verification |

**Subscription Webhook Payload:**

```json
{
  "subscriptionId": "uuid",
  "applicationSubscriptionId": "uuid",
  "externalSubscriptionId": "sub-xxx",
  "amount": 299000,
  "currency": "IDR",
  "status": "ACTIVE",
  "provider": "XENDIT",
  "paymentMethod": "CARD",
  "customerEmail": "customer@example.com",
  "description": "Monthly subscription",
  "billingCycle": "MONTHLY",
  "nextBillingDate": "2026-04-01T00:00:00.000Z",
  "metadata": {}
}
```

---

## Status Codes

### Subscription Status

| Status      | Description            |
| ----------- | ---------------------- |
| `active`    | Subscription active    |
| `trialing`  | In trial period        |
| `paused`    | Subscription paused    |
| `cancelled` | Subscription cancelled |
| `expired`   | Subscription expired   |
| `past_due`  | Payment overdue        |
| `failed`    | Payment failed         |

### Payment Method Type

| Type            | Description       |
| --------------- | ----------------- |
| `card`          | Credit/Debit Card |
| `bank_transfer` | Bank Transfer     |
| `e_wallet`      | E-Wallet          |

### Billing Cycle

| Cycle     | Description     |
| --------- | --------------- |
| `DAILY`   | Daily billing   |
| `WEEKLY`  | Weekly billing  |
| `MONTHLY` | Monthly billing |
| `YEARLY`  | Yearly billing  |

---

## Error Response

```json
{
  "statusCode": 400,
  "message": "Error message",
  "error": "Bad Request"
}
```

**Common Error Codes:**

| Code                     | Description                 |
| ------------------------ | --------------------------- |
| `PLAN_NOT_FOUND`         | Subscription plan not found |
| `SUBSCRIPTION_NOT_FOUND` | Subscription not found      |
| `PAYMENT_FAILED`         | Payment processing failed   |
| `INVALID_PAYMENT_METHOD` | Invalid payment method      |
| `PROVIDER_ERROR`         | Payment provider error      |
