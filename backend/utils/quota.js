const { AppError } = require('./http');

/** Far above normal use. Keeps one user, or a script, from filling the shared database. */
const LIMITS = { Account: 100, Category: 200, Budget: 200, Goal: 100, Transaction: 50000 };
const MAX_CONTRIBUTIONS = 1000;

const requireRoom = async (Model, userID) => {
  const limit = LIMITS[Model.modelName];
  if ((await Model.countDocuments({ userID }, { limit })) >= limit) {
    throw new AppError(409, `You have reached the limit of ${limit} ${Model.collection.name}. Delete some that you no longer need first.`);
  }
};

module.exports = { requireRoom, MAX_CONTRIBUTIONS };
