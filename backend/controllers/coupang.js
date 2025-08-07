const coupangService = require('../services/coupang');
const { createError } = require('../utils/errorHandler');

// 쿠팡 상품 검색
const searchCoupangProducts = async (req, res, next) => {
  try {
    const { keyword, limit, categoryId, sort, page, subId } = req.query;

    if (!keyword || keyword.trim() === '') {
      return res.status(400).json({
        success: false,
        message: '검색어를 입력해주세요.'
      });
    }

    const options = {
      limit: parseInt(limit) || 20,
      categoryId: categoryId || '',
      sort: sort || 'scoreDesc',
      page: parseInt(page) || 1,
      subId: subId || ''
    };

    const result = await coupangService.searchProducts(keyword.trim(), options);

    if (!result.success) {
      return res.status(500).json({
        success: false,
        message: result.message,
        error: result.error
      });
    }

    // 응답 데이터 가공
    const products = result.data.data?.map(product => ({
      productId: product.productId,
      productName: product.productName,
      productPrice: product.productPrice,
      productImage: product.productImage,
      productUrl: coupangService.generateProductLink(product.productUrl, subId),
      rating: product.rating,
      ratingCount: product.ratingCount,
      discountRate: product.discountRate,
      originalPrice: product.originalPrice,
      vendorName: product.vendorName,
      categoryId: product.categoryId,
      categoryName: product.categoryName
    })) || [];

    res.json({
      success: true,
      message: result.message,
      data: {
        products,
        totalCount: result.data.totalCount || 0,
        currentPage: options.page,
        totalPages: Math.ceil((result.data.totalCount || 0) / options.limit),
        searchKeyword: keyword
      }
    });

  } catch (error) {
    next(createError(500, '쿠팡 상품 검색 중 오류가 발생했습니다.', error));
  }
};

// 쿠팡 상품 상세 정보 조회
const getCoupangProductDetail = async (req, res, next) => {
  try {
    const { productId } = req.params;
    const { subId } = req.query;

    if (!productId) {
      return res.status(400).json({
        success: false,
        message: '상품 ID가 필요합니다.'
      });
    }

    const result = await coupangService.getProductDetail(productId, { subId });

    if (!result.success) {
      return res.status(500).json({
        success: false,
        message: result.message,
        error: result.error
      });
    }

    const product = result.data.data;
    if (!product) {
      return res.status(404).json({
        success: false,
        message: '상품을 찾을 수 없습니다.'
      });
    }

    // 응답 데이터 가공
    const productDetail = {
      productId: product.productId,
      productName: product.productName,
      productPrice: product.productPrice,
      productImage: product.productImage,
      productUrl: coupangService.generateProductLink(product.productUrl, subId),
      rating: product.rating,
      ratingCount: product.ratingCount,
      discountRate: product.discountRate,
      originalPrice: product.originalPrice,
      vendorName: product.vendorName,
      categoryId: product.categoryId,
      categoryName: product.categoryName,
      description: product.description,
      specifications: product.specifications,
      images: product.images,
      reviews: product.reviews
    };

    res.json({
      success: true,
      message: result.message,
      data: productDetail
    });

  } catch (error) {
    next(createError(500, '쿠팡 상품 상세 정보 조회 중 오류가 발생했습니다.', error));
  }
};

// 카테고리별 쿠팡 상품 조회
const getCoupangProductsByCategory = async (req, res, next) => {
  try {
    const { categoryId } = req.params;
    const { limit, sort, page, subId } = req.query;

    if (!categoryId) {
      return res.status(400).json({
        success: false,
        message: '카테고리 ID가 필요합니다.'
      });
    }

    const options = {
      limit: parseInt(limit) || 20,
      sort: sort || 'scoreDesc',
      page: parseInt(page) || 1,
      subId: subId || ''
    };

    const result = await coupangService.getProductsByCategory(categoryId, options);

    if (!result.success) {
      return res.status(500).json({
        success: false,
        message: result.message,
        error: result.error
      });
    }

    // 응답 데이터 가공
    const products = result.data.data?.map(product => ({
      productId: product.productId,
      productName: product.productName,
      productPrice: product.productPrice,
      productImage: product.productImage,
      productUrl: coupangService.generateProductLink(product.productUrl, subId),
      rating: product.rating,
      ratingCount: product.ratingCount,
      discountRate: product.discountRate,
      originalPrice: product.originalPrice,
      vendorName: product.vendorName,
      categoryId: product.categoryId,
      categoryName: product.categoryName
    })) || [];

    res.json({
      success: true,
      message: result.message,
      data: {
        products,
        totalCount: result.data.totalCount || 0,
        currentPage: options.page,
        totalPages: Math.ceil((result.data.totalCount || 0) / options.limit),
        categoryId: categoryId
      }
    });

  } catch (error) {
    next(createError(500, '카테고리별 쿠팡 상품 조회 중 오류가 발생했습니다.', error));
  }
};

// 쿠팡 베스트 상품 조회
const getCoupangBestProducts = async (req, res, next) => {
  try {
    const { limit, categoryId, page, subId } = req.query;

    const options = {
      limit: parseInt(limit) || 20,
      categoryId: categoryId || '',
      page: parseInt(page) || 1,
      subId: subId || ''
    };

    const result = await coupangService.getBestProducts(options);

    if (!result.success) {
      return res.status(500).json({
        success: false,
        message: result.message,
        error: result.error
      });
    }

    // 응답 데이터 가공
    const products = result.data.data?.map(product => ({
      productId: product.productId,
      productName: product.productName,
      productPrice: product.productPrice,
      productImage: product.productImage,
      productUrl: coupangService.generateProductLink(product.productUrl, subId),
      rating: product.rating,
      ratingCount: product.ratingCount,
      discountRate: product.discountRate,
      originalPrice: product.originalPrice,
      vendorName: product.vendorName,
      categoryId: product.categoryId,
      categoryName: product.categoryName
    })) || [];

    res.json({
      success: true,
      message: result.message,
      data: {
        products,
        totalCount: result.data.totalCount || 0,
        currentPage: options.page,
        totalPages: Math.ceil((result.data.totalCount || 0) / options.limit),
        categoryId: categoryId || 'all'
      }
    });

  } catch (error) {
    next(createError(500, '쿠팡 베스트 상품 조회 중 오류가 발생했습니다.', error));
  }
};

// 쿠팡 상품 링크 생성
const generateCoupangLink = async (req, res, next) => {
  try {
    const { productUrl, subId } = req.body;

    if (!productUrl) {
      return res.status(400).json({
        success: false,
        message: '상품 URL이 필요합니다.'
      });
    }

    const trackingLink = coupangService.generateProductLink(productUrl, subId);

    if (!trackingLink) {
      return res.status(400).json({
        success: false,
        message: '유효하지 않은 쿠팡 상품 URL입니다.'
      });
    }

    res.json({
      success: true,
      message: '쿠팡 추적 링크가 생성되었습니다.',
      data: {
        originalUrl: productUrl,
        trackingLink: trackingLink,
        subId: subId || ''
      }
    });

  } catch (error) {
    next(createError(500, '쿠팡 링크 생성 중 오류가 발생했습니다.', error));
  }
};

module.exports = {
  searchCoupangProducts,
  getCoupangProductDetail,
  getCoupangProductsByCategory,
  getCoupangBestProducts,
  generateCoupangLink
}; 