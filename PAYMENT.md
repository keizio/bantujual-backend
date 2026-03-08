# Payment Client API Documentation

Base URL: `https://api.yourdomain.com/v1`

All API endpoints (except webhooks) require authentication via `X-API-Key` header.

## Headers

| Header         | Required | Description         |
| -------------- | -------- | ------------------- |
| `X-API-Key`    | Yes      | Application API key |
| `Content-Type` | Yes      | `application/json`  |

---

## Payments

### Create Payment

Create a new payment request.

```http
POST /payments
```

**Request Body:**

```json
{
  "amount": 50000,
  "provider": "XENDIT",
  "applicationOrderId": "ORDER-12345",
  "xenditPaymentMethod": "BCA",
  "customerEmail": "customer@example.com",
  "description": "Payment description",
  "metadata": {}
}
```

**Parameters:**

| Field                   | Type   | Required | Description                 |
| ----------------------- | ------ | -------- | --------------------------- |
| `amount`                | number | Yes      | Payment amount in IDR       |
| `provider`              | string | Yes      | `XENDIT` or `MIDTRANS`      |
| `applicationOrderId`    | string | No       | Your internal order ID      |
| `currency`              | string | No       | Currency (default: IDR)     |
| `xenditPaymentMethod`   | string | No\*     | Xendit payment method       |
| `midtransPaymentMethod` | string | No\*     | Midtrans payment method     |
| `midtransBankCode`      | string | No       | Bank code for bank transfer |
| `customerEmail`         | string | No       | Customer email              |
| `customerPhone`         | string | No       | Customer phone number       |
| `description`           | string | No       | Payment description         |
| `metadata`              | object | No       | Custom metadata             |

\*One of `xenditPaymentMethod` or `midtransPaymentMethod` is required based on provider.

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
  "data": {
    "id": "uuid",
    "applicationId": "uuid",
    "applicationOrderId": "ORDER-12345",
    "externalId": "payment-...",
    "amount": 50000,
    "currency": "IDR",
    "status": "PENDING",
    "provider": "XENDIT",
    "paymentMethod": "BCA",
    "customerEmail": "customer@example.com",
    "description": "Payment description",
    "checkoutUrl": "https://...",
    "metadata": {},
    "createdAt": "2026-03-08T12:00:00.000Z"
  },
  "checkoutUrl": "https://..."
}
```

### List Payments

```http
GET /payments
```

**Response:**

```json
{
  "data": [
    {
      "id": "uuid",
      "applicationId": "uuid",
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
      "createdAt": "2026-03-08T12:00:00.000Z",
      "processedAt": "2026-03-08T12:05:00.000Z"
    }
  ]
}
```

---

## Subscriptions

### Create Subscription

Create a recurring subscription payment.

```http
POST /subscriptions
```

**Request Body:**

```json
{
  "amount": 100000,
  "provider": "XENDIT",
  "applicationSubscriptionId": "SUB-001",
  "xenditPaymentMethod": "BCA",
  "billingCycle": "MONTHLY",
  "intervalCount": 1,
  "customerEmail": "customer@example.com",
  "description": "Monthly subscription",
  "startDate": "2026-04-01T00:00:00Z",
  "endDate": "2027-04-01T00:00:00Z",
  "metadata": {}
}
```

**Parameters:**

| Field                       | Type    | Required | Description                            |
| --------------------------- | ------- | -------- | -------------------------------------- |
| `amount`                    | number  | Yes      | Subscription amount                    |
| `provider`                  | string  | Yes      | `XENDIT` or `MIDTRANS`                 |
| `applicationSubscriptionId` | string  | No       | Your internal subscription ID          |
| `xenditPaymentMethod`       | string  | No\*     | Xendit payment method                  |
| `midtransPaymentMethod`     | string  | No\*     | Midtrans payment method                |
| `midtransBankCode`          | string  | No       | Bank code                              |
| `billingCycle`              | string  | No       | `DAILY`, `WEEKLY`, `MONTHLY`, `YEARLY` |
| `intervalCount`             | number  | No       | Billing interval (default: 1)          |
| `customerEmail`             | string  | No       | Customer email                         |
| `customerPhone`             | string  | No       | Customer phone                         |
| `description`               | string  | No       | Subscription description               |
| `startDate`                 | ISO8601 | No       | Subscription start date                |
| `endDate`                   | ISO8601 | No       | Subscription end date                  |
| `metadata`                  | object  | No       | Custom metadata                        |

**Response:**

```json
{
  "data": {
    "id": "uuid",
    "applicationId": "uuid",
    "applicationSubscriptionId": "SUB-001",
    "externalSubscriptionId": "sub-...",
    "amount": 100000,
    "currency": "IDR",
    "status": "ACTIVE",
    "provider": "XENDIT",
    "paymentMethod": "BCA",
    "billingCycle": "MONTHLY",
    "intervalCount": 1,
    "startDate": "2026-04-01T00:00:00.000Z",
    "nextBillingDate": "2026-05-01T00:00:00.000Z",
    "endDate": "2027-04-01T00:00:00.000Z",
    "checkoutUrl": "https://...",
    "metadata": {},
    "createdAt": "2026-03-08T12:00:00.000Z"
  },
  "checkoutUrl": "https://..."
}
```

### List Subscriptions

```http
GET /subscriptions
```

### Get Subscription

```http
GET /subscriptions/:id
```

### Update Subscription

```http
PUT /subscriptions/:id
```

**Request Body:**

```json
{
  "amount": 150000,
  "billingCycle": "MONTHLY",
  "intervalCount": 1,
  "endDate": "2028-04-01T00:00:00Z"
}
```

### Pause Subscription

```http
POST /subscriptions/:id/pause
```

### Resume Subscription

```http
POST /subscriptions/:id/resume
```

### Cancel Subscription

```http
DELETE /subscriptions/:id
```

---

## Webhooks

Receive payment and subscription status updates.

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

### Subscription Webhook Payload

```json
{
  "subscriptionId": "uuid",
  "applicationSubscriptionId": "SUB-001",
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

**Webhook Headers:**

| Header              | Description         |
| ------------------- | ------------------- |
| `X-API-Key`         | Application API key |
| `X-Payment-Id`      | Payment UUID        |
| `X-Subscription-Id` | Subscription UUID   |

---

## Status Codes

### Payment Status

| Status    | Description                       |
| --------- | --------------------------------- |
| `PENDING` | Payment created, awaiting payment |
| `SUCCESS` | Payment completed                 |
| `FAILED`  | Payment failed                    |
| `EXPIRED` | Payment expired                   |

### Subscription Status

| Status      | Description            |
| ----------- | ---------------------- |
| `ACTIVE`    | Subscription active    |
| `PAUSED`    | Subscription paused    |
| `CANCELLED` | Subscription cancelled |
| `EXPIRED`   | Subscription expired   |
| `FAILED`    | Subscription failed    |

---

## Error Response

```json
{
  "status": "error",
  "message": "Error message",
  "code": "ERROR_CODE"
}
```

**Common Error Codes:**

| Code                     | Description              |
| ------------------------ | ------------------------ |
| `UNSUPPORTED_PROVIDER`   | Invalid payment provider |
| `PAYMENT_NOT_FOUND`      | Payment not found        |
| `SUBSCRIPTION_NOT_FOUND` | Subscription not found   |
| `INVALID_CALLBACK_TOKEN` | Invalid webhook token    |
| `XENDIT_ERROR`           | Xendit API error         |
| `MIDTRANS_ERROR`         | Midtrans API error       |
