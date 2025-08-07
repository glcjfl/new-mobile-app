const { executeQuery } = require('../config/database');
const { createError } = require('../utils/errorHandler');
const { executeTransaction } = require('../config/database'); // 트랜잭션 사용을 위한 추가

// 카테고리 문자열을 ID로 변환하는 함수
const getCategoryId = (category) => {
  const categoryMap = {
    'food': 1,
    'fashion': 2,
    'craft': 3,
    'medicine': 4,
    'beauty': 5,
    'other': 6
  };
  return categoryMap[category] || 1; // 기본값 1
};

// 베트남→한국 상품 전체 목록 조회 (승인된 상품과 대기 중인 상품)
const getVnKrProducts = async (req, res, next) => {
  try {
    console.log('🔍 getVnKrProducts 시작');
    console.log('📊 요청 파라미터:', req.query);
    const {
      page = 1,
      limit = 20,
      category,
      location,
      price_min,
      price_max,
      sort = 'created_desc'
    } = req.query;

    // 페이지네이션 계산
    const offset = (page - 1) * limit;
    const pageSize = Math.min(parseInt(limit), 100); // 최대 100개

    // 기본 쿼리 구성
    let query = `
      SELECT 
        p.product_id,
        p.name_kr,
        p.name_vn,
        p.description_kr,
        p.description_vn,
        p.price_vnd,
        p.price_krw,
        p.currency_rate,
        p.location,
        p.store_name,
        p.store_address,
        p.store_phone,
        p.store_website,
        p.product_images,
        p.image_url,
        p.status,
        p.view_count,
        p.like_count,
        p.created_at,
        p.updated_at,
        c.name_kr as category_name_kr,
        c.name_vn as category_name_vn
      FROM products_vn_kr p
      LEFT JOIN categories c ON p.category_id = c.category_id
      WHERE p.status IN ('approved', 'pending')
    `;

    const queryParams = [];

    // 필터링 조건 추가
    if (category) {
      query += ' AND p.category_id = ?';
      queryParams.push(category);
    }

    if (location) {
      query += ' AND p.location LIKE ?';
      queryParams.push(`%${location}%`);
    }

    if (price_min) {
      query += ' AND p.price_vnd >= ?';
      queryParams.push(price_min);
    }

    if (price_max) {
      query += ' AND p.price_vnd <= ?';
      queryParams.push(price_max);
    }

    // 정렬 조건
    const sortMap = {
      'price_asc': 'ORDER BY p.price_vnd ASC',
      'price_desc': 'ORDER BY p.price_vnd DESC',
      'created_desc': 'ORDER BY p.created_at DESC',
      'created_asc': 'ORDER BY p.created_at ASC',
      'view_desc': 'ORDER BY p.view_count DESC',
      'like_desc': 'ORDER BY p.like_count DESC'
    };

    query += ` ${sortMap[sort] || sortMap['created_desc']}`;

    // 전체 개수 조회
    console.log('📝 COUNT 쿼리 실행:', countQuery);
    console.log('📝 COUNT 쿼리 파라미터:', queryParams);
    const countQuery = query.replace(/SELECT.*FROM/, 'SELECT COUNT(*) as total FROM');
    const countResult = await executeQuery(countQuery, queryParams);
    console.log('✅ COUNT 쿼리 결과:', countResult);
    const total = countResult[0].total;

    // 페이지네이션 적용
    query += ' LIMIT ? OFFSET ?';
    queryParams.push(pageSize, offset);

    // 데이터 조회
    const products = await executeQuery(query, queryParams);

    // 조회수 증가 (첫 페이지인 경우에만)
    if (page == 1) {
      for (const product of products) {
        await executeQuery(
          'UPDATE products_vn_kr SET view_count = view_count + 1 WHERE product_id = ?',
          [product.product_id]
        );
      }
    }

    // ✨ 데이터 가공 로직 추가
    const processedProducts = products.map(product => ({
      ...product,
      price_vnd: Number(product.price_vnd),
      price_krw: Number(product.price_krw),
      currency_rate: Number(product.currency_rate),
      view_count: Number(product.view_count),
      like_count: Number(product.like_count),
      product_images: product.product_images ? JSON.parse(product.product_images) : []
    }));

    // 응답 데이터 구성
    const response = {
      success: true,
      data: {
        products: processedProducts, // 가공된 데이터 사용
        pagination: {
          page: Number(page),
          limit: Number(pageSize),
          total: Number(total),
          totalPages: Math.ceil(total / pageSize)
        }
      }
    };

    res.json(response);

  } catch (error) {
    next(createError(500, '상품 목록 조회 중 오류가 발생했습니다.', error));
  }
};

// 베트남→한국 카테고리별 상품 조회
const getVnKrProductsByCategory = async (req, res, next) => {
  try {
    const { category } = req.params;
    const { page = 1, limit = 20 } = req.query;

    // 카테고리 ID 매핑
    const categoryMap = {
      'food': 1,
      'fashion': 2,
      'craft': 3,
      'medicine': 4,
      'beauty': 5,
      'other': 6
    };

    const categoryId = categoryMap[category] || 1;
    const offset = (page - 1) * limit;
    const pageSize = Math.min(parseInt(limit), 100);

    // 카테고리별 상품 조회
    let query = `
      SELECT 
        p.product_id,
        p.name_kr,
        p.name_vn,
        p.description_kr,
        p.description_vn,
        p.price_vnd,
        p.price_krw,
        p.currency_rate,
        p.location,
        p.store_name,
        p.store_address,
        p.store_phone,
        p.store_website,
        p.product_images,
        p.status,
        p.view_count,
        p.like_count,
        p.created_at,
        p.updated_at,
        c.name_kr as category_name_kr,
        c.name_vn as category_name_vn
      FROM products_vn_kr p
      LEFT JOIN categories c ON p.category_id = c.category_id
      WHERE p.category_id = ? AND p.status IN ('approved', 'pending')
      ORDER BY p.created_at DESC
    `;

    const queryParams = [categoryId];

    // 전체 개수 조회
    const countQuery = query.replace(/SELECT.*FROM/, 'SELECT COUNT(*) as total FROM');
    const countResult = await executeQuery(countQuery, queryParams);
    const total = countResult[0].total;

    // 페이지네이션 적용
    query += ' LIMIT ? OFFSET ?';
    queryParams.push(pageSize, offset);

    // 데이터 조회
    const products = await executeQuery(query, queryParams);

    // ✨ 데이터 가공 로직 추가
    const processedProducts = products.map(product => ({
      ...product,
      price_vnd: Number(product.price_vnd),
      price_krw: Number(product.price_krw),
      currency_rate: Number(product.currency_rate),
      view_count: Number(product.view_count),
      like_count: Number(product.like_count),
      product_images: product.product_images ? JSON.parse(product.product_images) : []
    }));

    // 응답 데이터 구성
    const response = {
      success: true,
      data: {
        category: category,
        category_id: categoryId,
        products: processedProducts, // 가공된 데이터 사용
        pagination: {
          page: Number(page),
          limit: Number(pageSize),
          total: Number(total),
          totalPages: Math.ceil(total / pageSize)
        }
      }
    };

    res.json(response);

  } catch (error) {
    next(createError(500, '카테고리별 상품 조회 중 오류가 발생했습니다.', error));
  }
};

