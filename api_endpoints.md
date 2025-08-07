# 현지얼마? REST API 엔드포인트 설계

## 개요
Node.js + Express.js 기반의 RESTful API 설계
베트남→한국과 한국→베트남 두 방향의 상품 정보를 관리하는 API

## 기본 URL 구조
```
Base URL: https://api.hyunjieolma.com/v1
```

## 인증
- JWT 토큰 기반 인증
- 헤더: `Authorization: Bearer <token>`
- 관리자 권한이 필요한 엔드포인트는 별도 표시

## API 엔드포인트 목록

### 1. 카테고리 관리

| HTTP 메서드 | 경로 | 설명 |
|-------------|------|------|
| GET | `/categories` | 카테고리 전체 목록 조회 |
| GET | `/categories/:id` | 특정 카테고리 상세 정보 조회 |
| GET | `/categories/:id/products` | 특정 카테고리의 상품 목록 조회 |

### 3. 상품 관리

#### 베트남→한국 상품

| HTTP 메서드 | 경로 | 설명 |
|-------------|------|------|
| GET | `/products/vn-kr` | 베트남→한국 상품 목록 조회 |
| GET | `/products/vn-kr/search` | 베트남→한국 상품 검색 |
| GET | `/products/vn-kr/:id` | 베트남→한국 상품 상세 조회 |
| POST | `/products/vn-kr` | 베트남→한국 상품 등록 (익명 사용자 허용) |
| PUT | `/products/vn-kr/:id` | 베트남→한국 상품 수정 (익명 사용자 허용) |
| DELETE | `/products/vn-kr/:id` | 베트남→한국 상품 삭제 (익명 사용자 허용) |

#### 한국→베트남 상품

| HTTP 메서드 | 경로 | 설명 |
|-------------|------|------|
| GET | `/products/kr-vn` | 한국→베트남 상품 목록 조회 |
| GET | `/products/kr-vn/search` | 한국→베트남 상품 검색 |
| GET | `/products/kr-vn/:id` | 한국→베트남 상품 상세 조회 |
| POST | `/products/kr-vn` | 한국→베트남 상품 등록 (관리자만) |
| PUT | `/products/kr-vn/:id` | 한국→베트남 상품 수정 (관리자만) |
| DELETE | `/products/kr-vn/:id` | 한국→베트남 상품 삭제 (관리자만) |
| GET | `/products/kr-vn/travel-essentials` | 여행 필수품 목록 조회 |
| GET | `/products/kr-vn/gift-recommendations` | 선물 추천 목록 조회 |

### 4. 상품 옵션 관리

#### 베트남→한국 상품 옵션

| HTTP 메서드 | 경로 | 설명 |
|-------------|------|------|
| GET | `/products/vn-kr/:id/options` | 베트남→한국 상품 옵션 목록 조회 |
| POST | `/options/vn-kr/:productId` | 베트남→한국 상품 옵션 추가 (익명 사용자 허용) |
| PUT | `/options/vn-kr/:productId/:optionId` | 베트남→한국 상품 옵션 수정 (익명 사용자 허용) |
| DELETE | `/options/vn-kr/:productId/:optionId` | 베트남→한국 상품 옵션 삭제 (익명 사용자 허용) |

#### 한국→베트남 상품 옵션

| HTTP 메서드 | 경로 | 설명 |
|-------------|------|------|
| GET | `/products/kr-vn/:id/options` | 한국→베트남 상품 옵션 목록 조회 |
| POST | `/options/kr-vn/:productId` | 한국→베트남 상품 옵션 추가 (관리자만) |
| PUT | `/options/kr-vn/:productId/:optionId` | 한국→베트남 상품 옵션 수정 (관리자만) |
| DELETE | `/options/kr-vn/:productId/:optionId` | 한국→베트남 상품 옵션 삭제 (관리자만) |

### 5. 상품 신고 시스템

| HTTP 메서드 | 경로 | 설명 |
|-------------|------|------|
| POST | `/reports` | 상품 신고 등록 |
| GET | `/reports` | 신고 목록 조회 (관리자만) |
| GET | `/reports/:id` | 신고 상세 정보 조회 (관리자만) |
| PUT | `/reports/:id/status` | 신고 상태 변경 (관리자만) |

### 6. 사용자 상호작용

| HTTP 메서드 | 경로 | 설명 |
|-------------|------|------|
| GET | `/products/popular` | 인기 상품 목록 조회 (좋아요 순) |
| POST | `/products/:type/:id/like` | 상품 좋아요 증가 (익명 사용자용) |
| POST | `/products/:type/:id/toggle-like` | 상품 좋아요 토글 (로그인 사용자용) |
| GET | `/products/:type/:id/likes` | 상품 좋아요 수 조회 |
| GET | `/users/me/likes` | 내가 좋아요한 상품 목록 |

### 7. 환율 정보

| HTTP 메서드 | 경로 | 설명 |
|-------------|------|------|
| GET | `/exchange-rates` | 현재 환율 정보 조회 |
| GET | `/exchange-rates/history` | 환율 변동 이력 조회 |

### 8. 관리자 기능

| HTTP 메서드 | 경로 | 설명 |
|-------------|------|------|
| GET | `/admin/products/vn-kr/pending` | 승인 대기 상품 목록 (관리자만) |
| PUT | `/admin/products/vn-kr/:id/approve` | 상품 승인 (관리자만) |
| PUT | `/admin/products/vn-kr/:id/reject` | 상품 거절 (관리자만) |
| GET | `/admin/statistics` | 통계 정보 조회 (관리자만) |
| GET | `/admin/logs` | 관리자 활동 로그 조회 (관리자만) |

