const { ipKeyGenerator } = require('express-rate-limit');
const Counter = require('../models/Counter');
const { isProduction } = require('../config/env');
const { AppError } = require('../utils/http');
const { keyedHash } = require('../utils/crypto');

const MINUTE = 60 * 1000;

/** The client's address. One IPv6 customer owns a whole block, so the block counts as one. */
const addressOf = (req) => ipKeyGenerator(req.ip || 'unknown', 64);

/** Counts one attempt atomically and refuses it when there were too many. The count is shared by all server instances. */
const count = async (key, max, minutes, message) => {
  const now = new Date();
  const isOpen = { $gt: ['$resetAt', now] };
  const add = () =>
    Counter.findOneAndUpdate(
      { _id: keyedHash(key) },
      [
        {
          $set: {
            count: { $cond: [isOpen, { $add: ['$count', 1] }, 1] },
            resetAt: { $cond: [isOpen, '$resetAt', new Date(now.getTime() + minutes * MINUTE)] },
          },
        },
      ],
      { upsert: true, returnDocument: 'after', updatePipeline: true }
    ).lean();
  // Two first attempts at the same moment: the slower one finds the record on its second try.
  const counter = await add().catch((err) => (err.code === 11000 ? add() : Promise.reject(err)));
  if (counter.count > max) {
    throw new AppError(429, message, { retryAfter: Math.ceil((counter.resetAt - now) / 1000) });
  }
};

const forget = (...keys) => Counter.deleteMany({ _id: { $in: keys.map(keyedHash) } });

/** Middleware: at most `max` requests in `minutes`, by address or by signed-in user. */
const limit = (name, max, minutes, { by = 'address', message = 'Too many attempts. Please wait a few minutes and try again.' } = {}) =>
  async (req, res, next) => {
    try {
      await count(`${name}:${by === 'user' ? req.user._id : addressOf(req)}`, max, minutes, message);
      next();
    } catch (err) {
      next(err);
    }
  };

/** Changes to financial records: plenty for a person, too few for a script. Local sample data needs more. */
const limitWrites = ((guard) => (req, res, next) => (req.method === 'GET' ? next() : guard(req, res, next)))(
  limit('write', isProduction ? 120 : 2000, 1, { by: 'user', message: 'Too many changes at once. Please wait a minute.' })
);

const LOCKED = 'Too many failed attempts. Please wait 15 minutes and try again.';

const loginKeys = (req, email) => [`login:${email}:${addressOf(req)}`, `login:${email}`];
const clearLogin = (req, email) => forget(...loginKeys(req, email));

/**
 * Counts a sign-in before the password is checked, whether or not the email exists, so
 * the answer reveals nothing. One address gets 10 tries. All addresses together get 50
 * an hour, which stops a distributed attack without letting one person lock others out.
 * Returns a function that clears the count after success.
 */
const countLogin = async (req, email) => {
  const [pair, account] = loginKeys(req, email);
  await count(pair, 10, 15, LOCKED);
  await count(account, 50, 60, LOCKED);
  return () => clearLogin(req, email);
};

/** Guesses of a password or code by somebody who already holds part of the login. */
const countSecret = async (userID, name) => {
  const key = `${name}:${userID}`;
  await count(key, 10, 15, LOCKED);
  return () => forget(key);
};

module.exports = { limit, limitWrites, count, countLogin, clearLogin, countSecret };