// 한국→베트남 상품 전체 목록 조회
const getKrVnProducts = async (req, res, next) => {
  try {
    const {
      page = 1,
      limit = 20,
      category,
      is_travel_essential,
      is_gift_recommended,
      sort = 'created_desc'
    } = req.query;

    const offset = (page - 1) * limit;
    const pageSize = Math.min(parseInt(limit), 100);

    let query = `
      SELECT 
        p.product_id,
        p.name_kr,
        p.name_vn,
        p.description_kr,
        p.description_vn,
        p.price_krw,
        p.coupang_product_id,
        p.coupang_product_url,
        p.coupang_commission_rate,
        p.product_images,
        p.image_url,
        p.is_travel_essential,
        p.is_gift_recommended,
        p.status,
        p.view_count,
        p.like_count,
        p.created_at,
        p.updated_at,
        c.name_kr as category_name_kr,
        c.name_vn as category_name_vn
      FROM products_kr_vn p
      LEFT JOIN categories c ON p.category_id = c.category_id
      WHERE p.status = 'active'
    `;

    const queryParams = [];

    if (category) {
      query += ' AND p.category_id = ?';
      queryParams.push(category);
    }

    if (is_travel_essential === 'true') {
      query += ' AND p.is_travel_essential = 1';
    }

    if (is_gift_recommended === 'true') {
      query += ' AND p.is_gift_recommended = 1';
    }

    const sortMap = {
      'price_asc': 'ORDER BY p.price_krw ASC',
      'price_desc': 'ORDER BY p.price_krw DESC',
      'created_desc': 'ORDER BY p.created_at DESC',
      'view_desc': 'ORDER BY p.view_count DESC',
      'like_desc': 'ORDER BY p.like_count DESC'
    };

    query += ` ${sortMap[sort] || sortMap['created_desc']}`;

    const countQuery = query.replace(/SELECT.*FROM/, 'SELECT COUNT(*) as total FROM');
    const countResult = await executeQuery(countQuery, queryParams);
    const total = countResult[0].total;

    query += ' LIMIT ? OFFSET ?';
    queryParams.push(pageSize, offset);

    const products = await executeQuery(query, queryParams);

    const response = {
      success: true,
      data: {
        products: products.map(product => ({
          ...product,
          product_images: product.product_images ? JSON.parse(product.product_images) : []
        })),
        pagination: {
          page: parseInt(page),
          limit: pageSize,
          total,
          totalPages: Math.ceil(total / pageSize)
        }
      }
    };

    res.json(response);

  } catch (error) {
    next(createError(500, '상품 목록 조회 중 오류가 발생했습니다.', error));
  }
};

// 베트남→한국 상품 검색
const searchVnKrProducts = async (req, res, next) => {
  try {
    const { q, page = 1, limit = 20 } = req.query;
    
    if (!q) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'MISSING_QUERY',
          message: '검색어를 입력해주세요.'
        }
      });
    }

    const offset = (page - 1) * limit;
    const pageSize = Math.min(parseInt(limit), 100);

    const query = `
      SELECT 
        p.product_id,
        p.name_kr,
        p.name_vn,
        p.description_kr,
        p.description_vn,
        p.price_vnd,
        p.price_krw,
        p.location,
        p.store_name,
        p.status,
        p.view_count,
        p.like_count,
        p.created_at,
        c.name_kr as category_name_kr,
        c.name_vn as category_name_vn
      FROM products_vn_kr p
      LEFT JOIN categories c ON p.category_id = c.category_id
      WHERE p.status = 'approved'
        AND (
          MATCH(p.name_kr, p.name_vn, p.description_kr, p.description_vn) 
          AGAINST(? IN BOOLEAN MODE)
          OR p.name_kr LIKE ?
          OR p.name_vn LIKE ?
          OR p.description_kr LIKE ?
          OR p.description_vn LIKE ?
        )
      ORDER BY p.created_at DESC
      LIMIT ? OFFSET ?
    `;

    const searchTerm = `%${q}%`;
    const queryParams = [q, searchTerm, searchTerm, searchTerm, searchTerm, pageSize, offset];

    const products = await executeQuery(query, queryParams);

    // 검색 로그 기록
    await executeQuery(
      'INSERT INTO search_logs (search_query, search_type, result_count, ip_address) VALUES (?, ?, ?, ?)',
      [q, 'vn_kr', products.length, req.ip]
    );

    res.json({
      success: true,
      data: {
        products,
        searchQuery: q,
        resultCount: products.length
      }
    });

  } catch (error) {
    next(createError(500, '상품 검색 중 오류가 발생했습니다.', error));
  }
};

// 한국→베트남 상품 검색
const searchKrVnProducts = async (req, res, next) => {
  try {
    const { q, page = 1, limit = 20 } = req.query;
    
    if (!q) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'MISSING_QUERY',
          message: '검색어를 입력해주세요.'
        }
      });
    }

    const offset = (page - 1) * limit;
    const pageSize = Math.min(parseInt(limit), 100);

    const query = `
      SELECT 
        p.product_id,
        p.name_kr,
        p.name_vn,
        p.description_kr,
        p.description_vn,
        p.price_krw,
        p.coupang_product_url,
        p.is_travel_essential,
        p.is_gift_recommended,
        p.view_count,
        p.like_count,
        p.created_at,
        c.name_kr as category_name_kr,
        c.name_vn as category_name_vn
      FROM products_kr_vn p
      LEFT JOIN categories c ON p.category_id = c.category_id
      WHERE p.status = 'active'
        AND (
          MATCH(p.name_kr, p.name_vn, p.description_kr, p.description_vn) 
          AGAINST(? IN BOOLEAN MODE)
          OR p.name_kr LIKE ?
          OR p.name_vn LIKE ?
          OR p.description_kr LIKE ?
          OR p.description_vn LIKE ?
        )
      ORDER BY p.created_at DESC
      LIMIT ? OFFSET ?
    `;

    const searchTerm = `%${q}%`;
    const queryParams = [q, searchTerm, searchTerm, searchTerm, searchTerm, pageSize, offset];

    const products = await executeQuery(query, queryParams);

    // 검색 로그 기록
    await executeQuery(
      'INSERT INTO search_logs (search_query, search_type, result_count, ip_address) VALUES (?, ?, ?, ?)',
      [q, 'kr_vn', products.length, req.ip]
    );

    res.json({
      success: true,
      data: {
        products,
        searchQuery: q,
        resultCount: products.length
      }
    });

  } catch (error) {
    next(createError(500, '상품 검색 중 오류가 발생했습니다.', error));
  }
};

