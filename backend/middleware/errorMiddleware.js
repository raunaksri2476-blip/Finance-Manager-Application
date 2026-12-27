const mongoose = require('mongoose');
const { AppError } = require('../utils/http');

const notFound = (req, res, next) => next(new AppError(404, 'This address does not exist.'));

const describe = (err) => {
  if (err instanceof AppError) return { status: err.status, message: err.message, fields: err.fields, code: err.code, retryAfter: err.retryAfter };
  if (err.code === 'CONFIG_MISSING') {
    return { status: 503, message: 'The service is not configured yet. Please try again later.', code: 'NOT_CONFIGURED' };
  }
  if (err.code === 11000) return { status: 409, message: 'That already exists.' };
  if (err instanceof mongoose.Error.CastError) return { status: 404, message: 'Not found.' };
  if (err instanceof mongoose.Error.ValidationError) return { status: 400, message: 'Please check the values you entered.' };
  if (err.type === 'entity.parse.failed') return { status: 400, message: 'The request could not be read.' };
  if (err.type === 'charset.unsupported' || err.type === 'encoding.unsupported') return { status: 415, message: 'The request must be JSON.' };
  if (err instanceof URIError) return { status: 400, message: 'The request could not be read.' };
  if (err.type === 'entity.too.large') return { status: 413, message: 'The request is too large.' };
  if (/^Mongo(oseServerSelection|ServerSelection|Network)/.test(err.name || '')) {
    return { status: 503, message: 'The database is unavailable. Please try again in a moment.', code: 'DB_UNAVAILABLE' };
  }
  return { status: 500, message: 'Something went wrong on our side. Please try again.' };
};

// Express recognises error handlers by their four arguments.
const errorHandler = (err, req, res, next) => { // eslint-disable-line no-unused-vars
  const { status, message, fields, code, retryAfter } = describe(err);
  // Details stay in the server log and never reach the browser.
  if (status >= 500) console.error(`${req.method} ${req.path}:`, err.stack || err.message);
  if (retryAfter) res.setHeader('Retry-After', retryAfter);
  res.status(status).json({ message, ...(fields && { fields }), ...(code && { code }) });
};

module.exports = { notFound, errorHandler };
