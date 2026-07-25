const express = require("express");
const router = express.Router();
const Order = require("../models/Order");
const Product = require("../models/Product");
const User = require("../models/User");
const { protect, adminOnly } = require("../middleware/auth");

router.use(protect, adminOnly);

// @route  GET /api/admin/orders
// @desc   Every order placed on the store, newest first
router.get("/orders", async (req, res) => {
  const orders = await Order.find().populate("user", "name email").sort({ createdAt: -1 });
  res.json(orders);
});

// @route  PUT /api/admin/orders/:id/status
// body: { status: "confirmed" | "packed" | "out_for_delivery" | "delivered" | "cancelled" }
router.put("/orders/:id/status", async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) return res.status(404).json({ message: "Order not found" });
  order.status = req.body.status;
  await order.save();
  res.json(order);
});

// @route  GET /api/admin/stats
// @desc   Quick numbers for the dashboard header
router.get("/stats", async (req, res) => {
  const [orderCount, productCount, customerCount, revenueAgg] = await Promise.all([
    Order.countDocuments(),
    Product.countDocuments(),
    User.countDocuments({ role: "customer" }),
    Order.aggregate([{ $match: { isPaid: true } }, { $group: { _id: null, total: { $sum: "$totalPrice" } } }]),
  ]);

  res.json({
    orderCount,
    productCount,
    customerCount,
    revenue: revenueAgg[0]?.total || 0,
  });
});

module.exports = router;