// 베트남→한국 상품 상세 조회
const getVnKrProductById = async (req, res, next) => {
  try {
    const { id } = req.params;

    const query = `
      SELECT 
        p.*,
        c.name_kr as category_name_kr,
        c.name_vn as category_name_vn,
        u.username as user_name
      FROM products_vn_kr p
      LEFT JOIN categories c ON p.category_id = c.category_id
      LEFT JOIN users u ON p.user_id = u.user_id
      WHERE p.product_id = ? AND p.status = 'approved'
    `;

    const products = await executeQuery(query, [id]);

    if (products.length === 0) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'PRODUCT_NOT_FOUND',
          message: '상품을 찾을 수 없습니다.'
        }
      });
    }

    const product = products[0];
    product.product_images = product.product_images ? JSON.parse(product.product_images) : [];

    // 조회수 증가
    await executeQuery(
      'UPDATE products_vn_kr SET view_count = view_count + 1 WHERE product_id = ?',
      [id]
    );

    // 조회 로그 기록
    await executeQuery(
      'INSERT INTO view_logs (product_id, product_type, ip_address, user_agent) VALUES (?, ?, ?, ?)',
      [id, 'vn_kr', req.ip, req.get('User-Agent')]
    );

    res.json({
      success: true,
      data: { product }
    });

  } catch (error) {
    next(createError(500, '상품 상세 조회 중 오류가 발생했습니다.', error));
  }
};

// 한국→베트남 상품 상세 조회
const getKrVnProductById = async (req, res, next) => {
  try {
    const { id } = req.params;

    const query = `
      SELECT 
        p.*,
        c.name_kr as category_name_kr,
        c.name_vn as category_name_vn
      FROM products_kr_vn p
      LEFT JOIN categories c ON p.category_id = c.category_id
      WHERE p.product_id = ? AND p.status = 'active'
    `;

    const products = await executeQuery(query, [id]);

    if (products.length === 0) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'PRODUCT_NOT_FOUND',
          message: '상품을 찾을 수 없습니다.'
        }
      });
    }

    const product = products[0];
    product.product_images = product.product_images ? JSON.parse(product.product_images) : [];

    // 조회수 증가
    await executeQuery(
      'UPDATE products_kr_vn SET view_count = view_count + 1 WHERE product_id = ?',
      [id]
    );

    // 조회 로그 기록
    await executeQuery(
      'INSERT INTO view_logs (product_id, product_type, ip_address, user_agent) VALUES (?, ?, ?, ?)',
      [id, 'kr_vn', req.ip, req.get('User-Agent')]
    );

    res.json({
      success: true,
      data: { product }
    });

  } catch (error) {
    next(createError(500, '상품 상세 조회 중 오류가 발생했습니다.', error));
  }
};

// 상품 옵션 조회
const getProductOptions = async (req, res, next) => {
  try {
    const { id, type } = req.params;

    const tableName = type === 'vn-kr' ? 'products_vn_kr' : 'products_kr_vn';
    const productType = type === 'vn-kr' ? 'vn_kr' : 'kr_vn';

    const query = `
      SELECT 
        po.option_id,
        po.option_name,
        po.option_value,
        po.price_adjustment,
        po.stock_quantity,
        po.is_active
      FROM product_options po
      WHERE po.product_id = ? AND po.product_type = ? AND po.is_active = 1
      ORDER BY po.option_name, po.option_value
    `;

    const options = await executeQuery(query, [id, productType]);

    res.json({
      success: true,
      data: { options }
    });

  } catch (error) {
    next(createError(500, '상품 옵션 조회 중 오류가 발생했습니다.', error));
  }
};

// 여행 필수품 목록 조회
const getTravelEssentials = async (req, res, next) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const offset = (page - 1) * limit;
    const pageSize = Math.min(parseInt(limit), 100);

    const query = `
      SELECT 
        p.product_id,
        p.name_kr,
        p.name_vn,
        p.description_kr,
        p.description_vn,
        p.price_krw,
        p.coupang_product_url,
        p.product_images,
        p.view_count,
        p.like_count,
        p.created_at,
        c.name_kr as category_name_kr,
        c.name_vn as category_name_vn
      FROM products_kr_vn p
      LEFT JOIN categories c ON p.category_id = c.category_id
      WHERE p.status = 'active' AND p.is_travel_essential = 1
      ORDER BY p.created_at DESC
      LIMIT ? OFFSET ?
    `;

    const products = await executeQuery(query, [pageSize, offset]);

    res.json({
      success: true,
      data: {
        products: products.map(product => ({
          ...product,
          product_images: product.product_images ? JSON.parse(product.product_images) : []
        }))
      }
    });

  } catch (error) {
    next(createError(500, '여행 필수품 목록 조회 중 오류가 발생했습니다.', error));
  }
};

// 선물 추천 목록 조회
const getGiftRecommendations = async (req, res, next) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const offset = (page - 1) * limit;
    const pageSize = Math.min(parseInt(limit), 100);

    const query = `
      SELECT 
        p.product_id,
        p.name_kr,
        p.name_vn,
        p.description_kr,
        p.description_vn,
        p.price_krw,
        p.coupang_product_url,
        p.product_images,
        p.view_count,
        p.like_count,
        p.created_at,
        c.name_kr as category_name_kr,
        c.name_vn as category_name_vn
      FROM products_kr_vn p
      LEFT JOIN categories c ON p.category_id = c.category_id
      WHERE p.status = 'active' AND p.is_gift_recommended = 1
      ORDER BY p.created_at DESC
      LIMIT ? OFFSET ?
    `;

    const products = await executeQuery(query, [pageSize, offset]);

    res.json({
      success: true,
      data: {
        products: products.map(product => ({
          ...product,
          product_images: product.product_images ? JSON.parse(product.product_images) : []
        }))
      }
    });

  } catch (error) {
    next(createError(500, '선물 추천 목록 조회 중 오류가 발생했습니다.', error));
  }
};

