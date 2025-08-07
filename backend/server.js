const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const rateLimit = require('express-rate-limit');
const cron = require('node-cron');
const path = require('path'); // ✨ 1. path 모듈 임포트

// ✨ 2. .env 파일 경로를 절대 경로로 수정
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });

// ✨ 3. .env 파일 로드 확인용 로그 추가
console.log('--- ENV VARIABLES CHECK ---');
console.log('[ENV CHECK] NODE_ENV:', process.env.NODE_ENV);
console.log('[ENV CHECK] DB_HOST:', process.env.DB_HOST);
console.log('[ENV CHECK] DB_USER:', process.env.DB_USER);
console.log('[ENV CHECK] DB_NAME:', process.env.DB_NAME);
console.log('---------------------------');

// 환경 변수 직접 설정 (dotenv가 작동하지 않을 경우를 대비)
if (!process.env.NODE_ENV) process.env.NODE_ENV = 'development';
if (!process.env.PORT) process.env.PORT = '3000';
if (!process.env.DB_HOST) process.env.DB_HOST = 'localhost';
if (!process.env.DB_USER) process.env.DB_USER = 'root';
if (!process.env.DB_PASSWORD) process.env.DB_PASSWORD = '';
if (!process.env.DB_NAME) process.env.DB_NAME = 'hyunjieolma';
if (!process.env.DB_PORT) process.env.DB_PORT = '3306';
if (!process.env.EXCHANGE_RATE_API_KEY) process.env.EXCHANGE_RATE_API_KEY = '867968311de4271854b40e18';

const exchangeRateService = require('./services/exchangeRateService');

const app = express();
const PORT = process.env.PORT || 3000;

// 보안 미들웨어 - Android 앱 호환성을 위한 설정
app.use(helmet({
  contentSecurityPolicy: false, // CSP 비활성화 (모바일 앱 호환성)
  crossOriginEmbedderPolicy: false, // COEP 비활성화
  crossOriginResourcePolicy: { policy: "cross-origin" }, // CORS 리소스 정책 완화
  hsts: false, // HSTS 비활성화 (개발 환경)
  noSniff: false, // X-Content-Type-Options 비활성화
  referrerPolicy: false, // Referrer Policy 비활성화
  xssFilter: false // XSS Protection 비활성화
}));

// CORS 설정 - Android 앱 호환성을 위한 설정
app.use(cors({
  origin: function (origin, callback) {
    // Android 앱의 경우 origin이 null이거나 undefined일 수 있음
    if (!origin || origin === 'null') {
      return callback(null, true);
    }

    // 개발 환경에서는 모든 origin 허용
    if (process.env.NODE_ENV === 'development') {
      return callback(null, true);
    }

    // 특정 origin들 허용
    const allowedOrigins = [
      'http://localhost:3000',
      'http://localhost:19006',
      'http://127.0.0.1:3000',
      'http://127.0.0.1:19006',
      'http://172.30.1.67:3000',
      'http://172.30.1.67:19006',
      'http://172.30.1.78:3000',
      'http://172.30.1.78:19006',
      'exp://172.30.1.67:19000',
      'exp://172.30.1.78:19000'
    ];

    if (allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      console.log('🚫 CORS 차단된 origin:', origin);
      callback(null, true); // 개발 중에는 모든 origin 허용
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'User-Agent', 'Accept', 'Accept-Language', 'Accept-Encoding'],
  exposedHeaders: ['Content-Length', 'Content-Type']
}));

// 압축 미들웨어
app.use(compression());

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15분
  max: 100, // IP당 최대 요청 수
  message: {
    success: false,
    error: {
      code: 'RATE_LIMIT_EXCEEDED',
      message: '너무 많은 요청이 발생했습니다. 잠시 후 다시 시도해주세요.'
    }
  }
});
app.use('/api/', limiter);

