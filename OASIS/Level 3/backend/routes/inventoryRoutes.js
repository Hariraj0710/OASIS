const express = require('express');
const Inventory = require('../models/Inventory');
const { protectAdmin } = require('../middleware/auth');

const router = express.Router();

// @route GET /api/inventory  (admin dashboard - all items, all categories)
router.get('/', protectAdmin, async (req, res) => {
  try {
    const items = await Inventory.find().sort({ category: 1, name: 1 });
    res.json(items);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// @route POST /api/inventory  (add a new inventory item)
router.post('/', protectAdmin, async (req, res) => {
  try {
    const { name, category, price, stock, lowStockThreshold } = req.body;
    const item = await Inventory.create({
      name,
      category,
      price: price || 0,
      stock: stock || 0,
      lowStockThreshold: lowStockThreshold || process.env.DEFAULT_LOW_STOCK_THRESHOLD || 20,
    });
    res.status(201).json(item);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// @route PUT /api/inventory/:id  (manual stock / details update)
router.put('/:id', protectAdmin, async (req, res) => {
  try {
    const { name, price, stock, lowStockThreshold, isActive } = req.body;
    const item = await Inventory.findById(req.params.id);
    if (!item) return res.status(404).json({ message: 'Item not found' });

    if (name !== undefined) item.name = name;
    if (price !== undefined) item.price = price;
    if (stock !== undefined) item.stock = stock;
    if (lowStockThreshold !== undefined) item.lowStockThreshold = lowStockThreshold;
    if (isActive !== undefined) item.isActive = isActive;

    // If stock was topped back up above threshold, allow future alerts again
    if (stock !== undefined && stock > item.lowStockThreshold) {
      item.lastAlertSentAt = null;
    }

    await item.save();
    res.json(item);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// @route DELETE /api/inventory/:id
router.delete('/:id', protectAdmin, async (req, res) => {
  try {
    const item = await Inventory.findByIdAndDelete(req.params.id);
    if (!item) return res.status(404).json({ message: 'Item not found' });
    res.json({ message: 'Item deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

module.exports = router;
