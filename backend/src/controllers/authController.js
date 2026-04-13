const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const { User } = require('../models');
const { asyncHandler } = require('../middleware/errorHandler');
const { sendEmail } = require('../utils/email');

const signToken = (user) => jwt.sign(
  { id: user.id, role: user.role, email: user.email },
  process.env.JWT_SECRET,
  { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
);

const signRefreshToken = (user) => jwt.sign(
  { id: user.id },
  process.env.JWT_REFRESH_SECRET,
  { expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '30d' }
);

// POST /api/auth/register
exports.register = asyncHandler(async (req, res) => {
  const { fullName, email, phone, password, role = 'tenant', address, district } = req.body;
  const exists = await User.findOne({ where: { email } });
  if (exists) return res.status(409).json({ success: false, message: 'Email already registered' });

  const hash = await bcrypt.hash(password, parseInt(process.env.BCRYPT_ROUNDS) || 12);
  const user = await User.create({
    fullName, email, phone, password: hash,
    role: ['tenant','owner'].includes(role) ? role : 'tenant',
    address, district, status: 'pending'
  });

  await sendEmail({
    to: email,
    subject: 'Welcome to Mero Ghar — मेरो घर',
    template: 'welcome',
    data: { name: fullName }
  });

  const token = signToken(user);
  res.status(201).json({
    success: true,
    message: 'Registration successful. Awaiting admin approval.',
    token,
    user: { id: user.id, fullName: user.fullName, email: user.email, role: user.role, status: user.status }
  });
});

// POST /api/auth/login
exports.login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ where: { email } });
  if (!user) return res.status(401).json({ success: false, message: 'Invalid credentials' });

  const match = await bcrypt.compare(password, user.password);
  if (!match) return res.status(401).json({ success: false, message: 'Invalid credentials' });

  if (user.status === 'suspended') return res.status(403).json({ success: false, message: 'Account suspended. Contact support.' });
  if (user.status === 'inactive') return res.status(403).json({ success: false, message: 'Account inactive' });

  await user.update({ lastLogin: new Date() });

  const token = signToken(user);
  const refreshToken = signRefreshToken(user);

  res.json({
    success: true,
    token, refreshToken,
    user: { id: user.id, fullName: user.fullName, email: user.email, role: user.role, status: user.status, avatar: user.avatar, district: user.district }
  });
});

// POST /api/auth/refresh
exports.refreshToken = asyncHandler(async (req, res) => {
  const { refreshToken } = req.body;
  if (!refreshToken) return res.status(401).json({ success: false, message: 'Refresh token required' });
  const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
  const user = await User.findByPk(decoded.id);
  if (!user) return res.status(401).json({ success: false, message: 'User not found' });
  const token = signToken(user);
  res.json({ success: true, token });
});

// POST /api/auth/forgot-password
exports.forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.body;
  const user = await User.findOne({ where: { email } });
  if (!user) return res.json({ success: true, message: 'If that email exists, a reset link has been sent.' });

  const token = crypto.randomBytes(32).toString('hex');
  await user.update({ resetToken: token, resetTokenExpiry: new Date(Date.now() + 3600000) });

  const resetUrl = `${process.env.CLIENT_URL}/reset-password?token=${token}`;
  await sendEmail({ to: email, subject: 'Reset your Mero Ghar password', template: 'resetPassword', data: { name: user.fullName, resetUrl } });

  res.json({ success: true, message: 'Password reset link sent to your email.' });
});

// POST /api/auth/reset-password
exports.resetPassword = asyncHandler(async (req, res) => {
  const { token, password } = req.body;
  const user = await User.findOne({ where: { resetToken: token } });
  if (!user || user.resetTokenExpiry < new Date()) {
    return res.status(400).json({ success: false, message: 'Invalid or expired reset token' });
  }
  const hash = await bcrypt.hash(password, parseInt(process.env.BCRYPT_ROUNDS) || 12);
  await user.update({ password: hash, resetToken: null, resetTokenExpiry: null });
  res.json({ success: true, message: 'Password reset successfully' });
});

// GET /api/auth/me
exports.getMe = asyncHandler(async (req, res) => {
  res.json({ success: true, user: req.user });
});

// PUT /api/auth/change-password
exports.changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const user = await User.findByPk(req.user.id);
  const match = await bcrypt.compare(currentPassword, user.password);
  if (!match) return res.status(400).json({ success: false, message: 'Current password incorrect' });
  const hash = await bcrypt.hash(newPassword, parseInt(process.env.BCRYPT_ROUNDS) || 12);
  await user.update({ password: hash });
  res.json({ success: true, message: 'Password changed successfully' });
});
