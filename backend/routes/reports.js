const express = require('express');
const router = express.Router();
const reportsController = require('../controllers/reports');
const { authenticateToken, requireAdmin, allowAnonymous } = require('../middleware/auth');
const { validateReport, handleValidationErrors } = require('../middleware/validation');

// 신고 생성 (익명 사용자 허용)
router.post('/', allowAnonymous, validateReport, handleValidationErrors, reportsController.createReport);

// 신고 목록 조회 (사용자별) - 인증된 사용자만
router.get('/my', authenticateToken, reportsController.getUserReports);

// 신고 상세 조회 (본인 또는 관리자) - 인증된 사용자만
router.get('/:id', authenticateToken, reportsController.getReportById);

// 신고 취소 (사용자만, pending 상태일 때만) - 인증된 사용자만
router.put('/:id/cancel', authenticateToken, reportsController.cancelReport);

module.exports = router; 