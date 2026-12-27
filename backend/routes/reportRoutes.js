const express = require('express');
const reports = require('../controllers/reportController');
const { protect } = require('../middleware/authMiddleware');
const validate = require('../middleware/validate');
const { asyncHandler: h } = require('../utils/http');

const router = express.Router();
router.use(protect);

router.get('/dashboard', h(reports.dashboard));
router.get('/summary', validate(reports.summaryQuery, 'query'), h(reports.summary));
router.get('/spending-plan', validate(reports.planQuery, 'query'), h(reports.spendingPlan));

module.exports = router;
