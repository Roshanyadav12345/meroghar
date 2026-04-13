const { asyncHandler } = require('../middleware/errorHandler');
const { getDashboardStats, getOccupancyRate } = require('../utils/analytics');

// GET /api/dashboard/stats  — superadmin/admin only
exports.getDashboard = asyncHandler(async (req, res) => {
  const [stats, occupancy] = await Promise.all([
    getDashboardStats(),
    getOccupancyRate()
  ]);

  res.json({
    success: true,
    data: {
      ...stats,
      occupancyRate: occupancy
    }
  });
});
