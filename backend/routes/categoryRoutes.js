const express = require('express');
const categories = require('../controllers/categoryController');
const { protect } = require('../middleware/authMiddleware');
const validate = require('../middleware/validate');
const { limitWrites } = require('../services/throttle');
const { asyncHandler: h } = require('../utils/http');
const schemas = require('../utils/schemas');

const router = express.Router();
router.use(protect);
router.use(limitWrites);

router.get('/', h(categories.getCategories));
router.post('/', validate(schemas.category), h(categories.createCategory));
router.put('/:id', validate(schemas.category), h(categories.updateCategory));
router.delete('/:id', h(categories.deleteCategory));

module.exports = router;
