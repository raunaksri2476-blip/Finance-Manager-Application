const mongoose = require('mongoose');
const Goal = require('../models/Goal');
const { notifyGoalComplete } = require('../services/notificationService');
const { AppError } = require('../utils/http');
const { requireRoom, MAX_CONTRIBUTIONS } = require('../utils/quota');
const serialize = require('../utils/serialize');

const missing = () => new AppError(404, 'This goal no longer exists.');

/** Recomputes the saved amount from the contributions inside the same atomic update. */
const RESUM = { $set: { currentAmount: { $round: [{ $sum: '$contributions.amount' }, 2] } } };

const respondWith = async (req, res, status, goal) => {
  if (goal.currentAmount >= goal.targetAmount) await notifyGoalComplete(req.user, goal);
  res.status(status).json({ goal: serialize.goal(goal, req.today) });
};

const getGoals = async (req, res) => {
  const goals = await Goal.find({ userID: req.user._id }).sort({ deadline: 1 }).lean();
  res.json({ goals: goals.map((g) => serialize.goal(g, req.today)) });
};

const createGoal = async (req, res) => {
  const { name, target, saved, deadline, description } = req.data;
  await requireRoom(Goal, req.user._id);
  const goal = await Goal.create({
    userID: req.user._id,
    goalName: name,
    targetAmount: target,
    currentAmount: saved,
    deadline,
    description,
    contributions: saved > 0 ? [{ amount: saved, date: req.today, note: 'Starting amount' }] : [],
  });
  await respondWith(req, res, 201, goal);
};

const updateGoal = async (req, res) => {
  const { name, target, deadline, description } = req.data;
  const goal = await Goal.findOne({ _id: req.params.id, userID: req.user._id });
  if (!goal) throw missing();
  if (name !== undefined) goal.goalName = name;
  if (target !== undefined) goal.targetAmount = target;
  if (deadline !== undefined) goal.deadline = deadline;
  if (description !== undefined) goal.description = description;
  await goal.save();
  await respondWith(req, res, 200, goal);
};

const addContribution = async (req, res) => {
  const { amount, date, note } = req.data;
  const clientKey = req.submissionKey;
  const own = { _id: req.params.id, userID: req.user._id };
  const entry = { _id: new mongoose.Types.ObjectId(), amount, date: date || req.today, note: note || '', ...(clientKey && { clientKey }) };
  const goal = await Goal.findOneAndUpdate(
    { ...own, ...(clientKey && { 'contributions.clientKey': { $ne: clientKey } }), [`contributions.${MAX_CONTRIBUTIONS - 1}`]: { $exists: false } },
    // $literal keeps a note such as "$name" from being read as a field path.
    [{ $set: { contributions: { $concatArrays: ['$contributions', [{ $literal: entry }]] } } }, RESUM],
    { returnDocument: 'after', updatePipeline: true }
  );
  if (!goal) {
    const existing = await Goal.findOne(own);
    if (!existing) throw missing();
    const saved = clientKey && existing.contributions.find((c) => c.clientKey === clientKey);
    if (!saved) throw new AppError(409, `A goal can have at most ${MAX_CONTRIBUTIONS} contributions.`);
    if (saved.amount !== amount) throw new AppError(409, 'This contribution was already saved with another amount. Please check the goal.');
    return respondWith(req, res, 201, existing); // the same submission again
  }
  return respondWith(req, res, 201, goal);
};

const removeContribution = async (req, res) => {
  const { id, contributionId } = req.params;
  if (!mongoose.isValidObjectId(contributionId)) throw missing();
  const goal = await Goal.findOneAndUpdate(
    { _id: id, userID: req.user._id, 'contributions._id': contributionId },
    [
      {
        $set: {
          contributions: {
            $filter: { input: '$contributions', cond: { $ne: ['$$this._id', new mongoose.Types.ObjectId(contributionId)] } },
          },
        },
      },
      RESUM,
    ],
    { returnDocument: 'after', updatePipeline: true }
  );
  if (!goal) throw new AppError(404, 'This contribution no longer exists.');
  res.json({ goal: serialize.goal(goal, req.today) });
};

const deleteGoal = async (req, res) => {
  const result = await Goal.deleteOne({ _id: req.params.id, userID: req.user._id });
  if (!result.deletedCount) throw missing();
  res.json({ ok: true });
};

module.exports = { getGoals, createGoal, updateGoal, addContribution, removeContribution, deleteGoal };
