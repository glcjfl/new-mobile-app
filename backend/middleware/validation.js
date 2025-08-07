const { body, validationResult } = require('express-validator');

// 상품 등록/수정 검증 규칙
const validateProduct = [
  body('category_id')
    .isInt({ min: 1 })
    .withMessage('유효한 카테고리를 선택해주세요.'),
  
  body('name_kr')
    .trim()
    .isLength({ min: 1, max: 200 })
    .withMessage('상품명(한국어)은 1-200자 사이여야 합니다.'),
  
  body('name_vn')
    .trim()
    .isLength({ min: 1, max: 200 })
    .withMessage('상품명(베트남어)은 1-200자 사이여야 합니다.'),
  
  body('description_kr')
    .optional()
    .trim()
    .isLength({ max: 1000 })
    .withMessage('설명(한국어)은 1000자 이하여야 합니다.'),
  
  body('description_vn')
    .optional()
    .trim()
    .isLength({ max: 1000 })
    .withMessage('설명(베트남어)은 1000자 이하여야 합니다.'),
  
  body('price_vnd')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('가격은 0보다 커야 합니다.'),
  
  body('price_krw')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('가격은 0보다 커야 합니다.'),
  
  body('location')
    .optional()
    .trim()
    .isLength({ max: 200 })
    .withMessage('위치는 200자 이하여야 합니다.'),
  
  body('store_name')
    .optional()
    .trim()
    .isLength({ max: 200 })
    .withMessage('매장명은 200자 이하여야 합니다.'),
  
  body('store_address')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('매장 주소는 500자 이하여야 합니다.'),
  
  body('store_phone')
    .optional()
    .trim()
    .matches(/^[\+]?[0-9\s\-\(\)]+$/)
    .withMessage('유효한 전화번호를 입력해주세요.'),
  
  body('store_website')
    .optional()
    .trim()
    .isURL()
    .withMessage('유효한 웹사이트 URL을 입력해주세요.'),
  
  body('product_images')
    .optional()
    .isArray()
    .withMessage('이미지는 배열 형태여야 합니다.'),
  
  body('product_images.*')
    .optional()
    .isURL()
    .withMessage('유효한 이미지 URL을 입력해주세요.'),
  
  body('options')
    .optional()
    .isArray()
    .withMessage('옵션은 배열 형태여야 합니다.'),
  
  body('options.*.option_name')
    .optional()
    .trim()
    .isLength({ min: 1, max: 100 })
    .withMessage('옵션명은 1-100자 사이여야 합니다.'),
  
  body('options.*.option_value')
    .optional()
    .trim()
    .isLength({ min: 1, max: 100 })
    .withMessage('옵션값은 1-100자 사이여야 합니다.'),
  
  body('options.*.price_adjustment')
    .optional()
    .isFloat()
    .withMessage('가격 조정은 숫자여야 합니다.'),

  // 익명 사용자 정보 검증
  body('anonymous_name')
    .optional()
    .trim()
    .isLength({ min: 1, max: 50 })
    .withMessage('익명 이름은 1-50자 사이여야 합니다.'),

  body('anonymous_email')
    .optional()
    .isEmail()
    .normalizeEmail()
    .withMessage('유효한 이메일 주소를 입력해주세요.')
    .withMessage('가격 조정값은 숫자여야 합니다.'),
  
  body('options.*.stock_quantity')
    .optional()
    .isInt({ min: 0 })
    .withMessage('재고 수량은 0 이상이어야 합니다.'),
  
  // 베트남→한국 상품 전용 검증
  body('price_vnd')
    .if(body('price_vnd').exists())
    .isFloat({ min: 0 })
    .withMessage('베트남 가격은 0보다 커야 합니다.'),
  
  // 한국→베트남 상품 전용 검증
  body('price_krw')
    .if(body('price_krw').exists())
    .isFloat({ min: 0 })
    .withMessage('한국 가격은 0보다 커야 합니다.'),
  
  body('coupang_product_id')
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage('쿠팡 상품 ID는 100자 이하여야 합니다.'),
  
  body('coupang_product_url')
    .optional()
    .trim()
    .isURL()
    .withMessage('유효한 쿠팡 상품 URL을 입력해주세요.'),
  
  body('coupang_commission_rate')
    .optional()
    .isFloat({ min: 0, max: 100 })
    .withMessage('수수료율은 0-100 사이여야 합니다.'),
  
  body('is_travel_essential')
    .optional()
    .isBoolean()
    .withMessage('여행 필수품 여부는 boolean 값이어야 합니다.'),
  
  body('is_gift_recommended')
    .optional()
    .isBoolean()
    .withMessage('선물 추천 여부는 boolean 값이어야 합니다.'),
];

