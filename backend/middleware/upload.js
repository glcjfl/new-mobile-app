const multer = require('multer');
const path = require('path');
const { resizeImage, validateImage, logImageInfo } = require('../utils/imageResizer');

// Node.js 환경에서만 fs 모듈 사용
let fs;
if (typeof require !== 'undefined') {
  fs = require('fs');
  
  // 업로드 디렉토리가 없으면 생성
  const uploadDir = path.join(__dirname, '../uploads');
  if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
  }
}

// 허용된 이미지 파일 타입
const allowedImageTypes = [
  'image/jpeg',
  'image/jpg', 
  'image/png',
  'image/gif',
  'image/webp'
];

// 파일 크기 제한 (5MB)
const maxFileSize = 5 * 1024 * 1024;

// 파일 필터링 함수
const fileFilter = (req, file, cb) => {
  // 파일 타입 검증
  if (!allowedImageTypes.includes(file.mimetype)) {
    return cb(new Error('지원하지 않는 파일 형식입니다. JPEG, PNG, GIF, WebP 파일만 업로드 가능합니다.'), false);
  }
  
  // 파일 확장자 검증
  const ext = path.extname(file.originalname).toLowerCase();
  const allowedExtensions = ['.jpg', '.jpeg', '.png', '.gif', '.webp'];
  
  if (!allowedExtensions.includes(ext)) {
    return cb(new Error('지원하지 않는 파일 확장자입니다.'), false);
  }
  
  cb(null, true);
};

// 메모리 스토리지 설정 (리사이징을 위해)
const storage = multer.memoryStorage();

// multer 설정
const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: maxFileSize,
    files: 1 // 단일 파일만 허용
  }
});

// 단일 이미지 업로드 미들웨어
const uploadSingleImage = upload.single('image');

// 이미지 리사이징 미들웨어
const resizeUploadedImage = async (req, res, next) => {
  try {
    if (!req.file) {
      return next(); // 파일이 없으면 다음 미들웨어로
    }

    console.log('이미지 리사이징 시작...');
    
    // 이미지 검증
    await validateImage(req.file.buffer, req.file.mimetype);
    
    // 이미지 리사이징
    const resizedImageInfo = await resizeImage(
      req.file.buffer, 
      req.file.originalname, 
      path.join(__dirname, '../uploads')
    );
    
    // 리사이징된 이미지 정보를 req.file에 저장
    req.file.filename = resizedImageInfo.filename;
    req.file.path = resizedImageInfo.path;
    req.file.size = resizedImageInfo.size;
    req.file.mimetype = resizedImageInfo.mimetype;
    req.file.originalSize = resizedImageInfo.originalSize;
    req.file.compressionRatio = resizedImageInfo.compressionRatio;
    
    // 이미지 정보 로깅
    logImageInfo(resizedImageInfo);
    
    next();
    
  } catch (error) {
    console.error('이미지 리사이징 오류:', error);
    return res.status(400).json({
      success: false,
      message: error.message || '이미지 처리 중 오류가 발생했습니다.'
    });
  }
};

// 에러 핸들링 미들웨어
const handleUploadError = (err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({
        success: false,
        message: '파일 크기가 너무 큽니다. 5MB 이하의 파일만 업로드 가능합니다.'
      });
    }
    if (err.code === 'LIMIT_FILE_COUNT') {
      return res.status(400).json({
        success: false,
        message: '한 번에 하나의 파일만 업로드 가능합니다.'
      });
    }
    return res.status(400).json({
      success: false,
      message: '파일 업로드 중 오류가 발생했습니다.'
    });
  }
  
  if (err) {
    return res.status(400).json({
      success: false,
      message: err.message
    });
  }
  
  next();
};

// 파일 존재 여부 확인 미들웨어
const validateFileUpload = (req, res, next) => {
  if (!req.file) {
    return res.status(400).json({
      success: false,
      message: '업로드할 이미지 파일을 선택해주세요.'
    });
  }
  
  next();
};

module.exports = {
  uploadSingleImage,
  resizeUploadedImage,
  handleUploadError,
  validateFileUpload
}; 