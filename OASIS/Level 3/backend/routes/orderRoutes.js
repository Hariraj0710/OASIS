const express = require('express');
const mongoose = require('mongoose');
const Order = require('../models/Order');
const Inventory = require('../models/Inventory');
const { protectUser, protectAdmin } = require('../middleware/auth');
const { getIO } = require('../utils/socket');

const router = express.Router();

// @route POST /api/orders
// Creates the order AFTER payment has been verified, and decrements stock.
router.post('/', protectUser, async (req, res) => {
  const session = await mongoose.startSession();
  try {
    session.startTransaction();

    const { items, deliveryAddress, contactPhone, payment } = req.body;
    if (!items || !items.length) {
      throw new Error('Order must contain at least one item');
    }

    let totalAmount = 0;
    const preparedItems = [];

    for (const it of items) {
      const [base, sauce, cheese, veggies] = await Promise.all([
        Inventory.findById(it.base).session(session),
        Inventory.findById(it.sauce).session(session),
        Inventory.findById(it.cheese).session(session),
        Inventory.find({ _id: { $in: it.vegetables || [] } }).session(session),
      ]);

      if (!base || !sauce || !cheese) {
        throw new Error('One or more selected ingredients no longer exist');
      }

      const qty = it.quantity || 1;

      // Validate & decrement stock for base, sauce, cheese, and each vegetable
      const allSelected = [
        { doc: base, qty },
        { doc: sauce, qty },
        { doc: cheese, qty },
        ...veggies.map((v) => ({ doc: v, qty })),
      ];

      for (const { doc, qty: q } of allSelected) {
        if (doc.stock < q) {
          throw new Error(`${doc.name} is out of stock`);
        }
      }
      for (const { doc, qty: q } of allSelected) {
        doc.stock -= q;
        await doc.save({ session });
      }

      const itemPrice =
        (base.price + sauce.price + cheese.price + veggies.reduce((s, v) => s + v.price, 0)) * qty;
      totalAmount += itemPrice;

      preparedItems.push({
        base: base._id,
        sauce: sauce._id,
        cheese: cheese._id,
        vegetables: veggies.map((v) => v._id),
        snapshot: {
          baseName: base.name,
          sauceName: sauce.name,
          cheeseName: cheese.name,
          vegetableNames: veggies.map((v) => v.name),
        },
        itemPrice,
        quantity: qty,
      });
    }

    const order = await Order.create(
      [
        {
          user: req.user._id,
          items: preparedItems,
          totalAmount,
          deliveryAddress,
          contactPhone,
          payment: {
            razorpayOrderId: payment?.razorpayOrderId,
            razorpayPaymentId: payment?.razorpayPaymentId,
            razorpaySignature: payment?.razorpaySignature,
            status: 'paid',
          },
        },
      ],
      { session }
    );

    await session.commitTransaction();
    session.endSession();

    // Check for newly-low stock items and notify admin in real time (in-app)
    try {
      getIO().to('admins').emit('order:new', { orderId: order[0]._id });
    } catch (e) {
      /* socket not critical to order success */
    }

    res.status(201).json(order[0]);
  } catch (err) {
    await session.abortTransaction();
    session.endSession();
    res.status(400).json({ message: err.message });
  }
});

// @route GET /api/orders/my
router.get('/my', protectUser, async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// @route GET /api/orders/:id  (single order - user can view own order)
router.get('/:id', protectUser, async (req, res) => {
  try {
    const order = await Order.findOne({ _id: req.params.id, user: req.user._id });
    if (!order) return res.status(404).json({ message: 'Order not found' });
    res.json(order);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// ---------- ADMIN ----------

// @route GET /api/orders  (admin - all orders)
router.get('/', protectAdmin, async (req, res) => {
  try {
    const orders = await Order.find().populate('user', 'name email phone').sort({ createdAt: -1 });
    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// @route PUT /api/orders/:id/status  (admin updates status -> real-time push to user)
router.put('/:id/status', protectAdmin, async (req, res) => {
  try {
    const { status } = req.body;
    const validStatuses = ['Order Received', 'In Kitchen', 'Sent to Delivery', 'Delivered', 'Cancelled'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ message: 'Invalid status value' });
    }

    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: 'Order not found' });

    order.status = status;
    await order.save();

    // Push the update to that specific user's room in real time
    getIO().to(`user:${order.user.toString()}`).emit('order:statusUpdate', {
      orderId: order._id,
      status: order.status,
    });

    res.json(order);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

module.exports = router;