// 베트남→한국 상품 등록
const createVnKrProduct = async (req, res, next) => {
  try {
    const userId = req.user?.user_id || null;
    const {
      name,           // 프론트엔드에서 보내는 상품명
      desc,           // 프론트엔드에서 보내는 상품 설명
      priceKrw,       // 프론트엔드에서 보내는 KRW 가격
      priceVnd,       // 프론트엔드에서 보내는 VND 가격
      category,       // 프론트엔드에서 보내는 카테고리
      purchaseDate,   // 프론트엔드에서 보내는 구매일자
      purchaseLocation, // 프론트엔드에서 보내는 구매장소
      password,       // 프론트엔드에서 보내는 비밀번호
      category_id,
      name_kr,
      name_vn,
      description_kr,
      description_vn,
      price_vnd,
      location,
      store_name,
      store_address,
      store_phone,
      store_website,
      product_images,
      options,
      anonymous_name,
      anonymous_email
    } = req.body;

    // 업로드된 이미지 파일 처리
    let productImages = null;
    if (req.file) {
      // 사용자가 이미지를 업로드한 경우
      productImages = JSON.stringify([{
        filename: req.file.filename,
        originalname: req.file.originalname,
        path: `/uploads/${req.file.filename}`,
        mimetype: req.file.mimetype,
        size: req.file.size
      }]);
    } else {
      // 사용자가 이미지를 업로드하지 않은 경우 기본 이미지 설정
      productImages = JSON.stringify([{
        filename: 'no-images.jpg',
        originalname: 'no-images.jpg',
        path: '/assets/no-images.jpg',
        mimetype: 'image/jpeg',
        size: 0,
        isDefault: true,
        width: 400,
        height: 300,
        description: '기본 상품 이미지'
      }]);
      
      console.log('기본 이미지 설정됨');
    }

    // 환율 정보 조회 (exchangeRateService 사용)
    const exchangeRateService = require('../services/exchangeRateService');
    const exchangeRates = await exchangeRateService.getCurrentRates('VND', 'KRW');
    const currencyRate = exchangeRates.length > 0 ? exchangeRates[0].rate : null;
    
    console.log('💱 상품등록 환율 조회:', {
      from: 'VND',
      to: 'KRW',
      rate: currencyRate,
      source: exchangeRates.length > 0 ? exchangeRates[0].source : '기본값'
    });
    
    // 환율이 없으면 에러 반환
    if (!currencyRate) {
      return res.status(400).json({
        success: false,
        message: '환율 정보를 찾을 수 없습니다. 잠시 후 다시 시도해주세요.'
      });
    }

    // 프론트엔드 데이터를 백엔드 형식으로 변환
    const finalNameKr = name || name_kr || '';
    const finalNameVn = name || name_vn || '';
    const finalDescKr = desc || description_kr || '';
    const finalDescVn = desc || description_vn || '';
    const finalPriceVnd = parseFloat(priceVnd) || parseFloat(price_vnd) || 0;
    const finalLocation = purchaseLocation || location || '';
    const finalCategoryId = getCategoryId(category) || category_id || 1; // 기본값 1
    
    // 환율 계산 (항상 최신 환율 적용)
    let finalPriceKrw = 0;
    if (priceVnd) {
      // VND 가격이 있으면 항상 최신 환율로 계산
      finalPriceKrw = finalPriceVnd * currencyRate;
      console.log('💱 VND→KRW 환율 변환 (최신 환율 적용):', `${finalPriceVnd} VND × ${currencyRate} = ${finalPriceKrw} KRW`);
    } else if (priceKrw) {
      // VND 가격이 없고 KRW 가격만 있는 경우
      finalPriceKrw = parseFloat(priceKrw);
      console.log('💱 KRW 가격 직접 입력 (VND 없음):', finalPriceKrw);
    }
    
    // 익명 사용자 정보 처리
    let finalStoreName = store_name || `익명 사용자 (${purchaseDate || '날짜 미상'})`;
    let finalStorePhone = store_phone || password || '비밀번호로 식별';
    
    // 디버깅을 위한 로그
    console.log('받은 데이터:', {
      name, desc, priceKrw, priceVnd, category, purchaseDate, purchaseLocation, password,
      name_kr, name_vn, description_kr, description_vn, price_vnd, location, category_id
    });
    console.log('변환된 데이터:', {
      finalNameKr, finalNameVn, finalDescKr, finalDescVn, finalPriceVnd, finalLocation, finalCategoryId,
      finalPriceKrw, finalStoreName, finalStorePhone
    });

    // 상품 등록
    const insertQuery = `
      INSERT INTO products_vn_kr (
        category_id, user_id, name_kr, name_vn, description_kr, description_vn,
        price_vnd, price_krw, currency_rate, location, store_name, store_address,
        store_phone, store_website, product_images, status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending')
    `;

    // product_images가 이미 설정되지 않았다면 기존 로직 사용
    if (!productImages && product_images) {
      productImages = JSON.stringify(product_images);
    }
    
    // 모든 파라미터를 명시적으로 null 처리
    const params = [
      finalCategoryId || null,
      userId || null,
      finalNameKr || null,
      finalNameVn || null,
      finalDescKr || null,
      finalDescVn || null,
      finalPriceVnd || null,
      finalPriceKrw || null,
      currencyRate || null,
      finalLocation || null,
      finalStoreName || null,
      store_address || null,
      finalStorePhone || null,
      store_website || null,
      productImages || null
    ];
    
    console.log('SQL 파라미터:', params);
    
    const result = await executeQuery(insertQuery, params);

    const productId = result.insertId;

    // 옵션 등록
    if (options && options.length > 0) {
      for (const option of options) {
        await executeQuery(`
          INSERT INTO product_options (
            product_id, product_type, option_name, option_value, price_adjustment, stock_quantity
          ) VALUES (?, 'vn_kr', ?, ?, ?, ?)
        `, [productId, option.option_name, option.option_value, option.price_adjustment || 0, option.stock_quantity || 0]);
      }
    }

    res.status(201).json({
      success: true,
      message: '상품이 성공적으로 등록되었습니다. 관리자 승인 후 공개됩니다.',
      data: { 
        product_id: productId,
        image_info: req.file ? {
          filename: req.file.filename,
          size: req.file.size,
          compressionRatio: req.file.compressionRatio
        } : {
          isDefault: true,
          message: '기본 이미지가 설정되었습니다.'
        }
      }
    });

  } catch (error) {
    next(createError(500, '상품 등록 중 오류가 발생했습니다.', error));
  }
};

// 한국→베트남 상품 등록 (관리자만)
const createKrVnProduct = async (req, res, next) => {
  try {
    const adminUserId = req.user.user_id;
    const {
      category_id,
      name_kr,
      name_vn,
      description_kr,
      description_vn,
      price_krw,
      coupang_product_id,
      coupang_product_url,
      coupang_commission_rate,
      product_images,
      is_travel_essential,
      is_gift_recommended,
      options
    } = req.body;

    // 업로드된 이미지 파일 처리
    let imageUrl = null;
    if (req.file) {
      imageUrl = `/uploads/${req.file.filename}`;
    }

    const insertQuery = `
      INSERT INTO products_kr_vn (
        category_id, admin_user_id, name_kr, name_vn, description_kr, description_vn,
        price_krw, coupang_product_id, coupang_product_url, coupang_commission_rate,
        product_images, image_url, is_travel_essential, is_gift_recommended, status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'active')
    `;

    const productImages = product_images ? JSON.stringify(product_images) : null;
    
    const result = await executeQuery(insertQuery, [
      category_id, adminUserId, name_kr, name_vn, description_kr, description_vn,
      price_krw, coupang_product_id, coupang_product_url, coupang_commission_rate,
      productImages, imageUrl, is_travel_essential || false, is_gift_recommended || false
    ]);

    const productId = result.insertId;

    // 옵션 등록
    if (options && options.length > 0) {
      for (const option of options) {
        await executeQuery(`
          INSERT INTO product_options (
            product_id, product_type, option_name, option_value, price_adjustment, stock_quantity
          ) VALUES (?, 'kr_vn', ?, ?, ?, ?)
        `, [productId, option.option_name, option.option_value, option.price_adjustment || 0, option.stock_quantity || 0]);
      }
    }

    res.status(201).json({
      success: true,
      message: '상품이 성공적으로 등록되었습니다.',
      data: { product_id: productId }
    });

  } catch (error) {
    next(createError(500, '상품 등록 중 오류가 발생했습니다.', error));
  }
};

