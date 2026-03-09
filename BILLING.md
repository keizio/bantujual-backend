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

### Create Payment Link

Create a payment link that redirects customers to a provider-hosted checkout page where they can select their preferred payment method.

```http
POST /payments/payment-link
```

**Request Body:**

```json
{
  "amount": 50000,
  "provider": "XENDIT",
  "applicationOrderId": "ORDER-12345",
  "customerEmail": "customer@example.com",
  "customerName": "John Doe",
  "description": "Payment description",
  "successRedirectUrl": "https://yoursite.com/payment/success",
  "failureRedirectUrl": "https://yoursite.com/payment/failed",
  "xenditOptions": {
    "invoiceDuration": 86400
  }
}
```

**Parameters:**

| Field                | Type   | Required | Description                  |
| -------------------- | ------ | -------- | ---------------------------- |
| `amount`             | number | Yes      | Payment amount in IDR        |
| `provider`           | string | Yes      | `XENDIT` or `MIDTRANS`       |
| `applicationOrderId` | string | No       | Your internal order ID       |
| `currency`           | string | No       | Currency (default: IDR)      |
| `customerEmail`      | string | No       | Customer email               |
| `customerPhone`      | string | No       | Customer phone number        |
| `customerName`       | string | No       | Customer name                |
| `description`        | string | No       | Payment description          |
| `successRedirectUrl` | string | No       | URL after successful payment |
| `failureRedirectUrl` | string | No       | URL after failed payment     |
| `metadata`           | object | No       | Custom metadata              |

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

**Midtrans Enabled Payments:**

```json
"midtransOptions": {
  "enabledPayments": ["credit_card", "gopay", "shopeepay", "permata_va", "bca_va"]
}
```

**Response:**

````json
{
  "data": {
    "id": "uuid",
    "applicationId": "uuid",
    "applicationOrderId": "ORDER-12345",
    "externalId": "payment-link-...",
    "amount": 50000,
    "currency": "IDR",
    "status": "PENDING",
    "provider": "XENDIT",
    "paymentMethod": null,
    "customerEmail": "customer@example.com",
    "description": "Payment description",
    "checkoutUrl": "https://checkout.xendit.co/web/...",
    "metadata": {},
    "createdAt": "2026-03-08T12:00:00.000Z"
  },
  "checkoutUrl": "https://checkout.xendit.co/web/..."
}

**Payment Link Flow:**

1. **Xendit**: Returns `checkoutUrl` pointing to Xendit's hosted page where customers can choose any payment method (bank transfer, e-wallet, card, QRIS)
2. **Midtrans**: Returns `checkoutUrl` pointing to Midtrans Snap page. For embedded/popup mode, use the URL with `snap.js` on your frontend

### Save Payment Method

Save a customer's payment method for future transactions. This enables one-click payments and recurring subscriptions without requiring the customer to re-enter their payment details.

