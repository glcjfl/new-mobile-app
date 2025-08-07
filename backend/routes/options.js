const express = require('express');
const router = express.Router();
const productsController = require('../controllers/products');
const { authenticateToken, requireAdmin, allowAnonymous } = require('../middleware/auth');

// 베트남→한국 상품 옵션 관리 (익명 사용자 허용)
router.post('/vn-kr/:productId', allowAnonymous, productsController.addProductOption);
router.put('/vn-kr/:productId/:optionId', allowAnonymous, productsController.updateProductOption);
router.delete('/vn-kr/:productId/:optionId', allowAnonymous, productsController.deleteProductOption);

// 한국→베트남 상품 옵션 관리 (관리자만)
router.post('/kr-vn/:productId', authenticateToken, requireAdmin, productsController.addProductOption);
router.put('/kr-vn/:productId/:optionId', authenticateToken, requireAdmin, productsController.updateProductOption);
router.delete('/kr-vn/:productId/:optionId', authenticateToken, requireAdmin, productsController.deleteProductOption);

module.exports = router; 