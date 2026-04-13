const { Notification } = require('../models');
const { asyncHandler } = require('../middleware/errorHandler');

exports.getNotifications = asyncHandler(async (req, res) => {
  const notifs = await Notification.findAll({
    where: { userId: req.user.id },
    order: [['createdAt', 'DESC']],
    limit: 30
  });
  const unreadCount = notifs.filter(n => !n.isRead).length;
  res.json({ success: true, data: notifs, unreadCount });
});

exports.markRead = asyncHandler(async (req, res) => {
  await Notification.update(
    { isRead: true },
    { where: { id: req.params.id, userId: req.user.id } }
  );
  res.json({ success: true });
});

exports.markAllRead = asyncHandler(async (req, res) => {
  await Notification.update(
    { isRead: true },
    { where: { userId: req.user.id, isRead: false } }
  );
  res.json({ success: true, message: 'All notifications marked as read' });
});

exports.deleteNotification = asyncHandler(async (req, res) => {
  await Notification.destroy({
    where: { id: req.params.id, userId: req.user.id }
  });
  res.json({ success: true });
});

// Helper to send notification and emit socket event
exports.sendNotification = async (io, userId, { title, message, type = 'system', link }) => {
  const notif = await Notification.create({ title, message, type, link, userId });
  if (io) {
    io.to(`user_${userId}`).emit('notification', {
      id: notif.id, title, message, type, createdAt: notif.createdAt
    });
  }
  return notif;
};