// 검증 결과 처리 미들웨어
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  
  if (!errors.isEmpty()) {
    const errorDetails = {};
    errors.array().forEach(error => {
      if (!errorDetails[error.path]) {
        errorDetails[error.path] = [];
      }
      errorDetails[error.path].push(error.msg);
    });

    return res.status(422).json({
      success: false,
      error: {
        code: 'VALIDATION_ERROR',
        message: '입력 데이터 검증에 실패했습니다.',
        details: errorDetails
      }
    });
  }
  
  next();
};

// 신고 검증 규칙
const validateReport = [
  body('product_id')
    .isInt({ min: 1 })
    .withMessage('유효한 상품 ID를 입력해주세요.'),
  
  body('product_type')
    .isIn(['vn_kr', 'kr_vn'])
    .withMessage('유효한 상품 타입을 입력해주세요.'),
  
  body('reason')
    .isIn(['wrong_price', 'wrong_info', 'duplicate', 'inappropriate', 'other'])
    .withMessage('유효한 신고 사유를 선택해주세요.'),
  
  body('description')
    .optional()
    .trim()
    .isLength({ max: 1000 })
    .withMessage('신고 내용은 1000자 이하여야 합니다.'),
];

// 사용자 등록 검증 규칙
const validateUserRegistration = [
  body('username')
    .trim()
    .isLength({ min: 3, max: 50 })
    .matches(/^[a-zA-Z0-9_]+$/)
    .withMessage('사용자명은 3-50자의 영문, 숫자, 언더스코어만 사용 가능합니다.'),
  
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('유효한 이메일 주소를 입력해주세요.'),
  
  body('password')
    .isLength({ min: 8 })
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .withMessage('비밀번호는 최소 8자이며, 영문 대소문자와 숫자를 포함해야 합니다.'),
  
  body('country')
    .isIn(['KR', 'VN'])
    .withMessage('유효한 국가 코드를 입력해주세요.'),
  
  body('phone')
    .optional()
    .trim()
    .matches(/^[\+]?[0-9\s\-\(\)]+$/)
    .withMessage('유효한 전화번호를 입력해주세요.'),
];

// 로그인 검증 규칙
const validateLogin = [
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('유효한 이메일 주소를 입력해주세요.'),
  
  body('password')
    .notEmpty()
    .withMessage('비밀번호를 입력해주세요.'),
];

// 기기별 좋아요 검증 규칙
const validateDeviceLike = [
  body('deviceId')
    .trim()
    .isLength({ min: 1, max: 255 })
    .withMessage('기기 ID는 1-255자 사이여야 합니다.'),
  
  body('productId')
    .isInt({ min: 1 })
    .withMessage('유효한 상품 ID를 입력해주세요.'),
  
  body('productType')
    .isIn(['vn_kr', 'kr_vn'])
    .withMessage('유효한 상품 타입을 입력해주세요.'),
];

module.exports = {
  validateProduct,
  validateReport,
  validateUserRegistration,
  validateLogin,
  validateDeviceLike,
  handleValidationErrors
}; 