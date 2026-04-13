// userController.js
const bcrypt = require('bcryptjs');
const { User, Booking, Payment, Property } = require('../models');
const { asyncHandler } = require('../middleware/errorHandler');
const { Op } = require('sequelize');

exports.getUsers = asyncHandler(async (req, res) => {
  const { page=1, limit=15, role, status, search, district } = req.query;
  const where = {};
  if (role) where.role = role;
  if (status) where.status = status;
  if (district) where.district = district;
  if (search) where[Op.or] = [
    { fullName: { [Op.iLike]: `%${search}%` } },
    { email: { [Op.iLike]: `%${search}%` } },
    { phone: { [Op.iLike]: `%${search}%` } }
  ];

  const { count, rows } = await User.findAndCountAll({
    where, attributes: { exclude: ['password','resetToken','resetTokenExpiry'] },
    order: [['createdAt','DESC']],
    limit: parseInt(limit), offset: (parseInt(page)-1)*parseInt(limit)
  });
  res.json({ success:true, data:rows, pagination:{ total:count, page:parseInt(page), pages:Math.ceil(count/limit) } });
});

exports.getUser = asyncHandler(async (req, res) => {
  const user = await User.findByPk(req.params.id, {
    attributes: { exclude: ['password','resetToken'] },
    include: [{ model: Booking, as:'bookings', limit:5, order:[['createdAt','DESC']] }]
  });
  if (!user) return res.status(404).json({ success:false, message:'User not found' });
  res.json({ success:true, data:user });
});

exports.updateUser = asyncHandler(async (req, res) => {
  const user = await User.findByPk(req.params.id);
  if (!user) return res.status(404).json({ success:false, message:'User not found' });
  if (req.user.role === 'tenant' && req.user.id !== req.params.id) {
    return res.status(403).json({ success:false, message:'Not authorized' });
  }
  const allowed = ['fullName','phone','address','district','avatar'];
  if (['superadmin','admin'].includes(req.user.role)) allowed.push('status','role');
  const updates = {};
  allowed.forEach(f => { if (req.body[f] !== undefined) updates[f] = req.body[f]; });
  await user.update(updates);
  res.json({ success:true, message:'User updated', data:user });
});

exports.deleteUser = asyncHandler(async (req, res) => {
  const user = await User.findByPk(req.params.id);
  if (!user) return res.status(404).json({ success:false, message:'User not found' });
  await user.destroy();
  res.json({ success:true, message:'User deleted' });
});

exports.getUserStats = asyncHandler(async (req, res) => {
  const { sequelize } = require('../models');
  const [stats] = await sequelize.query(`
    SELECT
      COUNT(*) as total,
      COUNT(*) FILTER (WHERE role='tenant') as tenants,
      COUNT(*) FILTER (WHERE role='owner') as owners,
      COUNT(*) FILTER (WHERE role='admin') as admins,
      COUNT(*) FILTER (WHERE status='active') as active,
      COUNT(*) FILTER (WHERE status='pending') as pending
    FROM "Users" WHERE "deletedAt" IS NULL
  `);
  res.json({ success:true, data:stats[0] });
});
