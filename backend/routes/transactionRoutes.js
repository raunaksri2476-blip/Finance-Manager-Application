const express = require('express');
const transactions = require('../controllers/transactionController');
const { protect } = require('../middleware/authMiddleware');
const validate = require('../middleware/validate');
const { asyncHandler: h } = require('../utils/http');
const schemas = require('../utils/schemas');

const router = express.Router();
router.use(protect);

router.get('/', validate(schemas.transactionQuery, 'query'), h(transactions.getTransactions));
router.get('/export', validate(schemas.transactionQuery, 'query'), h(transactions.exportTransactions));
router.post('/', validate(schemas.transaction), h(transactions.createTransaction));
router.put('/:id', validate(schemas.transactionUpdate), h(transactions.updateTransaction));
router.delete('/:id', h(transactions.deleteTransaction));

module.exports = router;
