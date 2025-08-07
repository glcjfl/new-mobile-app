-- 현지얼마? 프로젝트 데이터베이스 스키마
-- MySQL/MariaDB용

-- 1. 사용자 테이블
CREATE TABLE users (
    user_id INT PRIMARY KEY AUTO_INCREMENT,
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    phone VARCHAR(20),
    country ENUM('KR', 'VN') NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    is_active BOOLEAN DEFAULT TRUE,
    is_admin BOOLEAN DEFAULT FALSE,
    INDEX idx_email (email),
    INDEX idx_country (country)
);

-- 2. 카테고리 테이블
CREATE TABLE categories (
    category_id INT PRIMARY KEY AUTO_INCREMENT,
    name_kr VARCHAR(100) NOT NULL,
    name_vn VARCHAR(100) NOT NULL,
    description_kr TEXT,
    description_vn TEXT,
    parent_category_id INT NULL,
    image_url VARCHAR(255),
    sort_order INT DEFAULT 0,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (parent_category_id) REFERENCES categories(category_id) ON DELETE SET NULL,
    INDEX idx_parent_category (parent_category_id),
    INDEX idx_sort_order (sort_order)
);

-- 3. 상품 테이블 (베트남→한국)
CREATE TABLE products_vn_kr (
    product_id INT PRIMARY KEY AUTO_INCREMENT,
    category_id INT NOT NULL,
    user_id INT NOT NULL,
    name_kr VARCHAR(200) NOT NULL,
    name_vn VARCHAR(200) NOT NULL,
    description_kr TEXT,
    description_vn TEXT,
    price_vnd DECIMAL(12,2) NOT NULL,
    price_krw DECIMAL(12,2) NOT NULL,
    currency_rate DECIMAL(15,6) NOT NULL,
    location VARCHAR(200) NOT NULL,
    store_name VARCHAR(200),
    store_address TEXT,
    store_phone VARCHAR(20),
    store_website VARCHAR(255),
    product_images JSON,
    status ENUM('pending', 'approved', 'rejected') DEFAULT 'pending',
    view_count INT DEFAULT 0,
    like_count INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (category_id) REFERENCES categories(category_id),
    FOREIGN KEY (user_id) REFERENCES users(user_id),
    INDEX idx_category (category_id),
    INDEX idx_user (user_id),
    INDEX idx_status (status),
    INDEX idx_created_at (created_at),
    FULLTEXT idx_search (name_kr, name_vn, description_kr, description_vn)
);

-- 4. 상품 테이블 (한국→베트남)
CREATE TABLE products_kr_vn (
    product_id INT PRIMARY KEY AUTO_INCREMENT,
    category_id INT NOT NULL,
    admin_user_id INT NOT NULL,
    name_kr VARCHAR(200) NOT NULL,
    name_vn VARCHAR(200) NOT NULL,
    description_kr TEXT,
    description_vn TEXT,
    price_krw DECIMAL(12,2) NOT NULL,
    coupang_product_id VARCHAR(100),
    coupang_product_url VARCHAR(500),
    coupang_commission_rate DECIMAL(5,2),
    product_images JSON,
    is_travel_essential BOOLEAN DEFAULT FALSE,
    is_gift_recommended BOOLEAN DEFAULT FALSE,
    status ENUM('active', 'inactive') DEFAULT 'active',
    view_count INT DEFAULT 0,
    like_count INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (category_id) REFERENCES categories(category_id),
    FOREIGN KEY (admin_user_id) REFERENCES users(user_id),
    INDEX idx_category (category_id),
    INDEX idx_admin_user (admin_user_id),
    INDEX idx_status (status),
    INDEX idx_travel_essential (is_travel_essential),
    INDEX idx_gift_recommended (is_gift_recommended),
    FULLTEXT idx_search (name_kr, name_vn, description_kr, description_vn)
);

-- 5. 상품 옵션 테이블 (규격별 가격 관리)
CREATE TABLE product_options (
    option_id INT PRIMARY KEY AUTO_INCREMENT,
    product_id INT NOT NULL,
    product_type ENUM('vn_kr', 'kr_vn') NOT NULL,
    option_name VARCHAR(100) NOT NULL,
    option_value VARCHAR(100) NOT NULL,
    price_adjustment DECIMAL(12,2) DEFAULT 0,
    stock_quantity INT DEFAULT 0,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (product_id) REFERENCES products_vn_kr(product_id) ON DELETE CASCADE,
    INDEX idx_product (product_id, product_type),
    INDEX idx_option_name (option_name)
);

-- 6. 환율 정보 테이블
CREATE TABLE exchange_rates (
    rate_id INT PRIMARY KEY AUTO_INCREMENT,
    from_currency VARCHAR(3) NOT NULL,
    to_currency VARCHAR(3) NOT NULL,
    rate DECIMAL(15,6) NOT NULL,
    source VARCHAR(50) NOT NULL,
    fetched_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_currencies (from_currency, to_currency),
    INDEX idx_fetched_at (fetched_at)
);

