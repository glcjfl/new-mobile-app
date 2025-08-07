const express = require('express');
const router = express.Router();
const asyncHandler = require('../utils/asyncHandler');
const exchangeRatesController = require('../controllers/exchangeRates');
const { authenticateToken, requireAdmin } = require('../middleware/auth');

// 환율 정보 조회
router.get('/', asyncHandler(exchangeRatesController.getCurrentExchangeRates));
router.get('/history', asyncHandler(exchangeRatesController.getExchangeRateHistory));
router.get('/calculate', asyncHandler(exchangeRatesController.calculateExchange));
router.get('/status', asyncHandler(exchangeRatesController.getExchangeRateStatus));

// 환율 업데이트 (관리자만)
router.post('/update', authenticateToken, requireAdmin, asyncHandler(exchangeRatesController.updateExchangeRates));

module.exports = router; 