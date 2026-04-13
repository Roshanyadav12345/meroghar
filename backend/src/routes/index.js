const express = require('express');
const router = express.Router();
const rateLimit = require('express-rate-limit');

const { authenticate, authorize } = require('../middleware/auth');
const authCtrl = require('../controllers/authController');
const propCtrl = require('../controllers/propertyController');
const payCtrl  = require('../controllers/paymentController');
const bookCtrl = require('../controllers/bookingController');
const userCtrl = require('../controllers/userController');
const agentCtrl = require('../controllers/agentController');

const loginLimiter = rateLimit({ windowMs: 15*60*1000, max: 10, message: 'Too many login attempts, try again in 15 minutes' });
const apiLimiter  = rateLimit({ windowMs: 60*1000, max: 100 });

router.use(apiLimiter);

// ── Auth ────────────────────────────────────────────────────
router.post('/auth/register', authCtrl.register);
router.post('/auth/login', loginLimiter, authCtrl.login);
router.post('/auth/refresh', authCtrl.refreshToken);
router.post('/auth/forgot-password', authCtrl.forgotPassword);
router.post('/auth/reset-password', authCtrl.resetPassword);
router.get('/auth/me', authenticate, authCtrl.getMe);
router.put('/auth/change-password', authenticate, authCtrl.changePassword);

// ── Properties ──────────────────────────────────────────────
router.get('/properties', propCtrl.getProperties);
router.get('/properties/map', propCtrl.getMapProperties);
router.get('/properties/stats', authenticate, authorize('superadmin','admin'), propCtrl.getStats);
router.get('/properties/:id', propCtrl.getProperty);
router.post('/properties', authenticate, authorize('superadmin','admin','owner'), propCtrl.createProperty);
router.put('/properties/:id', authenticate, authorize('superadmin','admin','owner'), propCtrl.updateProperty);
router.delete('/properties/:id', authenticate, authorize('superadmin','admin'), propCtrl.deleteProperty);

// ── Bookings ────────────────────────────────────────────────
router.get('/bookings', authenticate, bookCtrl.getBookings);
router.get('/bookings/:id', authenticate, bookCtrl.getBooking);
router.post('/bookings', authenticate, bookCtrl.createBooking);
router.put('/bookings/:id/approve', authenticate, authorize('superadmin','admin'), bookCtrl.approveBooking);
router.put('/bookings/:id/cancel', authenticate, bookCtrl.cancelBooking);
router.put('/bookings/:id/reject', authenticate, authorize('superadmin','admin'), bookCtrl.rejectBooking);

// ── Payments ────────────────────────────────────────────────
router.get('/payments', authenticate, payCtrl.getPayments);
router.get('/payments/revenue-stats', authenticate, authorize('superadmin','admin'), payCtrl.getRevenueStats);
router.post('/payments/esewa/initiate', authenticate, payCtrl.initiateEsewa);
router.get('/payments/esewa/verify', payCtrl.verifyEsewa);
router.post('/payments/khalti/initiate', authenticate, payCtrl.initiateKhalti);
router.post('/payments/khalti/verify', authenticate, payCtrl.verifyKhalti);
router.post('/payments/bank-transfer', authenticate, payCtrl.bankTransfer);
router.put('/payments/:id/verify', authenticate, authorize('superadmin','admin'), payCtrl.verifyPayment);

// ── Users ───────────────────────────────────────────────────
router.get('/users', authenticate, authorize('superadmin','admin'), userCtrl.getUsers);
router.get('/users/stats', authenticate, authorize('superadmin','admin'), userCtrl.getUserStats);
router.get('/users/:id', authenticate, userCtrl.getUser);
router.put('/users/:id', authenticate, userCtrl.updateUser);
router.delete('/users/:id', authenticate, authorize('superadmin'), userCtrl.deleteUser);

// ── Agents ──────────────────────────────────────────────────
router.get('/agents', authenticate, agentCtrl.getAgents);
router.get('/agents/:id', authenticate, agentCtrl.getAgent);
router.post('/agents', authenticate, authorize('superadmin','admin'), agentCtrl.createAgent);
router.put('/agents/:id', authenticate, authorize('superadmin','admin'), agentCtrl.updateAgent);
router.delete('/agents/:id', authenticate, authorize('superadmin'), agentCtrl.deleteAgent);
router.post('/agents/:id/assign', authenticate, authorize('superadmin','admin'), agentCtrl.assignAgent);

// ── Notifications ───────────────────────────────────────────
router.get('/notifications', authenticate, async (req, res) => {
  const { Notification } = require('../models');
  const notifs = await Notification.findAll({ where: { userId: req.user.id }, order: [['createdAt','DESC']], limit: 20 });
  res.json({ success:true, data:notifs });
});
router.put('/notifications/:id/read', authenticate, async (req, res) => {
  const { Notification } = require('../models');
  await Notification.update({ isRead:true }, { where: { id: req.params.id, userId: req.user.id } });
  res.json({ success:true });
});

module.exports = router;
