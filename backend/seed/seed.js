// Run with: npm run seed
// Wipes and reloads the product catalog, and makes sure a default admin exists.
require("dotenv").config();
const mongoose = require("mongoose");
const Product = require("../models/Product");
const User = require("../models/User");
const products = require("./products.json");

async function run() {
  await mongoose.connect(process.env.MONGO_URI);
  console.log("Connected. Seeding...");

  await Product.deleteMany({});
  await Product.insertMany(products);
  console.log(`Inserted ${products.length} products.`);

  const adminEmail = (process.env.ADMIN_EMAILS || "admin@freshmart.com").split(",")[0].trim();
  const existingAdmin = await User.findOne({ email: adminEmail });
  if (!existingAdmin) {
    await User.create({
      name: "Store Admin",
      email: adminEmail,
      password: "Admin123!", // change this immediately after first login
      role: "admin",
    });
    console.log(`Created default admin: ${adminEmail} / Admin123!  (please change this password)`);
  }

  console.log("Seeding complete.");
  process.exit(0);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
