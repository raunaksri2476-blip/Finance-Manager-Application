const mongoose = require('mongoose');
const ownedByUser = require('../utils/tenant');

const notificationSchema = new mongoose.Schema(
  {
    userID: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, immutable: true },
    title: { type: String, required: true },
    message: { type: String, required: true },
    type: { type: String, enum: ['info', 'warning', 'success', 'danger'], default: 'info' },
    link: { type: String, default: '' },
    isRead: { type: Boolean, default: false },
    // One alert per event, e.g. "budget:<id>:2026-12:over".
    dedupeKey: { type: String, required: true },
  },
  { timestamps: true }
);

notificationSchema.index({ userID: 1, dedupeKey: 1 }, { unique: true });
notificationSchema.index({ userID: 1, createdAt: -1 });

notificationSchema.plugin(ownedByUser);

module.exports = mongoose.model('Notification', notificationSchema);
