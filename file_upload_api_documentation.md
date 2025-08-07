# 파일 업로드 API 가이드

## 개요
'현지얼마?' 서비스의 상품 이미지 관리를 위한 파일 업로드 시스템입니다. `multer` 라이브러리를 사용하여 안전하고 효율적인 이미지 업로드를 제공합니다.

## 기능

### ✅ 지원 기능
- **이미지 업로드**: JPEG, PNG, GIF, WebP 형식 지원
- **파일 크기 제한**: 최대 5MB
- **보안 검증**: 파일 타입 및 확장자 검증
- **중복 방지**: 타임스탬프와 랜덤 문자열을 사용한 파일명 생성
- **파일 관리**: 업로드된 파일 목록 조회 및 삭제 (관리자용)

### ❌ 제한사항
- **파일 형식**: 이미지 파일만 허용
- **파일 크기**: 5MB 이하만 허용
- **동시 업로드**: 한 번에 하나의 파일만 업로드 가능
- **파일 삭제**: 관리자만 가능

---

## API 엔드포인트

### 1. 이미지 업로드

**POST** `/api/v1/upload`

#### 요청
- **Content-Type**: `multipart/form-data`
- **Body**: 
  - `image`: 업로드할 이미지 파일 (필수)

#### 응답 예시

**성공 (200)**
```json
{
  "success": true,
  "message": "이미지가 성공적으로 업로드되었습니다.",
  "data": {
    "filename": "1703123456789_abc123def456.jpg",
    "originalname": "product_image.jpg",
    "mimetype": "image/jpeg",
    "size": 245760,
    "path": "/uploads/1703123456789_abc123def456.jpg",
    "fullPath": "/path/to/server/uploads/1703123456789_abc123def456.jpg",
    "sizeFormatted": "240KB (0.24MB)",
    "uploadedAt": "2023-12-21T10:30:45.123Z"
  }
}
```

**오류 (400)**
```json
{
  "success": false,
  "message": "지원하지 않는 파일 형식입니다. JPEG, PNG, GIF, WebP 파일만 업로드 가능합니다."
}
```

### 2. 업로드된 파일 목록 조회 (관리자용)

**GET** `/api/v1/upload`

#### 요청
- **Headers**: 
  - `Authorization`: `Bearer <JWT_TOKEN>` (관리자 권한 필요)

#### 응답 예시

**성공 (200)**
```json
{
  "success": true,
  "data": {
    "files": [
      {
        "filename": "1703123456789_abc123def456.jpg",
        "path": "/uploads/1703123456789_abc123def456.jpg",
        "size": 245760,
        "sizeFormatted": "240KB",
        "createdAt": "2023-12-21T10:30:45.123Z",
        "modifiedAt": "2023-12-21T10:30:45.123Z"
      }
    ],
    "totalCount": 1
  }
}
```

### 3. 파일 삭제 (관리자용)

**DELETE** `/api/v1/upload/:filename`

#### 요청
- **Headers**: 
  - `Authorization`: `Bearer <JWT_TOKEN>` (관리자 권한 필요)
- **Params**: 
  - `filename`: 삭제할 파일명

#### 응답 예시

**성공 (200)**
```json
{
  "success": true,
  "message": "파일이 성공적으로 삭제되었습니다.",
  "data": {
    "filename": "1703123456789_abc123def456.jpg",
    "deletedAt": "2023-12-21T10:35:12.456Z"
  }
}
```

---

## 사용 예시

### JavaScript (Fetch API)

```javascript
// 이미지 업로드
const uploadImage = async (file) => {
  const formData = new FormData();
  formData.append('image', file);

  try {
    const response = await fetch('/api/v1/upload', {
      method: 'POST',
      body: formData
    });

    const result = await response.json();
    
    if (result.success) {
      console.log('업로드 성공:', result.data.path);
      return result.data.path;
    } else {
      console.error('업로드 실패:', result.message);
    }
  } catch (error) {
    console.error('업로드 오류:', error);
  }
};

// 파일 선택 이벤트
document.getElementById('imageInput').addEventListener('change', (e) => {
  const file = e.target.files[0];
  if (file) {
    uploadImage(file);
  }
});
```

### React Native (Expo)

```javascript
import * as ImagePicker from 'expo-image-picker';

const uploadImage = async () => {
  try {
    // 이미지 선택
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.8,
    });

    if (!result.canceled) {
      const formData = new FormData();
      formData.append('image', {
        uri: result.assets[0].uri,
        type: 'image/jpeg',
        name: 'product_image.jpg',
      });

      const response = await fetch('http://your-server.com/api/v1/upload', {
        method: 'POST',
        body: formData,
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      const result = await response.json();
      
      if (result.success) {
        console.log('업로드 성공:', result.data.path);
        return result.data.path;
      }
    }
  } catch (error) {
    console.error('업로드 오류:', error);
  }
};
```

---

## 파일 저장 구조

```
uploads/
├── 1703123456789_abc123def456.jpg
├── 1703123456790_def456ghi789.png
└── 1703123456791_ghi789jkl012.webp
```

### 파일명 규칙
- **형식**: `{timestamp}_{randomString}.{extension}`
- **예시**: `1703123456789_abc123def456.jpg`
- **목적**: 파일명 중복 방지 및 보안 강화

---

## 보안 고려사항

### 파일 검증
- **MIME 타입 검증**: 서버에서 파일 타입 재확인
- **확장자 검증**: 허용된 확장자만 업로드 가능
- **파일 크기 제한**: 5MB 이하만 허용

### 접근 제어
- **업로드**: 모든 사용자 가능
- **목록 조회**: 관리자만 가능
- **파일 삭제**: 관리자만 가능

### 파일 저장
- **절대 경로 사용**: 서버 내부 경로로 저장
- **정적 파일 서빙**: `/uploads` 경로로 외부 접근 가능
- **디렉토리 분리**: 업로드 파일과 애플리케이션 코드 분리

---

## 오류 코드

| 오류 코드 | 설명 | 해결 방법 |
|-----------|------|-----------|
| `LIMIT_FILE_SIZE` | 파일 크기 초과 | 5MB 이하 파일로 재업로드 |
| `LIMIT_FILE_COUNT` | 파일 개수 초과 | 한 번에 하나의 파일만 업로드 |
| `INVALID_FILE_TYPE` | 지원하지 않는 파일 형식 | JPEG, PNG, GIF, WebP 파일만 사용 |
| `FILE_NOT_FOUND` | 파일을 찾을 수 없음 | 파일명 확인 후 재시도 |

---

## 성능 최적화

### 권장사항
1. **이미지 압축**: 클라이언트에서 업로드 전 압축
2. **적절한 해상도**: 필요 이상의 고해상도 이미지 지양
3. **파일 형식 선택**: WebP > JPEG > PNG 순으로 권장
4. **배치 업로드**: 여러 이미지는 순차적으로 업로드

### 제한사항
- **동시 업로드**: 한 번에 하나의 파일만 처리
- **파일 크기**: 5MB 이하 권장
- **업로드 빈도**: Rate limiting 적용 (15분당 100회) 