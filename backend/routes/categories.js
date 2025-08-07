const express = require('express');
const router = express.Router();
const categoriesController = require('../controllers/categories');

// 카테고리 조회
router.get('/', categoriesController.getCategories);
router.get('/popular', categoriesController.getPopularCategories);
router.get('/:id', categoriesController.getCategoryById);
router.get('/:id/products', categoriesController.getCategoryProducts);

module.exports = router; 