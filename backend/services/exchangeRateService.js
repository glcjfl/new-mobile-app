const axios = require('axios');
const Big = require('big.js');

class ExchangeRateService {
  constructor() {
    this.apiKey = process.env.EXCHANGE_RATE_API_KEY;
    this.isUpdating = false;
    this.lastUpdate = null;
    this.updateInterval = 5 * 60 * 1000; // 5분
    this.memoryRates = new Map(); // 메모리 기반 환율 저장소
    this.errorCount = 0;
    this.maxRetries = 3;

    this.initialize();
  }

  async initialize() {
    console.log('서비스 초기화 및 최초 환율 업데이트 시작...');
    await this.manualUpdate();
    setInterval(() => this.manualUpdate(), this.updateInterval);
    console.log('5분 간격 자동 업데이트가 설정되었습니다.');
  }

  /**
   * 실시간 환율 API에서 환율 정보 가져오기
   */
  async fetchRealTimeRates() {
    try {
      console.log(`🔄 [${new Date().toLocaleString('ko-KR')}] 실시간 환율 정보 업데이트 시작...`);
      
      if (!this.apiKey || this.apiKey === 'your_exchangerate_api_key') {
        console.error('❌ API 키가 설정되지 않았습니다.');
        console.log('📊 데이터베이스에서 최근 환율 정보를 사용합니다.');
        return await this.getCurrentRates();
      }

      // 단일 API 호출로 모든 환율 정보 가져오기 (무료 한도 절약)
      const baseCurrency = 'USD';
      const targetCurrencies = ['KRW', 'VND'];
      
      console.log(`📡 API 호출 시작: ${baseCurrency} → ${targetCurrencies.join(', ')}`);
      
      const ratePromises = targetCurrencies.map(currency => 
        this.fetchRateWithRetry(baseCurrency, currency)
      );

      const results = await Promise.allSettled(ratePromises);
      const successfulRates = results
        .filter(result => result.status === 'fulfilled' && result.value)
        .map(result => result.value);

      console.log(`📊 API 응답 결과: ${successfulRates.length}/${targetCurrencies.length} 성공`);

      if (successfulRates.length >= 2) {
        // USD 기준 환율로부터 모든 조합 계산
        const usdToKrw = Big(successfulRates.find(r => r.to_currency === 'KRW')?.rate);
        const usdToVnd = Big(successfulRates.find(r => r.to_currency === 'VND')?.rate);
        
        if (usdToKrw && usdToVnd) {
          // 계산된 환율 값 검증
          const krwToUsd = Big(1).div(usdToKrw).toFixed(6);
          const vndToUsd = Big(1).div(usdToVnd).toFixed(6);
          const krwToVnd = usdToVnd.div(usdToKrw).toFixed(6);
          const vndToKrw = usdToKrw.div(usdToVnd).toFixed(6);
          
          // 계산 결과 검증
          const isValidRate = (rate) => {
            const value = parseFloat(rate);
            return !isNaN(value) && isFinite(value) && value > 0;
          };
          
          if (!isValidRate(krwToUsd) || !isValidRate(vndToUsd) || !isValidRate(krwToVnd) || !isValidRate(vndToKrw)) {
            console.error(`❌ 환율 계산 결과가 유효하지 않습니다:`);
            console.error(`   USD/KRW: ${usdToKrw}, USD/VND: ${usdToVnd}`);
            console.error(`   KRW/USD: ${krwToUsd}, VND/USD: ${vndToUsd}`);
            console.error(`   KRW/VND: ${krwToVnd}, VND/KRW: ${vndToKrw}`);
            return await this.getCurrentRates(); // 기존 데이터 사용
          }
          
          const calculatedRates = [
            // 원본 API 응답
            { from_currency: 'USD', to_currency: 'KRW', rate: usdToKrw.toFixed(6), source: 'exchangerate-api', timestamp: new Date() },
            { from_currency: 'USD', to_currency: 'VND', rate: usdToVnd.toFixed(6), source: 'exchangerate-api', timestamp: new Date() },
            // 계산된 환율
            { from_currency: 'KRW', to_currency: 'USD', rate: krwToUsd, source: 'calculated', timestamp: new Date() },
            { from_currency: 'VND', to_currency: 'USD', rate: vndToUsd, source: 'calculated', timestamp: new Date() },
            { from_currency: 'KRW', to_currency: 'VND', rate: krwToVnd, source: 'calculated', timestamp: new Date() },
            { from_currency: 'VND', to_currency: 'KRW', rate: vndToKrw, source: 'calculated', timestamp: new Date() }
          ];

          await this.updateDatabaseRates(calculatedRates);
          console.log(`✅ [${new Date().toLocaleString('ko-KR')}] 2개 API 호출로 6개 환율 정보 계산 완료`);
          console.log(`💱 KRW/VND: ${(usdToVnd.div(usdToKrw)).toFixed(4)}, VND/KRW: ${(usdToKrw.div(usdToVnd)).toFixed(4)}`);
          console.log(`💱 USD/KRW: ${usdToKrw.toFixed(2)}, USD/VND: ${usdToVnd.toFixed(2)}`);
          
          this.lastUpdate = new Date();
          this.errorCount = 0; // 성공 시 에러 카운트 리셋
          return calculatedRates;
        }
      }
      
      // 일부 실패한 경우 기존 데이터 유지
      console.warn(`⚠️ API에서 충분한 환율 정보를 가져올 수 없습니다. 데이터베이스에서 최근 환율 정보를 사용합니다.`);
      this.errorCount++;
      
      if (this.errorCount >= this.maxRetries) {
        console.error(`❌ 연속 ${this.maxRetries}회 실패. 데이터베이스의 최근 환율 정보를 사용합니다.`);
      }
      
      return await this.getCurrentRates();
    } catch (error) {
      console.error(`❌ [${new Date().toLocaleString('ko-KR')}] 환율 업데이트 중 오류:`, error.message);
      this.errorCount++;
      
      // API 호출 한도 초과 또는 네트워크 오류 시 데이터베이스에서 최근 환율 사용
      if (error.response?.status === 429 || error.code === 'ECONNRESET' || error.code === 'ETIMEDOUT') {
        console.log('📊 API 호출 한도 초과 또는 네트워크 오류. 데이터베이스에서 최근 환율 정보를 사용합니다.');
        return await this.getCurrentRates();
      }
      
      // 기타 오류의 경우에도 데이터베이스에서 최근 환율 사용
      console.log('📊 오류 발생으로 인해 데이터베이스에서 최근 환율 정보를 사용합니다.');
      return await this.getCurrentRates();
    }
  }

