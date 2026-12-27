require('dotenv').config();

const cookieParser = require('cookie-parser');
const cors = require('cors');
const express = require('express');
const { rateLimit } = require('express-rate-limit');
const helmet = require('helmet');
const connectDB = require('./config/db');
const { getAllowedOrigins, isServerless } = require('./config/env');
const { notFound, errorHandler } = require('./middleware/errorMiddleware');
const { verifyOrigin, requireJson, refuseOperators, clientDay } = require('./middleware/requestGuards');
const { asyncHandler } = require('./utils/http');

const app = express();

// On Vercel one proxy sits in front and writes the client address into X-Forwarded-For.
// Elsewhere only a proxy on this machine is believed, so nobody can invent an address.
app.set('trust proxy', isServerless ? 1 : 'loopback');
app.set('query parser', 'simple'); // plain name=value pairs, never nested objects
app.disable('x-powered-by');

app.use(
  helmet({
    // The API only returns data, so a browser that opens an answer directly may load nothing.
    contentSecurityPolicy: { useDefaults: false, directives: { defaultSrc: ["'none'"], frameAncestors: ["'none'"], baseUri: ["'none'"], formAction: ["'none'"] } },
    strictTransportSecurity: { maxAge: 63072000, includeSubDomains: true },
    xFrameOptions: { action: 'deny' },
  })
);
// The website shares the API's origin. Other origins must be listed in CORS_ORIGINS.
const allowedOrigins = getAllowedOrigins();
if (allowedOrigins.length) app.use(cors({ origin: allowedOrigins, credentials: true }));
app.use('/api', (req, res, next) => {
  res.setHeader('Cache-Control', 'no-store'); // financial data must not be cached
  next();
});
// A first, cheap layer per server instance. The limits that matter are counted in the
// database, where every instance sees them (services/throttle.js).
app.use(
  '/api',
  rateLimit({
    windowMs: 60 * 1000,
    limit: 300,
    standardHeaders: true,
    legacyHeaders: false,
    message: { message: 'Too many requests. Please slow down for a moment.' },
  })
);

app.use(cookieParser());
app.use('/api', verifyOrigin, requireJson, express.json({ limit: '50kb' }), refuseOperators, clientDay);

/** Reports real readiness: "ok" only when the configuration and database work. */
app.get('/api/health', async (req, res) => {
  try {
    await connectDB();
    res.json({ status: 'ok', database: 'connected' });
  } catch (err) {
    console.error('Health check failed:', err.message);
    res.status(503).json({ status: 'unavailable', reason: err.code === 'CONFIG_MISSING' ? 'not_configured' : 'database_unreachable' });
  }
});

app.use('/api', asyncHandler(async (req, res, next) => {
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
app.use('/api/demo-requests', require('./routes/demoRoutes'));
app.use('/api/admin', require('./routes/adminRoutes'));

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
