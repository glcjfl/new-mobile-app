const { executeQuery, executeTransaction } = require('../config/database');
const { createError } = require('../utils/errorHandler');

// 기기별 좋아요 추가
const addDeviceLike = async (req, res, next) => {
  try {
    const { deviceId, productId, productType } = req.body;

    // 상품 존재 여부 확인
    const tableName = productType === 'vn_kr' ? 'products_vn_kr' : 'products_kr_vn';
    const productQuery = `SELECT product_id FROM ${tableName} WHERE product_id = ?`;
    const [product] = await executeQuery(productQuery, [productId]);

    if (!product) {
      return next(createError(404, '상품을 찾을 수 없습니다.'));
    }

    // 이미 좋아요를 눌렀는지 확인
    const existingLikeQuery = `SELECT device_id FROM device_likes WHERE device_id = ? AND product_id = ? AND product_type = ?`;
    const existingLike = await executeQuery(existingLikeQuery, [deviceId, productId, productType]);

    if (existingLike.length > 0) {
      return next(createError(400, '이미 좋아요를 누른 상품입니다.'));
    }

    // 트랜잭션으로 좋아요 추가 및 집계 업데이트
    await executeTransaction(async (connection) => {
      // device_likes 테이블에 추가
      await connection.execute(
        'INSERT INTO device_likes (device_id, product_id, product_type) VALUES (?, ?, ?)',
        [deviceId, productId, productType]
      );

      // product_likes 테이블 업데이트 (없으면 생성)
      await connection.execute(
        `INSERT INTO product_likes (product_id, product_type, like_count) VALUES (?, ?, 1)
         ON DUPLICATE KEY UPDATE like_count = like_count + 1`,
        [productId, productType]
      );

      // 상품 테이블의 like_count 업데이트
      await connection.execute(
        `UPDATE ${tableName} SET like_count = like_count + 1 WHERE product_id = ?`,
        [productId]
      );
    });

    res.status(201).json({
      success: true,
      message: '좋아요가 성공적으로 추가되었습니다.',
      data: {
        device_id: deviceId,
        product_id: productId,
        product_type: productType
      }
    });
  } catch (error) {
    next(createError(500, '좋아요 추가 중 오류가 발생했습니다.', error));
  }
};

// 기기별 좋아요 삭제
const removeDeviceLike = async (req, res, next) => {
  try {
    const { deviceId, productId, productType } = req.body;

    // 상품 존재 여부 확인
    const tableName = productType === 'vn_kr' ? 'products_vn_kr' : 'products_kr_vn';
    const productQuery = `SELECT product_id FROM ${tableName} WHERE product_id = ?`;
    const [product] = await executeQuery(productQuery, [productId]);

    if (!product) {
      return next(createError(404, '상품을 찾을 수 없습니다.'));
    }

    // 좋아요가 존재하는지 확인
    const existingLikeQuery = `SELECT device_id FROM device_likes WHERE device_id = ? AND product_id = ? AND product_type = ?`;
    const existingLike = await executeQuery(existingLikeQuery, [deviceId, productId, productType]);

    if (existingLike.length === 0) {
      return next(createError(400, '좋아요를 누르지 않은 상품입니다.'));
    }

    // 트랜잭션으로 좋아요 삭제 및 집계 업데이트
    await executeTransaction(async (connection) => {
      // device_likes 테이블에서 삭제
      await connection.execute(
        'DELETE FROM device_likes WHERE device_id = ? AND product_id = ? AND product_type = ?',
        [deviceId, productId, productType]
      );

      // product_likes 테이블 업데이트
      await connection.execute(
        `UPDATE product_likes SET like_count = GREATEST(like_count - 1, 0) WHERE product_id = ? AND product_type = ?`,
        [productId, productType]
      );

      // 상품 테이블의 like_count 업데이트
      await connection.execute(
        `UPDATE ${tableName} SET like_count = GREATEST(like_count - 1, 0) WHERE product_id = ?`,
        [productId]
      );
    });

    res.json({
      success: true,
      message: '좋아요가 성공적으로 삭제되었습니다.',
      data: {
        device_id: deviceId,
        product_id: productId,
        product_type: productType
      }
    });
  } catch (error) {
    next(createError(500, '좋아요 삭제 중 오류가 발생했습니다.', error));
  }
};

// 특정 기기의 좋아요 목록 조회
const getDeviceLikes = async (req, res, next) => {
  try {
    const { deviceId } = req.query;
    const { page = 1, limit = 20 } = req.query;
    const offset = (page - 1) * limit;

    if (!deviceId) {
      return next(createError(400, 'deviceId가 필요합니다.'));
    }

    // 기기의 좋아요 목록 조회 (상품 정보 포함)
    const likesQuery = `
      SELECT 
        dl.device_id,
        dl.product_id,
        dl.product_type,
        dl.created_at as liked_at,
        CASE 
          WHEN dl.product_type = 'vn_kr' THEN p_vn.name_kr
          ELSE p_kr.name_kr
        END as product_name_kr,
        CASE 
          WHEN dl.product_type = 'vn_kr' THEN p_vn.name_vn
          ELSE p_kr.name_vn
        END as product_name_vn,
        CASE 
          WHEN dl.product_type = 'vn_kr' THEN p_vn.price_krw
          ELSE p_kr.price_krw
        END as price_krw,
        CASE 
          WHEN dl.product_type = 'vn_kr' THEN p_vn.image_url
          ELSE p_kr.product_images
        END as image_url,
        pl.like_count
      FROM device_likes dl
      LEFT JOIN products_vn_kr p_vn ON dl.product_id = p_vn.product_id AND dl.product_type = 'vn_kr'
      LEFT JOIN products_kr_vn p_kr ON dl.product_id = p_kr.product_id AND dl.product_type = 'kr_vn'
      LEFT JOIN product_likes pl ON dl.product_id = pl.product_id AND dl.product_type = pl.product_type
      WHERE dl.device_id = ?
      ORDER BY dl.created_at DESC
      LIMIT ? OFFSET ?
    `;

    const likes = await executeQuery(likesQuery, [deviceId, parseInt(limit), offset]);

    // 전체 개수 조회
    const countQuery = `SELECT COUNT(*) as total FROM device_likes WHERE device_id = ?`;
    const [countResult] = await executeQuery(countQuery, [deviceId]);
    const total = countResult.total;

    res.json({
      success: true,
      data: {
        likes: likes.map(like => ({
          device_id: like.device_id,
          product_id: like.product_id,
          product_type: like.product_type,
          product_name_kr: like.product_name_kr,
          product_name_vn: like.product_name_vn,
          price_krw: like.price_krw,
          image_url: like.image_url,
          like_count: like.like_count,
          liked_at: like.liked_at
        })),
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          total_pages: Math.ceil(total / limit)
        }
      }
    });
  } catch (error) {
    next(createError(500, '좋아요 목록 조회 중 오류가 발생했습니다.', error));
  }
};

module.exports = {
  addDeviceLike,
  removeDeviceLike,
  getDeviceLikes
}; 