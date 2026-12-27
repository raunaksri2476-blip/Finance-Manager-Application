const mongoose = require('mongoose');
const Session = require('../models/Session');
const { isProduction } = require('../config/env');
const { randomToken, sameHash, sha256 } = require('./crypto');

const MINUTE = 60 * 1000;
const DAY = 24 * 60 * MINUTE;

const MAX_AGE = 7 * DAY; // sign in again after a week
const MAX_IDLE = DAY; // or after a day without use
// Time to type the code of the second step. Email can take a while to arrive.
const STAGE_AGE = { mfa: 5 * MINUTE, email: 20 * MINUTE, active: MAX_AGE };
const ROTATE_AFTER = 15 * MINUTE; // each token is short-lived
const GRACE = MINUTE; // requests that were already on their way with the old token

// Browsers accept a "__Host-" cookie only over HTTPS and only from this exact host,
// so no other site or subdomain can plant a session of its own.
const COOKIE_NAME = isProduction ? '__Host-vynqro' : 'vynqro_session';
const cookieOptions = {
  httpOnly: true, // scripts on the page can never read the session
  secure: isProduction,
  sameSite: 'strict',
  path: '/',
};

const setCookie = (res, id, token, expiresAt) =>
  res.cookie(COOKIE_NAME, `${id}.${token}`, { ...cookieOptions, expires: expiresAt });

const readCookie = (req) => {
  const match = /^([a-f\d]{24})\.([a-f\d]{64})$/.exec(req.cookies?.[COOKIE_NAME] || '');
  return match && { id: match[1], hash: sha256(match[2]) };
};

const hasSessionCookie = (req) => Boolean(req.cookies?.[COOKIE_NAME]);

/** Always a new session with a new id: whatever the browser sent before is ended, never continued. */
const startSession = async (req, res, user, stage = 'active', extra = {}) => {
  await dropSession(req);
  const now = Date.now();
  const token = randomToken();
  const session = await Session.create({
    ...extra,
    userID: user._id,
    stage,
    version: user.tokenVersion,
    tokenHash: sha256(token),
    rotatedAt: now,
    lastSeenAt: now,
    expiresAt: now + STAGE_AGE[stage],
  });
  setCookie(res, session._id, token, session.expiresAt);
};

/** Ends the session on the server, so a copied cookie is worthless afterwards. */
const dropSession = async (req) => {
  const cookie = readCookie(req);
  if (!cookie) return;
  const { id: _id, hash } = cookie;
  await Session.deleteOne({ _id, $or: [{ tokenHash: hash }, { nextHash: hash }, { previousHash: hash }] });
};

const endSession = async (req, res) => {
  await dropSession(req);
  res.clearCookie(COOKIE_NAME, cookieOptions);
};

const endAllSessions = (userID, session) => Session.deleteMany({ userID: new mongoose.Types.ObjectId(String(userID)) }, { session });

/**
 * Finds the session of a request, or null. Tokens are replaced every few minutes. The
 * old token stays valid until the browser shows that it received the new one, so a lost
 * answer never signs anybody out. An old token that turns up after that was copied:
 * the whole session ends, for the thief and for the owner.
 */
const readSession = async (req, res, stage = 'active') => {
  const cookie = readCookie(req);
  if (!cookie) return null;
  const { id: _id, hash } = cookie;
  const now = Date.now();
  const session = await Session.findOne({ _id, stage, expiresAt: { $gt: new Date(now) }, lastSeenAt: { $gt: new Date(now - MAX_IDLE) } }).lean();
  if (!session) return null;

  if (sameHash(session.nextHash, hash)) {
    await Session.updateOne(
      { _id, nextHash: hash },
      {
        tokenHash: hash, rotatedAt: now, nextHash: null, nextIssuedAt: null,
        previousHash: session.tokenHash, previousUntil: now + GRACE, lastSeenAt: now,
      }
    );
    return session;
  }

  if (sameHash(session.previousHash, hash)) {
    if (session.previousUntil.getTime() > now) return session;
    await Session.deleteOne({ _id });
    console.warn(`Security: a replaced session token was used again, session ${_id} ended`);
    return null;
  }

  if (!sameHash(session.tokenHash, hash)) return null;

  const isDue = now - session.rotatedAt.getTime() > ROTATE_AFTER && !(session.nextIssuedAt?.getTime() > now - GRACE);
  if (isDue && stage === 'active') {
    const token = randomToken();
    // Of several simultaneous requests only one hands out the replacement.
    const { modifiedCount } = await Session.updateOne(
      { _id, tokenHash: hash, nextIssuedAt: session.nextIssuedAt },
      { nextHash: sha256(token), nextIssuedAt: now, lastSeenAt: now }
    );
    if (modifiedCount) setCookie(res, _id, token, session.expiresAt);
  }
  return session;
};

module.exports = { startSession, endSession, endAllSessions, readSession, hasSessionCookie };
