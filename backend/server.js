require('dotenv').config();

const cookieParser = require('cookie-parser');
const cors = require('cors');
const express = require('express');
const rateLimit = require('express-rate-limit');
const helmet = require('helmet');
const connectDB = require('./config/db');
const { getAllowedOrigins, getJwtSecret } = require('./config/env');
const { notFound, errorHandler } = require('./middleware/errorMiddleware');
const { verifyOrigin, clientDay } = require('./middleware/requestGuards');
const { asyncHandler } = require('./utils/http');

const app = express();

// One proxy (Vercel) sits in front, so the client address comes from X-Forwarded-For.
app.set('trust proxy', 1);
app.disable('x-powered-by');

app.use(helmet());
// The website shares the API's origin. Other origins must be listed in CORS_ORIGINS.
app.use(cors({ origin: getAllowedOrigins(), credentials: true }));
app.use(express.json({ limit: '50kb' }));
app.use(cookieParser());
app.use('/api', (req, res, next) => {
  res.setHeader('Cache-Control', 'no-store'); // financial data must not be cached
  next();
});
app.use(
  '/api',
  rateLimit({
    windowMs: 60 * 1000,
    max: 300,
    standardHeaders: true,
    legacyHeaders: false,
    skip: () => process.env.NODE_ENV === 'test',
    message: { message: 'Too many requests. Please slow down for a moment.' },
  })
);

/** Reports real readiness: "ok" only when the configuration and database work. */
app.get('/api/health', async (req, res) => {
  try {
    getJwtSecret();
    await connectDB();
    res.json({ status: 'ok', database: 'connected' });
  } catch (err) {
    console.error('Health check failed:', err.message);
    res.status(503).json({ status: 'unavailable', reason: err.code === 'CONFIG_MISSING' ? 'not_configured' : 'database_unreachable' });
  }
});

app.use('/api', verifyOrigin, clientDay, asyncHandler(async (req, res, next) => {
  await connectDB();
  next();
}));

app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/accounts', require('./routes/accountRoutes'));
app.use('/api/categories', require('./routes/categoryRoutes'));
app.use('/api/transactions', require('./routes/transactionRoutes'));
app.use('/api/budgets', require('./routes/budgetRoutes'));
app.use('/api/goals', require('./routes/goalRoutes'));
app.use('/api/reports', require('./routes/reportRoutes'));
app.use('/api/notifications', require('./routes/notificationRoutes'));

app.use(notFound);
app.use(errorHandler);

// Vercel imports the app; `node server.js` starts it.
if (require.main === module) {
  const port = process.env.PORT || 5000;
  app.listen(port, () => {
    console.log(`VYNQRO API listening on port ${port}`);
    connectDB()
      .then(() => console.log('Database connected'))
      .catch((err) => console.error('Database connection failed:', err.message));
  });
}

module.exports = app;
