const mongoose = require("mongoose");

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    slug: { type: String, required: true, unique: true },
    category: { type: String, required: true }, // e.g. "Grains & Rice", "Vegetables", "Electronics"
    department: { type: String, enum: ["groceries", "electronics", "household"], required: true },
    price: { type: Number, required: true },
    unit: { type: String, default: "each" }, // e.g. "1kg bag", "per unit"
    image: { type: String, required: true }, // path/filename of product image
    description: { type: String, default: "" },
    stock: { type: Number, default: 100 },
    rating: { type: Number, default: 4.5 },
    featured: { type: Boolean, default: false },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Product", productSchema);
