# 상품 CRUD 기능 완성 API 문서

## 개요

'현지얼마?' 프로젝트의 상품 CRUD(Create, Read, Update, Delete) 기능이 완성되었습니다. 이 문서는 새로 구현된 상품 삭제 및 상품 옵션 관리 API에 대해 설명합니다.

## 구현된 기능

### 1. 상품 삭제 API

#### 베트남→한국 상품 삭제

**DELETE** `/api/v1/products/vn-kr/:id`

익명 사용자도 본인이 등록한 상품을 삭제할 수 있습니다.

##### 요청 파라미터

| 파라미터 | 타입 | 필수 | 설명 |
|---------|------|------|------|
| `id` | number | 예 | 삭제할 상품 ID |

##### 응답 예시

```json
{
  "success": true,
  "message": "상품이 성공적으로 삭제되었습니다.",
  "data": {
    "product_id": 123
  }
}
```

##### 삭제되는 관련 데이터

- 상품 옵션 (`product_options` 테이블)
- 좋아요 데이터 (`likes` 테이블)
- 좋아요 집계 데이터 (`product_likes` 테이블)
- 신고 데이터 (`reports` 테이블)
- 조회 로그 (`view_logs` 테이블)
- 상품 이미지 파일 (서버의 `/uploads` 폴더)

#### 한국→베트남 상품 삭제

**DELETE** `/api/v1/products/kr-vn/:id`

관리자만 본인이 등록한 상품을 삭제할 수 있습니다.

##### 인증

- JWT 토큰 필요 (`Authorization: Bearer <token>`)
- 관리자 권한 필요

##### 요청 파라미터

| 파라미터 | 타입 | 필수 | 설명 |
|---------|------|------|------|
| `id` | number | 예 | 삭제할 상품 ID |

##### 응답 예시

```json
{
  "success": true,
  "message": "상품이 성공적으로 삭제되었습니다.",
  "data": {
    "product_id": 456
  }
}
```

##### 삭제되는 관련 데이터

- 상품 옵션 (`product_options` 테이블)
- 좋아요 데이터 (`likes` 테이블)
- 좋아요 집계 데이터 (`product_likes` 테이블)
- 신고 데이터 (`reports` 테이블)
- 조회 로그 (`view_logs` 테이블)
- 쿠팡 수익 데이터 (`coupang_earnings` 테이블)
- 상품 이미지 파일 (서버의 `/uploads` 폴더)

### 2. 상품 옵션 관리 API

#### 베트남→한국 상품 옵션 추가

**POST** `/api/v1/options/vn-kr/:productId`

익명 사용자도 본인이 등록한 상품에 옵션을 추가할 수 있습니다.

##### 요청 파라미터

| 파라미터 | 타입 | 필수 | 설명 |
|---------|------|------|------|
| `productId` | number | 예 | 상품 ID |

##### 요청 본문

```json
{
  "option_name": "사이즈",
  "option_value": "L",
  "price_adjustment": 5000,
  "stock_quantity": 10
}
```

##### 응답 예시

```json
{
  "success": true,
  "message": "상품 옵션이 성공적으로 추가되었습니다.",
  "data": {
    "option_id": 789,
    "product_id": 123,
    "option_name": "사이즈",
    "option_value": "L",
    "price_adjustment": 5000,
    "stock_quantity": 10
  }
}
```

#### 베트남→한국 상품 옵션 수정

**PUT** `/api/v1/options/vn-kr/:productId/:optionId`

익명 사용자도 본인이 등록한 상품의 옵션을 수정할 수 있습니다.

##### 요청 파라미터

| 파라미터 | 타입 | 필수 | 설명 |
|---------|------|------|------|
| `productId` | number | 예 | 상품 ID |
| `optionId` | number | 예 | 옵션 ID |

##### 요청 본문

```json
{
  "option_name": "사이즈",
  "option_value": "XL",
  "price_adjustment": 7000,
  "stock_quantity": 5
}
```

