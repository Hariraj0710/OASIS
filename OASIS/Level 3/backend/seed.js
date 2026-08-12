require('dotenv').config();
const mongoose = require('mongoose');
const Admin = require('./models/Admin');
const Inventory = require('./models/Inventory');

const run = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected to MongoDB for seeding...');

  // ---- Admin ----
  const existingAdmin = await Admin.findOne({ email: process.env.SEED_ADMIN_EMAIL });
  if (!existingAdmin) {
    await Admin.create({
      name: 'Super Admin',
      email: process.env.SEED_ADMIN_EMAIL,
      password: process.env.SEED_ADMIN_PASSWORD,
    });
    console.log(`✅ Admin created: ${process.env.SEED_ADMIN_EMAIL}`);
  } else {
    console.log('ℹ️  Admin already exists, skipping.');
  }

  // ---- Inventory ----
  const count = await Inventory.countDocuments();
  if (count === 0) {
    const items = [
      // Bases (5)
      { name: 'Thin Crust', category: 'base', price: 0, stock: 100 },
      { name: 'Classic Hand-Tossed', category: 'base', price: 20, stock: 100 },
      { name: 'Cheese Burst', category: 'base', price: 60, stock: 100 },
      { name: 'Whole Wheat', category: 'base', price: 30, stock: 100 },
      { name: 'Gluten-Free', category: 'base', price: 80, stock: 100 },

      // Sauces (5)
      { name: 'Classic Tomato', category: 'sauce', price: 0, stock: 100 },
      { name: 'BBQ', category: 'sauce', price: 15, stock: 100 },
      { name: 'Pesto', category: 'sauce', price: 25, stock: 100 },
      { name: 'Alfredo (White Sauce)', category: 'sauce', price: 25, stock: 100 },
      { name: 'Peri Peri', category: 'sauce', price: 20, stock: 100 },

      // Cheese
      { name: 'Mozzarella', category: 'cheese', price: 0, stock: 100 },
      { name: 'Cheddar', category: 'cheese', price: 20, stock: 100 },
      { name: 'Parmesan', category: 'cheese', price: 30, stock: 100 },
      { name: 'Vegan Cheese', category: 'cheese', price: 40, stock: 100 },

      // Vegetables
      { name: 'Onion', category: 'vegetable', price: 10, stock: 100 },
      { name: 'Capsicum', category: 'vegetable', price: 10, stock: 100 },
      { name: 'Mushroom', category: 'vegetable', price: 20, stock: 100 },
      { name: 'Sweet Corn', category: 'vegetable', price: 15, stock: 100 },
      { name: 'Black Olives', category: 'vegetable', price: 20, stock: 100 },
      { name: 'Tomato', category: 'vegetable', price: 10, stock: 100 },
      { name: 'Jalapeno', category: 'vegetable', price: 15, stock: 100 },
      { name: 'Baby Corn', category: 'vegetable', price: 20, stock: 100 },
    ];

    await Inventory.insertMany(items);
    console.log(`✅ Seeded ${items.length} inventory items`);
  } else {
    console.log('ℹ️  Inventory already populated, skipping.');
  }

  await mongoose.disconnect();
  console.log('🌱 Seeding complete.');
  process.exit(0);
};

run().catch((err) => {
  console.error('Seeding failed:', err);
  process.exit(1);
});
