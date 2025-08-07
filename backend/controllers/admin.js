const { executeQuery, executeTransaction } = require('../config/database');
const { createError } = require('../utils/errorHandler');

/**
 * 관리자가 한국→베트남 상품 등록
 */
const createKrVnProductByAdmin = async (req, res, next) => {
  try {
    const {
      name_kr,
      name_vn,
      description_kr,
      description_vn,
      price_krw,
      category_id,
      location,
      store_name,
      store_address,
      store_phone,
      store_website,
      product_images,
      is_travel_essential = false,
      is_gift_recommended = false
    } = req.body;

    // 필수 필드 검증
    if (!name_kr || !name_vn || !price_krw || !category_id) {
      return res.status(400).json({
        success: false,
        message: '필수 필드가 누락되었습니다. (name_kr, name_vn, price_krw, category_id)'
      });
    }

    // 가격 검증
    const price = parseFloat(price_krw);
    if (isNaN(price) || price <= 0) {
      return res.status(400).json({
        success: false,
        message: '유효하지 않은 가격입니다.'
      });
    }

    // 카테고리 존재 여부 확인
    const categoryCheck = await executeQuery(
      'SELECT category_id FROM categories WHERE category_id = ?',
      [category_id]
    );

    if (categoryCheck.length === 0) {
      return res.status(400).json({
        success: false,
        message: '존재하지 않는 카테고리입니다.'
      });
    }

    // 상품 이미지 처리
    let processedImages = null;
    if (product_images) {
      if (Array.isArray(product_images)) {
        processedImages = JSON.stringify(product_images);
      } else if (typeof product_images === 'string') {
        processedImages = product_images;
      }
    }

    // 상품 등록
    const insertQuery = `
      INSERT INTO products_kr_vn (
        admin_user_id,
        category_id,
        name_kr,
        name_vn,
        description_kr,
        description_vn,
        price_krw,
        location,
        store_name,
        store_address,
        store_phone,
        store_website,
        product_images,
        is_travel_essential,
        is_gift_recommended,
        status,
        created_at,
        updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'approved', NOW(), NOW())
    `;

    const insertParams = [
      req.user.user_id, // 현재 로그인한 관리자 ID
      category_id,
      name_kr,
      name_vn,
      description_kr || null,
      description_vn || null,
      price,
      location || null,
      store_name || null,
      store_address || null,
      store_phone || null,
      store_website || null,
      processedImages,
      is_travel_essential,
      is_gift_recommended
    ];

    const result = await executeQuery(insertQuery, insertParams);
    const productId = result.insertId;

    // 생성된 상품 정보 조회
    const productQuery = `
      SELECT 
        p.*,
        c.name_kr as category_name_kr,
        c.name_vn as category_name_vn,
        u.username as admin_name
      FROM products_kr_vn p
      LEFT JOIN categories c ON p.category_id = c.category_id
      LEFT JOIN users u ON p.admin_user_id = u.user_id
      WHERE p.product_id = ?
    `;

    const [product] = await executeQuery(productQuery, [productId]);

    // 상품 이미지 파싱
    if (product.product_images) {
      product.product_images = JSON.parse(product.product_images);
    }

    res.status(201).json({
      success: true,
      message: '상품이 성공적으로 등록되었습니다.',
      data: {
        product: product
      }
    });

  } catch (error) {
    console.error('관리자 상품 등록 오류:', error);
    next(createError(500, '상품 등록 중 오류가 발생했습니다.', error));
  }
};

/**
 * 승인 대기 중인 상품 목록 조회 (VN→KR)
 */