##### 응답 예시

```json
{
  "success": true,
  "message": "상품 옵션이 성공적으로 수정되었습니다.",
  "data": {
    "option_id": 789,
    "product_id": 123,
    "option_name": "사이즈",
    "option_value": "XL",
    "price_adjustment": 7000,
    "stock_quantity": 5
  }
}
```

#### 베트남→한국 상품 옵션 삭제

**DELETE** `/api/v1/options/vn-kr/:productId/:optionId`

익명 사용자도 본인이 등록한 상품의 옵션을 삭제할 수 있습니다.

##### 요청 파라미터

| 파라미터 | 타입 | 필수 | 설명 |
|---------|------|------|------|
| `productId` | number | 예 | 상품 ID |
| `optionId` | number | 예 | 옵션 ID |

##### 응답 예시

```json
{
  "success": true,
  "message": "상품 옵션이 성공적으로 삭제되었습니다.",
  "data": {
    "option_id": 789,
    "product_id": 123
  }
}
```

#### 한국→베트남 상품 옵션 관리

한국→베트남 상품의 옵션 관리 API는 관리자만 사용할 수 있습니다.

- **POST** `/api/v1/options/kr-vn/:productId` - 옵션 추가
- **PUT** `/api/v1/options/kr-vn/:productId/:optionId` - 옵션 수정
- **DELETE** `/api/v1/options/kr-vn/:productId/:optionId` - 옵션 삭제

모든 API에 JWT 토큰과 관리자 권한이 필요합니다.

## 구현 특징

### 1. 트랜잭션 처리

상품 삭제 시 모든 관련 데이터를 트랜잭션으로 처리하여 데이터 일관성을 보장합니다.

### 2. 권한 관리

- **베트남→한국 상품**: 익명 사용자도 본인이 등록한 상품만 삭제/수정 가능
- **한국→베트남 상품**: 관리자만 본인이 등록한 상품 삭제/수정 가능

### 3. 파일 관리

상품 삭제 시 관련 이미지 파일도 함께 삭제하여 서버 저장공간을 관리합니다.

### 4. 중복 검사

옵션 추가/수정 시 중복 옵션을 검사하여 데이터 무결성을 보장합니다.

### 5. 에러 처리

- 404: 상품/옵션을 찾을 수 없음
- 403: 권한 없음
- 400: 잘못된 요청 (중복 옵션, 필수 필드 누락 등)
- 500: 서버 내부 오류

## 사용 예시

### 1. 상품 삭제

```bash
# 베트남→한국 상품 삭제
curl -X DELETE http://localhost:3000/api/v1/products/vn-kr/123

# 한국→베트남 상품 삭제 (관리자)
curl -X DELETE \
  -H "Authorization: Bearer <admin_token>" \
  http://localhost:3000/api/v1/products/kr-vn/456
```

### 2. 옵션 관리

```bash
# 옵션 추가
curl -X POST \
  -H "Content-Type: application/json" \
  -d '{"option_name":"색상","option_value":"빨강","price_adjustment":0,"stock_quantity":20}' \
  http://localhost:3000/api/v1/options/vn-kr/123

# 옵션 수정
curl -X PUT \
  -H "Content-Type: application/json" \
  -d '{"option_name":"색상","option_value":"파랑","price_adjustment":1000,"stock_quantity":15}' \
  http://localhost:3000/api/v1/options/vn-kr/123/789

# 옵션 삭제
curl -X DELETE http://localhost:3000/api/v1/options/vn-kr/123/789
```

## 다음 단계

상품 CRUD 기능이 완성되었으므로, 다음 기능들을 구현할 수 있습니다:

1. **사용자별 기능**: 사용자별 좋아요 목록, 상품 등록 이력
2. **고급 기능**: 상품 중복 검사, 가격 범위 유효성 검사
3. **스케줄링 작업**: 자동 데이터 정리, 통계 생성 