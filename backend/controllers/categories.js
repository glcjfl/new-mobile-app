const { executeQuery } = require('../config/database');
const { createError } = require('../utils/errorHandler');

/**
 * 카테고리 전체 목록 조회
 */
const getCategories = async (req, res, next) => {
  try {
    const { language = 'kr' } = req.query;

    let query = `
      SELECT 
        category_id,
        CASE 
          WHEN ? = 'kr' THEN name_kr
          WHEN ? = 'vn' THEN name_vn
          ELSE name_kr
        END as name,
        CASE 
          WHEN ? = 'kr' THEN description_kr
          WHEN ? = 'vn' THEN description_vn
          ELSE description_kr
        END as description,
        parent_category_id,
        image_url,
        sort_order,
        is_active,
        created_at
      FROM categories 
      WHERE is_active = TRUE
      ORDER BY sort_order ASC, category_id ASC
    `;

    const categories = await executeQuery(query, [language, language, language, language]);

    // 계층 구조로 변환
    const categoryMap = {};
    const rootCategories = [];

    // 모든 카테고리를 맵에 저장
    categories.forEach(category => {
      categoryMap[category.category_id] = {
        ...category,
        children: []
      };
    });

    // 부모-자식 관계 설정
    categories.forEach(category => {
      if (category.parent_category_id && categoryMap[category.parent_category_id]) {
        categoryMap[category.parent_category_id].children.push(categoryMap[category.category_id]);
      } else {
        rootCategories.push(categoryMap[category.category_id]);
      }
    });

    res.json({
      success: true,
      data: {
        categories: rootCategories
      }
    });
  } catch (error) {
    next(createError(500, '카테고리 목록 조회 중 오류가 발생했습니다.', error));
  }
};

/**
 * 특정 카테고리 상세 정보 조회
 */
const getCategoryById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { language = 'kr' } = req.query;

    const query = `
      SELECT 
        category_id,
        CASE 
          WHEN ? = 'kr' THEN name_kr
          WHEN ? = 'vn' THEN name_vn
          ELSE name_kr
        END as name,
        CASE 
          WHEN ? = 'kr' THEN description_kr
          WHEN ? = 'vn' THEN description_vn
          ELSE description_kr
        END as description,
        parent_category_id,
        image_url,
        sort_order,
        is_active,
        created_at,
        updated_at
      FROM categories 
      WHERE category_id = ? AND is_active = TRUE
    `;

    const categories = await executeQuery(query, [language, language, language, language, id]);

    if (categories.length === 0) {
      return res.status(404).json({
        success: false,
        message: '카테고리를 찾을 수 없습니다.'
      });
    }

    const category = categories[0];

    // 하위 카테고리 조회
    const subCategoriesQuery = `
      SELECT 
        category_id,
        CASE 
          WHEN ? = 'kr' THEN name_kr
          WHEN ? = 'vn' THEN name_vn
          ELSE name_kr
        END as name,
        image_url,
        sort_order
      FROM categories 
      WHERE parent_category_id = ? AND is_active = TRUE
      ORDER BY sort_order ASC, category_id ASC
    `;

    const subCategories = await executeQuery(subCategoriesQuery, [language, language, id]);

    res.json({
      success: true,
      data: {
        category: {
          ...category,
          sub_categories: subCategories
        }
      }
    });
  } catch (error) {
    next(createError(500, '카테고리 상세 정보 조회 중 오류가 발생했습니다.', error));
  }
};

/**
 * 특정 카테고리의 상품 목록 조회
 */
