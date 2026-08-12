const cron = require('node-cron');
const Inventory = require('../models/Inventory');
const { sendLowStockAlert } = require('../utils/email');

// Runs on the schedule defined in STOCK_CHECK_CRON (default: every hour).
// To avoid spamming the admin, an item only triggers another email once its
// stock has been topped back up above threshold and then drops again
// (lastAlertSentAt is cleared on restock in inventoryRoutes.js).
const startStockCheckJob = () => {
  const schedule = process.env.STOCK_CHECK_CRON || '0 * * * *';

  cron.schedule(schedule, async () => {
    try {
      const lowStockItems = await Inventory.find({
        isActive: true,
        lastAlertSentAt: null,
        $expr: { $lt: ['$stock', '$lowStockThreshold'] },
      });

      if (lowStockItems.length === 0) return;

      await sendLowStockAlert(process.env.ADMIN_ALERT_EMAIL, lowStockItems);

      await Inventory.updateMany(
        { _id: { $in: lowStockItems.map((i) => i._id) } },
        { $set: { lastAlertSentAt: new Date() } }
      );

      console.log(`📩 Low stock alert sent for ${lowStockItems.length} item(s)`);
    } catch (err) {
      console.error('❌ Stock check job failed:', err.message);
    }
  });

  console.log(`⏰ Stock check cron scheduled: "${schedule}"`);
};

module.exports = startStockCheckJob;