// 상품 좋아요 토글
// 익명 사용자를 위한 상품 좋아요 증가 (로그인 사용자용 토글 기능과 별도)
const incrementProductLike = async (req, res, next) => {
  try {
    const { type, id } = req.params;
    const productType = type === 'vn-kr' ? 'vn_kr' : 'kr_vn';
    
    // 상품 존재 여부 확인
    const tableName = type === 'vn-kr' ? 'products_vn_kr' : 'products_kr_vn';
    const product = await executeQuery(
      `SELECT product_id FROM ${tableName} WHERE product_id = ?`,
      [id]
    );

    if (product.length === 0) {
      return res.status(404).json({
        success: false,
        message: '상품을 찾을 수 없습니다.'
      });
    }

    // product_likes 테이블에서 좋아요 수 증가 (INSERT ... ON DUPLICATE KEY UPDATE)
    await executeQuery(`
      INSERT INTO product_likes (product_id, product_type, like_count) 
      VALUES (?, ?, 1)
      ON DUPLICATE KEY UPDATE 
        like_count = like_count + 1,
        updated_at = CURRENT_TIMESTAMP
    `, [id, productType]);

    // 상품 테이블의 좋아요 수도 동기화
    await executeQuery(
      `UPDATE ${tableName} SET like_count = like_count + 1 WHERE product_id = ?`,
      [id]
    );

    // 현재 좋아요 수 조회
    const likeResult = await executeQuery(
      'SELECT like_count FROM product_likes WHERE product_id = ? AND product_type = ?',
      [id, productType]
    );

    res.json({
      success: true,
      message: '좋아요가 추가되었습니다.',
      data: { 
        like_count: likeResult[0]?.like_count || 1,
        product_id: id,
        product_type: productType
      }
    });

  } catch (error) {
    next(createError(500, '좋아요 처리 중 오류가 발생했습니다.', error));
  }
};

// 로그인 사용자를 위한 상품 좋아요 토글 (기존 기능 유지)
const toggleProductLike = async (req, res, next) => {
  try {
    const userId = req.user?.user_id || null;
    const { type, id } = req.params;
    const productType = type === 'vn-kr' ? 'vn_kr' : 'kr_vn';
    
    // 로그인 사용자만 사용 가능
    if (!userId) {
      return res.status(401).json({
        success: false,
        message: '좋아요 기능은 로그인이 필요합니다.'
      });
    }

    // 기존 좋아요 확인
    const existingLike = await executeQuery(
      'SELECT like_id FROM likes WHERE user_id = ? AND product_id = ? AND product_type = ?',
      [userId, id, productType]
    );

    if (existingLike.length > 0) {
      // 좋아요 취소
      await executeQuery(
        'DELETE FROM likes WHERE like_id = ?',
        [existingLike[0].like_id]
      );

      // 상품 테이블의 좋아요 수 감소
      const tableName = type === 'vn-kr' ? 'products_vn_kr' : 'products_kr_vn';
      await executeQuery(
        `UPDATE ${tableName} SET like_count = like_count - 1 WHERE product_id = ?`,
        [id]
      );

      // product_likes 테이블도 동기화
      await executeQuery(
        'UPDATE product_likes SET like_count = GREATEST(like_count - 1, 0) WHERE product_id = ? AND product_type = ?',
        [id, productType]
      );

      res.json({
        success: true,
        message: '좋아요가 취소되었습니다.',
        data: { liked: false }
      });
    } else {
      // 좋아요 추가
      await executeQuery(
        'INSERT INTO likes (user_id, product_id, product_type) VALUES (?, ?, ?)',
        [userId, id, productType]
      );

      // 상품 테이블의 좋아요 수 증가
      const tableName = type === 'vn-kr' ? 'products_vn_kr' : 'products_kr_vn';
      await executeQuery(
        `UPDATE ${tableName} SET like_count = like_count + 1 WHERE product_id = ?`,
        [id]
      );

      // product_likes 테이블도 동기화
      await executeQuery(`
        INSERT INTO product_likes (product_id, product_type, like_count) 
        VALUES (?, ?, 1)
        ON DUPLICATE KEY UPDATE 
          like_count = like_count + 1,
          updated_at = CURRENT_TIMESTAMP
      `, [id, productType]);

      res.json({
        success: true,
        message: '좋아요가 추가되었습니다.',
        data: { liked: true }
      });
    }

  } catch (error) {
    next(createError(500, '좋아요 처리 중 오류가 발생했습니다.', error));
  }
};

// 인기 상품 목록 조회 (좋아요 순)
const getPopularProducts = async (req, res, next) => {
  try {
    const {
      page = 1,
      limit = 20,
      type = 'vn-kr', // vn-kr 또는 kr-vn
      category
    } = req.query;

    const productType = type === 'vn-kr' ? 'vn_kr' : 'kr_vn';
    const tableName = type === 'vn-kr' ? 'products_vn_kr' : 'products_kr_vn';
    
    // 페이지네이션 계산
    const offset = (page - 1) * limit;
    const pageSize = Math.min(parseInt(limit), 100);

    // 기본 쿼리 구성
    let query = `
      SELECT 
        p.product_id,
        p.name_kr,
        p.name_vn,
        p.description_kr,
        p.description_vn,
        p.price_vnd,
        p.price_krw,
        p.currency_rate,
        p.location,
        p.store_name,
        p.store_address,
        p.store_phone,
        p.store_website,
        p.product_images,
        p.image_url,
        p.status,
        p.view_count,
        p.like_count,
        p.created_at,
        p.updated_at,
        c.name_kr as category_name_kr,
        c.name_vn as category_name_vn,
        u.username as user_name,
        COALESCE(pl.like_count, 0) as total_likes
      FROM ${tableName} p
      LEFT JOIN categories c ON p.category_id = c.category_id
      LEFT JOIN users u ON p.user_id = u.user_id
      LEFT JOIN product_likes pl ON p.product_id = pl.product_id AND pl.product_type = ?
      WHERE p.status = 'approved'
    `;

    const queryParams = [productType];

    // 카테고리 필터링
    if (category) {
      query += ' AND p.category_id = ?';
      queryParams.push(category);
    }

    // 좋아요 순으로 정렬
    query += ' ORDER BY total_likes DESC, p.like_count DESC, p.view_count DESC';

    // 전체 개수 조회
    const countQuery = query.replace(/SELECT.*FROM/, 'SELECT COUNT(*) as total FROM');
    const countResult = await executeQuery(countQuery, queryParams);
    const total = countResult[0].total;

    // 페이지네이션 적용
    query += ' LIMIT ? OFFSET ?';
    queryParams.push(pageSize, offset);

    // 데이터 조회
    const products = await executeQuery(query, queryParams);

    res.json({
      success: true,
      data: {
        products,
        pagination: {
          current_page: parseInt(page),
          total_pages: Math.ceil(total / pageSize),
          total_items: total,
          items_per_page: pageSize
        }
      }
    });

  } catch (error) {
    next(createError(500, '인기 상품 조회 중 오류가 발생했습니다.', error));
  }
};

// 상품 좋아요 수 조회
const getProductLikes = async (req, res, next) => {
  try {
    const { type, id } = req.params;
    const productType = type === 'vn-kr' ? 'vn_kr' : 'kr_vn';

    // product_likes 테이블에서 좋아요 수 조회
    const query = `
      SELECT COALESCE(like_count, 0) as like_count
      FROM product_likes
      WHERE product_id = ? AND product_type = ?
    `;

    const result = await executeQuery(query, [id, productType]);

    res.json({
      success: true,
      data: { like_count: result[0]?.like_count || 0 }
    });

  } catch (error) {
    next(createError(500, '좋아요 수 조회 중 오류가 발생했습니다.', error));
  }
};

