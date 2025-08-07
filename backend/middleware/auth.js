const jwt = require('jsonwebtoken');
const { createError } = require('../utils/errorHandler');

// JWT 토큰 검증 미들웨어
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

  if (!token) {
    return res.status(401).json({
      success: false,
      error: {
        code: 'TOKEN_MISSING',
        message: '인증 토큰이 필요합니다.'
      }
    });
  }

  // 토큰 형식 검증
  if (!/^[A-Za-z0-9-_]+\.[A-Za-z0-9-_]+\.[A-Za-z0-9-_]*$/.test(token)) {
    return res.status(403).json({
      success: false,
      error: {
        code: 'TOKEN_INVALID_FORMAT',
        message: '유효하지 않은 토큰 형식입니다.'
      }
    });
  }

  jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
    if (err) {
      let errorCode = 'TOKEN_INVALID';
      let errorMessage = '유효하지 않은 토큰입니다.';

      if (err.name === 'TokenExpiredError') {
        errorCode = 'TOKEN_EXPIRED';
        errorMessage = '토큰이 만료되었습니다. 다시 로그인해주세요.';
      } else if (err.name === 'JsonWebTokenError') {
        errorCode = 'TOKEN_MALFORMED';
        errorMessage = '토큰이 손상되었습니다.';
      }

      return res.status(403).json({
        success: false,
        error: {
          code: errorCode,
          message: errorMessage
        }
      });
    }

    // 토큰 만료 시간 검증 (추가 보안)
    if (user.exp && user.exp < Date.now() / 1000) {
      return res.status(403).json({
        success: false,
        error: {
          code: 'TOKEN_EXPIRED',
          message: '토큰이 만료되었습니다. 다시 로그인해주세요.'
        }
      });
    }

    // 사용자 정보 검증
    if (!user.user_id || !user.email) {
      return res.status(403).json({
        success: false,
        error: {
          code: 'TOKEN_INVALID_PAYLOAD',
          message: '토큰에 유효하지 않은 정보가 포함되어 있습니다.'
        }
      });
    }

    req.user = user;
    next();
  });
};

// 관리자 권한 확인 미들웨어
const requireAdmin = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      error: {
        code: 'AUTHENTICATION_REQUIRED',
        message: '인증이 필요합니다.'
      }
    });
  }

  if (!req.user.is_admin) {
    return res.status(403).json({
      success: false,
      error: {
        code: 'ADMIN_REQUIRED',
        message: '관리자 권한이 필요합니다.'
      }
    });
  }

  // 관리자 계정 상태 확인 (추가 보안)
  if (req.user.status === 'suspended' || req.user.status === 'deleted') {
    return res.status(403).json({
      success: false,
      error: {
        code: 'ACCOUNT_SUSPENDED',
        message: '계정이 일시정지되었거나 삭제되었습니다.'
      }
    });
  }

  next();
};

// 선택적 인증 미들웨어 (토큰이 있으면 검증, 없어도 통과)
const optionalAuth = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (token) {
    // 토큰 형식 검증
    if (!/^[A-Za-z0-9-_]+\.[A-Za-z0-9-_]+\.[A-Za-z0-9-_]*$/.test(token)) {
      return next(); // 형식이 잘못되어도 통과 (선택적 인증이므로)
    }

    jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
      if (!err && user && user.user_id && user.email) {
        // 토큰 만료 시간 검증
        if (!user.exp || user.exp >= Date.now() / 1000) {
          req.user = user;
        }
      }
      next();
    });
  } else {
    next();
  }
};

// 익명 사용자용 미들웨어 (인증 없이도 통과)
const allowAnonymous = (req, res, next) => {
  req.user = req.user || { 
    user_id: null, 
    email: null,
    is_admin: false,
    is_anonymous: true 
  };
  next();
};

// 토큰 블랙리스트 확인 (로그아웃된 토큰 차단)
const checkTokenBlacklist = (req, res, next) => {
  const token = req.headers['authorization']?.split(' ')[1];
  
  if (token) {
    // 여기에 Redis나 메모리 기반 블랙리스트 확인 로직 추가
    // 현재는 기본 구현으로 통과
    // TODO: Redis 연동 후 실제 블랙리스트 확인 구현
  }
  
  next();
};

// 세션 하이재킹 방지 (User-Agent 검증)
const validateUserAgent = (req, res, next) => {
  const userAgent = req.get('User-Agent');
  
  if (!userAgent || userAgent.length < 10) {
    return res.status(400).json({
      success: false,
      error: {
        code: 'INVALID_USER_AGENT',
        message: '유효하지 않은 User-Agent입니다.'
      }
    });
  }
  
  // 의심스러운 User-Agent 패턴 차단
  const suspiciousPatterns = [
    /bot/i,
    /crawler/i,
    /spider/i,
    /scraper/i,
    /curl/i,
    /wget/i
  ];
  
  for (const pattern of suspiciousPatterns) {
    if (pattern.test(userAgent)) {
      return res.status(403).json({
        success: false,
        error: {
          code: 'BOT_DETECTED',
          message: '봇 접근이 감지되었습니다.'
        }
      });
    }
  }
  
  next();
};

module.exports = {
  authenticateToken,
  requireAdmin,
  optionalAuth,
  allowAnonymous,
  checkTokenBlacklist,
  validateUserAgent
}; 