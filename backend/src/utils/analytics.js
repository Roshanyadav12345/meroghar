// src/utils/analytics.js
const { sequelize, Property, User, Booking, Payment, Agent } = require('../models');

exports.getDashboardStats = async () => {
  const [propStats] = await sequelize.query(`
    SELECT
      COUNT(*) as total,
      COUNT(*) FILTER (WHERE status = 'available') as available,
      COUNT(*) FILTER (WHERE status = 'rented') as rented,
      COUNT(*) FILTER (WHERE status = 'maintenance') as maintenance,
      ROUND(AVG(CAST("pricePerMonth" AS DECIMAL)), 0) as avg_price
    FROM "Properties" WHERE "deletedAt" IS NULL
  `);

  const [userStats] = await sequelize.query(`
    SELECT
      COUNT(*) as total,
      COUNT(*) FILTER (WHERE role = 'tenant') as tenants,
      COUNT(*) FILTER (WHERE role = 'owner') as owners,
      COUNT(*) FILTER (WHERE role = 'admin') as admins,
      COUNT(*) FILTER (WHERE status = 'active') as active,
      COUNT(*) FILTER (WHERE status = 'pending') as pending
    FROM "Users" WHERE "deletedAt" IS NULL
  `);

  const [bookingStats] = await sequelize.query(`
    SELECT
      COUNT(*) as total,
      COUNT(*) FILTER (WHERE status = 'active') as active,
      COUNT(*) FILTER (WHERE status = 'requested') as pending_approval,
      COUNT(*) FILTER (WHERE status = 'expired') as expired
    FROM "Bookings"
  `);

  const [paymentStats] = await sequelize.query(`
    SELECT
      COALESCE(SUM(CASE WHEN status='completed' THEN amount ELSE 0 END), 0) as total_collected,
      COALESCE(SUM(CASE WHEN status='pending' THEN amount ELSE 0 END), 0) as total_pending,
      COUNT(CASE WHEN status='completed' THEN 1 END) as paid_count,
      COUNT(CASE WHEN status='pending' THEN 1 END) as pending_count
    FROM "Payments"
  `);

  const [monthlyRevenue] = await sequelize.query(`
    SELECT
      TO_CHAR(DATE_TRUNC('month', "paidAt"), 'Mon YYYY') as month,
      SUM(amount) as revenue,
      COUNT(*) as transactions
    FROM "Payments"
    WHERE status = 'completed'
      AND "paidAt" >= NOW() - INTERVAL '12 months'
    GROUP BY DATE_TRUNC('month', "paidAt")
    ORDER BY DATE_TRUNC('month', "paidAt")
  `);

  return {
    properties: propStats[0],
    users: userStats[0],
    bookings: bookingStats[0],
    payments: paymentStats[0],
    monthlyRevenue
  };
};

exports.getOccupancyRate = async () => {
  const [result] = await sequelize.query(`
    SELECT
      ROUND(
        COUNT(*) FILTER (WHERE status = 'rented') * 100.0 / NULLIF(COUNT(*), 0),
        1
      ) as occupancy_rate
    FROM "Properties" WHERE "deletedAt" IS NULL
  `);
  return result[0]?.occupancy_rate || 0;
};