  /**
   * 재시도 로직이 포함된 개별 환율 API 호출
   */
  async fetchRateWithRetry(fromCurrency, toCurrency, retryCount = 0) {
    try {
      const response = await axios.get(
        `https://v6.exchangerate-api.com/v6/${this.apiKey}/pair/${fromCurrency}/${toCurrency}`,
        { 
          timeout: 10000,
          headers: {
            'User-Agent': 'Hyunjieolma-ExchangeRate-Service/1.0'
          }
        }
      );

      console.log(`[API 응답] ${fromCurrency}/${toCurrency}:`, response.data);

      if (response.data.result === 'success') {
        const conversionRate = response.data.conversion_rate;
        
        // 환율 값 검증
        if (typeof conversionRate !== 'number' || isNaN(conversionRate) || conversionRate <= 0) {
          console.error(`❌ ${fromCurrency}/${toCurrency}: 잘못된 환율 값 - ${conversionRate} (타입: ${typeof conversionRate})`);
          return null;
        }
        
        // 비정상적으로 큰 값 검증 (USD/VND는 보통 20,000~30,000 범위)
        if (fromCurrency === 'USD' && toCurrency === 'VND' && conversionRate > 50000) {
          console.error(`❌ ${fromCurrency}/${toCurrency}: 비정상적으로 큰 환율 값 - ${conversionRate}`);
          return null;
        }
        
        console.log(`✅ ${fromCurrency}/${toCurrency}: ${conversionRate}`);
        return {
          from_currency: fromCurrency,
          to_currency: toCurrency,
          rate: conversionRate,
          source: 'exchangerate-api',
          timestamp: new Date()
        };
      }
      
      console.warn(`⚠️ ${fromCurrency}/${toCurrency}: API 응답 실패 - ${response.data.result}`);
      return null;
    } catch (error) {
      console.error(`❌ ${fromCurrency}/${toCurrency} 환율 조회 실패 (시도 ${retryCount + 1}):`, error.message);
      
      if (retryCount < 2) {
        console.log(`🔄 ${fromCurrency}/${toCurrency} 재시도 중... (${retryCount + 1}/2)`);
        await new Promise(resolve => setTimeout(resolve, 1000 * (retryCount + 1))); // 지수 백오프
        return this.fetchRateWithRetry(fromCurrency, toCurrency, retryCount + 1);
      }
      
      return null;
    }
  }

