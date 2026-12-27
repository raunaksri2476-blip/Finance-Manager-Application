const express = require('express');
const demo = require('../controllers/demoController');
const { submissionKey } = require('../middleware/requestGuards');
const validate = require('../middleware/validate');
const { limit } = require('../services/throttle');
const { asyncHandler: h } = require('../utils/http');
const schemas = require('../utils/schemas');

const router = express.Router();

// Public: visitors have no account. Reading and deleting is in adminRoutes.js.
router.post('/', limit('demo', 10, 60, { message: 'Too many requests. Please try again in an hour.' }), submissionKey, validate(schemas.demoRequest), h(demo.createDemoRequest));

module.exports = router;
