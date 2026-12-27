const mongoose = require('mongoose');

/** What a visitor sent with the Book a Demo form. It belongs to no user; only the admin reads it. */
const demoRequestSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, maxlength: 80 },
    email: { type: String, required: true, maxlength: 254 },
    company: { type: String, default: '', maxlength: 120 },
    preferredDate: { type: Date, default: null },
    message: { type: String, default: '', maxlength: 1000 },
    // Chosen by the browser for one submission, so a repeat is saved only once.
    clientKey: { type: String },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

demoRequestSchema.index({ createdAt: -1, _id: -1 });
demoRequestSchema.index({ clientKey: 1 }, { unique: true, partialFilterExpression: { clientKey: { $type: 'string' } } });

module.exports = mongoose.model('DemoRequest', demoRequestSchema);
