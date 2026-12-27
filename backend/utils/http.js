/** An error whose message is safe to show to the user. */
class AppError extends Error {
  constructor(status, message, extra = {}) {
    super(message);
    this.status = status;
    this.fields = extra.fields;
    this.code = extra.code;
    this.retryAfter = extra.retryAfter;
  }
}

const asyncHandler = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

module.exports = { AppError, asyncHandler };
