# 현지얼마? 백엔드 API 서버

베트남과 한국 간의 가격 비교 서비스를 위한 Node.js + Express.js 백엔드 API 서버입니다.

## 🚀 주요 기능

- **베트남→한국 상품 관리**: 사용자가 입력하는 베트남 현지 가격 정보
- **한국→베트남 상품 관리**: 관리자가 입력하는 한국 상품 정보 (쿠팡 파트너스 연동)
- **다국어 지원**: 한국어/베트남어 동시 지원
- **상품 옵션 관리**: 규격별 가격 관리
- **신고 시스템**: 악의적 데이터 방지
- **관리자 승인 시스템**: 상품 품질 관리
- **환율 API 연동**: 실시간 환율 정보
- **쿠팡 파트너스 연동**: 수익 추적

## 📁 프로젝트 구조

```
├── config/
│   └── database.js          # 데이터베이스 연결 설정
├── controllers/
│   └── products.js          # 상품 컨트롤러
├── middleware/
│   ├── auth.js              # JWT 인증 미들웨어
│   └── validation.js        # 요청 데이터 검증
├── routes/
│   ├── products.js          # 상품 라우트
│   ├── categories.js        # 카테고리 라우트
│   ├── reports.js           # 신고 라우트
│   ├── users.js             # 사용자 라우트
│   ├── exchangeRates.js     # 환율 라우트
│   ├── admin.js             # 관리자 라우트
│   └── coupang.js           # 쿠팡 파트너스 라우트
├── utils/
│   └── errorHandler.js      # 에러 처리 유틸리티
├── server.js                # 메인 서버 파일
├── package.json             # 프로젝트 의존성
├── database_schema.sql      # 데이터베이스 스키마
└── env.example              # 환경 변수 예시
```

## 🛠️ 설치 및 실행

### 1. 의존성 설치
```bash
npm install
```

### 2. 환경 변수 설정
```bash
cp env.example .env
# .env 파일을 편집하여 실제 값으로 설정
```

### 3. 데이터베이스 설정
```bash
# MySQL/MariaDB에서 데이터베이스 생성
mysql -u root -p
CREATE DATABASE hyunjieolma;

# 스키마 적용
mysql -u root -p hyunjieolma < database_schema.sql
```

### 4. 서버 실행
```bash
# 개발 모드
npm run dev

# 프로덕션 모드
npm start
```

## 📚 API 문서

### 기본 URL
```
Base URL: http://localhost:3000/api/v1
```

### 주요 엔드포인트

#### 상품 관리
- `GET /products/vn-kr` - 베트남→한국 상품 목록
- `GET /products/kr-vn` - 한국→베트남 상품 목록
- `POST /products/vn-kr` - 베트남→한국 상품 등록
- `GET /products/vn-kr/:id` - 상품 상세 조회

#### 카테고리
- `GET /categories` - 카테고리 목록
- `GET /categories/:id/products` - 카테고리별 상품

#### 검색
- `GET /products/vn-kr/search?q=:query` - 베트남→한국 상품 검색
- `GET /products/kr-vn/search?q=:query` - 한국→베트남 상품 검색

#### 신고
- `POST /reports` - 상품 신고 등록

#### 관리자
- `GET /admin/products/vn-kr/pending` - 승인 대기 상품
- `PUT /admin/products/vn-kr/:id/approve` - 상품 승인

## 🔧 기술 스택

- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MySQL/MariaDB
- **Authentication**: JWT
- **Validation**: express-validator
- **Security**: helmet, cors, rate-limit
- **File Upload**: multer
- **Scheduling**: node-cron

## 🔒 보안 기능

- JWT 토큰 기반 인증
- 요청 데이터 검증
- Rate limiting
- CORS 설정
- Helmet 보안 헤더
- SQL Injection 방지

## 📊 데이터베이스

12개의 테이블로 구성된 완전한 스키마:
- 사용자 관리 (users)
- 카테고리 (categories)
- 상품 (products_vn_kr, products_kr_vn)
- 상품 옵션 (product_options)
- 환율 정보 (exchange_rates)
- 신고 시스템 (reports)
- 사용자 상호작용 (likes, view_logs, search_logs)
- 관리자 활동 (admin_logs)
- 쿠팡 수익 (coupang_earnings)

## 🚀 배포

### 환경 변수 설정
프로덕션 환경에서는 다음 환경 변수를 설정해야 합니다:

```bash
NODE_ENV=production
JWT_SECRET=your_secure_jwt_secret
DB_PASSWORD=your_database_password
EXCHANGE_RATE_API_KEY=your_api_key
COUPANG_PARTNER_ID=your_partner_id
COUPANG_PARTNER_SECRET=your_partner_secret
```

### PM2를 사용한 배포
```bash
npm install -g pm2
pm2 start server.js --name hyunjieolma-api
pm2 save
pm2 startup
```

## 🤝 기여하기

1. Fork the Project
2. Create your Feature Branch (`git checkout -b feature/AmazingFeature`)
3. Commit your Changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the Branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 라이선스

이 프로젝트는 MIT 라이선스 하에 배포됩니다.

## 📞 문의

프로젝트에 대한 문의사항이 있으시면 이슈를 생성해 주세요. 