// 베트남→한국 상품 수정
const updateVnKrProduct = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user?.user_id || null;
    const {
      category_id,
      name_kr,
      name_vn,
      description_kr,
      description_vn,
      price_vnd,
      location,
      store_name,
      store_address,
      store_phone,
      store_website,
      product_images,
      options,
      anonymous_name,
      anonymous_email
    } = req.body;

    // 상품 존재 여부 및 권한 확인
    const productQuery = `
      SELECT user_id, status FROM products_vn_kr WHERE product_id = ?
    `;
    const product = await executeQuery(productQuery, [id]);
    
    if (product.length === 0) {
      return res.status(404).json({
        success: false,
        message: '상품을 찾을 수 없습니다.'
      });
    }

    // 권한 확인 (본인 상품이거나 관리자인 경우만 수정 가능)
    if (product[0].user_id !== userId && !req.user?.is_admin) {
      return res.status(403).json({
        success: false,
        message: '상품을 수정할 권한이 없습니다.'
      });
    }

    // 환율 정보 조회 (exchangeRateService 사용)
    const exchangeRateService = require('../services/exchangeRateService');
    const exchangeRates = await exchangeRateService.getCurrentRates('VND', 'KRW');
    const currencyRate = exchangeRates.length > 0 ? exchangeRates[0].rate : null;
    
    console.log('💱 상품수정 환율 조회:', {
      from: 'VND',
      to: 'KRW',
      rate: currencyRate,
      source: exchangeRates.length > 0 ? exchangeRates[0].source : '기본값'
    });
    
    // 환율이 없으면 에러 반환
    if (!currencyRate) {
      return res.status(400).json({
        success: false,
        message: '환율 정보를 찾을 수 없습니다. 잠시 후 다시 시도해주세요.'
      });
    }
    
    // 환율 계산 (항상 최신 환율 적용)
    let priceKrw = 0;
    if (price_vnd) {
      // VND 가격이 있으면 항상 최신 환율로 계산
      priceKrw = price_vnd * currencyRate;
      console.log('💱 상품수정: VND→KRW 환율 변환 (최신 환율 적용):', `${price_vnd} VND × ${currencyRate} = ${priceKrw} KRW`);
    } else if (req.body.price_krw) {
      // VND 가격이 없고 KRW 가격만 있는 경우
      priceKrw = parseFloat(req.body.price_krw);
      console.log('💱 상품수정: KRW 가격 직접 입력 (VND 없음):', priceKrw);
    }

    // 익명 사용자 정보 처리
    let finalStoreName = store_name;
    let finalStorePhone = store_phone;
    
    if (!userId && anonymous_name) {
      finalStoreName = `익명 사용자: ${anonymous_name}`;
    }
    
    if (!userId && anonymous_email) {
      finalStorePhone = `이메일: ${anonymous_email}`;
    }

    // 업로드된 이미지 파일 처리
    let imageUrl = null;
    if (req.file) {
      imageUrl = `/uploads/${req.file.filename}`;
    }

    // 기존 이미지 URL 유지 (새 이미지가 업로드되지 않은 경우)
    if (!imageUrl) {
      const currentProduct = await executeQuery(
        'SELECT image_url FROM products_vn_kr WHERE product_id = ?',
        [id]
      );
      imageUrl = currentProduct[0]?.image_url;
    }

    // 상품 정보 업데이트
    const updateQuery = `
      UPDATE products_vn_kr SET
        category_id = ?, name_kr = ?, name_vn = ?, description_kr = ?, description_vn = ?,
        price_vnd = ?, price_krw = ?, currency_rate = ?, location = ?, store_name = ?,
        store_address = ?, store_phone = ?, store_website = ?, product_images = ?, image_url = ?,
        updated_at = CURRENT_TIMESTAMP
      WHERE product_id = ?
    `;

    const productImages = product_images ? JSON.stringify(product_images) : null;
    
    await executeQuery(updateQuery, [
      category_id, name_kr, name_vn, description_kr, description_vn,
      price_vnd, priceKrw, currencyRate, location, finalStoreName,
      store_address, finalStorePhone, store_website, productImages, imageUrl, id
    ]);

    // 옵션 업데이트 (기존 옵션 삭제 후 새로 등록)
    if (options !== undefined) {
      await executeQuery(
        'DELETE FROM product_options WHERE product_id = ? AND product_type = ?',
        [id, 'vn_kr']
      );

      if (options && options.length > 0) {
        for (const option of options) {
          await executeQuery(`
            INSERT INTO product_options (
              product_id, product_type, option_name, option_value, price_adjustment, stock_quantity
            ) VALUES (?, 'vn_kr', ?, ?, ?, ?)
          `, [id, option.option_name, option.option_value, option.price_adjustment || 0, option.stock_quantity || 0]);
        }
      }
    }

    res.json({
      success: true,
      message: '상품이 성공적으로 수정되었습니다.',
      data: { product_id: id }
    });

  } catch (error) {
    next(createError(500, '상품 수정 중 오류가 발생했습니다.', error));
  }
};

const deleteVnKrProduct = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user?.user_id || null;

    // 상품 존재 여부 확인
    const productQuery = `
      SELECT user_id, image_url FROM products_vn_kr WHERE product_id = ?
    `;
    const [product] = await executeQuery(productQuery, [id]);
    
    if (!product) {
      return res.status(404).json({
        success: false,
        message: '상품을 찾을 수 없습니다.'
      });
    }

    // 권한 확인 (익명 사용자는 본인이 등록한 상품만 삭제 가능)
    if (userId && product.user_id !== userId) {
      return res.status(403).json({
        success: false,
        message: '본인이 등록한 상품만 삭제할 수 있습니다.'
      });
    }

    // 트랜잭션으로 상품과 관련 데이터 삭제
    await executeTransaction(async (connection) => {
      // 1. 상품 옵션 삭제
      await connection.execute(
        'DELETE FROM product_options WHERE product_id = ? AND product_type = ?',
        [id, 'vn_kr']
      );

      // 2. 좋아요 데이터 삭제
      await connection.execute(
        'DELETE FROM likes WHERE product_id = ? AND product_type = ?',
        [id, 'vn_kr']
      );

      // 3. product_likes 테이블에서 삭제
      await connection.execute(
        'DELETE FROM product_likes WHERE product_id = ? AND product_type = ?',
        [id, 'vn_kr']
      );

      // 4. 신고 데이터 삭제
      await connection.execute(
        'DELETE FROM reports WHERE product_id = ? AND product_type = ?',
        [id, 'vn_kr']
      );

      // 5. 조회 로그 삭제
      await connection.execute(
        'DELETE FROM view_logs WHERE product_id = ? AND product_type = ?',
        [id, 'vn_kr']
      );

      // 6. 상품 삭제
      await connection.execute(
        'DELETE FROM products_vn_kr WHERE product_id = ?',
        [id]
      );
    });

    // 이미지 파일 삭제 (있는 경우) - Node.js 환경에서만 실행
    if (product.image_url && typeof require !== 'undefined') {
      try {
        const fs = require('fs');
        const path = require('path');
        const imagePath = path.join(__dirname, '..', product.image_url);
        
        if (fs.existsSync(imagePath)) {
          fs.unlinkSync(imagePath);
        }
      } catch (error) {
        console.error('이미지 파일 삭제 실패:', error);
        // 이미지 삭제 실패는 상품 삭제를 막지 않음
      }
    }

    res.json({
      success: true,
      message: '상품이 성공적으로 삭제되었습니다.',
      data: { product_id: id }
    });

  } catch (error) {
    next(createError(500, '상품 삭제 중 오류가 발생했습니다.', error));
  }
};

