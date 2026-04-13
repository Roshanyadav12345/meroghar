const { Op } = require('sequelize');
const { Property, User, Agent, Booking } = require('../models');
const { asyncHandler } = require('../middleware/errorHandler');

// GET /api/properties
exports.getProperties = asyncHandler(async (req, res) => {
  const {
    page = 1, limit = 12, district, type, status = 'available',
    minPrice, maxPrice, bedrooms, search, sortBy = 'createdAt', order = 'DESC'
  } = req.query;

  const where = {};
  if (district) where.district = district;
  if (type) where.type = type;
  if (status) where.status = status;
  if (bedrooms) where.bedrooms = { [Op.gte]: parseInt(bedrooms) };
  if (minPrice || maxPrice) {
    where.pricePerMonth = {};
    if (minPrice) where.pricePerMonth[Op.gte] = parseFloat(minPrice);
    if (maxPrice) where.pricePerMonth[Op.lte] = parseFloat(maxPrice);
  }
  if (search) {
    where[Op.or] = [
      { title: { [Op.iLike]: `%${search}%` } },
      { address: { [Op.iLike]: `%${search}%` } },
      { district: { [Op.iLike]: `%${search}%` } }
    ];
  }

  const offset = (parseInt(page) - 1) * parseInt(limit);
  const { count, rows } = await Property.findAndCountAll({
    where,
    include: [
      { model: User, as: 'owner', attributes: ['id', 'fullName', 'phone', 'email'] },
      { model: Agent, as: 'agent', attributes: ['id', 'name', 'phone', 'rating'] }
    ],
    order: [[sortBy, order]],
    limit: parseInt(limit),
    offset
  });

  res.json({
    success: true,
    data: rows,
    pagination: { total: count, page: parseInt(page), limit: parseInt(limit), pages: Math.ceil(count / limit) }
  });
});

// GET /api/properties/:id
exports.getProperty = asyncHandler(async (req, res) => {
  const property = await Property.findByPk(req.params.id, {
    include: [
      { model: User, as: 'owner', attributes: ['id', 'fullName', 'phone', 'email'] },
      { model: Agent, as: 'agent', attributes: ['id', 'name', 'phone', 'email', 'rating', 'areaAssigned'] },
      { model: Booking, as: 'bookings', where: { status: 'active' }, required: false, limit: 1 }
    ]
  });
  if (!property) return res.status(404).json({ success: false, message: 'Property not found' });
  await property.increment('viewCount');
  res.json({ success: true, data: property });
});

// POST /api/properties
exports.createProperty = asyncHandler(async (req, res) => {
  const property = await Property.create({ ...req.body, ownerId: req.user.id });
  if (req.body.agentId) {
    await Agent.increment('totalAssigned', { where: { id: req.body.agentId } });
  }
  res.status(201).json({ success: true, message: 'Property created successfully', data: property });
});

// PUT /api/properties/:id
exports.updateProperty = asyncHandler(async (req, res) => {
  const property = await Property.findByPk(req.params.id);
  if (!property) return res.status(404).json({ success: false, message: 'Property not found' });
  if (req.user.role === 'owner' && property.ownerId !== req.user.id) {
    return res.status(403).json({ success: false, message: 'Not authorized' });
  }
  await property.update(req.body);
  res.json({ success: true, message: 'Property updated', data: property });
});

// DELETE /api/properties/:id
exports.deleteProperty = asyncHandler(async (req, res) => {
  const property = await Property.findByPk(req.params.id);
  if (!property) return res.status(404).json({ success: false, message: 'Property not found' });
  await property.destroy();
  res.json({ success: true, message: 'Property deleted' });
});

// GET /api/properties/map — all with coords for map
exports.getMapProperties = asyncHandler(async (req, res) => {
  const properties = await Property.findAll({
    where: { latitude: { [Op.ne]: null }, longitude: { [Op.ne]: null } },
    attributes: ['id', 'title', 'type', 'status', 'pricePerMonth', 'district', 'latitude', 'longitude', 'bedrooms'],
    include: [{ model: Agent, as: 'agent', attributes: ['name', 'phone'] }]
  });
  res.json({ success: true, data: properties });
});

// GET /api/properties/stats
exports.getStats = asyncHandler(async (req, res) => {
  const { sequelize } = require('../models');
  const [stats] = await sequelize.query(`
    SELECT
      COUNT(*) as total,
      COUNT(*) FILTER (WHERE status = 'available') as available,
      COUNT(*) FILTER (WHERE status = 'rented') as rented,
      COUNT(*) FILTER (WHERE status = 'maintenance') as maintenance,
      COALESCE(AVG(CAST("pricePerMonth" AS DECIMAL)), 0) as avg_price
    FROM "Properties" WHERE "deletedAt" IS NULL
  `);
  res.json({ success: true, data: stats[0] });
});
