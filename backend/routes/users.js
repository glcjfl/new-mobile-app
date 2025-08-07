const express = require('express');
const router = express.Router();
const authController = require('../controllers/auth');
const { authenticateToken } = require('../middleware/auth');
const { validateUserRegistration, validateLogin, handleValidationErrors } = require('../middleware/validation');

// 인증 관련 라우트
router.post('/register', validateUserRegistration, handleValidationErrors, authController.register);
router.post('/login', validateLogin, handleValidationErrors, authController.login);
router.post('/refresh-token', authenticateToken, authController.refreshToken);

// 사용자 프로필 관리
router.get('/me', authenticateToken, authController.getCurrentUser);
router.put('/me', authenticateToken, authController.updateProfile);
router.put('/me/password', authenticateToken, authController.changePassword);

module.exports = router; 