### 9. 쿠팡 파트너스 연동

| HTTP 메서드 | 경로 | 설명 |
|-------------|------|------|
| GET | `/coupang/search` | 쿠팡 상품 검색 |
| GET | `/coupang/products/:productId` | 쿠팡 상품 상세 정보 조회 |
| GET | `/coupang/category/:categoryId` | 카테고리별 쿠팡 상품 조회 |
| GET | `/coupang/best` | 쿠팡 베스트 상품 조회 |
| POST | `/coupang/generate-link` | 쿠팡 추적 링크 생성 |

## 요청/응답 예시

### 상품 목록 조회 (베트남→한국)
```http
GET /api/v1/products/vn-kr?category=1&page=1&limit=20&sort=price_asc
```

**응답:**
```json
{
  "success": true,
  "data": {
    "products": [
      {
        "product_id": 1,
        "name_kr": "베트남 커피",
        "name_vn": "Cà phê Việt Nam",
        "price_vnd": 50000,
        "price_krw": 3000,
        "location": "호치민시",
        "store_name": "커피숍",
        "status": "approved",
        "view_count": 150,
        "like_count": 25,
        "created_at": "2024-01-15T10:30:00Z"
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 20,
      "total": 128,
      "totalPages": 7
    }
  }
}
```

### 상품 등록 (베트남→한국)
```http
POST /api/v1/products/vn-kr
Authorization: Bearer <token>
Content-Type: application/json
```

**요청 본문:**
```json
{
  "category_id": 1,
  "name_kr": "베트남 커피",
  "name_vn": "Cà phê Việt Nam",
  "description_kr": "베트남 전통 커피입니다",
  "description_vn": "Cà phê truyền thống Việt Nam",
  "price_vnd": 50000,
  "location": "호치민시",
  "store_name": "커피숍",
  "store_address": "호치민시 1구",
  "store_phone": "+84-123-456-789",
  "product_images": ["image1.jpg", "image2.jpg"],
  "options": [
    {
      "option_name": "사이즈",
      "option_value": "소",
      "price_adjustment": 0
    },
    {
      "option_name": "사이즈",
      "option_value": "대",
      "price_adjustment": 10000
    }
  ]
}
```

### 상품 신고
```http
POST /api/v1/reports
Authorization: Bearer <token>
Content-Type: application/json
```

**요청 본문:**
```json
{
  "product_id": 1,
  "product_type": "vn_kr",
  "reason": "wrong_price",
  "description": "가격이 실제보다 낮게 표시되어 있습니다."
}
```

## 에러 응답 형식

```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "필수 필드가 누락되었습니다.",
    "details": {
      "name_kr": "상품명(한국어)은 필수입니다."
    }
  }
}
```

## 상태 코드

- `200`: 성공
- `201`: 생성 성공
- `400`: 잘못된 요청
- `401`: 인증 실패
- `403`: 권한 없음
- `404`: 리소스 없음
- `422`: 검증 실패
- `500`: 서버 오류

## 페이지네이션

모든 목록 조회 API는 페이지네이션을 지원합니다:
- `page`: 페이지 번호 (기본값: 1)
- `limit`: 페이지당 항목 수 (기본값: 20, 최대: 100)

## 정렬 옵션

상품 목록 조회 시 정렬 옵션:
- `sort=price_asc`: 가격 낮은순
- `sort=price_desc`: 가격 높은순
- `sort=created_desc`: 최신순
- `sort=view_desc`: 조회수 높은순
- `sort=like_desc`: 좋아요 높은순

## 14. 기기별 좋아요 관리

### 기기별 좋아요 추가
```http
POST /api/v1/likes
Content-Type: application/json
```

**요청 본문:**
```json
{
  "deviceId": "device_123456",
  "productId": 1,
  "productType": "vn_kr"
}
```

**응답:**
```json
{
  "success": true,
  "message": "좋아요가 성공적으로 추가되었습니다.",
  "data": {
    "device_id": "device_123456",
    "product_id": 1,
    "product_type": "vn_kr"
  }
}
```

### 기기별 좋아요 삭제
```http
DELETE /api/v1/likes
Content-Type: application/json
```

**요청 본문:**
```json
{
  "deviceId": "device_123456",
  "productId": 1,
  "productType": "vn_kr"
}
```

**응답:**
```json
{
  "success": true,
  "message": "좋아요가 성공적으로 삭제되었습니다.",
  "data": {
    "device_id": "device_123456",
    "product_id": 1,
    "product_type": "vn_kr"
  }
}
```

### 기기별 좋아요 목록 조회
```http
GET /api/v1/likes?deviceId=device_123456&page=1&limit=20
```

**응답:**
```json
{
  "success": true,
  "data": {
    "likes": [
      {
        "device_id": "device_123456",
        "product_id": 1,
        "product_type": "vn_kr",
        "product_name_kr": "베트남 커피",
        "product_name_vn": "Cà phê Việt Nam",
        "price_krw": 30000,
        "image_url": "/uploads/coffee.jpg",
        "like_count": 15,
        "liked_at": "2024-01-15T10:30:00.000Z"
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 20,
      "total": 5,
      "total_pages": 1
    }
  }
}
``` 