const getPendingVnKrProducts = async (req, res, next) => {
  try {
    const { page = 1, limit = 20, category, location } = req.query;
    const offset = (page - 1) * limit;

    let query = `
      SELECT 
        p.*,
        c.name as category_name,
        u.username as user_name,
        u.email as user_email,
        COUNT(l.id) as like_count,
        COUNT(vl.id) as view_count
      FROM products_vn_kr p
      LEFT JOIN categories c ON p.category_id = c.id
      LEFT JOIN users u ON p.user_id = u.id
      LEFT JOIN likes l ON p.id = l.product_id AND l.product_type = 'vn_kr'
      LEFT JOIN view_logs vl ON p.id = vl.product_id AND vl.product_type = 'vn_kr'
      WHERE p.status = 'pending'
    `;

    const queryParams = [];

    if (category) {
      query += ` AND p.category_id = ?`;
      queryParams.push(category);
    }

    if (location) {
      query += ` AND p.location LIKE ?`;
      queryParams.push(`%${location}%`);
    }

    query += ` GROUP BY p.id ORDER BY p.created_at DESC LIMIT ? OFFSET ?`;
    queryParams.push(parseInt(limit), offset);

    const products = await executeQuery(query, queryParams);

    // 전체 개수 조회
    let countQuery = `
      SELECT COUNT(*) as total
      FROM products_vn_kr p
      WHERE p.status = 'pending'
    `;
    const countParams = [];

    if (category) {
      countQuery += ` AND p.category_id = ?`;
      countParams.push(category);
    }

    if (location) {
      countQuery += ` AND p.location LIKE ?`;
      countParams.push(`%${location}%`);
    }

    const [{ total }] = await executeQuery(countQuery, countParams);

    res.json({
      success: true,
      data: {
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
    next(createError(500, '승인 대기 상품 목록 조회 중 오류가 발생했습니다.', error));
  }
};

/**
 * 승인 대기 중인 상품 목록 조회 (KR→VN)
 */
const getPendingKrVnProducts = async (req, res, next) => {
  try {
    const { page = 1, limit = 20, category, location } = req.query;
    const offset = (page - 1) * limit;

    let query = `
      SELECT 
        p.*,
        c.name as category_name,
        u.username as user_name,
        u.email as user_email,
        COUNT(l.id) as like_count,
        COUNT(vl.id) as view_count
      FROM products_kr_vn p
      LEFT JOIN categories c ON p.category_id = c.id
      LEFT JOIN users u ON p.user_id = u.id
      LEFT JOIN likes l ON p.id = l.product_id AND l.product_type = 'kr_vn'
      LEFT JOIN view_logs vl ON p.id = vl.product_id AND vl.product_type = 'kr_vn'
      WHERE p.status = 'pending'
    `;

    const queryParams = [];

    if (category) {
      query += ` AND p.category_id = ?`;
      queryParams.push(category);
    }

    if (location) {
      query += ` AND p.location LIKE ?`;
      queryParams.push(`%${location}%`);
    }

    query += ` GROUP BY p.id ORDER BY p.created_at DESC LIMIT ? OFFSET ?`;
    queryParams.push(parseInt(limit), offset);

    const products = await executeQuery(query, queryParams);

    // 전체 개수 조회
    let countQuery = `
      SELECT COUNT(*) as total
      FROM products_kr_vn p
      WHERE p.status = 'pending'
    `;
    const countParams = [];

    if (category) {
      countQuery += ` AND p.category_id = ?`;
      countParams.push(category);
    }

    if (location) {
      countQuery += ` AND p.location LIKE ?`;
      countParams.push(`%${location}%`);
    }

    const [{ total }] = await executeQuery(countQuery, countParams);

    res.json({
      success: true,
      data: {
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
    next(createError(500, '승인 대기 상품 목록 조회 중 오류가 발생했습니다.', error));
  }
};

/**
 * 상품 상태 변경 (승인/거부)
 */
const updateProductStatus = async (req, res, next) => {
  try {
    const { type, id } = req.params;
    const { status, reason } = req.body;
    const adminId = req.user.id;

    // 상태값 검증
    if (!['approved', 'rejected'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: '유효하지 않은 상태값입니다. (approved 또는 rejected만 가능)'
      });
    }

    // 상품 타입 검증
    if (!['vn-kr', 'kr-vn'].includes(type)) {
      return res.status(400).json({
        success: false,
        message: '유효하지 않은 상품 타입입니다.'
      });
    }

    const tableName = type === 'vn-kr' ? 'products_vn_kr' : 'products_kr_vn';
    const productType = type === 'vn-kr' ? 'vn_kr' : 'kr_vn';

    // 상품 존재 여부 확인
    const productQuery = `SELECT * FROM ${tableName} WHERE id = ?`;
    const [product] = await executeQuery(productQuery, [id]);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: '상품을 찾을 수 없습니다.'
      });
    }

    // 이미 처리된 상품인지 확인
    if (product.status !== 'pending') {
      return res.status(400).json({
        success: false,
        message: '이미 처리된 상품입니다.'
      });
    }

    // 트랜잭션으로 상태 변경 및 로그 기록
    const queries = [
      {
        query: `UPDATE ${tableName} SET status = ?, updated_at = NOW() WHERE id = ?`,
        params: [status, id]
      },
      {
        query: `INSERT INTO admin_logs (admin_id, action, target_type, target_id, details, created_at) 
                VALUES (?, ?, ?, ?, ?, NOW())`,
        params: [
          adminId,
          `product_${status}`,
          productType,
          id,
          JSON.stringify({ 
            previous_status: 'pending', 
            new_status: status, 
            reason: reason || null 
          })
        ]
      }
    ];

    await executeTransaction(queries);

    res.json({
      success: true,
      message: `상품이 ${status === 'approved' ? '승인' : '거부'}되었습니다.`,
      data: {
        product_id: id,
        product_type: type,
        status: status,
        processed_at: new Date()
      }
    });
  } catch (error) {
    next(createError(500, '상품 상태 변경 중 오류가 발생했습니다.', error));
  }
};

/**
 * 신고 내역 조회
 */
const getReports = async (req, res, next) => {
  try {
    const { page = 1, limit = 20, status, type } = req.query;
    const offset = (page - 1) * limit;

    let query = `
      SELECT 
        r.*,
        u.username as reporter_name,
        u.email as reporter_email,
        CASE 
          WHEN r.product_type = 'vn_kr' THEN pv.name
          WHEN r.product_type = 'kr_vn' THEN pk.name
        END as product_name,
        CASE 
          WHEN r.product_type = 'vn_kr' THEN pv.user_id
          WHEN r.product_type = 'kr_vn' THEN pk.user_id
        END as product_user_id
      FROM reports r
      LEFT JOIN users u ON r.user_id = u.id
      LEFT JOIN products_vn_kr pv ON r.product_id = pv.id AND r.product_type = 'vn_kr'
      LEFT JOIN products_kr_vn pk ON r.product_id = pk.id AND r.product_type = 'kr_vn'
      WHERE 1=1
    `;

    const queryParams = [];

    if (status) {
      query += ` AND r.status = ?`;
      queryParams.push(status);
    }

    if (type) {
      query += ` AND r.product_type = ?`;
      queryParams.push(type);
    }

    query += ` ORDER BY r.created_at DESC LIMIT ? OFFSET ?`;
    queryParams.push(parseInt(limit), offset);

    const reports = await executeQuery(query, queryParams);

    // 전체 개수 조회
    let countQuery = `SELECT COUNT(*) as total FROM reports r WHERE 1=1`;
    const countParams = [];

    if (status) {
      countQuery += ` AND r.status = ?`;
      countParams.push(status);
    }

    if (type) {
      countQuery += ` AND r.product_type = ?`;
      countParams.push(type);
    }

    const [{ total }] = await executeQuery(countQuery, countParams);

    res.json({
      success: true,
      data: {
        reports,
        pagination: {
          current_page: parseInt(page),
          total_pages: Math.ceil(total / limit),
          total_items: total,
          items_per_page: parseInt(limit)
        }
      }
    });
  } catch (error) {
    next(createError(500, '신고 내역 조회 중 오류가 발생했습니다.', error));
  }
};

/**
 * 신고 처리 (상태 변경)
 */
const updateReportStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status, admin_note } = req.body;
    const adminId = req.user.id;

    // 상태값 검증
    if (!['pending', 'investigating', 'resolved', 'dismissed'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: '유효하지 않은 상태값입니다.'
      });
    }

    // 신고 존재 여부 확인
    const reportQuery = `SELECT * FROM reports WHERE id = ?`;
    const [report] = await executeQuery(reportQuery, [id]);

    if (!report) {
      return res.status(404).json({
        success: false,
        message: '신고를 찾을 수 없습니다.'
      });
    }

    // 트랜잭션으로 상태 변경 및 로그 기록
    const queries = [
      {
        query: `UPDATE reports SET status = ?, admin_note = ?, updated_at = NOW() WHERE id = ?`,
        params: [status, admin_note, id]
      },
      {
        query: `INSERT INTO admin_logs (admin_id, action, target_type, target_id, details, created_at) 
                VALUES (?, ?, ?, ?, ?, NOW())`,
        params: [
          adminId,
          `report_${status}`,
          'report',
          id,
          JSON.stringify({ 
            previous_status: report.status, 
            new_status: status, 
            admin_note: admin_note || null 
          })
        ]
      }
    ];

    await executeTransaction(queries);

    res.json({
      success: true,
      message: '신고 상태가 업데이트되었습니다.',
      data: {
        report_id: id,
        status: status,
        processed_at: new Date()
      }
    });
  } catch (error) {
    next(createError(500, '신고 상태 변경 중 오류가 발생했습니다.', error));
  }
};

