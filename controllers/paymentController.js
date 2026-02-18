const Stripe = require("stripe");
const { v4: uuidv4 } = require("uuid");
const Order = require("../models/Order");

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

exports.createPayment = async (req, res) => {
  try {
    const { amount, currency } = req.body;

    if (!amount || amount <= 0) {
      return res.status(400).json({ message: "Invalid amount" });
    }

    const idempotencyKey =
      req.headers["idempotency-key"] || uuidv4();

    const existingOrder = await Order.findOne({ idempotencyKey });

    if (existingOrder) {
      return res.json({
        message: "Order already exists",
        order: existingOrder,
      });
    }

    const paymentIntent = await stripe.paymentIntents.create({
        amount,
        currency,
        automatic_payment_methods: {
        enabled: true,
        allow_redirects: "never",
        },
    });

    const order = await Order.create({
      orderId: uuidv4(),
      amount,
      currency,
      paymentIntentId: paymentIntent.id,
      status: "PENDING",
      idempotencyKey,
    });

    res.status(201).json({
      clientSecret: paymentIntent.client_secret,
      order,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.handleWebhook = async (req, res) => {
  const sig = req.headers["stripe-signature"];
  let event;

  try {
    event = stripe.webhooks.constructEvent(
      req.body,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET
    );
  } catch (err) {
    console.log("❌ Signature verification failed:", err.message);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  console.log("✅ Webhook received:", event.type);

  const paymentIntent = event.data.object;
  console.log("🔍 Stripe PaymentIntent ID:", paymentIntent.id);

  if (event.type === "payment_intent.succeeded") {
    const updatedOrder = await Order.findOneAndUpdate(
      { paymentIntentId: paymentIntent.id },
      { status: "SUCCESS" },
      { returnDocument: "after" }
    );

    console.log("🛠 Updated Order:", updatedOrder);
  }

  res.json({ received: true });
  console.log("Received event:", event.type, "for PaymentIntent:", paymentIntent.id);
};

exports.getOrderStatus = async (req, res) => {
  try {
    const { orderId } = req.params;

    const order = await Order.findOne({ orderId });

    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    return res.json({
      orderId: order.orderId,
      status: order.status,
      amount: order.amount,
      currency: order.currency,
      paymentIntentId: order.paymentIntentId,
      updatedAt: order.updatedAt,
    });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};
