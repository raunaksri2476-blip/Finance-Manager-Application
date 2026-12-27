const DemoRequest = require('../models/DemoRequest');
const { count } = require('../services/throttle');
const { AppError } = require('../utils/http');
const serialize = require('../utils/serialize');

const PAGE_SIZE = 50;
const DAY_MINUTES = 24 * 60;
// All visitors together. Keeps a distributed flood from filling the database.
const MAX_PER_DAY = 300;

const createDemoRequest = async (req, res) => {
  const { name, email, company, preferredDate, message } = req.data;
  const clientKey = req.submissionKey;
  await count('demo-all', MAX_PER_DAY, DAY_MINUTES, 'We are receiving too many requests right now. Please try again tomorrow.');
  try {
    await DemoRequest.create({ name, email, company, preferredDate, message, ...(clientKey && { clientKey }) });
  } catch (err) {
    if (err.code !== 11000) throw err; // otherwise the same submission again, which is already saved
  }
  res.status(201).json({ ok: true });
};

const getDemoRequests = async (req, res) => {
  const { page } = req.data;
  const [requests, total] = await Promise.all([
    DemoRequest.find().sort({ createdAt: -1, _id: -1 }).skip((page - 1) * PAGE_SIZE).limit(PAGE_SIZE).lean(),
    DemoRequest.countDocuments(),
  ]);
  res.json({ requests: requests.map(serialize.demoRequest), total, page, hasMore: page * PAGE_SIZE < total });
};

const deleteDemoRequest = async (req, res) => {
  const result = await DemoRequest.deleteOne({ _id: req.params.id });
  if (!result.deletedCount) throw new AppError(404, 'This request no longer exists.');
  res.json({ ok: true });
};

module.exports = { createDemoRequest, getDemoRequests, deleteDemoRequest };
