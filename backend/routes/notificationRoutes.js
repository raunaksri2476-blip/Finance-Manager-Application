const express = require('express');
const notifications = require('../controllers/notificationController');
const { protect } = require('../middleware/authMiddleware');
const { asyncHandler: h } = require('../utils/http');

const router = express.Router();
router.use(protect);

router.get('/', h(notifications.getNotifications));
router.put('/read-all', h(notifications.markAllAsRead));
router.put('/:id/read', h(notifications.markAsRead));

module.exports = router;
