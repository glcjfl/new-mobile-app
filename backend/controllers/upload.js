const path = require('path');

// Node.js 환경에서만 fs 모듈 사용
let fs;
if (typeof require !== 'undefined') {
  fs = require('fs');
}

// 단일 이미지 업로드 처리
const uploadImage = async (req, res, next) => {
  try {
    const file = req.file;
    
    if (!file) {
      return res.status(400).json({
        success: false,
        message: '업로드할 이미지 파일을 선택해주세요.'
      });
    }

    // 파일 정보 구성
    const fileInfo = {
      filename: file.filename,
      originalname: file.originalname,
      mimetype: file.mimetype,
      size: file.size,
      path: `/uploads/${file.filename}`, // 클라이언트에서 접근할 수 있는 경로
      fullPath: file.path // 서버 내부 경로
    };

    // 파일 크기를 KB 단위로 변환
    const sizeInKB = Math.round(file.size / 1024);
    const sizeInMB = (file.size / (1024 * 1024)).toFixed(2);

    res.status(200).json({
      success: true,
      message: '이미지가 성공적으로 업로드되었습니다.',
      data: {
        ...fileInfo,
        sizeFormatted: `${sizeInKB}KB (${sizeInMB}MB)`,
        uploadedAt: new Date().toISOString()
      }
    });

  } catch (error) {
    console.error('이미지 업로드 오류:', error);
    res.status(500).json({
      success: false,
      message: '이미지 업로드 중 서버 오류가 발생했습니다.'
    });
  }
};

// 업로드된 파일 삭제
const deleteImage = async (req, res, next) => {
  try {
    const { filename } = req.params;
    
    if (!filename) {
      return res.status(400).json({
        success: false,
        message: '삭제할 파일명을 지정해주세요.'
      });
    }

    const filePath = path.join(__dirname, '../uploads', filename);
    
    // Node.js 환경에서만 파일 시스템 작업 수행
    if (fs) {
      // 파일 존재 여부 확인
      if (!fs.existsSync(filePath)) {
        return res.status(404).json({
          success: false,
          message: '해당 파일을 찾을 수 없습니다.'
        });
      }

      // 파일 삭제
      fs.unlinkSync(filePath);
    }

    res.status(200).json({
      success: true,
      message: '파일이 성공적으로 삭제되었습니다.',
      data: {
        filename: filename,
        deletedAt: new Date().toISOString()
      }
    });

  } catch (error) {
    console.error('파일 삭제 오류:', error);
    res.status(500).json({
      success: false,
      message: '파일 삭제 중 서버 오류가 발생했습니다.'
    });
  }
};

// 업로드된 파일 목록 조회 (관리자용)
const getUploadedFiles = async (req, res, next) => {
  try {
    const uploadDir = path.join(__dirname, '../uploads');
    
    // Node.js 환경에서만 파일 시스템 작업 수행
    if (!fs) {
      return res.status(200).json({
        success: true,
        data: {
          files: [],
          totalCount: 0
        }
      });
    }
    
    // 업로드 디렉토리가 없으면 빈 배열 반환
    if (!fs.existsSync(uploadDir)) {
      return res.status(200).json({
        success: true,
        data: {
          files: [],
          totalCount: 0
        }
      });
    }

    const files = fs.readdirSync(uploadDir);
    const fileList = [];

    // 각 파일의 정보 수집
    files.forEach(filename => {
      const filePath = path.join(uploadDir, filename);
      const stats = fs.statSync(filePath);
      
      // 이미지 파일만 필터링
      const ext = path.extname(filename).toLowerCase();
      const imageExtensions = ['.jpg', '.jpeg', '.png', '.gif', '.webp'];
      
      if (imageExtensions.includes(ext)) {
        fileList.push({
          filename: filename,
          path: `/uploads/${filename}`,
          size: stats.size,
          sizeFormatted: `${Math.round(stats.size / 1024)}KB`,
          createdAt: stats.birthtime,
          modifiedAt: stats.mtime
        });
      }
    });

    // 생성일 기준으로 최신순 정렬
    fileList.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    res.status(200).json({
      success: true,
      data: {
        files: fileList,
        totalCount: fileList.length
      }
    });

  } catch (error) {
    console.error('파일 목록 조회 오류:', error);
    res.status(500).json({
      success: false,
      message: '파일 목록 조회 중 서버 오류가 발생했습니다.'
    });
  }
};

module.exports = {
  uploadImage,
  deleteImage,
  getUploadedFiles
}; 