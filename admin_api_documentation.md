# 관리자 API 문서

## 개요
관리자 전용 API로, JWT 인증과 관리자 권한이 필요합니다. 모든 요청에는 `Authorization: Bearer <JWT_TOKEN>` 헤더가 포함되어야 합니다.

## 인증
- **JWT 토큰**: 모든 API 요청에 JWT 토큰이 필요합니다.
- **관리자 권한**: `requireAdmin` 미들웨어를 통해 관리자 권한을 확인합니다.

---

## 1. 승인 대기 상품 관리

### 1.1 VN→KR 승인 대기 상품 목록 조회
**GET** `/api/v1/admin/products/vn-kr/pending`

**쿼리 파라미터:**
- `page` (optional): 페이지 번호 (기본값: 1)
- `limit` (optional): 페이지당 항목 수 (기본값: 20)
- `category` (optional): 카테고리 ID로 필터링
- `location` (optional): 위치로 필터링

**응답 예시:**
```json
{
  "success": true,
  "data": {
    "products": [
      {
        "id": 1,
        "name": "베트남 커피",
        "description": "베트남 원두 커피",
        "price_vnd": 50000,
        "location": "호치민",
        "status": "pending",
        "category_name": "음료",
        "user_name": "user123",
        "user_email": "user@example.com",
        "like_count": 5,
        "view_count": 120,
        "created_at": "2024-01-15T10:30:00Z"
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

### 1.2 KR→VN 승인 대기 상품 목록 조회
**GET** `/api/v1/admin/products/kr-vn/pending`

**쿼리 파라미터:** (VN→KR과 동일)

**응답 형식:** (VN→KR과 동일)

---

## 2. 상품 승인/거부

### 2.1 상품 상태 변경
**PUT** `/api/v1/admin/products/:type/:id/status`

**경로 파라미터:**
- `type`: 상품 타입 (`vn-kr` 또는 `kr-vn`)
- `id`: 상품 ID

**요청 본문:**
```json
{
  "status": "approved",  // "approved" 또는 "rejected"
  "reason": "가격 정보가 정확합니다."  // optional
}
```

**응답 예시:**
```json
{
  "success": true,
  "message": "상품이 승인되었습니다.",
  "data": {
    "product_id": 1,
    "product_type": "vn-kr",
    "status": "approved",
    "processed_at": "2024-01-15T11:00:00Z"
  }
}
```

**에러 응답:**
```json
{
  "success": false,
  "message": "이미 처리된 상품입니다."
}
```

---

## 3. 신고 관리

### 3.1 신고 목록 조회 (관리자)
**GET** `/api/v1/admin/reports`

**쿼리 파라미터:**
- `page` (optional): 페이지 번호 (기본값: 1)
- `limit` (optional): 페이지당 항목 수 (기본값: 20)
- `status` (optional): 신고 상태로 필터링 (`pending`, `investigating`, `resolved`, `dismissed`)
- `type` (optional): 상품 타입으로 필터링 (`vn_kr`, `kr_vn`)

**응답 예시:**
```json
{
  "success": true,
  "data": {
    "reports": [
      {
        "id": 1,
        "product_id": 5,
        "product_type": "vn_kr",
        "reason": "wrong_price",
        "description": "가격이 너무 비쌉니다",
        "status": "pending",
        "reporter_name": "user123",
        "reporter_email": "user@example.com",
        "product_name": "베트남 커피",
        "product_user_id": 10,
        "created_at": "2024-01-15T09:00:00Z"
      }
    ],
    "pagination": {
      "current_page": 1,
      "total_pages": 3,
      "total_items": 50,
      "items_per_page": 20
    }
  }
}
```

### 3.2 신고 상태 변경
**PUT** `/api/v1/admin/reports/:id/status`

**경로 파라미터:**
- `id`: 신고 ID

**요청 본문:**
```json
{
  "status": "investigating",  // "pending", "investigating", "resolved", "dismissed"
  "admin_note": "조사 중입니다."  // optional
}
```

**응답 예시:**
```json
{
  "success": true,
  "message": "신고 상태가 업데이트되었습니다.",
  "data": {
    "report_id": 1,
    "status": "investigating",
    "processed_at": "2024-01-15T11:30:00Z"
  }
}
```

---

## 4. 관리자 대시보드

### 4.1 관리자 통계 조회
**GET** `/api/v1/admin/stats`

**응답 예시:**
```json
{
  "success": true,
  "data": {
    "pending_products": {
      "vn_kr": 15,
      "kr_vn": 8,
      "total": 23
    },
    "reports": {
      "pending": 12,
      "investigating": 5,
      "total": 17
    },
    "today_registrations": {
      "vn_kr": 25,
      "kr_vn": 10,
      "total": 35
    }
  }
}
```

---

## 5. 사용자 신고 API

### 5.1 신고 생성
**POST** `/api/v1/reports`

**요청 본문:**
```json
{
  "product_id": 5,
  "product_type": "vn_kr",
  "reason": "wrong_price",
  "description": "가격이 너무 비쌉니다"
}
```

**응답 예시:**
```json
{
  "success": true,
  "message": "신고가 성공적으로 접수되었습니다.",
  "data": {
    "report_id": 1,
    "product_name": "베트남 커피",
    "status": "pending"
  }
}
```

### 5.2 내 신고 목록 조회
**GET** `/api/v1/reports/my`

**쿼리 파라미터:**
- `page` (optional): 페이지 번호 (기본값: 1)
- `limit` (optional): 페이지당 항목 수 (기본값: 20)
- `status` (optional): 신고 상태로 필터링

### 5.3 신고 상세 조회
**GET** `/api/v1/reports/:id`

### 5.4 신고 취소
**PUT** `/api/v1/reports/:id/cancel`

**응답 예시:**
```json
{
  "success": true,
  "message": "신고가 취소되었습니다.",
  "data": {
    "report_id": 1,
    "status": "cancelled"
  }
}
```

---

## 에러 코드

### HTTP 상태 코드
- `200`: 성공
- `201`: 생성 성공
- `400`: 잘못된 요청
- `401`: 인증 실패
- `403`: 권한 없음
- `404`: 리소스 없음
- `422`: 검증 실패
- `500`: 서버 오류

### 에러 응답 형식
```json
{
  "success": false,
  "message": "에러 메시지",
  "error": {
    "code": "ERROR_CODE",
    "details": "상세 정보"
  }
}
```

---

## 보안 고려사항

1. **JWT 토큰 검증**: 모든 요청에서 JWT 토큰의 유효성을 검증합니다.
2. **관리자 권한 확인**: `requireAdmin` 미들웨어로 관리자 권한을 확인합니다.
3. **입력 검증**: 모든 입력 데이터에 대해 검증을 수행합니다.
4. **SQL 인젝션 방지**: 파라미터화된 쿼리를 사용합니다.
5. **트랜잭션 처리**: 중요한 작업은 데이터베이스 트랜잭션으로 처리합니다.
6. **로그 기록**: 모든 관리자 작업은 `admin_logs` 테이블에 기록됩니다.

---

## 사용 예시

### 승인 대기 상품 승인하기
```bash
curl -X PUT \
  http://localhost:3000/api/v1/admin/products/vn-kr/1/status \
  -H 'Authorization: Bearer YOUR_JWT_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
    "status": "approved",
    "reason": "가격 정보가 정확합니다."
  }'
```

### 신고 처리하기
```bash
curl -X PUT \
  http://localhost:3000/api/v1/admin/reports/1/status \
  -H 'Authorization: Bearer YOUR_JWT_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
    "status": "resolved",
    "admin_note": "가격 정보를 수정했습니다."
  }'
``` 