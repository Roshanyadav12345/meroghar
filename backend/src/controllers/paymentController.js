const axios = require('axios');
const crypto = require('crypto');
const { v4: uuidv4 } = require('uuid');
const { Payment, Booking, User, Property, Notification } = require('../models');
const { asyncHandler } = require('../middleware/errorHandler');

// Initiate eSewa Payment
exports.initiateEsewa = asyncHandler(async (req, res) => {
  const { bookingId, amount, remarks } = req.body;
  const booking = await Booking.findByPk(bookingId, { include: ['property', 'tenant'] });
  if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' });

  const txnRef = `MG-${Date.now()}-${uuidv4().slice(0,8).toUpperCase()}`;

  const payment = await Payment.create({
    txnRef, amount, method: 'esewa', status: 'pending',
    bookingId, userId: req.user.id,
    month: new Date().toLocaleString('default', { month: 'long' }),
    year: new Date().getFullYear(),
    remarks
  });

  // eSewa form data
  const esewaData = {
    amt: amount,
    psc: 0,
    pdc: 0,
    txAmt: 0,
    tAmt: amount,
    pid: txnRef,
    scd: process.env.ESEWA_MERCHANT_CODE,
    su: `${process.env.ESEWA_SUCCESS_URL}?ref=${txnRef}&method=esewa`,
    fu: `${process.env.ESEWA_FAILURE_URL}?ref=${txnRef}`
  };

  res.json({
    success: true,
    data: { paymentId: payment.id, txnRef, esewaUrl: `${process.env.ESEWA_BASE_URL}/epay/main`, esewaData }
  });
});

// Verify eSewa Payment
exports.verifyEsewa = asyncHandler(async (req, res) => {
  const { oid, amt, refId } = req.query;
  const payment = await Payment.findOne({ where: { txnRef: oid } });
  if (!payment) return res.status(404).json({ success: false, message: 'Payment not found' });

  // Verify with eSewa
  try {
    const verifyUrl = `${process.env.ESEWA_BASE_URL}/epay/transrec`;
    const response = await axios.get(verifyUrl, {
      params: { amt, rid: refId, pid: oid, scd: process.env.ESEWA_MERCHANT_CODE }
    });

    if (response.data.includes('<response_code>Success</response_code>')) {
      await payment.update({ status: 'completed', gateway_ref: refId, paidAt: new Date(), gateway_response: { refId, amt } });
      await notifyPaymentSuccess(payment);
      return res.json({ success: true, message: 'Payment verified', data: payment });
    }
  } catch (err) {
    console.error('eSewa verification error:', err.message);
  }

  await payment.update({ status: 'failed' });
  res.status(400).json({ success: false, message: 'Payment verification failed' });
});

// Initiate Khalti Payment
exports.initiateKhalti = asyncHandler(async (req, res) => {
  const { bookingId, amount, remarks } = req.body;
  const booking = await Booking.findByPk(bookingId, { include: ['property'] });
  if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' });

  const txnRef = `MG-KH-${Date.now()}-${uuidv4().slice(0,8).toUpperCase()}`;
  const payment = await Payment.create({
    txnRef, amount, method: 'khalti', status: 'pending',
    bookingId, userId: req.user.id,
    month: new Date().toLocaleString('default', { month: 'long' }),
    year: new Date().getFullYear(),
    remarks
  });

  // Khalti initiation
  const khaltiPayload = {
    return_url: `${process.env.CLIENT_URL}/payment/khalti-verify`,
    website_url: process.env.CLIENT_URL,
    amount: amount * 100, // Khalti uses paisa
    purchase_order_id: txnRef,
    purchase_order_name: `Rent — ${booking.property?.title || 'Property'}`,
    customer_info: { name: req.user.fullName, email: req.user.email, phone: req.user.phone }
  };

  const response = await axios.post(`${process.env.KHALTI_BASE_URL}/epayment/initiate/`, khaltiPayload, {
    headers: { Authorization: `Key ${process.env.KHALTI_SECRET_KEY}` }
  });

  await payment.update({ gateway_ref: response.data.pidx });
  res.json({ success: true, data: { paymentId: payment.id, txnRef, khaltiUrl: response.data.payment_url, pidx: response.data.pidx } });
});

