# 기기별 좋아요 API 문서

## 개요

기기별 좋아요 기능은 사용자 인증 없이 기기 ID를 기반으로 상품에 대한 좋아요를 관리할 수 있는 시스템입니다. 이 기능은 초기 사용자 확보를 위해 익명 사용자도 쉽게 상품에 좋아요를 표시할 수 있도록 설계되었습니다.

## 데이터베이스 스키마

### device_likes 테이블

```sql
CREATE TABLE device_likes (
    device_id VARCHAR(255) NOT NULL,
    product_id INT NOT NULL,
    product_type ENUM('vn_kr', 'kr_vn') NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (device_id, product_id, product_type),
    INDEX idx_device (device_id),
    INDEX idx_product (product_id, product_type),
    INDEX idx_created_at (created_at)
);
```

**컬럼 설명:**
- `device_id`: 기기를 식별하는 고유 ID (클라이언트에서 생성)
- `product_id`: 상품 ID
- `product_type`: 상품 타입 ('vn_kr': 베트남→한국, 'kr_vn': 한국→베트남)
- `created_at`: 좋아요 생성 시간

## API 엔드포인트

### 1. 좋아요 추가

**엔드포인트:** `POST /api/v1/likes`

**설명:** 특정 기기가 상품에 좋아요를 추가합니다.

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

**에러 응답:**
- `400`: 이미 좋아요를 누른 상품
- `404`: 상품을 찾을 수 없음
- `422`: 입력 데이터 검증 실패

### 2. 좋아요 삭제

**엔드포인트:** `DELETE /api/v1/likes`

**설명:** 특정 기기가 상품의 좋아요를 삭제합니다.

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

**에러 응답:**
- `400`: 좋아요를 누르지 않은 상품
- `404`: 상품을 찾을 수 없음
- `422`: 입력 데이터 검증 실패

### 3. 좋아요 목록 조회

**엔드포인트:** `GET /api/v1/likes?deviceId=device_123456&page=1&limit=20`

**설명:** 특정 기기가 좋아요한 상품 목록을 조회합니다.

**쿼리 파라미터:**
- `deviceId` (필수): 기기 ID
- `page` (선택): 페이지 번호 (기본값: 1)
- `limit` (선택): 페이지당 항목 수 (기본값: 20, 최대: 100)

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

**에러 응답:**
- `400`: deviceId가 누락됨
- `422`: 입력 데이터 검증 실패

## 구현 특징

### 1. 트랜잭션 처리
- 좋아요 추가/삭제 시 `device_likes` 테이블과 `product_likes` 집계 테이블, 상품 테이블의 `like_count`를 동시에 업데이트
- 데이터 일관성 보장을 위해 트랜잭션 사용

### 2. 중복 방지
- `device_id`, `product_id`, `product_type`의 조합으로 유니크 제약 조건 설정
- 이미 좋아요한 상품에 대한 중복 요청 방지

### 3. 데이터 검증
- `express-validator`를 사용한 입력 데이터 검증
- 상품 존재 여부 확인
- 유효한 상품 타입 검증

### 4. 페이지네이션
- 좋아요 목록 조회 시 페이지네이션 지원
- 성능 최적화를 위한 LIMIT/OFFSET 사용

## 사용 시나리오

### 1. 모바일 앱에서 좋아요 추가
```javascript
// 클라이언트에서 기기 ID 생성 (예: UUID)
const deviceId = generateDeviceId();

// 좋아요 추가 요청
const response = await fetch('/api/v1/likes', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    deviceId: deviceId,
    productId: 123,
    productType: 'vn_kr'
  })
});
```

### 2. 좋아요 목록 표시
```javascript
// 사용자의 좋아요 목록 조회
const response = await fetch(`/api/v1/likes?deviceId=${deviceId}&page=1&limit=20`);
const data = await response.json();

// 좋아요한 상품 목록 표시
data.data.likes.forEach(like => {
  console.log(`${like.product_name_kr} - ${like.price_krw}원`);
});
```

### 3. 좋아요 취소
```javascript
// 좋아요 삭제 요청
const response = await fetch('/api/v1/likes', {
  method: 'DELETE',
  headers: {
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    deviceId: deviceId,
    productId: 123,
    productType: 'vn_kr'
  })
});
```

## 보안 고려사항

### 1. 기기 ID 생성
- 클라이언트에서 안전한 방식으로 기기 ID 생성
- UUID v4 또는 암호화된 기기 식별자 사용 권장

### 2. 요청 제한
- Rate limiting을 통한 API 남용 방지
- IP 기반 요청 제한 적용

### 3. 데이터 검증
- 모든 입력 데이터에 대한 검증 수행
- SQL 인젝션 방지를 위한 파라미터화된 쿼리 사용

## 성능 최적화

### 1. 인덱스 활용
- `device_id`, `product_id`, `product_type`에 인덱스 설정
- 조회 성능 최적화

### 2. 집계 테이블
- `product_likes` 테이블을 통한 좋아요 수 집계
- 실시간 계산 대신 미리 계산된 값 사용

### 3. 페이지네이션
- 대용량 데이터 처리 시 페이지네이션 적용
- 메모리 사용량 최적화

## 에러 처리

### 1. 검증 에러
```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "입력 데이터 검증에 실패했습니다.",
    "details": {
      "deviceId": "기기 ID는 1-255자 사이여야 합니다."
    }
  }
}
```

### 2. 비즈니스 로직 에러
```json
{
  "success": false,
  "error": {
    "code": "ALREADY_LIKED",
    "message": "이미 좋아요를 누른 상품입니다."
  }
}
```

## 확장 가능성

### 1. 사용자 인증 통합
- 나중에 사용자 인증 시스템 도입 시 기기별 좋아요를 사용자별 좋아요로 마이그레이션 가능
- 기기 ID와 사용자 ID 연결 기능 추가

### 2. 좋아요 통계
- 기기별 좋아요 패턴 분석
- 인기 상품 추천 시스템 구축

### 3. 실시간 알림
- 좋아요한 상품의 가격 변동 알림
- 새로운 상품 추천 알림 