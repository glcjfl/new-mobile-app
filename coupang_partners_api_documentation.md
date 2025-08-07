# 쿠팡 파트너스 API 연동 문서

## 개요

'현지얼마?' 앱의 수익 모델을 위해 쿠팡 파트너스 API를 연동하여 상품 검색 및 추적 기능을 제공합니다.

## 환경 설정

### 1. 환경 변수 설정

`.env` 파일에 다음 변수들을 추가해야 합니다:

```env
# 쿠팡 파트너스 API 설정
COUPANG_ACCESS_KEY=your_coupang_access_key
COUPANG_SECRET_KEY=your_coupang_secret_key
COUPANG_PARTNER_ID=your_coupang_partner_id
```

### 2. 쿠팡 파트너스 계정 설정

1. [쿠팡 파트너스](https://partners.coupang.com)에 가입
2. API 키 발급 (Access Key, Secret Key)
3. 파트너 ID 확인

## API 엔드포인트

### 1. 쿠팡 상품 검색

**GET** `/api/v1/coupang/search`

쿠팡에서 상품을 검색합니다.

#### 쿼리 파라미터

| 파라미터 | 타입 | 필수 | 설명 |
|---------|------|------|------|
| `keyword` | string | ✅ | 검색어 |
| `limit` | number | ❌ | 검색 결과 개수 (기본값: 20, 최대: 100) |
| `categoryId` | string | ❌ | 카테고리 ID |
| `sort` | string | ❌ | 정렬 방식 (scoreDesc, priceAsc, priceDesc, saleCountDesc) |
| `page` | number | ❌ | 페이지 번호 (기본값: 1) |
| `subId` | string | ❌ | 서브 ID (추적용) |

#### 응답 예시

```json
{
  "success": true,
  "message": "쿠팡 상품 검색이 완료되었습니다.",
  "data": {
    "products": [
      {
        "productId": "123456789",
        "productName": "상품명",
        "productPrice": 15000,
        "productImage": "https://image.coupang.com/...",
        "productUrl": "https://www.coupang.com/vp/products/detail?...",
        "rating": 4.5,
        "ratingCount": 1234,
        "discountRate": 15,
        "originalPrice": 18000,
        "vendorName": "판매자명",
        "categoryId": "1001",
        "categoryName": "카테고리명"
      }
    ],
    "totalCount": 150,
    "currentPage": 1,
    "totalPages": 8,
    "searchKeyword": "검색어"
  }
}
```

### 2. 쿠팡 상품 상세 정보 조회

**GET** `/api/v1/coupang/products/:productId`

특정 쿠팡 상품의 상세 정보를 조회합니다.

#### 경로 파라미터

| 파라미터 | 타입 | 필수 | 설명 |
|---------|------|------|------|
| `productId` | string | ✅ | 쿠팡 상품 ID |

#### 쿼리 파라미터

| 파라미터 | 타입 | 필수 | 설명 |
|---------|------|------|------|
| `subId` | string | ❌ | 서브 ID (추적용) |

#### 응답 예시

```json
{
  "success": true,
  "message": "쿠팡 상품 상세 정보 조회가 완료되었습니다.",
  "data": {
    "productId": "123456789",
    "productName": "상품명",
    "productPrice": 15000,
    "productImage": "https://image.coupang.com/...",
    "productUrl": "https://www.coupang.com/vp/products/detail?...",
    "rating": 4.5,
    "ratingCount": 1234,
    "discountRate": 15,
    "originalPrice": 18000,
    "vendorName": "판매자명",
    "categoryId": "1001",
    "categoryName": "카테고리명",
    "description": "상품 설명",
    "specifications": {
      "brand": "브랜드명",
      "model": "모델명"
    },
    "images": [
      "https://image.coupang.com/...",
      "https://image.coupang.com/..."
    ],
    "reviews": [
      {
        "rating": 5,
        "comment": "좋은 상품입니다."
      }
    ]
  }
}
```

### 3. 카테고리별 쿠팡 상품 조회

**GET** `/api/v1/coupang/category/:categoryId`

특정 카테고리의 쿠팡 상품을 조회합니다.

#### 경로 파라미터

| 파라미터 | 타입 | 필수 | 설명 |
|---------|------|------|------|
| `categoryId` | string | ✅ | 카테고리 ID |

#### 쿼리 파라미터

| 파라미터 | 타입 | 필수 | 설명 |
|---------|------|------|------|
| `limit` | number | ❌ | 검색 결과 개수 (기본값: 20) |
| `sort` | string | ❌ | 정렬 방식 |
| `page` | number | ❌ | 페이지 번호 |
| `subId` | string | ❌ | 서브 ID |

### 4. 쿠팡 베스트 상품 조회

**GET** `/api/v1/coupang/best`

쿠팡 베스트 상품을 조회합니다.

#### 쿼리 파라미터

| 파라미터 | 타입 | 필수 | 설명 |
|---------|------|------|------|
| `limit` | number | ❌ | 검색 결과 개수 (기본값: 20) |
| `categoryId` | string | ❌ | 카테고리 ID |
| `page` | number | ❌ | 페이지 번호 |
| `subId` | string | ❌ | 서브 ID |

### 5. 쿠팡 상품 링크 생성

**POST** `/api/v1/coupang/generate-link`

쿠팡 상품 URL을 추적 가능한 링크로 변환합니다.

#### 요청 본문

```json
{
  "productUrl": "https://www.coupang.com/vp/products/detail?...",
  "subId": "optional_sub_id"
}
```

#### 응답 예시

```json
{
  "success": true,
  "message": "쿠팡 추적 링크가 생성되었습니다.",
  "data": {
    "originalUrl": "https://www.coupang.com/vp/products/detail?...",
    "trackingLink": "https://www.coupang.com/vp/products/detail?partnerId=...&subId=...",
    "subId": "optional_sub_id"
  }
}
```

## 서비스 모듈 구조

### `services/coupang.js`

쿠팡 파트너스 API와의 통신을 담당하는 서비스 모듈입니다.

#### 주요 기능

1. **HMAC-SHA256 서명 생성**: 쿠팡 API 인증을 위한 서명 생성
2. **상품 검색**: 키워드 기반 상품 검색
3. **상품 상세 조회**: 특정 상품의 상세 정보 조회
4. **카테고리별 조회**: 카테고리별 상품 목록 조회
5. **베스트 상품 조회**: 인기 상품 목록 조회
6. **추적 링크 생성**: 클릭 추적을 위한 링크 생성

#### 사용 예시

```javascript
const coupangService = require('../services/coupang');

// 상품 검색
const result = await coupangService.searchProducts('노트북', {
  limit: 20,
  sort: 'priceAsc',
  subId: 'mobile_app'
});

// 추적 링크 생성
const trackingLink = coupangService.generateProductLink(
  'https://www.coupang.com/vp/products/detail?...',
  'mobile_app'
);
```

## 컨트롤러 구조

### `controllers/coupang.js`

쿠팡 API 관련 HTTP 요청을 처리하는 컨트롤러입니다.

#### 주요 기능

1. **입력 검증**: 요청 파라미터 검증
2. **서비스 호출**: 쿠팡 서비스 모듈 호출
3. **응답 가공**: API 응답 데이터 정리
4. **에러 처리**: 오류 상황 처리

## 라우터 구조

### `routes/coupang.js`

쿠팡 API 관련 라우트를 정의합니다.

#### 라우트 목록

- `GET /search` - 상품 검색
- `GET /products/:productId` - 상품 상세 조회
- `GET /category/:categoryId` - 카테고리별 조회
- `GET /best` - 베스트 상품 조회
- `POST /generate-link` - 추적 링크 생성

## 수익 모델

### 1. 클릭 추적

- 사용자가 쿠팡 상품 링크를 클릭할 때 추적
- `subId`를 통해 앱에서 발생한 클릭 구분
- 쿠팡 파트너스 대시보드에서 클릭 통계 확인 가능

### 2. 전환 추적

- 사용자가 쿠팡에서 구매 완료 시 수익 발생
- 쿠팡 파트너스 대시보드에서 수익 통계 확인 가능

### 3. 수익 구조

- 상품 카테고리별로 다른 수익률 적용
- 월별/연도별 수익 통계 제공
- 실시간 수익 현황 모니터링

## 에러 처리

### 일반적인 에러 코드

- `400`: 잘못된 요청 (검색어 누락, 잘못된 파라미터)
- `404`: 상품을 찾을 수 없음
- `500`: 쿠팡 API 호출 오류

### 에러 응답 예시

```json
{
  "success": false,
  "message": "쿠팡 상품 검색 중 오류가 발생했습니다.",
  "error": "API 호출 실패 상세 정보"
}
```

## 보안 고려사항

1. **API 키 보안**: 환경 변수로 API 키 관리
2. **요청 제한**: Rate Limiting 적용
3. **입력 검증**: 모든 사용자 입력 검증
4. **HTTPS 사용**: 모든 API 호출에 HTTPS 사용

## 모니터링 및 로깅

1. **API 호출 로그**: 모든 쿠팡 API 호출 기록
2. **에러 로그**: API 호출 실패 시 상세 로그
3. **성능 모니터링**: 응답 시간 및 성공률 추적
4. **수익 통계**: 클릭률 및 전환율 모니터링

## 향후 확장 계획

1. **다중 마켓플레이스**: 11번가, G마켓 등 추가 연동
2. **개인화 추천**: 사용자 기반 상품 추천
3. **실시간 가격 비교**: 여러 플랫폼 간 가격 비교
4. **알림 시스템**: 가격 변동 알림
5. **수익 최적화**: 수익률이 높은 상품 우선 노출 