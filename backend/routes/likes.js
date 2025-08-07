const express = require('express');
const router = express.Router();
const likesController = require('../controllers/likes');
const { validateDeviceLike, handleValidationErrors } = require('../middleware/validation');

// 기기별 좋아요 추가
router.post('/', validateDeviceLike, handleValidationErrors, likesController.addDeviceLike);

// 기기별 좋아요 삭제
router.delete('/', validateDeviceLike, handleValidationErrors, likesController.removeDeviceLike);

// 특정 기기의 좋아요 목록 조회
router.get('/', likesController.getDeviceLikes);

module.exports = router; 