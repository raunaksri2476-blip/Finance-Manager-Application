const express = require('express');
const transactions = require('../controllers/transactionController');
const { protect } = require('../middleware/authMiddleware');
const { submissionKey } = require('../middleware/requestGuards');
const validate = require('../middleware/validate');
const { limit, limitWrites } = require('../services/throttle');
const { asyncHandler: h } = require('../utils/http');
const schemas = require('../utils/schemas');

const router = express.Router();
router.use(protect);
router.use(limitWrites);

router.get('/', validate(schemas.transactionQuery, 'query'), h(transactions.getTransactions));
router.get('/export', limit('export', 20, 10, { by: 'user' }), validate(schemas.transactionQuery, 'query'), h(transactions.exportTransactions));
router.post('/', submissionKey, validate(schemas.transaction), h(transactions.createTransaction));
router.put('/:id', validate(schemas.transactionUpdate), h(transactions.updateTransaction));
router.delete('/:id', h(transactions.deleteTransaction));

module.exports = router;