// JSON 파서
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// 요청 로깅 미들웨어
app.use((req, res, next) => {
  const start = Date.now();

  res.on('finish', () => {
    const duration = Date.now() - start;
    console.log('📝 REQUEST LOG:', {
      timestamp: new Date().toISOString(),
      method: req.method,
      url: req.url,
      status: res.statusCode,
      duration: `${duration}ms`,
      ip: req.ip,
      userAgent: req.get('User-Agent'),
      userId: req.user?.id || 'anonymous'
    });
  });

  next();
});

// 정적 파일 서빙
app.use('/uploads', express.static('uploads'));
app.use('/assets', express.static('../assets'));

// 잘못된 API 경로 리다이렉트 (안드로이드 앱 호환성)
app.get('/vn-kr/category/:category', (req, res) => {
  const { category } = req.params;
  console.log(`🔄 잘못된 경로 리다이렉트: /vn-kr/category/${category} → /api/v1/products/vn-kr/category/${category}`);
  res.redirect(`/api/v1/products/vn-kr/category/${category}`);
});

// 상품등록 관련 잘못된 경로 처리
app.get('/product/register', (req, res) => {
  console.log('🔄 상품등록 페이지 리다이렉트: /product/register → /api/v1/products');
  res.redirect('/api/v1/products');
});

app.get('/products/register', (req, res) => {
  console.log('🔄 상품등록 페이지 리다이렉트: /products/register → /api/v1/products');
  res.redirect('/api/v1/products');
});

// 상품등록 관련 POST 요청 처리
app.post('/product/register', (req, res) => {
  console.log('🔄 상품등록 POST 리다이렉트: /product/register → /api/v1/products');
  res.redirect('/api/v1/products');
});

app.post('/products/register', (req, res) => {
  console.log('🔄 상품등록 POST 리다이렉트: /products/register → /api/v1/products');
  res.redirect('/api/v1/products');
});

// 기본 라우트 (API 라우트보다 먼저 정의)
app.get('/', (req, res) => {
  console.log('🎯 ROOT HANDLER REACHED! Processing request...');
  
  try {
    console.log('📝 ROOT REQUEST LOG:', {
      timestamp: new Date().toISOString(),
      method: req.method,
      url: req.url,
      status: 200,
      ip: req.ip,
      userAgent: req.get('User-Agent'),
      userId: req.user?.id || 'anonymous',
      origin: req.get('Origin'),
      referer: req.get('Referer'),
      accept: req.get('Accept'),
      headers: Object.keys(req.headers)
    });
    
    // 상품등록 관련 요청인지 확인
    const referer = req.get('Referer');
    const userAgent = req.get('User-Agent');
    
    if (referer && (referer.includes('register') || referer.includes('product'))) {
      console.log('🔄 상품등록 관련 요청 감지, API 경로로 리다이렉트');
      return res.redirect('/api/v1/products');
    }
    
    // Android 앱 헬스체크 응답
    res.status(200).json({
      success: true,
      message: '현지얼마? API 서버가 정상적으로 실행 중입니다.',
      version: '1.0.0',
      timestamp: new Date().toISOString(),
      server: 'Express.js',
      environment: process.env.NODE_ENV || 'development'
    });
    
    console.log('✅ ROOT HANDLER: Response sent successfully');
  } catch (error) {
    console.error('❌ 루트 경로 처리 중 오류:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'ROOT_HANDLER_ERROR',
        message: '서버 내부 오류가 발생했습니다.',
        details: error.message
      }
    });
  }
});

// API 라우트 (루트 경로 핸들러 뒤에 정의)
app.use('/api/v1/categories', require('./routes/categories'));
app.use('/api/v1/products', require('./routes/products'));
app.use('/api/v1/options', require('./routes/options'));
app.use('/api/v1/reports', require('./routes/reports'));
app.use('/api/v1/users', require('./routes/users'));
app.use('/api/v1/exchange-rates', require('./routes/exchangeRates'));
app.use('/api/v1/admin', require('./routes/admin'));
app.use('/api/v1/coupang', require('./routes/coupang'));
app.use('/api/v1/upload', require('./routes/upload'));
app.use('/api/v1/likes', require('./routes/likes'));

// 404 에러 핸들러
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    error: {
      code: 'NOT_FOUND',
      message: '요청하신 엔드포인트를 찾을 수 없습니다.'
    }
  });
});