  /**
   * 데이터베이스에 환율 정보 업데이트 (MySQL 연결 시)
   */
  async updateDatabaseRates(rates) {
    try {
      // MySQL 연결 시도
      const { executeQuery } = require('../config/database');
      
      // MySQL이 연결된 경우 데이터베이스에 저장
      for (const rate of rates) {
        // 저장 전 환율 값 검증
        const numericRate = parseFloat(rate.rate);
        if (isNaN(numericRate) || numericRate <= 0) {
          console.error(`❌ 잘못된 환율 값으로 인해 저장 건너뜀: ${rate.from_currency}→${rate.to_currency}: ${rate.rate}`);
          continue;
        }
        
        // 비정상적으로 큰 값 검증
        if (rate.rate > 1000000) {
          console.error(`❌ 비정상적으로 큰 환율 값으로 인해 저장 건너뜀: ${rate.from_currency}→${rate.to_currency}: ${rate.rate}`);
          continue;
        }
        
        if (rate.from_currency === 'USD' && rate.to_currency === 'VND') {
          console.log('[DB 저장 전 USD→VND] rate:', rate.rate);
        }

        const query = `
          INSERT INTO exchange_rates (from_currency, to_currency, rate, source, updated_at) 
          VALUES (?, ?, ?, ?, ?)
          ON DUPLICATE KEY UPDATE 
          rate = VALUES(rate), 
          source = VALUES(source), 
          updated_at = VALUES(updated_at)
        `;
        
        await executeQuery(query, [
          rate.from_currency,
          rate.to_currency,
          numericRate,
          rate.source,
          rate.timestamp
        ]);
      }
      console.log(`💾 MySQL 데이터베이스 업데이트 완료: ${rates.length}개 환율`);
    } catch (dbError) {
      console.log(`⚠️ MySQL 연결 실패, 메모리만 사용: ${dbError.message}`);
    }
    
    // 메모리 업데이트 (항상 실행)
    this.updateMemoryRates(rates);
  }

  /**
   * 메모리에 환율 정보 저장
   */
  updateMemoryRates(rates) {
    let validCount = 0;
    for (const rate of rates) {
      // 메모리 저장 전 환율 값 검증
      const numericRate = parseFloat(rate.rate);
      if (isNaN(numericRate) || numericRate <= 0) {
        console.error(`❌ 잘못된 환율 값으로 인해 메모리 저장 건너뜀: ${rate.from_currency}→${rate.to_currency}: ${rate.rate}`);
        continue;
      }
      
      // 비정상적으로 큰 값 검증
      if (rate.rate > 1000000) {
        console.error(`❌ 비정상적으로 큰 환율 값으로 인해 메모리 저장 건너뜀: ${rate.from_currency}→${rate.to_currency}: ${rate.rate}`);
        continue;
      }
      
      const key = `${rate.from_currency}_${rate.to_currency}`;
      this.memoryRates.set(key, {
        from_currency: rate.from_currency,
        to_currency: rate.to_currency,
        rate: numericRate,
        source: rate.source,
        updated_at: new Date()
      });
      validCount++;
    }
    console.log(`💾 메모리 업데이트 완료: ${validCount}/${rates.length}개 환율`);
  }