const getCategoryProducts = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { 
      type = 'vn-kr', 
      page = 1, 
      limit = 20, 
      sort = 'created_desc',
      price_min,
      price_max,
      location
    } = req.query;

    const offset = (page - 1) * limit;

    // 카테고리 존재 여부 확인
    const categoryQuery = 'SELECT category_id FROM categories WHERE category_id = ? AND is_active = TRUE';
    const categories = await executeQuery(categoryQuery, [id]);

    if (categories.length === 0) {
      return res.status(404).json({
        success: false,
        message: '카테고리를 찾을 수 없습니다.'
      });
    }

    // 상품 타입에 따른 테이블 선택
    const tableName = type === 'vn-kr' ? 'products_vn_kr' : 'products_kr_vn';
    const priceColumn = type === 'vn-kr' ? 'price_vnd' : 'price_krw';

    // 정렬 조건 설정
    let orderBy = 'p.created_at DESC';
    switch (sort) {
      case 'price_asc':
        orderBy = `${priceColumn} ASC`;
        break;
      case 'price_desc':
        orderBy = `${priceColumn} DESC`;
        break;
      case 'created_asc':
        orderBy = 'p.created_at ASC';
        break;
      case 'view_desc':
        orderBy = 'view_count DESC';
        break;
      case 'like_desc':
        orderBy = 'like_count DESC';
        break;
      default:
        orderBy = 'p.created_at DESC';
    }

    let query = `
      SELECT 
        p.*,
        c.name_kr as category_name_kr,
        c.name_vn as category_name_vn,
        u.username as user_name,
        COUNT(l.id) as like_count,
        COUNT(vl.id) as view_count
      FROM ${tableName} p
      LEFT JOIN categories c ON p.category_id = c.category_id
      LEFT JOIN users u ON p.user_id = u.user_id
      LEFT JOIN likes l ON p.product_id = l.product_id AND l.product_type = ?
      LEFT JOIN view_logs vl ON p.product_id = vl.product_id AND vl.product_type = ?
      WHERE p.category_id = ? AND p.status = 'approved'
    `;

    const queryParams = [type === 'vn-kr' ? 'vn_kr' : 'kr_vn', type === 'vn-kr' ? 'vn_kr' : 'kr_vn', id];

    // 필터링 조건 추가
    if (price_min) {
      query += ` AND p.${priceColumn} >= ?`;
      queryParams.push(parseFloat(price_min));
    }

    if (price_max) {
      query += ` AND p.${priceColumn} <= ?`;
      queryParams.push(parseFloat(price_max));
    }

    if (location) {
      query += ` AND p.location LIKE ?`;
      queryParams.push(`%${location}%`);
    }

    query += ` GROUP BY p.product_id ORDER BY ${orderBy} LIMIT ? OFFSET ?`;
    queryParams.push(parseInt(limit), offset);

    const products = await executeQuery(query, queryParams);

    // 전체 개수 조회
    let countQuery = `
      SELECT COUNT(*) as total
      FROM ${tableName} p
      WHERE p.category_id = ? AND p.status = 'approved'
    `;
    const countParams = [id];

    if (price_min) {
      countQuery += ` AND p.${priceColumn} >= ?`;
      countParams.push(parseFloat(price_min));
    }

    if (price_max) {
      countQuery += ` AND p.${priceColumn} <= ?`;
      countParams.push(parseFloat(price_max));
    }

    if (location) {
      countQuery += ` AND p.location LIKE ?`;
      countParams.push(`%${location}%`);
    }

    const [{ total }] = await executeQuery(countQuery, countParams);

    res.json({
      success: true,
      data: {
        category_id: parseInt(id),
        product_type: type,
        products,
        pagination: {
          current_page: parseInt(page),
          total_pages: Math.ceil(total / limit),
          total_items: total,
          items_per_page: parseInt(limit)
        }
      }
    });
  } catch (error) {
    next(createError(500, '카테고리 상품 목록 조회 중 오류가 발생했습니다.', error));
  }
};

/**
 * 인기 카테고리 조회 (상품 수 기준)
 */
const getPopularCategories = async (req, res, next) => {
  try {
    const { type = 'vn-kr', limit = 10 } = req.query;

    const tableName = type === 'vn-kr' ? 'products_vn_kr' : 'products_kr_vn';

    const query = `
      SELECT 
        c.category_id,
        c.name_kr,
        c.name_vn,
        c.image_url,
        COUNT(p.product_id) as product_count
      FROM categories c
      LEFT JOIN ${tableName} p ON c.category_id = p.category_id AND p.status = 'approved'
      WHERE c.is_active = TRUE
      GROUP BY c.category_id
      HAVING product_count > 0
      ORDER BY product_count DESC, c.sort_order ASC
      LIMIT ?
    `;

    const categories = await executeQuery(query, [parseInt(limit)]);

    res.json({
      success: true,
      data: {
        product_type: type,
        categories
      }
    });
  } catch (error) {
    next(createError(500, '인기 카테고리 조회 중 오류가 발생했습니다.', error));
  }
};

module.exports = {
  getCategories,
  getCategoryById,
  getCategoryProducts,
  getPopularCategories
}; 