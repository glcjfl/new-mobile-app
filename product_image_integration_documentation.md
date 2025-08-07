# 상품 이미지 업로드 통합 API 가이드

## 개요
'현지얼마?' 서비스의 상품 등록 및 수정 시 이미지 업로드 기능이 통합되었습니다. 상품 정보와 함께 이미지 파일을 업로드할 수 있으며, 업로드된 이미지는 `image_url` 컬럼에 저장됩니다.

## 주요 변경사항

### ✅ 추가된 기능
- **상품 등록 시 이미지 업로드**: 상품 정보와 함께 이미지 파일 업로드 가능
- **상품 수정 시 이미지 변경**: 기존 이미지 유지 또는 새 이미지로 교체 가능
- **이미지 URL 자동 저장**: 업로드된 이미지 경로가 `image_url` 컬럼에 자동 저장
- **기존 이미지 유지**: 수정 시 새 이미지가 업로드되지 않으면 기존 이미지 유지

### 🔄 수정된 API
- `POST /api/v1/products/vn-kr` - 베트남→한국 상품 등록
- `PUT /api/v1/products/vn-kr/:id` - 베트남→한국 상품 수정
- `POST /api/v1/products/kr-vn` - 한국→베트남 상품 등록
- `PUT /api/v1/products/kr-vn/:id` - 한국→베트남 상품 수정

---

## API 사용법

### 1. 베트남→한국 상품 등록 (이미지 포함)

**POST** `/api/v1/products/vn-kr`

#### 요청
- **Content-Type**: `multipart/form-data`
- **Body**: 
  - `image`: 업로드할 이미지 파일 (선택사항)
  - `category_id`: 카테고리 ID (필수)
  - `name_kr`: 한국어 상품명 (필수)
  - `name_vn`: 베트남어 상품명 (필수)
  - `description_kr`: 한국어 설명 (선택사항)
  - `description_vn`: 베트남어 설명 (선택사항)
  - `price_vnd`: 베트남 동 가격 (필수)
  - `location`: 위치 (필수)
  - `store_name`: 매장명 (선택사항)
  - `store_address`: 매장 주소 (선택사항)
  - `store_phone`: 매장 전화번호 (선택사항)
  - `store_website`: 매장 웹사이트 (선택사항)
  - `anonymous_name`: 익명 사용자 이름 (선택사항)
  - `anonymous_email`: 익명 사용자 이메일 (선택사항)

#### 응답 예시

**성공 (201)**
```json
{
  "success": true,
  "message": "상품이 성공적으로 등록되었습니다. 관리자 승인 후 공개됩니다.",
  "data": {
    "product_id": 123
  }
}
```

### 2. 베트남→한국 상품 수정 (이미지 변경 가능)

**PUT** `/api/v1/products/vn-kr/:id`

#### 요청
- **Content-Type**: `multipart/form-data`
- **Body**: 
  - `image`: 새 이미지 파일 (선택사항, 업로드하지 않으면 기존 이미지 유지)
  - 기타 상품 정보 필드들

#### 응답 예시

**성공 (200)**
```json
{
  "success": true,
  "message": "상품이 성공적으로 수정되었습니다.",
  "data": {
    "product_id": 123
  }
}
```

### 3. 한국→베트남 상품 등록 (관리자용, 이미지 포함)

**POST** `/api/v1/products/kr-vn`

#### 요청
- **Headers**: 
  - `Authorization`: `Bearer <JWT_TOKEN>` (관리자 권한 필요)
- **Content-Type**: `multipart/form-data`
- **Body**: 
  - `image`: 업로드할 이미지 파일 (선택사항)
  - 기타 상품 정보 필드들

### 4. 한국→베트남 상품 수정 (관리자용, 이미지 변경 가능)

**PUT** `/api/v1/products/kr-vn/:id`

#### 요청
- **Headers**: 
  - `Authorization`: `Bearer <JWT_TOKEN>` (관리자 권한 필요)
- **Content-Type**: `multipart/form-data`
- **Body**: 
  - `image`: 새 이미지 파일 (선택사항)
  - 기타 상품 정보 필드들

---

## 사용 예시

### JavaScript (Fetch API)

```javascript
// 상품 등록 (이미지 포함)
const createProductWithImage = async (productData, imageFile) => {
  const formData = new FormData();
  
  // 이미지 파일 추가
  if (imageFile) {
    formData.append('image', imageFile);
  }
  
  // 상품 정보 추가
  Object.keys(productData).forEach(key => {
    formData.append(key, productData[key]);
  });

  try {
    const response = await fetch('/api/v1/products/vn-kr', {
      method: 'POST',
      body: formData
    });

    const result = await response.json();
    
    if (result.success) {
      console.log('상품 등록 성공:', result.data.product_id);
      return result.data.product_id;
    } else {
      console.error('상품 등록 실패:', result.message);
    }
  } catch (error) {
    console.error('상품 등록 오류:', error);
  }
};

// 사용 예시
const productData = {
  category_id: 1,
  name_kr: '베트남 커피',
  name_vn: 'Cà phê Việt Nam',
  description_kr: '베트남 전통 커피',
  description_vn: 'Cà phê truyền thống Việt Nam',
  price_vnd: 50000,
  location: '호치민',
  store_name: '커피숍',
  store_address: '호치민 1구',
  store_phone: '0123456789'
};

// 파일 선택 이벤트
document.getElementById('imageInput').addEventListener('change', (e) => {
  const imageFile = e.target.files[0];
  if (imageFile) {
    createProductWithImage(productData, imageFile);
  }
});
```

