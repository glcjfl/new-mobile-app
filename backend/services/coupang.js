const axios = require('axios');
const crypto = require('crypto');

class CoupangService {
  constructor() {
    this.accessKey = process.env.COUPANG_ACCESS_KEY;
    this.secretKey = process.env.COUPANG_SECRET_KEY;
    this.baseUrl = 'https://api-gateway.coupang.com';
    this.partnerId = process.env.COUPANG_PARTNER_ID;
  }

  // HMAC-SHA256 서명 생성
  generateSignature(method, url, secretKey, accessKey) {
    const timestamp = Date.now().toString();
    const message = method + ' ' + url + '\n' + timestamp + '\n' + accessKey;
    const signature = crypto.createHmac('sha256', secretKey).update(message).digest('hex');
    return { signature, timestamp };
  }

  // 상품 검색
  async searchProducts(keyword, options = {}) {
    try {
      const {
        limit = 20,
        subId = '',
        categoryId = '',
        sort = 'scoreDesc', // scoreDesc, priceAsc, priceDesc, saleCountDesc
        page = 1
      } = options;

      const endpoint = '/v2/providers/affiliate_open_api/apis/openapi/v1/products/search';
      const queryParams = new URLSearchParams({
        keyword: keyword,
        limit: limit.toString(),
        subId: subId,
        categoryId: categoryId,
        sort: sort,
        page: page.toString()
      });

      const url = endpoint + '?' + queryParams.toString();
      const { signature, timestamp } = this.generateSignature('GET', url, this.secretKey, this.accessKey);

      const response = await axios.get(this.baseUrl + url, {
        headers: {
          'Authorization': `CEA algorithm=HmacSHA256, access-key=${this.accessKey}, signed-date=${timestamp}, signature=${signature}`,
          'Content-Type': 'application/json'
        }
      });

      return {
        success: true,
        data: response.data,
        message: '쿠팡 상품 검색이 완료되었습니다.'
      };

    } catch (error) {
      console.error('쿠팡 API 호출 오류:', error.response?.data || error.message);
      return {
        success: false,
        error: error.response?.data || error.message,
        message: '쿠팡 상품 검색 중 오류가 발생했습니다.'
      };
    }
  }

  // 상품 상세 정보 조회
  async getProductDetail(productId, options = {}) {
    try {
      const { subId = '' } = options;
      
      const endpoint = '/v2/providers/affiliate_open_api/apis/openapi/v1/products/detail';
      const queryParams = new URLSearchParams({
        productId: productId,
        subId: subId
      });

      const url = endpoint + '?' + queryParams.toString();
      const { signature, timestamp } = this.generateSignature('GET', url, this.secretKey, this.accessKey);

      const response = await axios.get(this.baseUrl + url, {
        headers: {
          'Authorization': `CEA algorithm=HmacSHA256, access-key=${this.accessKey}, signed-date=${timestamp}, signature=${signature}`,
          'Content-Type': 'application/json'
        }
      });

      return {
        success: true,
        data: response.data,
        message: '쿠팡 상품 상세 정보 조회가 완료되었습니다.'
      };

    } catch (error) {
      console.error('쿠팡 상품 상세 API 호출 오류:', error.response?.data || error.message);
      return {
        success: false,
        error: error.response?.data || error.message,
        message: '쿠팡 상품 상세 정보 조회 중 오류가 발생했습니다.'
      };
    }
  }

  // 카테고리별 상품 조회
  async getProductsByCategory(categoryId, options = {}) {
    try {
      const {
        limit = 20,
        subId = '',
        sort = 'scoreDesc',
        page = 1
      } = options;

      const endpoint = '/v2/providers/affiliate_open_api/apis/openapi/v1/products/category';
      const queryParams = new URLSearchParams({
        categoryId: categoryId,
        limit: limit.toString(),
        subId: subId,
        sort: sort,
        page: page.toString()
      });

      const url = endpoint + '?' + queryParams.toString();
      const { signature, timestamp } = this.generateSignature('GET', url, this.secretKey, this.accessKey);

      const response = await axios.get(this.baseUrl + url, {
        headers: {
          'Authorization': `CEA algorithm=HmacSHA256, access-key=${this.accessKey}, signed-date=${timestamp}, signature=${signature}`,
          'Content-Type': 'application/json'
        }
      });

      return {
        success: true,
        data: response.data,
        message: '카테고리별 쿠팡 상품 조회가 완료되었습니다.'
      };

    } catch (error) {
      console.error('쿠팡 카테고리 API 호출 오류:', error.response?.data || error.message);
      return {
        success: false,
        error: error.response?.data || error.message,
        message: '카테고리별 쿠팡 상품 조회 중 오류가 발생했습니다.'
      };
    }
  }

  // 베스트 상품 조회
  async getBestProducts(options = {}) {
    try {
      const {
        limit = 20,
        subId = '',
        categoryId = '',
        page = 1
      } = options;

      const endpoint = '/v2/providers/affiliate_open_api/apis/openapi/v1/products/best';
      const queryParams = new URLSearchParams({
        limit: limit.toString(),
        subId: subId,
        categoryId: categoryId,
        page: page.toString()
      });

      const url = endpoint + '?' + queryParams.toString();
      const { signature, timestamp } = this.generateSignature('GET', url, this.secretKey, this.accessKey);

      const response = await axios.get(this.baseUrl + url, {
        headers: {
          'Authorization': `CEA algorithm=HmacSHA256, access-key=${this.accessKey}, signed-date=${timestamp}, signature=${signature}`,
          'Content-Type': 'application/json'
        }
      });

      return {
        success: true,
        data: response.data,
        message: '쿠팡 베스트 상품 조회가 완료되었습니다.'
      };

    } catch (error) {
      console.error('쿠팡 베스트 상품 API 호출 오류:', error.response?.data || error.message);
      return {
        success: false,
        error: error.response?.data || error.message,
        message: '쿠팡 베스트 상품 조회 중 오류가 발생했습니다.'
      };
    }
  }

  // 상품 링크 생성 (클릭 추적용)
  generateProductLink(productUrl, subId = '') {
    if (!productUrl) return null;
    
    const baseUrl = 'https://www.coupang.com';
    const trackingParams = new URLSearchParams({
      vendorItemId: this.extractVendorItemId(productUrl),
      itemId: this.extractItemId(productUrl),
      partnerId: this.partnerId
    });

    if (subId) {
      trackingParams.append('subId', subId);
    }

    return `${baseUrl}/vp/products/detail?${trackingParams.toString()}`;
  }

  // URL에서 vendorItemId 추출
  extractVendorItemId(url) {
    const match = url.match(/vendorItemId=([^&]+)/);
    return match ? match[1] : '';
  }

  // URL에서 itemId 추출
  extractItemId(url) {
    const match = url.match(/itemId=([^&]+)/);
    return match ? match[1] : '';
  }
}

module.exports = new CoupangService(); 