// 전역 에러 핸들러
app.use((err, req, res, next) => {
  console.error('❌ GLOBAL ERROR HANDLER:', {
    timestamp: new Date().toISOString(),
    method: req.method,
    url: req.url,
    ip: req.ip,
    userAgent: req.get('User-Agent'),
    error: {
      message: err.message,
      stack: err.stack,
      code: err.code,
      status: err.status
    }
  });
  
  // CORS 에러인 경우
  if (err.message && err.message.includes('CORS')) {
    return res.status(400).json({
      success: false,
      error: {
        code: 'CORS_ERROR',
        message: 'CORS 정책에 의해 요청이 차단되었습니다.',
        details: err.message
      }
    });
  }
  
  res.status(err.status || 500).json({
    success: false,
    error: {
      code: err.code || 'INTERNAL_SERVER_ERROR',
      message: err.message || '서버 내부 오류가 발생했습니다.',
      ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
    }
  });
});

// 환율 자동 업데이트 스케줄러 설정 (5분마다)
const startExchangeRateScheduler = () => {
  console.log('⏰ 환율 자동 업데이트 스케줄러 시작 (5분마다)');
  
  // 서버 시작 시 즉시 첫 번째 업데이트 실행
  console.log('🚀 서버 시작 시 초기 환율 업데이트 실행...');
  exchangeRateService.fetchRealTimeRates()
    .then(() => {
      console.log('✅ 초기 환율 업데이트 완료');
    })
    .catch((error) => {
      console.error('❌ 초기 환율 업데이트 실패:', error.message);
    });
  
  // 5분마다 자동 업데이트
  cron.schedule('*/5 * * * *', async () => {
    console.log(`🔄 [${new Date().toLocaleString('ko-KR')}] 스케줄된 환율 업데이트 실행...`);
    
    try {
      await exchangeRateService.fetchRealTimeRates();
      console.log(`✅ [${new Date().toLocaleString('ko-KR')}] 스케줄된 환율 업데이트 완료`);
    } catch (error) {
      console.error(`❌ [${new Date().toLocaleString('ko-KR')}] 스케줄된 환율 업데이트 실패:`, error.message);
      
      // 연속 실패 시 관리자에게 알림 (실제로는 이메일이나 슬랙 알림 구현)
      const status = exchangeRateService.getUpdateStatus();
      if (status.errorCount >= status.maxRetries) {
        console.error(`🚨 연속 ${status.maxRetries}회 실패로 인한 관리자 알림 필요`);
      }
    }
  }, {
    scheduled: true,
    timezone: "Asia/Seoul" // 한국 시간대 설정
  });
  
  console.log('✅ 환율 자동 업데이트 스케줄러 설정 완료 (한국 시간대 기준)');
};

// 서버 시작
app.listen(PORT, async () => {
  console.log(`🚀 현지얼마? API 서버가 포트 ${PORT}에서 실행 중입니다.`);
  console.log(`📅 시작 시간: ${new Date().toLocaleString('ko-KR')}`);
  console.log(`🌍 환경: ${process.env.NODE_ENV || 'development'}`);
  console.log(`📊 DB_HOST: ${process.env.DB_HOST}`);
  console.log(`📊 DB_USER: ${process.env.DB_USER}`);
  console.log(`📊 DB_NAME: ${process.env.DB_NAME}`);
  console.log(`📊 EXCHANGE_RATE_API_KEY: ${process.env.EXCHANGE_RATE_API_KEY}`);
  
  // 환율 자동 업데이트 스케줄러 시작
  startExchangeRateScheduler();
  
  // 데이터베이스 연결 테스트 활성화
  try {
    const { testConnection } = require('./config/database');
    await testConnection();
    console.log('✅ 데이터베이스 연결 테스트 성공');
  } catch (error) {
    console.error('❌ 데이터베이스 연결 테스트 실패:', error.message);
    // 서버는 계속 실행 (데이터베이스 없이도 작동 가능)
  }
});

module.exports = app; 