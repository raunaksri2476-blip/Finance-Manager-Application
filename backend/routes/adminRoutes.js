const express = require('express');
const admin = require('../controllers/adminController');
const { adminOnly, protect } = require('../middleware/authMiddleware');
const validate = require('../middleware/validate');
const { asyncHandler: h } = require('../utils/http');
const schemas = require('../utils/schemas');

const router = express.Router();
router.use(protect, adminOnly);

router.get('/users', validate(schemas.memberQuery, 'query'), h(admin.getMembers));

module.exports = router;
