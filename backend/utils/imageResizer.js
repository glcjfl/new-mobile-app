const sharp = require('sharp');
const path = require('path');
const fs = require('fs').promises;

// 이미지 리사이징 설정
const IMAGE_CONFIG = {
  maxWidth: 800,
  maxHeight: 800,
  quality: 80,
  format: 'jpeg'
};

/**
 * 이미지를 리사이징하고 최적화하는 함수
 * @param {Buffer} imageBuffer - 원본 이미지 버퍼
 * @param {string} originalFilename - 원본 파일명
 * @param {string} uploadPath - 업로드 경로
 * @returns {Promise<Object>} 리사이징된 이미지 정보
 */
const resizeImage = async (imageBuffer, originalFilename, uploadPath = 'uploads') => {
  try {
    // 파일 확장자 추출
    const ext = path.extname(originalFilename).toLowerCase();
    const baseName = path.basename(originalFilename, ext);
    
    // 새 파일명 생성 (타임스탬프 추가)
    const timestamp = Date.now();
    const newFilename = `${baseName}_${timestamp}.${IMAGE_CONFIG.format}`;
    const outputPath = path.join(uploadPath, newFilename);
    
    // 업로드 디렉토리가 없으면 생성
    await fs.mkdir(uploadPath, { recursive: true });
    
    // 이미지 리사이징 및 최적화
    const resizedBuffer = await sharp(imageBuffer)
      .resize(IMAGE_CONFIG.maxWidth, IMAGE_CONFIG.maxHeight, {
        fit: 'inside', // 비율 유지하면서 크기 조정
        withoutEnlargement: true // 작은 이미지는 확대하지 않음
      })
      .jpeg({ 
        quality: IMAGE_CONFIG.quality,
        progressive: true // 점진적 JPEG
      })
      .toBuffer();
    
    // 리사이징된 이미지 저장
    await fs.writeFile(outputPath, resizedBuffer);
    
    // 원본과 리사이징된 이미지 크기 비교
    const originalSize = imageBuffer.length;
    const resizedSize = resizedBuffer.length;
    const compressionRatio = ((originalSize - resizedSize) / originalSize * 100).toFixed(1);
    
    console.log(`이미지 리사이징 완료: ${originalFilename}`);
    console.log(`원본 크기: ${(originalSize / 1024).toFixed(1)}KB`);
    console.log(`리사이징 크기: ${(resizedSize / 1024).toFixed(1)}KB`);
    console.log(`압축률: ${compressionRatio}%`);
    
    return {
      filename: newFilename,
      originalname: originalFilename,
      path: `/${uploadPath}/${newFilename}`,
      mimetype: `image/${IMAGE_CONFIG.format}`,
      size: resizedSize,
      originalSize: originalSize,
      compressionRatio: parseFloat(compressionRatio),
      width: IMAGE_CONFIG.maxWidth,
      height: IMAGE_CONFIG.maxHeight
    };
    
  } catch (error) {
    console.error('이미지 리사이징 오류:', error);
    throw new Error('이미지 처리 중 오류가 발생했습니다.');
  }
};

/**
 * 이미지 크기와 형식 검증
 * @param {Buffer} imageBuffer - 이미지 버퍼
 * @param {string} mimetype - MIME 타입
 * @returns {Promise<boolean>} 검증 결과
 */
const validateImage = async (imageBuffer, mimetype) => {
  try {
    // 지원하는 이미지 형식
    const supportedFormats = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    
    if (!supportedFormats.includes(mimetype)) {
      throw new Error('지원하지 않는 이미지 형식입니다. (JPEG, PNG, WebP만 지원)');
    }
    
    // 이미지 메타데이터 확인
    const metadata = await sharp(imageBuffer).metadata();
    
    // 최대 파일 크기 (5MB)
    const maxFileSize = 5 * 1024 * 1024;
    if (imageBuffer.length > maxFileSize) {
      throw new Error('이미지 크기가 너무 큽니다. (최대 5MB)');
    }
    
    // 최소 해상도 확인
    if (metadata.width < 100 || metadata.height < 100) {
      throw new Error('이미지 해상도가 너무 낮습니다. (최소 100x100)');
    }
    
    return true;
    
  } catch (error) {
    console.error('이미지 검증 오류:', error);
    throw error;
  }
};

/**
 * 이미지 정보 로깅
 * @param {Object} imageInfo - 이미지 정보
 */
const logImageInfo = (imageInfo) => {
  console.log('=== 이미지 처리 정보 ===');
  console.log(`파일명: ${imageInfo.filename}`);
  console.log(`원본명: ${imageInfo.originalname}`);
  console.log(`경로: ${imageInfo.path}`);
  console.log(`크기: ${(imageInfo.size / 1024).toFixed(1)}KB`);
  console.log(`압축률: ${imageInfo.compressionRatio}%`);
  console.log(`해상도: ${imageInfo.width}x${imageInfo.height}`);
  console.log('========================');
};

module.exports = {
  resizeImage,
  validateImage,
  logImageInfo,
  IMAGE_CONFIG
}; 