// Verify Khalti Payment
exports.verifyKhalti = asyncHandler(async (req, res) => {
  const { pidx } = req.body;
  const response = await axios.post(`${process.env.KHALTI_BASE_URL}/epayment/lookup/`, { pidx }, {
    headers: { Authorization: `Key ${process.env.KHALTI_SECRET_KEY}` }
  });

  const payment = await Payment.findOne({ where: { gateway_ref: pidx } });
  if (!payment) return res.status(404).json({ success: false, message: 'Payment not found' });

  if (response.data.status === 'Completed') {
    await payment.update({ status: 'completed', paidAt: new Date(), gateway_response: response.data });
    await notifyPaymentSuccess(payment);
    return res.json({ success: true, message: 'Payment successful', data: payment });
  }

  res.status(400).json({ success: false, message: 'Payment not completed', data: response.data });
});

// Bank Transfer — manual verification
exports.bankTransfer = asyncHandler(async (req, res) => {
  const { bookingId, amount, bankName, accountNumber, transactionNumber, remarks } = req.body;
  const txnRef = `MG-BT-${Date.now()}-${uuidv4().slice(0,8).toUpperCase()}`;

  const payment = await Payment.create({
    txnRef, amount, method: 'bank_transfer', status: 'pending',
    bookingId, userId: req.user.id,
    month: new Date().toLocaleString('default', { month: 'long' }),
    year: new Date().getFullYear(),
    remarks,
    gateway_response: { bankName, accountNumber, transactionNumber }
  });

  res.status(201).json({ success: true, message: 'Bank transfer submitted. Pending admin verification.', data: payment });
});

// GET /api/payments — all payments (admin) or own (tenant)
exports.getPayments = asyncHandler(async (req, res) => {
  const { page = 1, limit = 10, status, method, bookingId } = req.query;
  const where = {};
  if (status) where.status = status;
  if (method) where.method = method;
  if (bookingId) where.bookingId = bookingId;
  if (req.user.role === 'tenant') where.userId = req.user.id;

  const { count, rows } = await Payment.findAndCountAll({
    where,
    include: [
      { model: Booking, include: [{ model: Property, attributes: ['title', 'district'] }] },
      { model: User, as: 'paidBy', attributes: ['fullName', 'email', 'phone'] }
    ],
    order: [['createdAt', 'DESC']],
    limit: parseInt(limit),
    offset: (parseInt(page) - 1) * parseInt(limit)
  });

  res.json({ success: true, data: rows, pagination: { total: count, page: parseInt(page), pages: Math.ceil(count / limit) } });
});

// PUT /api/payments/:id/verify — admin manual verify bank transfer
exports.verifyPayment = asyncHandler(async (req, res) => {
  const payment = await Payment.findByPk(req.params.id);
  if (!payment) return res.status(404).json({ success: false, message: 'Payment not found' });
  await payment.update({ status: 'completed', paidAt: new Date() });
  await notifyPaymentSuccess(payment);
  res.json({ success: true, message: 'Payment verified', data: payment });
});

// Dashboard revenue stats
exports.getRevenueStats = asyncHandler(async (req, res) => {
  const { sequelize } = require('../models');
  const [monthly] = await sequelize.query(`
    SELECT
      TO_CHAR(DATE_TRUNC('month', "paidAt"), 'Mon') as month,
      SUM(amount) as revenue,
      COUNT(*) as transactions
    FROM "Payments"
    WHERE status = 'completed' AND "paidAt" >= NOW() - INTERVAL '12 months'
    GROUP BY DATE_TRUNC('month', "paidAt")
    ORDER BY DATE_TRUNC('month', "paidAt")
  `);

  const [summary] = await sequelize.query(`
    SELECT
      SUM(CASE WHEN status='completed' THEN amount ELSE 0 END) as total_collected,
      SUM(CASE WHEN status='pending' THEN amount ELSE 0 END) as total_pending,
      SUM(CASE WHEN status='failed' THEN amount ELSE 0 END) as total_failed,
      COUNT(CASE WHEN status='completed' THEN 1 END) as paid_count,
      COUNT(CASE WHEN status='pending' THEN 1 END) as pending_count
    FROM "Payments"
  `);

  res.json({ success: true, data: { monthly, summary: summary[0] } });
});

async function notifyPaymentSuccess(payment) {
  try {
    const io = require('../server').io;
    await Notification.create({
      title: 'Payment Received',
      message: `Payment of Rs ${payment.amount} received via ${payment.method}`,
      type: 'payment',
      userId: payment.userId
    });
    if (io) io.to(`user_${payment.userId}`).emit('payment_success', { amount: payment.amount, txnRef: payment.txnRef });
  } catch (e) { console.error('Notification error:', e.message); }
}