/**
 * 관리자 대시보드 통계
 */
const getAdminStats = async (req, res, next) => {
  try {
    // 승인 대기 상품 수
    const pendingVnKrQuery = `SELECT COUNT(*) as count FROM products_vn_kr WHERE status = 'pending'`;
    const pendingKrVnQuery = `SELECT COUNT(*) as count FROM products_kr_vn WHERE status = 'pending'`;
    
    // 신고 수
    const pendingReportsQuery = `SELECT COUNT(*) as count FROM reports WHERE status = 'pending'`;
    const investigatingReportsQuery = `SELECT COUNT(*) as count FROM reports WHERE status = 'investigating'`;
    
    // 오늘 등록된 상품 수
    const todayVnKrQuery = `SELECT COUNT(*) as count FROM products_vn_kr WHERE DATE(created_at) = CURDATE()`;
    const todayKrVnQuery = `SELECT COUNT(*) as count FROM products_kr_vn WHERE DATE(created_at) = CURDATE()`;

    const [
      [{ count: pendingVnKr }],
      [{ count: pendingKrVn }],
      [{ count: pendingReports }],
      [{ count: investigatingReports }],
      [{ count: todayVnKr }],
      [{ count: todayKrVn }]
    ] = await Promise.all([
      executeQuery(pendingVnKrQuery),
      executeQuery(pendingKrVnQuery),
      executeQuery(pendingReportsQuery),
      executeQuery(investigatingReportsQuery),
      executeQuery(todayVnKrQuery),
      executeQuery(todayKrVnQuery)
    ]);

    res.json({
      success: true,
      data: {
        pending_products: {
          vn_kr: pendingVnKr,
          kr_vn: pendingKrVn,
          total: pendingVnKr + pendingKrVn
        },
        reports: {
          pending: pendingReports,
          investigating: investigatingReports,
          total: pendingReports + investigatingReports
        },
        today_registrations: {
          vn_kr: todayVnKr,
          kr_vn: todayKrVn,
          total: todayVnKr + todayKrVn
        }
      }
    });
  } catch (error) {
    next(createError(500, '관리자 통계 조회 중 오류가 발생했습니다.', error));
  }
};

module.exports = {
  createKrVnProductByAdmin,
  getPendingVnKrProducts,
  getPendingKrVnProducts,
  updateProductStatus,
  getReports,
  updateReportStatus,
  getAdminStats
}; 