const express = require('express');
const Inventory = require('../models/Inventory');
const { protectUser } = require('../middleware/auth');

const router = express.Router();

// @route GET /api/pizza/options
// Returns all active inventory grouped by category, for the pizza builder.
// Items with 0 stock are still shown but flagged, so the UI can disable them.
router.get('/options', protectUser, async (req, res) => {
  try {
    const items = await Inventory.find({ isActive: true }).sort({ name: 1 });

    const grouped = { base: [], sauce: [], cheese: [], vegetable: [] };
    items.forEach((item) => {
      grouped[item.category].push({
        _id: item._id,
        name: item.name,
        price: item.price,
        inStock: item.stock > 0,
        stock: item.stock,
      });
    });

    res.json(grouped);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

module.exports = router;
