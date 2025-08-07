# 익명 사용자 API 가이드

## 개요
'현지얼마?' 서비스는 초기 사용자 확보를 위해 익명 사용자도 상품 등록과 신고가 가능하도록 설계되었습니다.

## 익명 사용자 기능

### ✅ 가능한 기능
- **상품 조회**: 모든 상품 목록, 검색, 상세 조회
- **상품 등록**: 베트남→한국 상품 등록 (익명 정보 포함)
- **상품 신고**: 잘못된 정보 신고
- **카테고리 조회**: 카테고리 목록 및 상세 정보
- **환율 정보**: 현재 환율 및 계산기

### ❌ 제한된 기능
- **좋아요**: 로그인 필요
- **상품 수정/삭제**: 본인 상품만 가능 (로그인 필요)
- **신고 내역 조회**: 로그인 필요

---

## API 사용 예시

### 1. 베트남→한국 상품 등록 (익명)

**POST** `/api/v1/products/vn-kr`

```json
{
  "category_id": 1,
  "name_kr": "베트남 커피",
  "name_vn": "Cà phê Việt Nam",
  "description_kr": "베트남 전통 커피",
  "description_vn": "Cà phê truyền thống Việt Nam",
  "price_vnd": 50000,
  "location": "호치민",
  "store_name": "커피숍",
  "store_address": "호치민 1구",
  "store_phone": "0123456789",
  "anonymous_name": "김여행자",
  "anonymous_email": "traveler@example.com"
}
```

**응답:**
```json
{
  "success": true,
  "message": "상품이 성공적으로 등록되었습니다. 관리자 승인 후 공개됩니다.",
  "data": {
    "product_id": 123
  }
}
```

### 2. 상품 신고 (익명)

**POST** `/api/v1/reports`

```json
{
  "product_id": 123,
  "product_type": "vn_kr",
  "reason": "wrong_price",
  "description": "가격이 너무 비쌉니다",
  "anonymous_name": "신고자",
  "anonymous_email": "reporter@example.com"
}
```

**응답:**
```json
{
  "success": true,
  "message": "신고가 성공적으로 접수되었습니다.",
  "data": {
    "report_id": 456,
    "product_name": "베트남 커피",
    "status": "pending"
  }
}
```

### 3. 상품 목록 조회

**GET** `/api/v1/products/vn-kr?page=1&limit=20`

**응답:**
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
        "location": "호치민",
        "store_name": "커피숍",
        "status": "approved",
        "like_count": 5,
        "view_count": 120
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

### 4. 상품 검색

**GET** `/api/v1/products/vn-kr/search?q=커피&location=호치민`

### 5. 카테고리별 상품 조회

**GET** `/api/v1/categories/1/products?type=vn-kr&sort=price_asc`

### 6. 환율 계산

**GET** `/api/v1/exchange-rates/calculate?amount=50000&from_currency=VND&to_currency=KRW`

---

## 익명 사용자 정보 처리

### 상품 등록 시
- `anonymous_name`: 익명 사용자 이름 (선택사항)
- `anonymous_email`: 익명 사용자 이메일 (선택사항)
- 이 정보는 매장명과 연락처에 포함되어 저장됩니다.

### 신고 시
- `anonymous_name`: 신고자 이름 (선택사항)
- `anonymous_email`: 신고자 이메일 (선택사항)
- 이 정보는 신고 내용에 포함되어 관리자에게 전달됩니다.

---

## 주의사항

1. **익명 등록**: 익명으로 등록한 상품은 관리자 승인 후 공개됩니다.
2. **정보 제공**: 익명 사용자 정보는 선택사항이지만, 관리자와의 소통을 위해 제공을 권장합니다.
3. **중복 신고**: 같은 상품에 대한 중복 신고는 제한됩니다.
4. **데이터 보호**: 익명 사용자 정보는 서비스 운영 목적으로만 사용됩니다.

---

## 향후 계획

익명 사용자 시스템은 초기 사용자 확보를 위한 임시 정책입니다. 서비스가 안정화되면 다음 단계로 진행됩니다:

1. **회원가입 유도**: 익명 사용자에게 회원가입 혜택 제공
2. **단계적 제한**: 일부 기능을 로그인 사용자로 제한
3. **데이터 마이그레이션**: 익명 사용자 데이터를 회원 계정으로 연결

---

## 문의 및 지원

익명 사용자 시스템에 대한 문의사항이 있으시면 관리자에게 연락해주세요. 