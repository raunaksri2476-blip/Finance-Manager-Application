const { AppError } = require('../utils/http');

/** Parses `req[source]` with a zod schema and stores the clean result on `req.data`. */
const validate = (schema, source = 'body') => (req, res, next) => {
  const result = schema.safeParse(req[source] ?? {});
  if (!result.success) {
    const fields = {};
    for (const issue of result.error.issues) {
      const key = issue.path.join('.') || 'form';
      if (!fields[key]) fields[key] = issue.message;
    }
    return next(new AppError(400, Object.values(fields)[0], { fields }));
  }
  req.data = result.data;
  return next();
};

module.exports = validate;