### React Native (Expo)

```javascript
import * as ImagePicker from 'expo-image-picker';

const createProductWithImage = async (productData) => {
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
      
      // 이미지 파일 추가
      formData.append('image', {
        uri: result.assets[0].uri,
        type: 'image/jpeg',
        name: 'product_image.jpg',
      });
      
      // 상품 정보 추가
      Object.keys(productData).forEach(key => {
        formData.append(key, productData[key]);
      });

      const response = await fetch('http://your-server.com/api/v1/products/vn-kr', {
        method: 'POST',
        body: formData,
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      const result = await response.json();
      
      if (result.success) {
        console.log('상품 등록 성공:', result.data.product_id);
        return result.data.product_id;
      }
    }
  } catch (error) {
    console.error('상품 등록 오류:', error);
  }
};
```

---

## 응답 데이터 구조

### 상품 목록 조회 응답
```json
{
  "success": true,
  "data": {
    "products": [
      {
        "product_id": 123,
        "name_kr": "베트남 커피",
        "name_vn": "Cà phê Việt Nam",
        "price_vnd": 50000,
        "price_krw": 30,
        "image_url": "/uploads/1703123456789_abc123def456.jpg",
        "product_images": ["/uploads/1703123456789_abc123def456.jpg"],
        "location": "호치민",
        "store_name": "커피숍",
        "status": "approved",
        "created_at": "2023-12-21T10:30:45.123Z"
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 20,
      "total": 100,
      "totalPages": 5
    }
  }
}
```

### 상품 상세 조회 응답
```json
{
  "success": true,
  "data": {
    "product": {
      "product_id": 123,
      "name_kr": "베트남 커피",
      "name_vn": "Cà phê Việt Nam",
      "description_kr": "베트남 전통 커피",
      "description_vn": "Cà phê truyền thống Việt Nam",
      "price_vnd": 50000,
      "price_krw": 30,
      "image_url": "/uploads/1703123456789_abc123def456.jpg",
      "product_images": ["/uploads/1703123456789_abc123def456.jpg"],
      "location": "호치민",
      "store_name": "커피숍",
      "store_address": "호치민 1구",
      "store_phone": "0123456789",
      "status": "approved",
      "view_count": 150,
      "like_count": 25,
      "created_at": "2023-12-21T10:30:45.123Z"
    }
  }
}
```

---

## 이미지 관리

### 이미지 URL 구조
- **형식**: `/uploads/{filename}`
- **예시**: `/uploads/1703123456789_abc123def456.jpg`
- **접근**: `http://your-server.com/uploads/1703123456789_abc123def456.jpg`

### 이미지 업로드 규칙
- **파일 형식**: JPEG, PNG, GIF, WebP
- **파일 크기**: 최대 5MB
- **파일명**: 타임스탬프 + 랜덤 문자열로 자동 생성
- **중복 방지**: 동일한 파일명이 생성되지 않도록 보장

### 이미지 수정 시 동작
1. **새 이미지 업로드**: 기존 이미지 URL이 새 이미지 URL로 교체
2. **이미지 미업로드**: 기존 이미지 URL 유지
3. **이미지 삭제**: 별도 API를 통해 관리자만 삭제 가능

---

## 오류 처리

### 일반적인 오류
```json
{
  "success": false,
  "message": "지원하지 않는 파일 형식입니다. JPEG, PNG, GIF, WebP 파일만 업로드 가능합니다."
}
```

```json
{
  "success": false,
  "message": "파일 크기가 너무 큽니다. 5MB 이하의 파일만 업로드 가능합니다."
}
```

### 권한 오류
```json
{
  "success": false,
  "message": "상품을 수정할 권한이 없습니다."
}
```

---

## 데이터베이스 스키마 변경

### 추가된 컬럼
```sql
-- 베트남→한국 상품 테이블
ALTER TABLE products_vn_kr 
ADD COLUMN image_url VARCHAR(500) AFTER product_images;

-- 한국→베트남 상품 테이블  
ALTER TABLE products_kr_vn 
ADD COLUMN image_url VARCHAR(500) AFTER product_images;
```

### 컬럼 설명
- **`image_url`**: 업로드된 이미지의 경로 (VARCHAR(500))
- **기존 `product_images`**: JSON 배열 형태의 이미지 목록 (유지)
- **우선순위**: `image_url`이 주 이미지, `product_images`는 추가 이미지

---

## 성능 최적화

### 권장사항
1. **이미지 압축**: 클라이언트에서 업로드 전 압축
2. **적절한 해상도**: 상품 이미지용으로 최적화된 해상도 사용
3. **파일 형식**: WebP > JPEG > PNG 순으로 권장
4. **캐싱**: 이미지 URL에 대한 CDN 캐싱 활용

### 제한사항
- **동시 업로드**: 한 번에 하나의 이미지만 업로드 가능
- **파일 크기**: 5MB 이하 권장
- **업로드 빈도**: Rate limiting 적용 (15분당 100회) 