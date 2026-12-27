const express = require('express');
const accounts = require('../controllers/accountController');
const { protect } = require('../middleware/authMiddleware');
const validate = require('../middleware/validate');
const { limitWrites } = require('../services/throttle');
const { asyncHandler: h } = require('../utils/http');
const schemas = require('../utils/schemas');

const router = express.Router();
router.use(protect);
router.use(limitWrites);

router.get('/', h(accounts.getAccounts));
router.post('/', validate(schemas.account), h(accounts.createAccount));
router.put('/:id', validate(schemas.accountUpdate), h(accounts.updateAccount));
router.delete('/:id', h(accounts.deleteAccount));

module.exports = router;
