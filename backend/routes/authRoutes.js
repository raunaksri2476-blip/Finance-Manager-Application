const express = require('express');
const auth = require('../controllers/authController');
const mfa = require('../controllers/mfaController');
const emailCode = require('../controllers/emailCodeController');
const { protect, awaitingCode, awaitingEmailCode } = require('../middleware/authMiddleware');
const validate = require('../middleware/validate');
const { limit } = require('../services/throttle');
const { asyncHandler: h } = require('../utils/http');
const schemas = require('../utils/schemas');

const router = express.Router();
const byUser = { by: 'user' };

router.post('/register', limit('register', 10, 60), validate(schemas.register), h(auth.registerUser));
router.post('/login', limit('login-address', 30, 15), validate(schemas.login), h(auth.loginUser));
router.post('/login/code', limit('login-code', 30, 15), awaitingCode, validate(schemas.code), h(mfa.finishLogin));
router.post('/login/email-code', limit('login-code', 30, 15), awaitingEmailCode, validate(schemas.emailCode), h(emailCode.finishEmailLogin));
router.post('/login/email-code/send', limit('login-code-send', 10, 15), awaitingEmailCode, h(emailCode.resendEmailCode));
router.post('/logout', h(auth.logoutUser));
router.post('/forgot-password', limit('forgot', 5, 15), validate(schemas.forgotPassword), h(auth.forgotPassword));
router.post('/reset-password', limit('reset', 10, 15), validate(schemas.resetPassword), h(auth.resetPassword));
router.post('/verify-email', limit('verify', 10, 15), validate(schemas.verifyEmail), h(auth.verifyEmail));

// Everything below needs a session. Wrong passwords and codes are limited per user in the controllers.
router.use(protect);
router.get('/me', auth.getUserProfile);
router.delete('/me', validate(schemas.confirmPassword), h(auth.deleteUser));
router.put('/profile', limit('profile', 30, 15, byUser), validate(schemas.profile), h(auth.updateUserProfile));
router.put('/change-password', limit('change-password', 10, 15, byUser), validate(schemas.changePassword), h(auth.changePassword));
router.put('/email', limit('change-email', 5, 60, byUser), validate(schemas.changeEmail), h(auth.changeEmail));
router.post('/verify-email/send', limit('verify-send', 3, 60, byUser), h(auth.resendVerification));
router.post('/logout-others', limit('logout-others', 20, 15, byUser), h(auth.logoutOtherDevices));
router.post('/mfa/setup', limit('mfa-setup', 10, 15, byUser), validate(schemas.confirmPassword), h(mfa.setup));
router.post('/mfa/enable', validate(schemas.code), h(mfa.enable));
router.post('/mfa/disable', validate(schemas.disableMfa), h(mfa.disable));

module.exports = router;
