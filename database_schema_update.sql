-- 상품 테이블에 image_url 컬럼 추가
-- 베트남→한국 상품 테이블
ALTER TABLE products_vn_kr 
ADD COLUMN image_url VARCHAR(500) AFTER product_images;

-- 한국→베트남 상품 테이블  
ALTER TABLE products_kr_vn 
ADD COLUMN image_url VARCHAR(500) AFTER product_images;

-- 기존 product_images JSON 데이터를 image_url로 마이그레이션하는 예시 쿼리
-- (필요시 실행)
-- UPDATE products_vn_kr SET image_url = JSON_UNQUOTE(JSON_EXTRACT(product_images, '$[0]')) WHERE product_images IS NOT NULL;
-- UPDATE products_kr_vn SET image_url = JSON_UNQUOTE(JSON_EXTRACT(product_images, '$[0]')) WHERE product_images IS NOT NULL; 

-- products_vn_kr 테이블의 user_id 컬럼을 NULL 허용으로 수정
-- 익명 사용자도 상품을 등록할 수 있도록 함

ALTER TABLE products_vn_kr MODIFY COLUMN user_id INT NULL;

-- 외래키 제약 조건도 NULL 허용으로 수정
ALTER TABLE products_vn_kr DROP FOREIGN KEY products_vn_kr_ibfk_2;
ALTER TABLE products_vn_kr ADD CONSTRAINT products_vn_kr_ibfk_2 
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE SET NULL;

-- 기존 데이터 확인 (user_id가 NULL인 경우 처리)
-- UPDATE products_vn_kr SET user_id = NULL WHERE user_id = 0 OR user_id NOT IN (SELECT user_id FROM users); 