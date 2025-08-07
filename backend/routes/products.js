const express = require('express');
const router = express.Router();
const asyncHandler = require('../utils/asyncHandler');
const productsController = require('../controllers/products');
const { authenticateToken, requireAdmin, allowAnonymous } = require('../middleware/auth');
const { validateProduct } = require('../middleware/validation');
const { uploadSingleImage, resizeUploadedImage, handleUploadError, validateFileUpload } = require('../middleware/upload');

// 베트남→한국 상품 라우트
router.get('/vn-kr', asyncHandler(productsController.getVnKrProducts));
router.get('/vn-kr/category/:category', asyncHandler(productsController.getVnKrProductsByCategory));
router.get('/vn-kr/search', asyncHandler(productsController.searchVnKrProducts));
router.get('/vn-kr/:id', asyncHandler(productsController.getVnKrProductById));
router.get('/vn-kr/:id/options', asyncHandler(productsController.getProductOptions));

// 베트남→한국 상품 등록/수정/삭제 (익명 사용자 허용)
router.post('/vn-kr', 
  allowAnonymous, 
  uploadSingleImage, 
  resizeUploadedImage,
  handleUploadError, 
  validateProduct, 
  asyncHandler(productsController.createVnKrProduct)
);
router.put('/vn-kr/:id', 
  allowAnonymous, 
  uploadSingleImage, 
  handleUploadError, 
  asyncHandler(productsController.updateVnKrProduct)
);
router.delete('/vn-kr/:id', allowAnonymous, asyncHandler(productsController.deleteVnKrProduct));

// 베트남→한국 상품 옵션 관리 (익명 사용자 허용)
router.post('/vn-kr/:id/options', allowAnonymous, asyncHandler(productsController.addProductOption));
router.put('/vn-kr/:id/options/:optionId', allowAnonymous, asyncHandler(productsController.updateProductOption));
router.delete('/vn-kr/:id/options/:optionId', allowAnonymous, asyncHandler(productsController.deleteProductOption));

// 한국→베트남 상품 라우트
router.get('/kr-vn', asyncHandler(productsController.getKrVnProducts));
router.get('/kr-vn/search', asyncHandler(productsController.searchKrVnProducts));
router.get('/kr-vn/:id', asyncHandler(productsController.getKrVnProductById));
router.get('/kr-vn/:id/options', asyncHandler(productsController.getProductOptions));
router.get('/kr-vn/travel-essentials', asyncHandler(productsController.getTravelEssentials));
router.get('/kr-vn/gift-recommendations', asyncHandler(productsController.getGiftRecommendations));

// 한국→베트남 상품 등록/수정/삭제 (관리자만)
router.post('/kr-vn', 
  authenticateToken, 
  requireAdmin, 
  uploadSingleImage, 
  handleUploadError, 
  validateProduct, 
  asyncHandler(productsController.createKrVnProduct)
);
router.put('/kr-vn/:id', 
  authenticateToken, 
  requireAdmin, 
  uploadSingleImage, 
  handleUploadError, 
  asyncHandler(productsController.updateKrVnProduct)
);
router.delete('/kr-vn/:id', authenticateToken, requireAdmin, asyncHandler(productsController.deleteKrVnProduct));

// 한국→베트남 상품 옵션 관리 (관리자만)
router.post('/kr-vn/:id/options', authenticateToken, requireAdmin, asyncHandler(productsController.addProductOption));
router.put('/kr-vn/:id/options/:optionId', authenticateToken, requireAdmin, asyncHandler(productsController.updateProductOption));
router.delete('/kr-vn/:id/options/:optionId', authenticateToken, requireAdmin, asyncHandler(productsController.deleteProductOption));

// 인기 상품 조회
router.get('/popular', asyncHandler(productsController.getPopularProducts));

// 상품 좋아요 기능
// 익명 사용자를 위한 좋아요 증가 (로그인 불필요)
router.post('/:type/:id/like', allowAnonymous, asyncHandler(productsController.incrementProductLike));

// 로그인 사용자를 위한 좋아요 토글 (로그인 필요)
router.post('/:type/:id/toggle-like', authenticateToken, asyncHandler(productsController.toggleProductLike));

// 상품 좋아요 수 조회
router.get('/:type/:id/likes', asyncHandler(productsController.getProductLikes));

module.exports = router; 