const User = require('../models/User');
const serialize = require('../utils/serialize');

const PAGE_SIZE = 50;
const WEEK_MS = 7 * 24 * 60 * 60 * 1000;
const SORTS = { joined: { createdAt: -1, _id: -1 }, login: { lastLoginAt: -1, _id: -1 } };

/** Everyone with an account. Reads names, emails and two dates, and never anyone's finances. */
const getMembers = async (req, res) => {
  const { search, sort, page } = req.data;
  const pattern = search && new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
  const filter = pattern ? { $or: [{ name: pattern }, { email: pattern }] } : {};
  const joined = { signupPending: { $ne: true } }; // not people who never confirmed their sign-up
  const recent = { $gte: new Date(Date.now() - WEEK_MS) };

  const [members, matching, total, joinedThisWeek, loggedInThisWeek] = await Promise.all([
    User.find({ ...filter, ...joined }).select('name email createdAt lastLoginAt').sort(SORTS[sort]).skip((page - 1) * PAGE_SIZE).limit(PAGE_SIZE).lean(),
    User.countDocuments({ ...filter, ...joined }),
    User.countDocuments(joined),
    User.countDocuments({ ...joined, createdAt: recent }),
    User.countDocuments({ lastLoginAt: recent }),
  ]);
  res.json({
    members: members.map(serialize.member), matching, total, joinedThisWeek, loggedInThisWeek, page, hasMore: page * PAGE_SIZE < matching,
  });
};

module.exports = { getMembers };