const updateKrVnProduct = async (req, res, next) => {
  try {
    const { id } = req.params;
    const adminUserId = req.user.user_id;
    const {
      category_id,
      name_kr,
      name_vn,
      description_kr,
      description_vn,
      price_krw,
      coupang_product_id,
      coupang_product_url,
      coupang_commission_rate,
      product_images,
      is_travel_essential,
      is_gift_recommended,
      options
    } = req.body;

    // 상품 존재 여부 확인
    const productQuery = `
      SELECT admin_user_id FROM products_kr_vn WHERE product_id = ?
    `;
    const product = await executeQuery(productQuery, [id]);
    
    if (product.length === 0) {
      return res.status(404).json({
        success: false,
        message: '상품을 찾을 수 없습니다.'
      });
    }

    // 업로드된 이미지 파일 처리
    let imageUrl = null;
    if (req.file) {
      imageUrl = `/uploads/${req.file.filename}`;
    }

    // 기존 이미지 URL 유지 (새 이미지가 업로드되지 않은 경우)
    if (!imageUrl) {
      const currentProduct = await executeQuery(
        'SELECT image_url FROM products_kr_vn WHERE product_id = ?',
        [id]
      );
      imageUrl = currentProduct[0]?.image_url;
    }

    // 상품 정보 업데이트
    const updateQuery = `
      UPDATE products_kr_vn SET
        category_id = ?, name_kr = ?, name_vn = ?, description_kr = ?, description_vn = ?,
        price_krw = ?, coupang_product_id = ?, coupang_product_url = ?, coupang_commission_rate = ?,
        product_images = ?, image_url = ?, is_travel_essential = ?, is_gift_recommended = ?,
        updated_at = CURRENT_TIMESTAMP
      WHERE product_id = ?
    `;

    const productImages = product_images ? JSON.stringify(product_images) : null;
    
    await executeQuery(updateQuery, [
      category_id, name_kr, name_vn, description_kr, description_vn,
      price_krw, coupang_product_id, coupang_product_url, coupang_commission_rate,
      productImages, imageUrl, is_travel_essential || false, is_gift_recommended || false, id
    ]);

    // 옵션 업데이트 (기존 옵션 삭제 후 새로 등록)
    if (options !== undefined) {
      await executeQuery(
        'DELETE FROM product_options WHERE product_id = ? AND product_type = ?',
        [id, 'kr_vn']
      );

      if (options && options.length > 0) {
        for (const option of options) {
          await executeQuery(`
            INSERT INTO product_options (
              product_id, product_type, option_name, option_value, price_adjustment, stock_quantity
            ) VALUES (?, 'kr_vn', ?, ?, ?, ?)
          `, [id, option.option_name, option.option_value, option.price_adjustment || 0, option.stock_quantity || 0]);
        }
      }
    }

    res.json({
      success: true,
      message: '상품이 성공적으로 수정되었습니다.',
      data: { product_id: id }
    });

  } catch (error) {
    next(createError(500, '상품 수정 중 오류가 발생했습니다.', error));
  }
};

const deleteKrVnProduct = async (req, res, next) => {
  try {
    const { id } = req.params;
    const adminUserId = req.user.user_id;

    // 상품 존재 여부 확인
    const productQuery = `
      SELECT admin_user_id, image_url FROM products_kr_vn WHERE product_id = ?
    `;
    const [product] = await executeQuery(productQuery, [id]);
    
    if (!product) {
      return res.status(404).json({
        success: false,
        message: '상품을 찾을 수 없습니다.'
      });
    }

    // 관리자 권한 확인
    if (product.admin_user_id !== adminUserId) {
      return res.status(403).json({
        success: false,
        message: '본인이 등록한 상품만 삭제할 수 있습니다.'
      });
    }

    // 트랜잭션으로 상품과 관련 데이터 삭제
    await executeTransaction(async (connection) => {
      // 1. 상품 옵션 삭제
      await connection.execute(
        'DELETE FROM product_options WHERE product_id = ? AND product_type = ?',
        [id, 'kr_vn']
      );

      // 2. 좋아요 데이터 삭제
      await connection.execute(
        'DELETE FROM likes WHERE product_id = ? AND product_type = ?',
        [id, 'kr_vn']
      );

      // 3. product_likes 테이블에서 삭제
      await connection.execute(
        'DELETE FROM product_likes WHERE product_id = ? AND product_type = ?',
        [id, 'kr_vn']
      );

      // 4. 신고 데이터 삭제
      await connection.execute(
        'DELETE FROM reports WHERE product_id = ? AND product_type = ?',
        [id, 'kr_vn']
      );

      // 5. 조회 로그 삭제
      await connection.execute(
        'DELETE FROM view_logs WHERE product_id = ? AND product_type = ?',
        [id, 'kr_vn']
      );

      // 6. 쿠팡 수익 데이터 삭제
      await connection.execute(
        'DELETE FROM coupang_earnings WHERE product_id = ?',
        [id]
      );

      // 7. 상품 삭제
      await connection.execute(
        'DELETE FROM products_kr_vn WHERE product_id = ?',
        [id]
      );
    });

    // 이미지 파일 삭제 (있는 경우) - Node.js 환경에서만 실행
    if (product.image_url && typeof require !== 'undefined') {
      try {
        const fs = require('fs');
        const path = require('path');
        const imagePath = path.join(__dirname, '..', product.image_url);
        
        if (fs.existsSync(imagePath)) {
          fs.unlinkSync(imagePath);
        }
      } catch (error) {
        console.error('이미지 파일 삭제 실패:', error);
        // 이미지 삭제 실패는 상품 삭제를 막지 않음
      }
    }

    res.json({
      success: true,
      message: '상품이 성공적으로 삭제되었습니다.',
      data: { product_id: id }
    });

  } catch (error) {
    next(createError(500, '상품 삭제 중 오류가 발생했습니다.', error));
  }
};