```http
POST /payments/save-payment-method
````

#### Xendit - Save Card or E-Wallet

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

#### Xendit Parameters

| Field                     | Type   | Required | Description                 |
| ------------------------- | ------ | -------- | --------------------------- |
| `provider`                | string | Yes      | `XENDIT`                    |
| `xenditChannelCode`       | string | Yes      | Payment channel code        |
| `xenditChannelProperties` | object | Yes\*    | Channel-specific properties |
| `customer`                | object | No       | Customer information        |
| `country`                 | string | No       | Country code (default: ID)  |
| `currency`                | string | No       | Currency (default: IDR)     |

\*Required for card payments. Not required for e-wallets.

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

**Xendit Card Details (`xenditChannelProperties.cardDetails`):**

| Field                 | Type   | Required | Description             |
| --------------------- | ------ | -------- | ----------------------- |
| `cardNumber`          | string | Yes      | Card number (16 digits) |
| `expiryMonth`         | string | Yes      | Expiry month (MM)       |
| `expiryYear`          | string | Yes      | Expiry year (YYYY)      |
| `cvn`                 | string | Yes      | CVV/CVC                 |
| `cardholderFirstName` | string | No       | Cardholder first name   |
| `cardholderLastName`  | string | No       | Cardholder last name    |
| `cardholderEmail`     | string | No       | Cardholder email        |

**Xendit Customer (`customer`):**

| Field          | Type   | Required | Description                |
| -------------- | ------ | -------- | -------------------------- |
| `referenceId`  | string | No       | Your internal customer ID  |
| `type`         | string | No       | `INDIVIDUAL` or `BUSINESS` |
| `givenNames`   | string | No       | Customer first name        |
| `surname`      | string | No       | Customer last name         |
| `email`        | string | No       | Customer email             |
| `mobileNumber` | string | No       | Customer phone (with +)    |

#### Midtrans - Save Card

```json
{
  "provider": "MIDTRANS",
  "cardNumber": "5200000000001005",
  "cardExpMonth": "09",
  "cardExpYear": "2028"
}
```

#### Midtrans Parameters

| Field          | Type   | Required | Description             |
| -------------- | ------ | -------- | ----------------------- |
| `provider`     | string | Yes      | `MIDTRANS`              |
| `cardNumber`   | string | Yes      | Card number (16 digits) |
| `cardExpMonth` | string | Yes      | Expiry month (MM)       |
| `cardExpYear`  | string | Yes      | Expiry year (YYYY)      |

#### Response

```json
{
  "paymentTokenId": "pt-56ef1da0-6c92-490a-9ea8-803eaf404ce1",
  "pm_id": "pm-1234567890",
  "savedTokenId": "4811117d16c884-2cc7-4624-b0a8-10273b7f6cc8",
  "status": "SUCCESS",
  "message": "Payment method saved successfully"
}
```

**Xendit Response:**

| Field            | Type   | Description                         |
| ---------------- | ------ | ----------------------------------- |
| `paymentTokenId` | string | Xendit payment token ID (`pt-...`)  |
| `pm_id`          | string | Xendit payment method ID (`pm-...`) |
| `status`         | string | Token status (e.g., `ACTIVE`)       |
| `message`        | string | Success message                     |

**Midtrans Response:**

| Field          | Type   | Description                     |
| -------------- | ------ | ------------------------------- |
| `savedTokenId` | string | Midtrans saved token ID         |
| `status`       | string | Status (`SUCCESS` or `PENDING`) |
| `message`      | string | Success message                 |

**Note for Subscriptions:**

- Use `pm_id` (from Xendit response) as `metadata.pm_id` when creating Xendit subscriptions
- Use `savedTokenId` (from Midtrans response) as `metadata.saved_token_id` when creating Midtrans subscriptions

#### Using Saved Payment Methods

After saving a payment method, use the returned token in subsequent payments:

**For Xendit payments with saved token:**

```json
{
  "amount": 50000,
  "provider": "XENDIT",
  "applicationOrderId": "ORDER-12345",
  "xenditPaymentMethod": "CARD",
  "metadata": {
    "paymentTokenId": "pt-56ef1da0-6c92-490a-9ea8-803eaf404ce1"
  },
  "customerEmail": "customer@example.com"
}
```

**For Midtrans payments with saved token:**

```json
{
  "amount": 50000,
  "provider": "MIDTRANS",
  "applicationOrderId": "ORDER-12345",
  "midtransPaymentMethod": "credit_card",
  "metadata": {
    "tokenId": "4811117d16c884-2cc7-4624-b0a8-10273b7f6cc8",
    "saveTokenId": true
  },
  "customerEmail": "customer@example.com"
}
```

#### Notes

- **Xendit**: Returns a `paymentTokenId` that can be used with `/v3/payment_requests` for future payments. The token is linked to the customer.
- **Midtrans**: Returns a `savedTokenId` that can be used with `token_id` and `save_token_id: true` in subsequent charges for two-clicks payments.
- Saved tokens are provider-specific and cannot be interchanged between Xendit and Midtrans.
- Tokens may expire or become invalid; handle expiration appropriately in your application.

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

> **Important:** Subscriptions only support credit card payments. Use the [Save Payment Method](#save-payment-method) endpoint to obtain the required tokens (`pm_id` for Xendit, `saved_token_id` for Midtrans) before creating a subscription.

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
  "billingCycle": "MONTHLY",
  "intervalCount": 1,
  "customerEmail": "customer@example.com",
  "description": "Monthly subscription",
  "startDate": "2026-04-01T00:00:00Z",
  "endDate": "2027-04-01T00:00:00Z",
  "metadata": {
    "customerId": "cust-123",
    "pm_id": "pm-123"
  }
}
```

**Parameters:**

| Field                       | Type    | Required | Description                            |
| --------------------------- | ------- | -------- | -------------------------------------- |
| `amount`                    | number  | Yes      | Subscription amount                    |
| `provider`                  | string  | Yes      | `XENDIT` or `MIDTRANS`                 |
| `applicationSubscriptionId` | string  | No       | Your internal subscription ID          |
| `billingCycle`              | string  | No       | `DAILY`, `WEEKLY`, `MONTHLY`, `YEARLY` |
| `intervalCount`             | number  | No       | Billing interval (default: 1)          |
| `customerEmail`             | string  | No       | Customer email                         |
| `customerPhone`             | string  | No       | Customer phone                         |
| `description`               | string  | No       | Subscription description               |
| `startDate`                 | ISO8601 | No       | Subscription start date                |
| `endDate`                   | ISO8601 | No       | Subscription end date                  |
| `metadata`                  | object  | Yes      | Provider-specific subscription data    |

**Provider metadata requirements:**

- **XENDIT**: `metadata.customerId` and `metadata.pm_id` are required. The `pm_id` is the payment method ID obtained from Xendit's Create Payment Method API.
- **MIDTRANS**: `metadata.saved_token_id` is required. The `saved_token_id` is obtained from Midtrans's card tokenization (Get Token API).

**Midtrans example:**

```json
{
  "amount": 100000,
  "provider": "MIDTRANS",
  "applicationSubscriptionId": "SUB-002",
  "billingCycle": "MONTHLY",
  "intervalCount": 1,
  "metadata": {
    "saved_token_id": "4811117d16c884-2cc7-4624-b0a8-10273b7f6cc8"
  }
}
```

**Note:** Subscriptions only support credit card payments. Use the Save Payment Method endpoint to obtain the required tokens before creating a subscription.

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
    "paymentMethod": "CARD",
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

**Note:** For subscriptions, `paymentMethod` will be `CARD` for Xendit and `CREDIT_CARD` for Midtrans.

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
  "paymentMethod": "CARD",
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

| Code                     | Description                   |
| ------------------------ | ----------------------------- |
| `UNSUPPORTED_PROVIDER`   | Invalid payment provider      |
| `PAYMENT_NOT_FOUND`      | Payment not found             |
| `SUBSCRIPTION_NOT_FOUND` | Subscription not found        |
| `INVALID_CALLBACK_TOKEN` | Invalid webhook token         |
| `XENDIT_ERROR`           | Xendit API error              |
| `MIDTRANS_ERROR`         | Midtrans API error            |
| `MISSING_CARD_DETAILS`   | Missing required card details |
