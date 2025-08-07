const express = require('express');
const router = express.Router();
const uploadController = require('../controllers/upload');
const { uploadSingleImage, handleUploadError, validateFileUpload } = require('../middleware/upload');
const { authenticateToken, requireAdmin } = require('../middleware/auth');

// 단일 이미지 업로드
// POST /api/v1/upload
router.post('/', 
  uploadSingleImage, 
  handleUploadError, 
  validateFileUpload, 
  uploadController.uploadImage
);

// 업로드된 파일 삭제 (관리자만)
// DELETE /api/v1/upload/:filename
router.delete('/:filename', 
  authenticateToken, 
  requireAdmin, 
  uploadController.deleteImage
);

// 업로드된 파일 목록 조회 (관리자만)
// GET /api/v1/upload
router.get('/', 
  authenticateToken, 
  requireAdmin, 
  uploadController.getUploadedFiles
);

module.exports = router; 