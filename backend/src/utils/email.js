const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: process.env.SMTP_PORT,
  auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
});

const templates = {
  welcome: ({ name }) => ({
    subject: 'Welcome to Mero Ghar — मेरो घर 🏠',
    html: `<div style="font-family:sans-serif;max-width:500px;margin:0 auto">
      <h2 style="color:#c0392b">Welcome, ${name}!</h2>
      <p>Thank you for joining <strong>Mero Ghar</strong> — Nepal's trusted house rental platform.</p>
      <p>Your account is under review. You'll be notified once approved.</p>
      <p style="color:#7f8c8d;font-size:12px">Mero Ghar Team · meroghar.np</p>
    </div>`
  }),
  resetPassword: ({ name, resetUrl }) => ({
    subject: 'Reset your Mero Ghar password',
    html: `<div style="font-family:sans-serif;max-width:500px;margin:0 auto">
      <h2>Password Reset</h2>
      <p>Hi ${name}, click the link below to reset your password:</p>
      <a href="${resetUrl}" style="background:#c0392b;color:#fff;padding:12px 24px;border-radius:8px;text-decoration:none;display:inline-block;margin:16px 0">Reset Password</a>
      <p style="color:#7f8c8d;font-size:12px">This link expires in 1 hour. If you didn't request this, ignore this email.</p>
    </div>`
  }),
  paymentReceipt: ({ name, amount, txnRef, property, month }) => ({
    subject: `Payment Receipt — Rs ${amount}`,
    html: `<div style="font-family:sans-serif;max-width:500px;margin:0 auto">
      <h2 style="color:#27ae60">Payment Confirmed ✅</h2>
      <p>Hi ${name}, your payment has been received.</p>
      <table style="width:100%;border-collapse:collapse">
        <tr><td>Property</td><td><strong>${property}</strong></td></tr>
        <tr><td>Month</td><td>${month}</td></tr>
        <tr><td>Amount</td><td><strong>Rs ${amount}</strong></td></tr>
        <tr><td>Reference</td><td>${txnRef}</td></tr>
      </table>
    </div>`
  })
};

exports.sendEmail = async ({ to, subject, template, data, html }) => {
  try {
    const content = template && templates[template] ? templates[template](data || {}) : { subject, html };
    await transporter.sendMail({
      from: `"Mero Ghar" <${process.env.EMAIL_FROM}>`,
      to,
      subject: content.subject,
      html: content.html
    });
    return true;
  } catch (err) {
    console.error('Email error:', err.message);
    return false;
  }
};
