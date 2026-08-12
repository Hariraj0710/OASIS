const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT) || 587,
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

const sendEmail = async ({ to, subject, html }) => {
  try {
    await transporter.sendMail({
      from: process.env.EMAIL_FROM,
      to,
      subject,
      html,
    });
  } catch (err) {
    // Don't crash the request flow just because SMTP isn't configured yet
    console.error('❌ Email send failed:', err.message);
  }
};

const sendVerificationEmail = (to, token) => {
  const link = `${process.env.CLIENT_URL}/verify-email/${token}`;
  return sendEmail({
    to,
    subject: 'Verify your email - Pizza Delivery',
    html: `
      <h2>Welcome to Pizza Delivery 🍕</h2>
      <p>Please verify your email address by clicking the link below:</p>
      <a href="${link}" style="background:#e63946;color:#fff;padding:10px 20px;text-decoration:none;border-radius:6px;">Verify Email</a>
      <p>Or copy this link: ${link}</p>
      <p>This link expires in 24 hours.</p>
    `,
  });
};

const sendPasswordResetEmail = (to, token) => {
  const link = `${process.env.CLIENT_URL}/reset-password/${token}`;
  return sendEmail({
    to,
    subject: 'Password Reset - Pizza Delivery',
    html: `
      <h2>Password Reset Request</h2>
      <p>Click the link below to reset your password. This link expires in 1 hour.</p>
      <a href="${link}" style="background:#e63946;color:#fff;padding:10px 20px;text-decoration:none;border-radius:6px;">Reset Password</a>
      <p>Or copy this link: ${link}</p>
      <p>If you didn't request this, you can safely ignore this email.</p>
    `,
  });
};

const sendLowStockAlert = (to, items) => {
  const rows = items
    .map(
      (i) =>
        `<tr><td style="padding:6px 12px;border:1px solid #ddd;">${i.name}</td><td style="padding:6px 12px;border:1px solid #ddd;">${i.category}</td><td style="padding:6px 12px;border:1px solid #ddd;">${i.stock}</td><td style="padding:6px 12px;border:1px solid #ddd;">${i.lowStockThreshold}</td></tr>`
    )
    .join('');

  return sendEmail({
    to,
    subject: `⚠️ Low Stock Alert - ${items.length} item(s) need restocking`,
    html: `
      <h2>Low Stock Alert</h2>
      <p>The following inventory items have fallen below their threshold:</p>
      <table style="border-collapse:collapse;">
        <tr style="background:#f1f1f1;">
          <th style="padding:6px 12px;border:1px solid #ddd;">Item</th>
          <th style="padding:6px 12px;border:1px solid #ddd;">Category</th>
          <th style="padding:6px 12px;border:1px solid #ddd;">Current Stock</th>
          <th style="padding:6px 12px;border:1px solid #ddd;">Threshold</th>
        </tr>
        ${rows}
      </table>
      <p>Please restock soon to avoid order disruptions.</p>
    `,
  });
};

module.exports = {
  sendEmail,
  sendVerificationEmail,
  sendPasswordResetEmail,
  sendLowStockAlert,
};