const addProductOption = async (req, res, next) => {
  try {
    const { productId } = req.params;
    const { option_name, option_value, price_adjustment, stock_quantity } = req.body;
    const userId = req.user?.user_id || null;

    // 상품 타입 확인 (라우터 경로에서 추출)
    const productType = req.path.includes('vn-kr') ? 'vn_kr' : 'kr_vn';
    const tableName = productType === 'vn_kr' ? 'products_vn_kr' : 'products_kr_vn';

    // 상품 존재 여부 확인
    const productQuery = `
      SELECT ${productType === 'vn_kr' ? 'user_id' : 'admin_user_id'} as owner_id 
      FROM ${tableName} WHERE product_id = ?
    `;
    const [product] = await executeQuery(productQuery, [productId]);
    
    if (!product) {
      return res.status(404).json({
        success: false,
        message: '상품을 찾을 수 없습니다.'
      });
    }

    // 권한 확인
    if (userId && product.owner_id !== userId) {
      return res.status(403).json({
        success: false,
        message: '본인이 등록한 상품의 옵션만 추가할 수 있습니다.'
      });
    }

    // 필수 필드 검증
    if (!option_name || !option_value) {
      return res.status(400).json({
        success: false,
        message: '옵션명과 옵션값은 필수입니다.'
      });
    }

    // 중복 옵션 확인
    const existingOption = await executeQuery(
      'SELECT option_id FROM product_options WHERE product_id = ? AND product_type = ? AND option_name = ? AND option_value = ?',
      [productId, productType, option_name, option_value]
    );

    if (existingOption.length > 0) {
      return res.status(400).json({
        success: false,
        message: '이미 존재하는 옵션입니다.'
      });
    }

    // 옵션 추가
    const insertQuery = `
      INSERT INTO product_options (
        product_id, product_type, option_name, option_value, 
        price_adjustment, stock_quantity
      ) VALUES (?, ?, ?, ?, ?, ?)
    `;

    const result = await executeQuery(insertQuery, [
      productId, productType, option_name, option_value,
      price_adjustment || 0, stock_quantity || 0
    ]);

    res.status(201).json({
      success: true,
      message: '상품 옵션이 성공적으로 추가되었습니다.',
      data: {
        option_id: result.insertId,
        product_id: productId,
        option_name,
        option_value,
        price_adjustment: price_adjustment || 0,
        stock_quantity: stock_quantity || 0
      }
    });

  } catch (error) {
    next(createError(500, '상품 옵션 추가 중 오류가 발생했습니다.', error));
  }
};

const updateProductOption = async (req, res, next) => {
  try {
    const { productId, optionId } = req.params;
    const { option_name, option_value, price_adjustment, stock_quantity } = req.body;
    const userId = req.user?.user_id || null;

    // 상품 타입 확인
    const productType = req.path.includes('vn-kr') ? 'vn_kr' : 'kr_vn';
    const tableName = productType === 'vn_kr' ? 'products_vn_kr' : 'products_kr_vn';

    // 옵션 존재 여부 및 권한 확인
    const optionQuery = `
      SELECT po.*, p.${productType === 'vn_kr' ? 'user_id' : 'admin_user_id'} as owner_id
      FROM product_options po
      JOIN ${tableName} p ON po.product_id = p.product_id
      WHERE po.option_id = ? AND po.product_id = ? AND po.product_type = ?
    `;
    const [option] = await executeQuery(optionQuery, [optionId, productId, productType]);
    
    if (!option) {
      return res.status(404).json({
        success: false,
        message: '상품 옵션을 찾을 수 없습니다.'
      });
    }

    // 권한 확인
    if (userId && option.owner_id !== userId) {
      return res.status(403).json({
        success: false,
        message: '본인이 등록한 상품의 옵션만 수정할 수 있습니다.'
      });
    }

    // 중복 옵션 확인 (자신 제외)
    if (option_name || option_value) {
      const existingOption = await executeQuery(
        'SELECT option_id FROM product_options WHERE product_id = ? AND product_type = ? AND option_name = ? AND option_value = ? AND option_id != ?',
        [productId, productType, option_name || option.option_name, option_value || option.option_value, optionId]
      );

      if (existingOption.length > 0) {
        return res.status(400).json({
          success: false,
          message: '이미 존재하는 옵션입니다.'
        });
      }
    }

    // 옵션 업데이트
    const updateQuery = `
      UPDATE product_options SET
        option_name = ?,
        option_value = ?,
        price_adjustment = ?,
        stock_quantity = ?,
        updated_at = CURRENT_TIMESTAMP
      WHERE option_id = ?
    `;

    await executeQuery(updateQuery, [
      option_name || option.option_name,
      option_value || option.option_value,
      price_adjustment !== undefined ? price_adjustment : option.price_adjustment,
      stock_quantity !== undefined ? stock_quantity : option.stock_quantity,
      optionId
    ]);

    res.json({
      success: true,
      message: '상품 옵션이 성공적으로 수정되었습니다.',
      data: {
        option_id: optionId,
        product_id: productId,
        option_name: option_name || option.option_name,
        option_value: option_value || option.option_value,
        price_adjustment: price_adjustment !== undefined ? price_adjustment : option.price_adjustment,
        stock_quantity: stock_quantity !== undefined ? stock_quantity : option.stock_quantity
      }
    });

  } catch (error) {
    next(createError(500, '상품 옵션 수정 중 오류가 발생했습니다.', error));
  }
};

const deleteProductOption = async (req, res, next) => {
  try {
    const { productId, optionId } = req.params;
    const userId = req.user?.user_id || null;

    // 상품 타입 확인
    const productType = req.path.includes('vn-kr') ? 'vn_kr' : 'kr_vn';
    const tableName = productType === 'vn_kr' ? 'products_vn_kr' : 'products_kr_vn';

    // 옵션 존재 여부 및 권한 확인
    const optionQuery = `
      SELECT po.*, p.${productType === 'vn_kr' ? 'user_id' : 'admin_user_id'} as owner_id
      FROM product_options po
      JOIN ${tableName} p ON po.product_id = p.product_id
      WHERE po.option_id = ? AND po.product_id = ? AND po.product_type = ?
    `;
    const [option] = await executeQuery(optionQuery, [optionId, productId, productType]);
    
    if (!option) {
      return res.status(404).json({
        success: false,
        message: '상품 옵션을 찾을 수 없습니다.'
      });
    }

    // 권한 확인
    if (userId && option.owner_id !== userId) {
      return res.status(403).json({
        success: false,
        message: '본인이 등록한 상품의 옵션만 삭제할 수 있습니다.'
      });
    }

    // 옵션 삭제
    await executeQuery(
      'DELETE FROM product_options WHERE option_id = ?',
      [optionId]
    );

    res.json({
      success: true,
      message: '상품 옵션이 성공적으로 삭제되었습니다.',
      data: {
        option_id: optionId,
        product_id: productId
      }
    });

  } catch (error) {
    next(createError(500, '상품 옵션 삭제 중 오류가 발생했습니다.', error));
  }
};

module.exports = {
  getVnKrProducts,
  getVnKrProductsByCategory,
  getKrVnProducts,
  searchVnKrProducts,
  searchKrVnProducts,
  getVnKrProductById,
  getKrVnProductById,
  getProductOptions,
  getTravelEssentials,
  getGiftRecommendations,
  createVnKrProduct,
  createKrVnProduct,
  incrementProductLike,
  toggleProductLike,
  updateVnKrProduct,
  deleteVnKrProduct,
  updateKrVnProduct,
  deleteKrVnProduct,
  addProductOption,
  updateProductOption,
  deleteProductOption,
  getProductLikes,
  getPopularProducts
}; 