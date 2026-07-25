const express = require("express");
const router = express.Router();
const Product = require("../models/Product");
const { protect, adminOnly } = require("../middleware/auth");

// @route  GET /api/products
// @desc   List products, with optional search / category / department filters
// @query  ?search=rice&department=groceries&category=Grains%20%26%20Rice
router.get("/", async (req, res) => {
  try {
    const { search, department, category } = req.query;
    const filter = {};

    if (search) filter.name = { $regex: search, $options: "i" };
    if (department) filter.department = department;
    if (category) filter.category = category;

    const products = await Product.find(filter).sort({ featured: -1, name: 1 });
    res.json(products);
  } catch (err) {
    res.status(500).json({ message: "Could not load products", error: err.message });
  }
});

// @route  GET /api/products/categories
router.get("/categories", async (req, res) => {
  const categories = await Product.distinct("category");
  res.json(categories);
});

// @route  GET /api/products/:slug
router.get("/:slug", async (req, res) => {
  const product = await Product.findOne({ slug: req.params.slug });
  if (!product) return res.status(404).json({ message: "Product not found" });
  res.json(product);
});

// @route  POST /api/products   (admin only - add a new product)
router.post("/", protect, adminOnly, async (req, res) => {
  try {
    const product = await Product.create(req.body);
    res.status(201).json(product);
  } catch (err) {
    res.status(400).json({ message: "Could not create product", error: err.message });
  }
});

// @route  PUT /api/products/:id   (admin only)
router.put("/:id", protect, adminOnly, async (req, res) => {
  const product = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true });
  if (!product) return res.status(404).json({ message: "Product not found" });
  res.json(product);
});

// @route  DELETE /api/products/:id   (admin only)
router.delete("/:id", protect, adminOnly, async (req, res) => {
  const product = await Product.findByIdAndDelete(req.params.id);
  if (!product) return res.status(404).json({ message: "Product not found" });
  res.json({ message: "Product removed" });
});

module.exports = router;
