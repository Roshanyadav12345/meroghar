'use strict';
const { Sequelize, DataTypes } = require('sequelize');
const config = require('../config/database')[process.env.NODE_ENV || 'development'];

const sequelize = new Sequelize(config.database, config.username, config.password, config);

// ── User Model ──────────────────────────────────────────────
const User = sequelize.define('User', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  fullName: { type: DataTypes.STRING, allowNull: false },
  email: { type: DataTypes.STRING, allowNull: false, unique: true, validate: { isEmail: true } },
  phone: { type: DataTypes.STRING, allowNull: false },
  password: { type: DataTypes.STRING, allowNull: false },
  role: { type: DataTypes.ENUM('superadmin','admin','owner','tenant'), defaultValue: 'tenant' },
  status: { type: DataTypes.ENUM('active','inactive','pending','suspended'), defaultValue: 'pending' },
  avatar: { type: DataTypes.STRING },
  address: { type: DataTypes.TEXT },
  district: { type: DataTypes.STRING },
  resetToken: { type: DataTypes.STRING },
  resetTokenExpiry: { type: DataTypes.DATE },
  lastLogin: { type: DataTypes.DATE },
  isVerified: { type: DataTypes.BOOLEAN, defaultValue: false }
}, { timestamps: true, paranoid: true });

// ── Property Model ───────────────────────────────────────────
const Property = sequelize.define('Property', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  title: { type: DataTypes.STRING, allowNull: false },
  description: { type: DataTypes.TEXT },
  type: { type: DataTypes.ENUM('apartment','house','villa','flat','room','commercial'), allowNull: false },
  status: { type: DataTypes.ENUM('available','rented','maintenance','inactive'), defaultValue: 'available' },
  pricePerMonth: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
  securityDeposit: { type: DataTypes.DECIMAL(10, 2) },
  bedrooms: { type: DataTypes.INTEGER, defaultValue: 1 },
  bathrooms: { type: DataTypes.INTEGER, defaultValue: 1 },
  area: { type: DataTypes.DECIMAL(10, 2) },
  floor: { type: DataTypes.INTEGER },
  totalFloors: { type: DataTypes.INTEGER },
  address: { type: DataTypes.TEXT, allowNull: false },
  ward: { type: DataTypes.STRING },
  municipality: { type: DataTypes.STRING },
  district: { type: DataTypes.STRING, allowNull: false },
  province: { type: DataTypes.STRING },
  latitude: { type: DataTypes.DECIMAL(10, 8) },
  longitude: { type: DataTypes.DECIMAL(11, 8) },
  images: { type: DataTypes.ARRAY(DataTypes.TEXT), defaultValue: [] },
  amenities: { type: DataTypes.ARRAY(DataTypes.STRING), defaultValue: [] },
  furnishing: { type: DataTypes.ENUM('furnished','semi-furnished','unfurnished'), defaultValue: 'unfurnished' },
  parking: { type: DataTypes.BOOLEAN, defaultValue: false },
  water: { type: DataTypes.BOOLEAN, defaultValue: true },
  electricity: { type: DataTypes.BOOLEAN, defaultValue: true },
  internet: { type: DataTypes.BOOLEAN, defaultValue: false },
  viewCount: { type: DataTypes.INTEGER, defaultValue: 0 }
}, { timestamps: true, paranoid: true });

// ── Booking Model ────────────────────────────────────────────
const Booking = sequelize.define('Booking', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  bookingRef: { type: DataTypes.STRING, unique: true },
  status: { type: DataTypes.ENUM('requested','approved','active','expired','cancelled','rejected'), defaultValue: 'requested' },
  startDate: { type: DataTypes.DATEONLY, allowNull: false },
  endDate: { type: DataTypes.DATEONLY },
  monthlyRent: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
  securityPaid: { type: DataTypes.DECIMAL(10, 2), defaultValue: 0 },
  notes: { type: DataTypes.TEXT },
  approvedAt: { type: DataTypes.DATE },
  cancelledAt: { type: DataTypes.DATE },
  cancelReason: { type: DataTypes.TEXT }
}, { timestamps: true });

// ── Payment Model ────────────────────────────────────────────
const Payment = sequelize.define('Payment', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  txnRef: { type: DataTypes.STRING, unique: true },
  amount: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
  method: { type: DataTypes.ENUM('esewa','khalti','bank_transfer','cash','cheque'), allowNull: false },
  status: { type: DataTypes.ENUM('pending','completed','failed','refunded'), defaultValue: 'pending' },
  month: { type: DataTypes.STRING },
  year: { type: DataTypes.INTEGER },
  gateway_ref: { type: DataTypes.STRING },
  gateway_response: { type: DataTypes.JSONB },
  paidAt: { type: DataTypes.DATE },
  remarks: { type: DataTypes.TEXT },
  receiptUrl: { type: DataTypes.STRING }
}, { timestamps: true });

// ── Agent Model ──────────────────────────────────────────────
const Agent = sequelize.define('Agent', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  name: { type: DataTypes.STRING, allowNull: false },
  phone: { type: DataTypes.STRING, allowNull: false },
  email: { type: DataTypes.STRING, validate: { isEmail: true } },
  areaAssigned: { type: DataTypes.STRING },
  district: { type: DataTypes.STRING },
  status: { type: DataTypes.ENUM('active','on_leave','inactive'), defaultValue: 'active' },
  rating: { type: DataTypes.DECIMAL(2, 1), defaultValue: 5.0 },
  totalAssigned: { type: DataTypes.INTEGER, defaultValue: 0 },
  experience: { type: DataTypes.INTEGER, defaultValue: 0 },
  bio: { type: DataTypes.TEXT },
  avatar: { type: DataTypes.STRING }
}, { timestamps: true });

// ── Notification Model ───────────────────────────────────────
const Notification = sequelize.define('Notification', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  title: { type: DataTypes.STRING, allowNull: false },
  message: { type: DataTypes.TEXT, allowNull: false },
  type: { type: DataTypes.ENUM('payment','booking','maintenance','system','alert'), defaultValue: 'system' },
  isRead: { type: DataTypes.BOOLEAN, defaultValue: false },
  link: { type: DataTypes.STRING }
}, { timestamps: true });

// ── Associations ─────────────────────────────────────────────
// Property owned by User
Property.belongsTo(User, { as: 'owner', foreignKey: 'ownerId' });
User.hasMany(Property, { as: 'properties', foreignKey: 'ownerId' });

// Property assigned to Agent
Property.belongsTo(Agent, { as: 'agent', foreignKey: 'agentId' });
Agent.hasMany(Property, { as: 'properties', foreignKey: 'agentId' });

// Booking links Tenant + Property
Booking.belongsTo(User, { as: 'tenant', foreignKey: 'tenantId' });
Booking.belongsTo(Property, { as: 'property', foreignKey: 'propertyId' });
Booking.belongsTo(Agent, { as: 'agent', foreignKey: 'agentId' });
User.hasMany(Booking, { as: 'bookings', foreignKey: 'tenantId' });
Property.hasMany(Booking, { as: 'bookings', foreignKey: 'propertyId' });

// Payment links to Booking + User
Payment.belongsTo(Booking, { foreignKey: 'bookingId' });
Payment.belongsTo(User, { as: 'paidBy', foreignKey: 'userId' });
Booking.hasMany(Payment, { foreignKey: 'bookingId' });

// Notifications
Notification.belongsTo(User, { foreignKey: 'userId' });
User.hasMany(Notification, { foreignKey: 'userId' });

module.exports = { sequelize, User, Property, Booking, Payment, Agent, Notification };
