const { executeQuery } = require('../config/database');
const { createError } = require('../utils/errorHandler');
const exchangeRateService = require('../services/exchangeRateService');

/**
 * 현재 환율 정보 조회
 */
const getCurrentExchangeRates = async (req, res, next) => {
  try {
    const { from_currency, to_currency } = req.query;

    // from_currency와 to_currency 파라미터를 필수로 만듭니다.
    if (!from_currency || !to_currency) {
      return res.status(400).json({
        success: false,
        message: '조회할 통화 코드를 from_currency와 to_currency 파라미터로 모두 지정해야 합니다.'
      });
    }

    

    // 새로운 서비스에서 환율 정보 조회
    const rates = await exchangeRateService.getCurrentRates(from_currency, to_currency);
    
    // ✨ 데이터 가공 로직 추가
    const formattedRates = rates.map(rate => ({
      from_currency: rate.from_currency,
      to_currency: rate.to_currency,
      rate: Number(rate.rate),
      source: rate.source,
      last_updated: new Date(rate.updated_at).toISOString() // ISO 문자열로 변환
    }));

    const status = exchangeRateService.getUpdateStatus();

        // 환율 정보가 없으면 에러 응답
    if (formattedRates.length === 0) {
      return res.status(404).json({
        success: false,
        message: '환율 정보를 찾을 수 없습니다. 잠시 후 다시 시도해주세요.'
      });
    }
    
    res.json({
      success: true,
      data: {
        rates: formattedRates,
        timestamp: new Date().toISOString(),
        update_status: {
          is_updating: status.isUpdating,
          last_update: status.lastUpdate,
          has_api_key: status.hasApiKey,
          next_update_in: status.lastUpdate ? 
            Math.max(0, status.updateInterval - (Date.now() - status.lastUpdate.getTime())) : 
            status.updateInterval
        }
      }
    });
  } catch (error) {
    next(createError(500, '환율 정보 조회 중 오류가 발생했습니다.', error));
  }
};



/**
 * 환율 변동 이력 조회
 */
const getExchangeRateHistory = async (req, res, next) => {
  try {
    const { 
      from_currency, 
      to_currency, 
      start_date, 
      end_date, 
      page = 1, 
      limit = 50 
    } = req.query;

    const offset = (page - 1) * limit;

    let query = `
      SELECT 
        from_currency,
        to_currency,
        rate,
        source,
        updated_at as last_updated
      FROM exchange_rates 
      WHERE 1=1
    `;
    const queryParams = [];

    if (from_currency) {
      query += ` AND from_currency = ?`;
      queryParams.push(from_currency.toUpperCase());
    }

    if (to_currency) {
      query += ` AND to_currency = ?`;
      queryParams.push(to_currency.toUpperCase());
    }

    if (start_date) {
      query += ` AND DATE(updated_at) >= ?`;
      queryParams.push(start_date);
    }

    if (end_date) {
      query += ` AND DATE(updated_at) <= ?`;
      queryParams.push(end_date);
    }

          query += ` ORDER BY updated_at DESC LIMIT ? OFFSET ?`;
    queryParams.push(parseInt(limit), offset);

    const rates = await executeQuery(query, queryParams);

    // ✨ 데이터 가공 로직 추가
    const processedRates = rates.map(rate => ({
      ...rate,
      rate: Number(rate.rate),
      last_updated: new Date(rate.last_updated).toISOString() // ISO 문자열로 변환
    }));

    // 전체 개수 조회
    let countQuery = `SELECT COUNT(*) as total FROM exchange_rates WHERE 1=1`;
    const countParams = [];

    if (from_currency) {
      countQuery += ` AND from_currency = ?`;
      countParams.push(from_currency.toUpperCase());
    }

    if (to_currency) {
      countQuery += ` AND to_currency = ?`;
      countParams.push(to_currency.toUpperCase());
    }

    if (start_date) {
      countQuery += ` AND DATE(last_updated) >= ?`;
      countParams.push(start_date);
    }

    if (end_date) {
      countQuery += ` AND DATE(last_updated) <= ?`;
      countParams.push(end_date);
    }

    const [{ total }] = await executeQuery(countQuery, countParams);

    res.json({
      success: true,
      data: {
        rates: processedRates, // 가공된 데이터 사용
        pagination: {
          current_page: Number(page),
          total_pages: Math.ceil(total / limit),
          total_items: Number(total),
          items_per_page: Number(limit)
        }
      }
    });
  } catch (error) {
    next(createError(500, '환율 이력 조회 중 오류가 발생했습니다.', error));
  }
};

/**
 * 환율 정보 수동 업데이트
 */
const updateExchangeRates = async (req, res, next) => {
  try {
    const result = await exchangeRateService.manualUpdate();
    
    if (result.success) {
      res.json({
        success: true,
        message: result.message,
        data: {
          updated_rates: result.data,
          updated_at: new Date().toISOString(),
          update_status: exchangeRateService.getUpdateStatus()
        }
      });
    } else {
      res.status(400).json({
        success: false,
        message: result.message
      });
    }
  } catch (error) {
    next(createError(500, '환율 업데이트 중 오류가 발생했습니다.', error));
  }
};

/**
 * 환율 계산기
 */
const calculateExchange = async (req, res, next) => {
  try {
    const { amount, from_currency, to_currency } = req.query;

    if (!amount || !from_currency || !to_currency) {
      return res.status(400).json({
        success: false,
        message: '필수 파라미터가 누락되었습니다. (amount, from_currency, to_currency)'
      });
    }

    const numAmount = parseFloat(amount);
    if (isNaN(numAmount) || numAmount <= 0) {
      return res.status(400).json({
        success: false,
        message: '유효한 금액을 입력해주세요.'
      });
    }

    // 메모리 기반 환율 조회
    const rates = await exchangeRateService.getCurrentRates(from_currency, to_currency);
    
    if (rates.length === 0) {
      return res.status(404).json({
        success: false,
        message: '해당 환율 정보를 찾을 수 없습니다.'
      });
    }

    const rate = rates[0].rate;
    
    const convertedAmount = numAmount * rate;

    res.json({
      success: true,
      data: {
        original_amount: numAmount,
        original_currency: from_currency.toUpperCase(),
        converted_amount: convertedAmount,
        converted_currency: to_currency.toUpperCase(),
        exchange_rate: rate,
        calculated_at: new Date().toISOString()
      }
    });
  } catch (error) {
    next(createError(500, '환율 계산 중 오류가 발생했습니다.', error));
  }
};

/**
 * 환율 업데이트 상태 조회
 */
const getExchangeRateStatus = async (req, res, next) => {
  try {
    const status = exchangeRateService.getUpdateStatus();
    const lastUpdate = exchangeRateService.getLastUpdateTime();
    
    res.json({
      success: true,
      data: {
        is_updating: status.isUpdating,
        last_update: lastUpdate,
        update_interval: status.updateInterval,
        has_api_key: status.hasApiKey,
        next_update_in: lastUpdate ? 
          Math.max(0, status.updateInterval - (Date.now() - lastUpdate.getTime())) : 
          status.updateInterval,
        auto_update_enabled: true,
        update_schedule: '5분마다 자동 업데이트'
      }
    });
  } catch (error) {
    next(createError(500, '환율 상태 조회 중 오류가 발생했습니다.', error));
  }
};

module.exports = {
  getCurrentExchangeRates,
  getExchangeRateHistory,
  updateExchangeRates,
  calculateExchange,
  getExchangeRateStatus
}; 