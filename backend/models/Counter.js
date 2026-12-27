const mongoose = require('mongoose');

/** Attempts within a time window, shared by every server instance. `_id` is a keyed hash. */
const counterSchema = new mongoose.Schema(
  { _id: String, count: { type: Number, required: true }, resetAt: { type: Date, required: true } },
  { versionKey: false }
);

counterSchema.index({ resetAt: 1 }, { expireAfterSeconds: 0 });

module.exports = mongoose.model('Counter', counterSchema);
