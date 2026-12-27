const express = require('express');
const budgets = require('../controllers/budgetController');
const { protect } = require('../middleware/authMiddleware');
const validate = require('../middleware/validate');
const { limitWrites } = require('../services/throttle');
const { asyncHandler: h } = require('../utils/http');
const schemas = require('../utils/schemas');

const router = express.Router();
router.use(protect);
router.use(limitWrites);

router.get('/', h(budgets.getBudgets));
router.post('/', validate(schemas.budget), h(budgets.createBudget));
router.put('/:id', validate(schemas.budgetUpdate), h(budgets.updateBudget));
router.delete('/:id', h(budgets.deleteBudget));

module.exports = router;
