const mongoose = require('mongoose');

const orderItemSchema = new mongoose.Schema(
  {
    base: { type: mongoose.Schema.Types.ObjectId, ref: 'Inventory', required: true },
    sauce: { type: mongoose.Schema.Types.ObjectId, ref: 'Inventory', required: true },
    cheese: { type: mongoose.Schema.Types.ObjectId, ref: 'Inventory', required: true },
    vegetables: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Inventory' }],
    // snapshot of names/prices at order time so history stays correct
    // even if inventory items are later renamed/deleted
    snapshot: {
      baseName: String,
      sauceName: String,
      cheeseName: String,
      vegetableNames: [String],
    },
    itemPrice: { type: Number, required: true },
    quantity: { type: Number, required: true, default: 1 },
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    items: [orderItemSchema],
    totalAmount: { type: Number, required: true },

    status: {
      type: String,
      enum: ['Order Received', 'In Kitchen', 'Sent to Delivery', 'Delivered', 'Cancelled'],
      default: 'Order Received',
    },

    payment: {
      razorpayOrderId: String,
      razorpayPaymentId: String,
      razorpaySignature: String,
      status: { type: String, enum: ['pending', 'paid', 'failed'], default: 'pending' },
    },

    deliveryAddress: { type: String, required: true },
    contactPhone: { type: String, required: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Order', orderSchema);
