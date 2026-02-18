# Payment Service (Stripe) — Backend Mini Project

A backend payment integration service demonstrating real payment flows:
- Stripe PaymentIntent creation
- Idempotent order creation
- Webhook-based payment confirmation
- Secure webhook signature verification
- Order state tracking (PENDING → SUCCESS/FAILED)

## Tech Stack
- Node.js, Express
- MongoDB (Mongoose)
- Stripe (Test mode)

## Features
- Create payment (PaymentIntent) and store order in DB
- Idempotency support to prevent duplicate orders
- Stripe webhook handler to update order status
- Order status API to check payment state

## Project Structure
- payment-service/
- server.js
- config/db.js
- models/Order.js
- controllers/paymentController.js
- routes/paymentRoutes.js
- middleware/requestLogger.js


## Payment Flow Diagram

```mermaid
sequenceDiagram
  participant User
  participant Backend
  participant Stripe
  participant DB

  User->>Backend: POST /api/payment/create (amount, currency)
  Backend->>Stripe: Create PaymentIntent
  Stripe-->>Backend: PaymentIntent (id, client_secret)
  Backend->>DB: Save Order (status=PENDING, paymentIntentId)
  Backend-->>User: clientSecret + orderId

  Stripe-->>Backend: POST /webhook (payment_intent.succeeded)
  Backend->>Stripe: Verify signature (raw body)
  Backend->>DB: Update Order (status=SUCCESS)

```

## Setup

### 1) Install dependencies
```bash
npm install
```
### 2) Create a .env file
```bash
PORT=5000
MONGO_URI=your_mongodb_uri
STRIPE_SECRET_KEY=your_stripe_secret_key
STRIPE_WEBHOOK_SECRET=your_webhook_secret
```
### 3) Run server
```bash
node server.js
```

## Webhook Setup (Stripe CLI)

### 1) Login
```bash
stripe login
```
### 2) Start webhook forwarding
```bash
stripe listen --forward-to localhost:5000/webhook
```
- Copy the whsec_... secret into .env and restart the server.

## API Endpoints

### Create payment

POST /api/payment/create

Body: 

```JSON
{
  "amount": 50000,
  "currency": "inr"
}
```
### Get order status

- GET /api/payment/status/:orderId

## Testing Payment Success (CLI)

1. Create payment using the API
2. Confirm payment using Stripe CLI
   
```bash
stripe payment_intents confirm pi_xxx --payment-method pm_card_visa
```
- Webhook will update the DB order status to SUCCESS.

## Screenshots

![alt text](screenshots/payment_response.png)
![alt text](screenshots/stripe_dashboard_success.png)

