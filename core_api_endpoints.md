# 현지얼마? 핵심 API 엔드포인트

## 요청하신 5가지 핵심 기능

### 1. 카테고리 목록 조회

| HTTP 메서드 | 경로 | 설명 |
|-------------|------|------|
| GET | `/categories` | 카테고리 전체 목록 조회 (한국어/베트남어) |
| GET | `/categories/:id` | 특정 카테고리 상세 정보 조회 |
| GET | `/categories/:id/products` | 특정 카테고리의 상품 목록 조회 |

### 2. 상품 전체/카테고리별 목록 조회 (승인된 상품만)

| HTTP 메서드 | 경로 | 설명 |
|-------------|------|------|
| GET | `/products/vn-kr` | 베트남→한국 상품 전체 목록 (승인된 상품만) |
| GET | `/products/vn-kr?category=:categoryId` | 베트남→한국 특정 카테고리 상품 목록 |
| GET | `/products/kr-vn` | 한국→베트남 상품 전체 목록 |
| GET | `/products/kr-vn?category=:categoryId` | 한국→베트남 특정 카테고리 상품 목록 |

### 3. 특정 상품 상세 정보 조회 (옵션 포함)

| HTTP 메서드 | 경로 | 설명 |
|-------------|------|------|
| GET | `/products/vn-kr/:id` | 베트남→한국 상품 상세 정보 조회 |
| GET | `/products/vn-kr/:id/options` | 베트남→한국 상품 옵션 목록 조회 |
| GET | `/products/kr-vn/:id` | 한국→베트남 상품 상세 정보 조회 |
| GET | `/products/kr-vn/:id/options` | 한국→베트남 상품 옵션 목록 조회 |

### 4. 사용자의 상품 정보 등록 (옵션 포함)

| HTTP 메서드 | 경로 | 설명 |
|-------------|------|------|
| POST | `/products/vn-kr` | 베트남→한국 상품 등록 (사용자) |
| POST | `/products/vn-kr/:id/options` | 베트남→한국 상품 옵션 추가 |
| POST | `/products/kr-vn` | 한국→베트남 상품 등록 (관리자만) |
| POST | `/products/kr-vn/:id/options` | 한국→베트남 상품 옵션 추가 |

### 5. 상품 정보 신고

| HTTP 메서드 | 경로 | 설명 |
|-------------|------|------|
| POST | `/reports` | 상품 신고 등록 |
| GET | `/reports` | 신고 목록 조회 (관리자만) |
| GET | `/reports/:id` | 신고 상세 정보 조회 (관리자만) |
| PUT | `/reports/:id/status` | 신고 상태 변경 (관리자만) |

## 추가 유용한 엔드포인트

### 검색 기능
| HTTP 메서드 | 경로 | 설명 |
|-------------|------|------|
| GET | `/products/vn-kr/search?q=:query` | 베트남→한국 상품 검색 |
| GET | `/products/kr-vn/search?q=:query` | 한국→베트남 상품 검색 |

### 사용자 상호작용
| HTTP 메서드 | 경로 | 설명 |
|-------------|------|------|
| POST | `/products/:type/:id/like` | 상품 좋아요 토글 |
| GET | `/products/:type/:id/likes` | 상품 좋아요 수 조회 |

### 환율 정보
| HTTP 메서드 | 경로 | 설명 |
|-------------|------|------|
| GET | `/exchange-rates` | 현재 환율 정보 조회 |

## 쿼리 파라미터

### 페이지네이션
- `page`: 페이지 번호 (기본값: 1)
- `limit`: 페이지당 항목 수 (기본값: 20, 최대: 100)

### 정렬
- `sort=price_asc`: 가격 낮은순
- `sort=price_desc`: 가격 높은순
- `sort=created_desc`: 최신순
- `sort=view_desc`: 조회수 높은순
- `sort=like_desc`: 좋아요 높은순

### 필터링
- `category`: 카테고리 ID
- `location`: 지역 필터
- `price_min`: 최소 가격
- `price_max`: 최대 가격
- `status`: 상품 상태 (approved, pending, rejected)

## 인증 요구사항

- **인증 필요**: 상품 등록, 수정, 삭제, 신고, 좋아요
- **관리자 권한**: 한국→베트남 상품 등록, 신고 관리
- **인증 불필요**: 상품 조회, 카테고리 조회, 검색 