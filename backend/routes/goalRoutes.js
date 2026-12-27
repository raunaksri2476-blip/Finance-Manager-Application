const express = require('express');
const goals = require('../controllers/goalController');
const { protect } = require('../middleware/authMiddleware');
const { submissionKey } = require('../middleware/requestGuards');
const validate = require('../middleware/validate');
const { limitWrites } = require('../services/throttle');
const { asyncHandler: h } = require('../utils/http');
const schemas = require('../utils/schemas');

const router = express.Router();
router.use(protect);
router.use(limitWrites);

router.get('/', h(goals.getGoals));
router.post('/', validate(schemas.goal), h(goals.createGoal));
router.put('/:id', validate(schemas.goalUpdate), h(goals.updateGoal));
router.delete('/:id', h(goals.deleteGoal));
router.post('/:id/contributions', submissionKey, validate(schemas.contribution), h(goals.addContribution));
router.delete('/:id/contributions/:contributionId', h(goals.removeContribution));

module.exports = router;
