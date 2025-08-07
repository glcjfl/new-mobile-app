const { executeQuery, executeTransaction } = require('../config/database');
const { createError } = require('../utils/errorHandler');

/**
 * 신고 생성
 */
const createReport = async (req, res, next) => {
  try {
    const { product_id, product_type, reason, description, anonymous_name, anonymous_email } = req.body;
    const userId = req.user?.id || null;

    // 필수 필드 검증
    if (!product_id || !product_type || !reason) {
      return res.status(400).json({
        success: false,
        message: '필수 필드가 누락되었습니다. (product_id, product_type, reason)'
      });
    }

    // 상품 타입 검증
    if (!['vn_kr', 'kr_vn'].includes(product_type)) {
      return res.status(400).json({
        success: false,
        message: '유효하지 않은 상품 타입입니다. (vn_kr 또는 kr_vn)'
      });
    }

    // 상품 존재 여부 확인
    const tableName = product_type === 'vn_kr' ? 'products_vn_kr' : 'products_kr_vn';
    const productQuery = `SELECT id, name FROM ${tableName} WHERE id = ?`;
    const [product] = await executeQuery(productQuery, [product_id]);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: '신고할 상품을 찾을 수 없습니다.'
      });
    }

    // 이미 신고한 상품인지 확인 (같은 사용자가 같은 상품을 중복 신고하는 것 방지)
    if (userId) {
      const existingReportQuery = `
        SELECT id FROM reports 
        WHERE user_id = ? AND product_id = ? AND product_type = ? AND status IN ('pending', 'investigating')
      `;
      const [existingReport] = await executeQuery(existingReportQuery, [userId, product_id, product_type]);

      if (existingReport) {
        return res.status(400).json({
          success: false,
          message: '이미 신고한 상품입니다.'
        });
      }
    }

    // 익명 사용자 정보 처리
    let finalDescription = description || '';
    if (!userId && (anonymous_name || anonymous_email)) {
      const anonymousInfo = [];
      if (anonymous_name) anonymousInfo.push(`신고자: ${anonymous_name}`);
      if (anonymous_email) anonymousInfo.push(`이메일: ${anonymous_email}`);
      finalDescription = `${finalDescription}\n\n[익명 신고자 정보]\n${anonymousInfo.join('\n')}`;
    }

    // 신고 생성
    const insertQuery = `
      INSERT INTO reports (user_id, product_id, product_type, reason, description, status, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, 'pending', NOW(), NOW())
    `;
    
    const result = await executeQuery(insertQuery, [
      userId, product_id, product_type, reason, finalDescription
    ]);

    res.status(201).json({
      success: true,
      message: '신고가 성공적으로 접수되었습니다.',
      data: {
        report_id: result.insertId,
        product_name: product.name,
        status: 'pending'
      }
    });
  } catch (error) {
    next(createError(500, '신고 생성 중 오류가 발생했습니다.', error));
  }
};

/**
 * 신고 목록 조회 (사용자별)
 */
const getUserReports = async (req, res, next) => {
  try {
    const { page = 1, limit = 20, status } = req.query;
    const userId = req.user.id;
    const offset = (page - 1) * limit;

    let query = `
      SELECT 
        r.*,
        CASE 
          WHEN r.product_type = 'vn_kr' THEN pv.name
          WHEN r.product_type = 'kr_vn' THEN pk.name
        END as product_name,
        CASE 
          WHEN r.product_type = 'vn_kr' THEN pv.image_url
          WHEN r.product_type = 'kr_vn' THEN pk.image_url
        END as product_image
      FROM reports r
      LEFT JOIN products_vn_kr pv ON r.product_id = pv.id AND r.product_type = 'vn_kr'
      LEFT JOIN products_kr_vn pk ON r.product_id = pk.id AND r.product_type = 'kr_vn'
      WHERE r.user_id = ?
    `;

    const queryParams = [userId];

    if (status) {
      query += ` AND r.status = ?`;
      queryParams.push(status);
    }

    query += ` ORDER BY r.created_at DESC LIMIT ? OFFSET ?`;
    queryParams.push(parseInt(limit), offset);

    const reports = await executeQuery(query, queryParams);

    // 전체 개수 조회
    let countQuery = `SELECT COUNT(*) as total FROM reports r WHERE r.user_id = ?`;
    const countParams = [userId];

    if (status) {
      countQuery += ` AND r.status = ?`;
      countParams.push(status);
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
    next(createError(500, '신고 목록 조회 중 오류가 발생했습니다.', error));
  }
};

/**
 * 신고 상세 정보 조회
 */
const getReportById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    const isAdmin = req.user.role === 'admin';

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
          WHEN r.product_type = 'vn_kr' THEN pv.description
          WHEN r.product_type = 'kr_vn' THEN pk.description
        END as product_description,
        CASE 
          WHEN r.product_type = 'vn_kr' THEN pv.image_url
          WHEN r.product_type = 'kr_vn' THEN pk.image_url
        END as product_image,
        CASE 
          WHEN r.product_type = 'vn_kr' THEN pv.price_vnd
          WHEN r.product_type = 'kr_vn' THEN pk.price_krw
        END as product_price,
        CASE 
          WHEN r.product_type = 'vn_kr' THEN pv.location
          WHEN r.product_type = 'kr_vn' THEN pk.location
        END as product_location
      FROM reports r
      LEFT JOIN users u ON r.user_id = u.id
      LEFT JOIN products_vn_kr pv ON r.product_id = pv.id AND r.product_type = 'vn_kr'
      LEFT JOIN products_kr_vn pk ON r.product_id = pk.id AND r.product_type = 'kr_vn'
      WHERE r.id = ?
    `;

    const [report] = await executeQuery(query, [id]);

    if (!report) {
      return res.status(404).json({
        success: false,
        message: '신고를 찾을 수 없습니다.'
      });
    }

    // 권한 확인 (본인이 작성한 신고이거나 관리자인 경우만 조회 가능)
    if (!isAdmin && report.user_id !== userId) {
      return res.status(403).json({
        success: false,
        message: '이 신고에 대한 접근 권한이 없습니다.'
      });
    }

    res.json({
      success: true,
      data: report
    });
  } catch (error) {
    next(createError(500, '신고 상세 정보 조회 중 오류가 발생했습니다.', error));
  }
};

/**
 * 신고 취소 (사용자만 가능, pending 상태일 때만)
 */
const cancelReport = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    // 신고 존재 여부 및 권한 확인
    const reportQuery = `SELECT * FROM reports WHERE id = ?`;
    const [report] = await executeQuery(reportQuery, [id]);

    if (!report) {
      return res.status(404).json({
        success: false,
        message: '신고를 찾을 수 없습니다.'
      });
    }

    if (report.user_id !== userId) {
      return res.status(403).json({
        success: false,
        message: '본인이 작성한 신고만 취소할 수 있습니다.'
      });
    }

    if (report.status !== 'pending') {
      return res.status(400).json({
        success: false,
        message: '처리 중이거나 완료된 신고는 취소할 수 없습니다.'
      });
    }

    // 신고 상태를 'cancelled'로 변경
    const updateQuery = `UPDATE reports SET status = 'cancelled', updated_at = NOW() WHERE id = ?`;
    await executeQuery(updateQuery, [id]);

    res.json({
      success: true,
      message: '신고가 취소되었습니다.',
      data: {
        report_id: id,
        status: 'cancelled'
      }
    });
  } catch (error) {
    next(createError(500, '신고 취소 중 오류가 발생했습니다.', error));
  }
};

module.exports = {
  createReport,
  getUserReports,
  getReportById,
  cancelReport
}; 