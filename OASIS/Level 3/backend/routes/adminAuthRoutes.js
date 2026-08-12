const express = require('express');
const Admin = require('../models/Admin');
const { generateAdminToken } = require('../utils/generateToken');
const { protectAdmin } = require('../middleware/auth');

const router = express.Router();

// NOTE: There is intentionally NO public admin-registration route.
// Admins are created via `npm run seed` or directly in the database
// by an existing admin/developer, keeping this flow fully separate
// from the user registration flow.

// @route POST /api/admin/auth/login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const admin = await Admin.findOne({ email });

    if (!admin || !(await admin.comparePassword(password))) {
      return res.status(401).json({ message: 'Invalid admin credentials' });
    }

    res.json({
      token: generateAdminToken(admin._id),
      admin: { id: admin._id, name: admin.name, email: admin.email },
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// @route GET /api/admin/auth/me
router.get('/me', protectAdmin, async (req, res) => {
  res.json({ admin: req.admin });
});

module.exports = router;
