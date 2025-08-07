const express = require('express');
const router = express.Router();
const adminController = require('../controllers/admin');
const { authenticateToken, requireAdmin } = require('../middleware/auth');

// 관리자 상품 등록
router.post('/products/kr-vn', authenticateToken, requireAdmin, adminController.createKrVnProductByAdmin);

// 승인 대기 상품 관리
router.get('/products/vn-kr/pending', authenticateToken, requireAdmin, adminController.getPendingVnKrProducts);
router.get('/products/kr-vn/pending', authenticateToken, requireAdmin, adminController.getPendingKrVnProducts);

// 상품 승인/거부
router.put('/products/:type/:id/status', authenticateToken, requireAdmin, adminController.updateProductStatus);

// 신고 관리
router.get('/reports', authenticateToken, requireAdmin, adminController.getReports);
router.put('/reports/:id/status', authenticateToken, requireAdmin, adminController.updateReportStatus);

// 관리자 대시보드
router.get('/stats', authenticateToken, requireAdmin, adminController.getAdminStats);

module.exports = router; 