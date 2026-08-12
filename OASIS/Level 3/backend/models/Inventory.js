const mongoose = require('mongoose');

const inventorySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    category: {
      type: String,
      enum: ['base', 'sauce', 'cheese', 'vegetable'],
      required: true,
    },
    price: { type: Number, required: true, default: 0 }, // extra price for this option
    stock: { type: Number, required: true, default: 0 },
    lowStockThreshold: { type: Number, default: 20 },
    lastAlertSentAt: { type: Date, default: null },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Inventory', inventorySchema);
