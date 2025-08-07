# 좋아요 기능 API 문서

## 개요

'현지얼마?' 앱의 상품 좋아요 기능은 두 가지 방식으로 구현되어 있습니다:

1. **익명 사용자용**: 로그인 없이 좋아요 수를 증가시킬 수 있는 간단한 시스템
2. **로그인 사용자용**: 개인별 좋아요 토글 기능 (좋아요 추가/취소 가능)

## 데이터베이스 스키마

### product_likes 테이블 (익명 사용자용)

```sql
CREATE TABLE product_likes (
    product_id INT NOT NULL,
    product_type ENUM('vn_kr', 'kr_vn') NOT NULL,
    like_count INT DEFAULT 0,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (product_id, product_type),
    INDEX idx_like_count (like_count),
    INDEX idx_product_type (product_type)
);
```

### likes 테이블 (로그인 사용자용)

```sql
CREATE TABLE likes (
    like_id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    product_id INT NOT NULL,
    product_type ENUM('vn_kr', 'kr_vn') NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(user_id),
    UNIQUE KEY unique_like (user_id, product_id, product_type),
    INDEX idx_user (user_id),
    INDEX idx_product (product_id, product_type)
);
```

## API 엔드포인트

### 1. 인기 상품 조회

**GET** `/api/v1/products/popular`

좋아요 수를 기준으로 인기 상품을 조회합니다.

#### 쿼리 파라미터

| 파라미터 | 타입 | 필수 | 기본값 | 설명 |
|---------|------|------|--------|------|
| `page` | number | 아니오 | 1 | 페이지 번호 |
| `limit` | number | 아니오 | 20 | 페이지당 상품 수 (최대 100) |
| `type` | string | 아니오 | 'vn-kr' | 상품 타입 ('vn-kr' 또는 'kr-vn') |
| `category` | number | 아니오 | - | 카테고리 ID로 필터링 |

#### 응답 예시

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
        "price_krw": 30000,
        "like_count": 15,
        "total_likes": 25,
        "category_name_kr": "식품",
        "category_name_vn": "Thực phẩm"
      }
    ],
    "pagination": {
      "current_page": 1,
      "total_pages": 5,
      "total_items": 100,
      "items_per_page": 20
    }
  }
}
```

### 2. 익명 사용자용 좋아요 증가

**POST** `/api/v1/products/:type/:id/like`

로그인 없이 상품의 좋아요 수를 1 증가시킵니다.

#### 경로 파라미터

| 파라미터 | 타입 | 필수 | 설명 |
|---------|------|------|------|
| `type` | string | 예 | 상품 타입 ('vn-kr' 또는 'kr-vn') |
| `id` | number | 예 | 상품 ID |

#### 응답 예시

```json
{
  "success": true,
  "message": "좋아요가 추가되었습니다.",
  "data": {
    "like_count": 26,
    "product_id": 1,
    "product_type": "vn_kr"
  }
}
```

### 3. 로그인 사용자용 좋아요 토글

**POST** `/api/v1/products/:type/:id/toggle-like`

로그인한 사용자가 상품에 좋아요를 추가하거나 취소합니다.

#### 인증

- JWT 토큰 필요 (`Authorization: Bearer <token>`)

#### 경로 파라미터

| 파라미터 | 타입 | 필수 | 설명 |
|---------|------|------|------|
| `type` | string | 예 | 상품 타입 ('vn-kr' 또는 'kr-vn') |
| `id` | number | 예 | 상품 ID |

#### 응답 예시 (좋아요 추가)

```json
{
  "success": true,
  "message": "좋아요가 추가되었습니다.",
  "data": {
    "liked": true
  }
}
```

#### 응답 예시 (좋아요 취소)

```json
{
  "success": true,
  "message": "좋아요가 취소되었습니다.",
  "data": {
    "liked": false
  }
}
```

### 4. 상품 좋아요 수 조회

**GET** `/api/v1/products/:type/:id/likes`

특정 상품의 총 좋아요 수를 조회합니다.

#### 경로 파라미터

| 파라미터 | 타입 | 필수 | 설명 |
|---------|------|------|------|
| `type` | string | 예 | 상품 타입 ('vn-kr' 또는 'kr-vn') |
| `id` | number | 예 | 상품 ID |

#### 응답 예시

```json
{
  "success": true,
  "data": {
    "like_count": 25
  }
}
```

## 사용 시나리오

### 1. 익명 사용자 시나리오

1. 사용자가 앱에 로그인하지 않고 상품을 둘러봄
2. 마음에 드는 상품에 좋아요 버튼 클릭
3. `POST /api/v1/products/vn-kr/1/like` 호출
4. 좋아요 수가 1 증가하고 현재 좋아요 수 반환

### 2. 로그인 사용자 시나리오

1. 사용자가 앱에 로그인
2. 상품에 좋아요 버튼 클릭
3. `POST /api/v1/products/vn-kr/1/toggle-like` 호출 (JWT 토큰 포함)
4. 좋아요 추가/취소 처리
5. 개인별 좋아요 상태 반환

### 3. 인기 상품 조회 시나리오

1. 사용자가 인기 상품 페이지 접속
2. `GET /api/v1/products/popular?type=vn-kr&page=1&limit=20` 호출
3. 좋아요 순으로 정렬된 상품 목록 반환

## 구현 특징

### 1. 이중 테이블 구조

- `product_likes`: 익명 사용자의 좋아요를 집계하는 테이블
- `likes`: 로그인 사용자의 개인별 좋아요를 관리하는 테이블

### 2. 동기화 메커니즘

- 로그인 사용자가 좋아요를 토글할 때 두 테이블 모두 업데이트
- 상품 테이블의 `like_count` 컬럼도 함께 동기화

### 3. 성능 최적화

- `product_likes` 테이블에 인덱스 추가
- 좋아요 수 기준 정렬을 위한 인덱스 활용

### 4. 익명 사용자 지원

- 로그인 없이도 좋아요 기능 사용 가능
- 초기 사용자 확보를 위한 낮은 진입 장벽 제공

## 에러 처리

### 404 에러
- 존재하지 않는 상품에 대한 좋아요 요청

### 401 에러
- 로그인 사용자용 토글 API에 토큰 없이 요청

### 500 에러
- 데이터베이스 오류
- 서버 내부 오류

## 보안 고려사항

1. **Rate Limiting**: 좋아요 API에 대한 요청 제한 필요
2. **IP 기반 제한**: 익명 사용자의 과도한 좋아요 방지
3. **토큰 검증**: 로그인 사용자 토큰의 유효성 검증
4. **SQL Injection 방지**: 파라미터화된 쿼리 사용 