# 🔧 환경변수 설정 가이드

## 📝 .env 파일 생성 방법

### 1. backend 폴더에 .env 파일 생성
```bash
# backend 폴더에서
touch .env
# 또는 Windows에서
echo. > .env
```

### 2. .env 파일 내용 복사
아래 내용을 `.env` 파일에 복사하세요:

```env
# 서버 설정
NODE_ENV=development
PORT=3000

# 데이터베이스 설정
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_database_password_here
DB_NAME=hyunjieolma
DB_PORT=3306

# JWT 설정 (실제 배포 시 반드시 변경하세요!)
JWT_SECRET=hyunjieolma_jwt_secret_key_2024_change_this_in_production
JWT_EXPIRES_IN=7d
JWT_REFRESH_SECRET=hyunjieolma_refresh_secret_2024_change_this_in_production
JWT_REFRESH_EXPIRES_IN=30d

# CORS 설정 (개발 환경용)
ALLOWED_ORIGINS=http://localhost:3000,http://localhost:19006,http://127.0.0.1:3000,http://127.0.0.1:19006,exp://172.30.1.67:19000

# API 키 설정
EXCHANGE_RATE_API_KEY=your_exchangerate_api_key_here

# 쿠팡 파트너스 API 설정
COUPANG_ACCESS_KEY=your_coupang_access_key_here
COUPANG_SECRET_KEY=your_coupang_secret_key_here
COUPANG_PARTNER_ID=your_coupang_partner_id_here

# 파일 업로드 설정
MAX_FILE_SIZE=5242880
UPLOAD_PATH=./uploads

# 보안 설정
BCRYPT_ROUNDS=12
SESSION_SECRET=hyunjieolma_session_secret_2024
COOKIE_SECRET=hyunjieolma_cookie_secret_2024

# Rate Limiting 설정
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
LOGIN_RATE_LIMIT_MAX_REQUESTS=5
ADMIN_RATE_LIMIT_MAX_REQUESTS=200

# 로깅 설정
LOG_LEVEL=info
LOG_FILE_PATH=./logs/app.log
SECURITY_LOG_FILE_PATH=./logs/security.log

# 모니터링 설정
ENABLE_REQUEST_LOGGING=true
ENABLE_SECURITY_LOGGING=true
ENABLE_PERFORMANCE_MONITORING=true

# 백업 설정
BACKUP_ENABLED=false
BACKUP_SCHEDULE=0 2 * * *
BACKUP_RETENTION_DAYS=30
```

## 🔑 필수 설정 항목

### 1. 데이터베이스 설정
```env
DB_PASSWORD=your_actual_database_password
```
- MySQL 비밀번호를 실제 값으로 변경하세요

### 2. JWT 시크릿 키 (보안 필수!)
```env
JWT_SECRET=your_very_long_random_secret_key_here
JWT_REFRESH_SECRET=your_refresh_secret_key_here
```
- 최소 32자 이상의 랜덤 문자열로 변경하세요
- 예: `JWT_SECRET=hyunjieolma_super_secret_key_2024_abcdefghijklmnop`

### 3. API 키 설정 (선택사항)
```env
# 환율 API 키 (무료 계정으로 시작 가능)
EXCHANGE_RATE_API_KEY=your_exchangerate_api_key

# 쿠팡 파트너스 API (수익 창출용)
COUPANG_ACCESS_KEY=your_coupang_access_key
COUPANG_SECRET_KEY=your_coupang_secret_key
COUPANG_PARTNER_ID=your_coupang_partner_id
```

## 🚨 보안 주의사항

### 1. .env 파일 보안
- `.env` 파일은 절대 Git에 커밋하지 마세요
- `.gitignore`에 이미 포함되어 있습니다
- 팀원과 공유할 때는 `.env.example` 파일을 사용하세요

### 2. 시크릿 키 생성
```bash
# Node.js로 랜덤 시크릿 생성
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### 3. 프로덕션 환경
- 프로덕션에서는 모든 시크릿 키를 변경하세요
- 환경변수는 서버 관리자만 접근 가능하도록 설정하세요

## ✅ 설정 확인 방법

### 1. 환경변수 로드 확인
```bash
# 서버 실행 후 콘솔에서 확인
npm run dev
```

### 2. 데이터베이스 연결 확인
```bash
# 서버 로그에서 확인
# "Database connected successfully" 메시지 확인
```

### 3. API 키 테스트
```bash
# 환율 API 테스트
curl http://localhost:3000/api/v1/exchange-rates
```

## 🔧 문제 해결

### 1. 환경변수가 로드되지 않는 경우
- `.env` 파일이 `backend` 폴더에 있는지 확인
- 파일명이 정확히 `.env`인지 확인 (확장자 없음)
- 서버를 재시작하세요

### 2. 데이터베이스 연결 실패
- MySQL 서버가 실행 중인지 확인
- 비밀번호가 올바른지 확인
- 데이터베이스가 생성되었는지 확인

### 3. CORS 오류
- `ALLOWED_ORIGINS`에 클라이언트 도메인이 포함되어 있는지 확인
- 개발 환경에서는 `http://localhost:19006` 포함

## 📞 도움말

환경변수 설정에 문제가 있으시면:
1. 서버 로그 확인
2. 데이터베이스 연결 상태 확인
3. API 키 유효성 확인 