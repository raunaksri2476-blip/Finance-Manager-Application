const Notification = require('../models/Notification');
const { AppError } = require('../utils/http');
const serialize = require('../utils/serialize');

const getNotifications = async (req, res) => {
  const userID = req.user._id;
  const [items, unread] = await Promise.all([
    Notification.find({ userID }).sort({ createdAt: -1 }).limit(30).lean(),
    Notification.countDocuments({ userID, isRead: false }),
  ]);
  res.json({ notifications: items.map(serialize.notification), unread });
};

const markAsRead = async (req, res) => {
  const result = await Notification.updateOne({ _id: req.params.id, userID: req.user._id }, { isRead: true });
  if (!result.matchedCount) throw new AppError(404, 'This notification no longer exists.');
  res.json({ ok: true });
};

const markAllAsRead = async (req, res) => {
  await Notification.updateMany({ userID: req.user._id, isRead: false }, { isRead: true });
  res.json({ ok: true });
};

module.exports = { getNotifications, markAsRead, markAllAsRead };
