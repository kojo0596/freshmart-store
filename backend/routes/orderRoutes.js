const express = require("express");
const router = express.Router();
const Order = require("../models/Order");
const Product = require("../models/Product");
const { protect } = require("../middleware/auth");

const isMock = () => (process.env.PAYMENT_MODE || "mock") === "mock";
const stripe =
  !isMock() && process.env.STRIPE_SECRET_KEY
    ? require("stripe")(process.env.STRIPE_SECRET_KEY)
    : null;

// @route  POST /api/orders
// @desc   Place a new order from the customer's cart
// body: { items: [{productId, quantity}], shippingAddress }
router.post("/", protect, async (req, res) => {
  try {
    const { items, shippingAddress } = req.body;
    if (!items || items.length === 0) {
      return res.status(400).json({ message: "Your cart is empty" });
    }

    // Re-price every item from the database - never trust prices sent by the browser
    const orderItems = [];
    let itemsTotal = 0;

    for (const line of items) {
      const product = await Product.findById(line.productId);
      if (!product) continue;
      const quantity = Math.max(1, parseInt(line.quantity) || 1);
      itemsTotal += product.price * quantity;
      orderItems.push({
        product: product._id,
        name: product.name,
        image: product.image,
        price: product.price,
        quantity,
      });
    }

    if (orderItems.length === 0) {
      return res.status(400).json({ message: "No valid items in cart" });
    }

    const deliveryFee = itemsTotal >= 50 ? 0 : 3.99;
    const totalPrice = itemsTotal + deliveryFee;

    const order = await Order.create({
      user: req.user._id,
      items: orderItems,
      shippingAddress,
      itemsTotal,
      deliveryFee,
      totalPrice,
      paymentMethod: isMock() ? "mock" : "stripe",
    });

    res.status(201).json(order);
  } catch (err) {
    res.status(500).json({ message: "Could not place order", error: err.message });
  }
});

// @route  POST /api/orders/:id/pay
// @desc   Pay for an order. In mock mode this instantly "succeeds".
//         In stripe mode, the frontend confirms a Stripe PaymentIntent first
//         and sends its id + status here.
router.post("/:id/pay", protect, async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) return res.status(404).json({ message: "Order not found" });
  if (String(order.user) !== String(req.user._id)) {
    return res.status(403).json({ message: "Not your order" });
  }

  if (isMock()) {
    order.isPaid = true;
    order.paidAt = new Date();
    order.paymentResult = { id: "MOCK-" + Date.now(), status: "succeeded" };
    order.status = "confirmed";
  } else {
    const { paymentIntentId } = req.body;
    if (!paymentIntentId) return res.status(400).json({ message: "Missing paymentIntentId" });
    const intent = await stripe.paymentIntents.retrieve(paymentIntentId);
    if (intent.status !== "succeeded") {
      return res.status(400).json({ message: "Payment has not succeeded yet" });
    }
    order.isPaid = true;
    order.paidAt = new Date();
    order.paymentResult = { id: intent.id, status: intent.status };
    order.status = "confirmed";
  }

  await order.save();
  res.json(order);
});

// @route  POST /api/orders/create-payment-intent
// @desc   Stripe mode only - creates a PaymentIntent for the given amount (in dollars)
router.post("/create-payment-intent", protect, async (req, res) => {
  if (isMock()) {
    return res.status(400).json({ message: "Server is running in mock payment mode" });
  }
  try {
    const { amount } = req.body; // dollars
    const intent = await stripe.paymentIntents.create({
      amount: Math.round(amount * 100),
      currency: "usd",
      automatic_payment_methods: { enabled: true },
    });
    res.json({ clientSecret: intent.client_secret });
  } catch (err) {
    res.status(500).json({ message: "Could not start payment", error: err.message });
  }
});

// @route  GET /api/orders/mine
router.get("/mine", protect, async (req, res) => {
  const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
  res.json(orders);
});

// @route  GET /api/orders/:id
router.get("/:id", protect, async (req, res) => {
  const order = await Order.findById(req.params.id).populate("user", "name email");
  if (!order) return res.status(404).json({ message: "Order not found" });
  if (String(order.user._id) !== String(req.user._id) && req.user.role !== "admin") {
    return res.status(403).json({ message: "Not authorized to view this order" });
  }
  res.json(order);
});

module.exports = router;
