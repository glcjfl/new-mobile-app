# 🔒 보안 가이드라인

## 개요
현지얼마? API 서버의 보안 설정 및 가이드라인입니다.

## 🛡️ 구현된 보안 기능

### 1. 인증 및 권한 관리
- **JWT 토큰 기반 인증**
  - 토큰 형식 검증
  - 만료 시간 검증
  - 토큰 페이로드 검증
  - 관리자 권한 확인

- **계정 보안**
  - 비밀번호 해싱 (bcrypt, 12 rounds)
  - 계정 상태 확인 (활성/일시정지/삭제)
  - 세션 하이재킹 방지 (User-Agent 검증)

### 2. Rate Limiting
- **일반 API**: 15분당 100회 요청
- **로그인**: 15분당 5회 시도
- **상품 등록**: 1시간당 10개
- **관리자 API**: 15분당 200회 요청
- **속도 제한**: 50회 요청 후 500ms 지연

### 3. 입력 검증 및 정제
- **XSS 방지**: 입력 데이터 정제
- **SQL Injection 방지**: 기본적인 특수문자 필터링
- **파일 업로드 검증**: MIME 타입, 파일 크기 제한
- **요청 크기 제한**: 최대 10MB

### 4. 보안 헤더
- **Helmet.js**: 보안 헤더 자동 설정
- **CSP (Content Security Policy)**: XSS 방지
- **CORS**: 허용된 도메인만 접근 가능
- **HPP**: HTTP Parameter Pollution 방지

### 5. 로깅 및 모니터링
- **요청 로깅**: 모든 API 요청 기록
- **보안 로깅**: 인증/관리자 관련 요청 별도 기록
- **에러 로깅**: 상세한 에러 정보 (개발 환경에서만)
- **성능 모니터링**: 요청 처리 시간 측정

## 🔧 보안 설정

### 환경 변수 설정
```bash
# JWT 설정
JWT_SECRET=your_very_long_random_secret_key
JWT_EXPIRES_IN=7d
JWT_REFRESH_SECRET=your_refresh_secret_key
JWT_REFRESH_EXPIRES_IN=30d

# 보안 설정
BCRYPT_ROUNDS=12
SESSION_SECRET=your_session_secret
COOKIE_SECRET=your_cookie_secret

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
LOGIN_RATE_LIMIT_MAX_REQUESTS=5
ADMIN_RATE_LIMIT_MAX_REQUESTS=200

# CORS 설정
ALLOWED_ORIGINS=https://yourdomain.com,https://app.yourdomain.com
```

### 보안 패키지 설치
```bash
npm install express-rate-limit express-slow-down helmet xss-clean hpp
```

## 🚨 보안 체크리스트

### 배포 전 확인사항
- [ ] 환경 변수 설정 완료
- [ ] JWT 시크릿 키 변경
- [ ] 데이터베이스 비밀번호 변경
- [ ] CORS 도메인 설정
- [ ] SSL 인증서 설치
- [ ] 방화벽 설정
- [ ] 로그 디렉토리 생성

### 정기 점검사항
- [ ] 보안 로그 확인
- [ ] Rate Limiting 동작 확인
- [ ] 토큰 만료 시간 확인
- [ ] 파일 업로드 보안 확인
- [ ] 데이터베이스 백업
- [ ] 의존성 패키지 업데이트

## 🛠️ 보안 모니터링

### 로그 확인 방법
```bash
# 일반 요청 로그
tail -f logs/app.log

# 보안 관련 로그
tail -f logs/security.log

# 실시간 로그 모니터링
tail -f logs/app.log | grep "SECURITY\|ERROR"
```

### 보안 이벤트 모니터링
- 로그인 실패 횟수
- Rate Limiting 트리거 횟수
- 관리자 API 사용량
- 파일 업로드 시도
- 의심스러운 User-Agent

## 🔍 보안 테스트

### API 보안 테스트
```bash
# Rate Limiting 테스트
for i in {1..110}; do curl -X GET http://localhost:3000/api/v1/products; done

# 인증 테스트
curl -X GET http://localhost:3000/api/v1/admin/stats -H "Authorization: Bearer invalid_token"

# 파일 업로드 테스트
curl -X POST http://localhost:3000/api/v1/upload -F "file=@malicious.php"
```

### 보안 스캔 도구
- **OWASP ZAP**: 웹 애플리케이션 보안 스캔
- **Nmap**: 포트 스캔
- **Nikto**: 웹 서버 보안 스캔

## 🚨 보안 사고 대응

### 1. 의심스러운 활동 감지 시
1. 즉시 로그 확인
2. 해당 IP 차단
3. 관리자에게 알림
4. 보안 로그 백업

### 2. 데이터 유출 의심 시
1. 서버 접속 차단
2. 데이터베이스 연결 차단
3. 로그 분석
4. 보안 패치 적용

### 3. 계정 도용 의심 시
1. 해당 계정 일시정지
2. 비밀번호 강제 변경
3. 로그인 세션 무효화
4. 사용자에게 알림

## 📞 보안 문의

보안 관련 문의사항이나 취약점 신고는 다음으로 연락주세요:
- 이메일: security@hyunjieolma.com
- 긴급: 010-XXXX-XXXX

## 📚 참고 자료

- [OWASP Top 10](https://owasp.org/www-project-top-ten/)
- [Express.js Security Best Practices](https://expressjs.com/en/advanced/best-practices-security.html)
- [Node.js Security Checklist](https://blog.risingstack.com/node-js-security-checklist/) 