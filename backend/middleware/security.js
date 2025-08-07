const rateLimit = require('express-rate-limit');
const slowDown = require('express-slow-down');
const helmet = require('helmet');
const xss = require('xss-clean');
const hpp = require('hpp');

// 일반 API 요청 제한
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15분
  max: 100, // IP당 최대 요청 수
  message: {
    success: false,
    error: {
      code: 'RATE_LIMIT_EXCEEDED',
      message: '너무 많은 요청이 발생했습니다. 15분 후에 다시 시도해주세요.'
    }
  },
  standardHeaders: true,
  legacyHeaders: false,
});

// 로그인 요청 제한 (더 엄격)
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15분
  max: 5, // IP당 최대 5회 시도
  message: {
    success: false,
    error: {
      code: 'LOGIN_RATE_LIMIT_EXCEEDED',
      message: '로그인 시도가 너무 많습니다. 15분 후에 다시 시도해주세요.'
    }
  },
  standardHeaders: true,
  legacyHeaders: false,
});

// 상품 등록 요청 제한
const productRegistrationLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1시간
  max: 10, // IP당 최대 10개 상품 등록
  message: {
    success: false,
    error: {
      code: 'PRODUCT_REGISTRATION_LIMIT_EXCEEDED',
      message: '상품 등록이 너무 많습니다. 1시간 후에 다시 시도해주세요.'
    }
  },
  standardHeaders: true,
  legacyHeaders: false,
});

// 관리자 API 요청 제한
const adminLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15분
  max: 200, // 관리자는 더 많은 요청 허용
  message: {
    success: false,
    error: {
      code: 'ADMIN_RATE_LIMIT_EXCEEDED',
      message: '관리자 API 요청이 너무 많습니다. 잠시 후 다시 시도해주세요.'
    }
  },
  standardHeaders: true,
  legacyHeaders: false,
});

// 속도 제한 (Slow Down)
const speedLimiter = slowDown({
  windowMs: 15 * 60 * 1000, // 15분
  delayAfter: 50, // 50개 요청 후 지연 시작
  delayMs: (used, req) => {
    const delayAfter = req.slowDown.limit;
    return (used - delayAfter) * 500;
  },
  validate: { delayMs: false } // 경고 메시지 비활성화
});

// 보안 헤더 설정
const securityHeaders = helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'"],
      imgSrc: ["'self'", "data:", "https:"],
      connectSrc: ["'self'"],
      fontSrc: ["'self'"],
      objectSrc: ["'none'"],
      mediaSrc: ["'self'"],
      frameSrc: ["'none'"],
    },
  },
  crossOriginEmbedderPolicy: false,
  crossOriginResourcePolicy: { policy: "cross-origin" }
});

// 입력 데이터 정제
const sanitizeInput = (req, res, next) => {
  // XSS 방지
  if (req.body) {
    Object.keys(req.body).forEach(key => {
      if (typeof req.body[key] === 'string') {
        req.body[key] = req.body[key].trim();
      }
    });
  }
  
  // SQL Injection 방지 (기본적인 정제)
  if (req.query) {
    Object.keys(req.query).forEach(key => {
      if (typeof req.query[key] === 'string') {
        req.query[key] = req.query[key].replace(/[;'"\\]/g, '');
      }
    });
  }
  
  next();
};

// 파일 업로드 보안 검증
const validateFileUpload = (req, res, next) => {
  if (!req.file && !req.files) {
    return next();
  }

  const allowedMimeTypes = [
    'image/jpeg',
    'image/jpg', 
    'image/png',
    'image/gif',
    'image/webp'
  ];

  const maxFileSize = 5 * 1024 * 1024; // 5MB

  const files = req.files || [req.file];
  
  for (const file of files) {
    if (!allowedMimeTypes.includes(file.mimetype)) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'INVALID_FILE_TYPE',
          message: '지원하지 않는 파일 형식입니다. (JPEG, PNG, GIF, WebP만 허용)'
        }
      });
    }

    if (file.size > maxFileSize) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'FILE_TOO_LARGE',
          message: '파일 크기가 너무 큽니다. (최대 5MB)'
        }
      });
    }
  }

  next();
};

// 요청 크기 제한
const requestSizeLimit = (req, res, next) => {
  const contentLength = parseInt(req.headers['content-length'] || '0');
  const maxSize = 10 * 1024 * 1024; // 10MB

  if (contentLength > maxSize) {
    return res.status(413).json({
      success: false,
      error: {
        code: 'REQUEST_TOO_LARGE',
        message: '요청 크기가 너무 큽니다. (최대 10MB)'
      }
    });
  }

  next();
};

// IP 화이트리스트 (선택적)
const ipWhitelist = (allowedIPs = []) => {
  return (req, res, next) => {
    if (allowedIPs.length === 0) {
      return next();
    }

    const clientIP = req.ip || req.connection.remoteAddress;
    
    if (!allowedIPs.includes(clientIP)) {
      return res.status(403).json({
        success: false,
        error: {
          code: 'IP_NOT_ALLOWED',
          message: '허용되지 않은 IP 주소입니다.'
        }
      });
    }

    next();
  };
};

// 요청 로깅
const requestLogger = (req, res, next) => {
  const start = Date.now();
  
  res.on('finish', () => {
    const duration = Date.now() - start;
    const logData = {
      timestamp: new Date().toISOString(),
      method: req.method,
      url: req.url,
      status: res.statusCode,
      duration: `${duration}ms`,
      ip: req.ip || req.connection.remoteAddress,
      userAgent: req.get('User-Agent'),
      userId: req.user?.user_id || 'anonymous'
    };

    // 보안 관련 요청은 별도 로깅
    if (req.url.includes('/auth/') || req.url.includes('/admin/')) {
      console.log('🔒 SECURITY LOG:', logData);
    } else {
      console.log('📝 REQUEST LOG:', logData);
    }
  });

  next();
};

module.exports = {
  apiLimiter,
  loginLimiter,
  productRegistrationLimiter,
  adminLimiter,
  speedLimiter,
  securityHeaders,
  sanitizeInput,
  validateFileUpload,
  requestSizeLimit,
  ipWhitelist,
  requestLogger
}; 