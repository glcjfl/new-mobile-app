// 커스텀 에러 클래스
class AppError extends Error {
  constructor(statusCode, message, details = null) {
    super(message);
    this.statusCode = statusCode;
    this.details = details;
    this.isOperational = true;

    Error.captureStackTrace(this, this.constructor);
  }
}

// 에러 생성 헬퍼 함수
const createError = (statusCode, message, details = null) => {
  return new AppError(statusCode, message, details);
};

// 데이터베이스 에러 처리
const handleDatabaseError = (error) => {
  if (error.code === 'ER_DUP_ENTRY') {
    return createError(409, '이미 존재하는 데이터입니다.', error);
  }
  
  if (error.code === 'ER_NO_REFERENCED_ROW_2') {
    return createError(400, '참조하는 데이터가 존재하지 않습니다.', error);
  }
  
  if (error.code === 'ER_ROW_IS_REFERENCED_2') {
    return createError(400, '다른 데이터에서 참조 중인 데이터입니다.', error);
  }
  
  return createError(500, '데이터베이스 오류가 발생했습니다.', error);
};

// JWT 에러 처리
const handleJWTError = (error) => {
  if (error.name === 'JsonWebTokenError') {
    return createError(401, '유효하지 않은 토큰입니다.', error);
  }
  
  if (error.name === 'TokenExpiredError') {
    return createError(401, '토큰이 만료되었습니다.', error);
  }
  
  return createError(401, '인증 오류가 발생했습니다.', error);
};

// 검증 에러 처리
const handleValidationError = (error) => {
  const errors = Object.values(error.errors).map(err => err.message);
  return createError(400, '입력 데이터 검증에 실패했습니다.', { errors });
};

// 파일 업로드 에러 처리
const handleFileUploadError = (error) => {
  if (error.code === 'LIMIT_FILE_SIZE') {
    return createError(400, '파일 크기가 너무 큽니다.', error);
  }
  
  if (error.code === 'LIMIT_FILE_COUNT') {
    return createError(400, '업로드할 수 있는 파일 수를 초과했습니다.', error);
  }
  
  if (error.code === 'LIMIT_UNEXPECTED_FILE') {
    return createError(400, '예상하지 못한 파일이 업로드되었습니다.', error);
  }
  
  return createError(500, '파일 업로드 중 오류가 발생했습니다.', error);
};

// API 에러 처리
const handleAPIError = (error) => {
  if (error.response) {
    // 서버가 응답을 반환한 경우
    const status = error.response.status;
    const message = error.response.data?.message || 'API 호출 중 오류가 발생했습니다.';
    return createError(status, message, error.response.data);
  } else if (error.request) {
    // 요청이 전송되었지만 응답을 받지 못한 경우
    return createError(503, 'API 서버에 연결할 수 없습니다.', error);
  } else {
    // 요청 설정 중 오류가 발생한 경우
    return createError(500, 'API 요청 설정 중 오류가 발생했습니다.', error);
  }
};

// 에러 로깅
const logError = (error, req = null) => {
  const errorLog = {
    timestamp: new Date().toISOString(),
    error: {
      message: error.message,
      stack: error.stack,
      statusCode: error.statusCode,
      details: error.details
    }
  };

  if (req) {
    errorLog.request = {
      method: req.method,
      url: req.url,
      ip: req.ip,
      userAgent: req.get('User-Agent'),
      body: req.body,
      params: req.params,
      query: req.query
    };
  }

  console.error('Error Log:', JSON.stringify(errorLog, null, 2));
};

// 개발 환경에서의 에러 응답
const sendErrorDev = (err, res) => {
  res.status(err.statusCode || 500).json({
    success: false,
    error: {
      code: err.code || 'INTERNAL_SERVER_ERROR',
      message: err.message,
      stack: err.stack,
      details: err.details
    }
  });
};

// 프로덕션 환경에서의 에러 응답
const sendErrorProd = (err, res) => {
  // 운영 중인 에러: 클라이언트에게 메시지 전송
  if (err.isOperational) {
    res.status(err.statusCode).json({
      success: false,
      error: {
        code: err.code || 'OPERATIONAL_ERROR',
        message: err.message
      }
    });
  } else {
    // 프로그래밍 또는 알 수 없는 에러: 클라이언트에게 세부 정보 전송하지 않음
    console.error('ERROR 💥', err);
    res.status(500).json({
      success: false,
      error: {
        code: 'INTERNAL_SERVER_ERROR',
        message: '서버 내부 오류가 발생했습니다.'
      }
    });
  }
};

module.exports = {
  AppError,
  createError,
  handleDatabaseError,
  handleJWTError,
  handleValidationError,
  handleFileUploadError,
  handleAPIError,
  logError,
  sendErrorDev,
  sendErrorProd
}; 