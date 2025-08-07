const express = require('express');
const router = express.Router();
const coupangController = require('../controllers/coupang');

// 쿠팡 상품 검색
router.get('/search', coupangController.searchCoupangProducts);

// 쿠팡 상품 상세 정보 조회
router.get('/products/:productId', coupangController.getCoupangProductDetail);

// 카테고리별 쿠팡 상품 조회
router.get('/category/:categoryId', coupangController.getCoupangProductsByCategory);

// 쿠팡 베스트 상품 조회
router.get('/best', coupangController.getCoupangBestProducts);

// 쿠팡 상품 링크 생성 (추적용)
router.post('/generate-link', coupangController.generateCoupangLink);

module.exports = router; 