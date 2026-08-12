const jwt = require('jsonwebtoken');
const crypto = require('crypto');

const generateUserToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });

const generateAdminToken = (id) =>
  jwt.sign({ id }, process.env.ADMIN_JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });

const generateRandomToken = () => crypto.randomBytes(32).toString('hex');

module.exports = { generateUserToken, generateAdminToken, generateRandomToken };
