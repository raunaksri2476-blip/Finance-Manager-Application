const express = require('express');
const rateLimit = require('express-rate-limit');
const auth = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');
const validate = require('../middleware/validate');
const { asyncHandler: h } = require('../utils/http');
const schemas = require('../utils/schemas');

const router = express.Router();

const limit = (max, minutes) =>
  rateLimit({
    windowMs: minutes * 60 * 1000,
    max,
    standardHeaders: true,
    legacyHeaders: false,
    skip: () => process.env.NODE_ENV === 'test',
    message: { message: 'Too many attempts. Please wait a few minutes and try again.' },
  });

router.post('/register', limit(10, 60), validate(schemas.register), h(auth.registerUser));
router.post('/login', limit(30, 15), validate(schemas.login), h(auth.loginUser));
router.post('/logout', auth.logoutUser);
router.post('/forgot-password', limit(5, 15), validate(schemas.forgotPassword), h(auth.forgotPassword));
router.post('/reset-password', limit(10, 15), validate(schemas.resetPassword), h(auth.resetPassword));

router.get('/me', protect, auth.getUserProfile);
router.delete('/me', protect, limit(10, 15), validate(schemas.deleteUser), h(auth.deleteUser));
router.put('/profile', protect, validate(schemas.profile), h(auth.updateUserProfile));
router.put('/change-password', protect, limit(10, 15), validate(schemas.changePassword), h(auth.changePassword));
router.post('/logout-others', protect, h(auth.logoutOtherDevices));

module.exports = router;