-- 7. 신고 테이블
CREATE TABLE reports (
    report_id INT PRIMARY KEY AUTO_INCREMENT,
    product_id INT NOT NULL,
    product_type ENUM('vn_kr', 'kr_vn') NOT NULL,
    reporter_id INT NOT NULL,
    reason ENUM('wrong_price', 'wrong_info', 'duplicate', 'inappropriate', 'other') NOT NULL,
    description TEXT,
    status ENUM('pending', 'reviewed', 'resolved', 'dismissed') DEFAULT 'pending',
    admin_notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (reporter_id) REFERENCES users(user_id),
    INDEX idx_product (product_id, product_type),
    INDEX idx_reporter (reporter_id),
    INDEX idx_status (status),
    INDEX idx_created_at (created_at)
);

-- 8. 좋아요 테이블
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

-- 9. 조회 기록 테이블
CREATE TABLE view_logs (
    log_id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NULL,
    product_id INT NOT NULL,
    product_type ENUM('vn_kr', 'kr_vn') NOT NULL,
    ip_address VARCHAR(45),
    user_agent TEXT,
    viewed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE SET NULL,
    INDEX idx_product (product_id, product_type),
    INDEX idx_user (user_id),
    INDEX idx_viewed_at (viewed_at)
);

-- 10. 검색 기록 테이블
CREATE TABLE search_logs (
    log_id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NULL,
    search_query VARCHAR(200) NOT NULL,
    search_type ENUM('vn_kr', 'kr_vn') NOT NULL,
    category_id INT NULL,
    result_count INT DEFAULT 0,
    ip_address VARCHAR(45),
    searched_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE SET NULL,
    FOREIGN KEY (category_id) REFERENCES categories(category_id),
    INDEX idx_user (user_id),
    INDEX idx_search_type (search_type),
    INDEX idx_searched_at (searched_at)
);

-- 11. 관리자 활동 로그 테이블
CREATE TABLE admin_logs (
    log_id INT PRIMARY KEY AUTO_INCREMENT,
    admin_user_id INT NOT NULL,
    action_type ENUM('product_approve', 'product_reject', 'product_merge', 'user_ban', 'report_resolve') NOT NULL,
    target_id INT NOT NULL,
    target_type VARCHAR(50) NOT NULL,
    action_details JSON,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (admin_user_id) REFERENCES users(user_id),
    INDEX idx_admin_user (admin_user_id),
    INDEX idx_action_type (action_type),
    INDEX idx_created_at (created_at)
);

-- 12. 쿠팡 파트너스 수익 테이블
CREATE TABLE coupang_earnings (
    earning_id INT PRIMARY KEY AUTO_INCREMENT,
    product_id INT NOT NULL,
    click_count INT DEFAULT 0,
    conversion_count INT DEFAULT 0,
    total_earnings DECIMAL(12,2) DEFAULT 0,
    date DATE NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (product_id) REFERENCES products_kr_vn(product_id),
    UNIQUE KEY unique_product_date (product_id, date),
    INDEX idx_product (product_id),
    INDEX idx_date (date)
);

-- 13. 상품 좋아요 집계 테이블 (익명 사용자용)
CREATE TABLE product_likes (
    product_id INT NOT NULL,
    product_type ENUM('vn_kr', 'kr_vn') NOT NULL,
    like_count INT DEFAULT 0,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (product_id, product_type),
    INDEX idx_like_count (like_count),
    INDEX idx_product_type (product_type)
);

-- 14. 기기별 좋아요 테이블 (익명 사용자용)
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

-- 초기 데이터 삽입

-- 기본 카테고리 데이터
INSERT INTO categories (name_kr, name_vn, description_kr, description_vn, sort_order) VALUES
('식품', 'Thực phẩm', '베트남 전통 음식과 간식', 'Thực phẩm truyền thống và đồ ăn vặt Việt Nam', 1),
('의류', 'Quần áo', '베트남 전통 의상과 현대 의류', 'Trang phục truyền thống và hiện đại Việt Nam', 2),
('공예품', 'Thủ công mỹ nghệ', '베트남 전통 공예품', 'Sản phẩm thủ công mỹ nghệ truyền thống Việt Nam', 3),
('화장품', 'Mỹ phẩm', '베트남 화장품과 뷰티 제품', 'Mỹ phẩm và sản phẩm làm đẹp Việt Nam', 4),
('여행용품', 'Đồ du lịch', '여행에 필요한 필수품', 'Đồ dùng cần thiết cho du lịch', 5),
('선물', 'Quà tặng', '베트남 특산품과 선물', 'Đặc sản và quà tặng Việt Nam', 6);

-- 관리자 계정 생성 (비밀번호는 실제 환경에서 해시화하여 저장)
INSERT INTO users (username, email, password_hash, country, is_admin) VALUES
('admin', 'admin@hyunjieolma.com', '$2b$10$example_hash', 'KR', TRUE);

-- 기본 환율 데이터
INSERT INTO exchange_rates (from_currency, to_currency, rate, source) VALUES
('VND', 'KRW', 0.0006, 'exchangerate-api'),
('KRW', 'VND', 1666.67, 'exchangerate-api'); 