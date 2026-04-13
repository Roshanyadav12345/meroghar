const { Booking, Property, User, Agent, Notification, Payment } = require('../models');
const { asyncHandler } = require('../middleware/errorHandler');
const { v4: uuidv4 } = require('uuid');

const generateRef = () => `BK-${new Date().getFullYear()}-${uuidv4().slice(0,6).toUpperCase()}`;

// GET /api/bookings
exports.getBookings = asyncHandler(async (req, res) => {
  const { page = 1, limit = 10, status, tenantId, propertyId } = req.query;
  const where = {};
  if (status) where.status = status;
  if (tenantId) where.tenantId = tenantId;
  if (propertyId) where.propertyId = propertyId;
  if (req.user.role === 'tenant') where.tenantId = req.user.id;

  const { count, rows } = await Booking.findAndCountAll({
    where,
    include: [
      { model: User, as: 'tenant', attributes: ['id','fullName','email','phone'] },
      { model: Property, as: 'property', attributes: ['id','title','address','district','pricePerMonth','type'] },
      { model: Agent, as: 'agent', attributes: ['id','name','phone'] }
    ],
    order: [['createdAt','DESC']],
    limit: parseInt(limit),
    offset: (parseInt(page)-1) * parseInt(limit)
  });

  res.json({ success: true, data: rows, pagination: { total: count, page: parseInt(page), pages: Math.ceil(count/limit) } });
});

// GET /api/bookings/:id
exports.getBooking = asyncHandler(async (req, res) => {
  const booking = await Booking.findByPk(req.params.id, {
    include: ['tenant','property','agent',{ model: Payment, order: [['createdAt','DESC']] }]
  });
  if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' });
  if (req.user.role === 'tenant' && booking.tenantId !== req.user.id) {
    return res.status(403).json({ success: false, message: 'Not authorized' });
  }
  res.json({ success: true, data: booking });
});

// POST /api/bookings
exports.createBooking = asyncHandler(async (req, res) => {
  const { propertyId, tenantId, startDate, endDate, monthlyRent, agentId, notes, securityPaid } = req.body;

  const property = await Property.findByPk(propertyId);
  if (!property) return res.status(404).json({ success: false, message: 'Property not found' });
  if (property.status !== 'available') return res.status(400).json({ success: false, message: 'Property is not available' });

  const existing = await Booking.findOne({ where: { tenantId: tenantId || req.user.id, status: 'active' } });
  if (existing) return res.status(400).json({ success: false, message: 'Tenant already has an active booking' });

  const booking = await Booking.create({
    bookingRef: generateRef(),
    propertyId, agentId, notes, securityPaid,
    tenantId: tenantId || req.user.id,
    startDate, endDate,
    monthlyRent: monthlyRent || property.pricePerMonth,
    status: req.user.role === 'tenant' ? 'requested' : 'approved'
  });

  if (req.user.role !== 'tenant') {
    await property.update({ status: 'rented' });
    if (booking.status === 'approved') await booking.update({ approvedAt: new Date() });
  }

  const fullBooking = await Booking.findByPk(booking.id, { include: ['tenant','property','agent'] });
  res.status(201).json({ success: true, message: 'Booking created', data: fullBooking });
});

// PUT /api/bookings/:id/approve
exports.approveBooking = asyncHandler(async (req, res) => {
  const booking = await Booking.findByPk(req.params.id, { include: ['property','tenant'] });
  if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' });
  if (booking.status !== 'requested') return res.status(400).json({ success: false, message: 'Booking is not in requested state' });

  await booking.update({ status: 'active', approvedAt: new Date() });
  await booking.property.update({ status: 'rented' });

  await Notification.create({
    title: 'Booking Approved!',
    message: `Your booking for ${booking.property.title} has been approved.`,
    type: 'booking', userId: booking.tenantId
  });

  res.json({ success: true, message: 'Booking approved', data: booking });
});

// PUT /api/bookings/:id/cancel
exports.cancelBooking = asyncHandler(async (req, res) => {
  const { reason } = req.body;
  const booking = await Booking.findByPk(req.params.id, { include: ['property'] });
  if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' });

  await booking.update({ status: 'cancelled', cancelledAt: new Date(), cancelReason: reason });
  if (booking.property) await booking.property.update({ status: 'available' });

  res.json({ success: true, message: 'Booking cancelled', data: booking });
});

// PUT /api/bookings/:id/reject
exports.rejectBooking = asyncHandler(async (req, res) => {
  const { reason } = req.body;
  const booking = await Booking.findByPk(req.params.id, { include: ['tenant','property'] });
  if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' });

  await booking.update({ status: 'rejected', cancelReason: reason });
  await Notification.create({
    title: 'Booking Rejected',
    message: `Your booking request for ${booking.property?.title} was rejected. Reason: ${reason}`,
    type: 'booking', userId: booking.tenantId
  });

  res.json({ success: true, message: 'Booking rejected' });
});