  /**
   * 현재 환율 정보 조회 (MySQL 우선, 메모리 폴백, 스마트 기본값)
   */
  async getCurrentRates(fromCurrency = null, toCurrency = null) {
    try {
      // MySQL 연결 시도
      const { executeQuery } = require('../config/database');
      let query = 'SELECT * FROM exchange_rates WHERE 1=1';
      const params = [];
      
      if (fromCurrency) {
        query += ' AND from_currency = ?';
        params.push(fromCurrency.toUpperCase());
      }
      if (toCurrency) {
        query += ' AND to_currency = ?';
        params.push(toCurrency.toUpperCase());
      }
      
      query += ' ORDER BY updated_at DESC';
      
      const rows = await executeQuery(query, params);
      if (rows && rows.length > 0) {
        console.log(`📊 MySQL에서 ${rows.length}개 환율 조회`);
        console.log(`📊 조회된 환율:`, rows.map(r => `${r.from_currency}→${r.to_currency}: ${r.rate}`));
        return rows;
      }
    } catch (dbError) {
      console.log(`⚠️ MySQL 조회 실패, 메모리 사용: ${dbError.message}`);
    }
    
    // 메모리에서 환율 정보 조회 (폴백)
    const memoryRates = this.getMemoryRates(fromCurrency, toCurrency);
    if (memoryRates.length > 0) {
      console.log(`📊 메모리에서 ${memoryRates.length}개 환율 조회`);
      console.log(`📊 메모리 환율:`, memoryRates.map(r => `${r.from_currency}→${r.to_currency}: ${r.rate}`));
      return memoryRates;
    }
    
    // 스마트 기본값: 파라미터가 없으면 가장 최근 데이터 반환
    if (!fromCurrency && !toCurrency) {
      console.log(`📊 파라미터 없음, 가장 최근 환율 정보 반환`);
      return await this.getMostRecentRates();
    }
    
    // 해당 환율 정보가 없는 경우 빈 배열 반환
    console.log(`📊 데이터베이스와 메모리에 해당 환율 정보가 없습니다.`);
    return [];
  }

  /**
   * 메모리에서 환율 정보 조회
   */
  getMemoryRates(fromCurrency = null, toCurrency = null) {
    const rates = [];
    
    for (const [key, rate] of this.memoryRates) {
      if (fromCurrency && rate.from_currency !== fromCurrency.toUpperCase()) {
        continue;
      }
      if (toCurrency && rate.to_currency !== toCurrency.toUpperCase()) {
        continue;
      }
      rates.push(rate);
    }

    return rates;
  }

  /**
   * 가장 최근 환율 정보 조회 (스마트 기본값용)
   */
  async getMostRecentRates() {
    try {
      // MySQL에서 가장 최근 환율 정보 조회
      const { executeQuery } = require('../config/database');
      const query = 'SELECT * FROM exchange_rates ORDER BY updated_at DESC LIMIT 10';
      const rows = await executeQuery(query);
      
      if (rows && rows.length > 0) {
        console.log(`📊 MySQL에서 최근 ${rows.length}개 환율 조회 (기본값용)`);
        return rows;
      }
    } catch (dbError) {
      console.log(`⚠️ MySQL 최근 데이터 조회 실패: ${dbError.message}`);
    }
    
    // 메모리에서 가장 최근 환율 정보 조회
    const memoryRates = Array.from(this.memoryRates.values());
    if (memoryRates.length > 0) {
      // updated_at 기준으로 정렬
      memoryRates.sort((a, b) => new Date(b.updated_at) - new Date(a.updated_at));
      const recentRates = memoryRates.slice(0, 10);
      console.log(`📊 메모리에서 최근 ${recentRates.length}개 환율 조회 (기본값용)`);
      return recentRates;
    }
    
    console.log(`📊 최근 환율 데이터가 없습니다.`);
    return [];
  }

  /**
   * 수동 환율 업데이트
   */
  async manualUpdate() {
    if (this.isUpdating) {
      console.log('⚠️ 이미 업데이트 중입니다.');
      return { success: false, message: '이미 업데이트 중입니다.' };
    }

    this.isUpdating = true;
    try {
      const rates = await this.fetchRealTimeRates();
      return {
        success: true,
        message: `${rates.length}개 환율 정보가 업데이트되었습니다.`,
        data: rates,
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      return {
        success: false,
        message: `환율 업데이트 실패: ${error.message}`,
        error: error.message
      };
    } finally {
      this.isUpdating = false;
    }
  }

  /**
   * 마지막 업데이트 시간 조회
   */
  getLastUpdateTime() {
    return this.lastUpdate;
  }

  /**
   * 업데이트 상태 조회
   */
  getUpdateStatus() {
    return {
      isUpdating: this.isUpdating,
      lastUpdate: this.lastUpdate,
      updateInterval: this.updateInterval,
      hasApiKey: !!(this.apiKey && this.apiKey !== 'your_exchangerate_api_key'),
      errorCount: this.errorCount,
      maxRetries: this.maxRetries,
      memoryRatesCount: this.memoryRates.size
    };
  }
}

module.exports = new ExchangeRateService(); 