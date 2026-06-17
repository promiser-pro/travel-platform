import axios from '@/utils/axiosInstance';

// 获取产品列表
export const getProducts = async (type, params = {}) => {
  return await axios.get('/products', {
    params: {
      type,
      ...params
    }
  });
};

// 获取产品详情
export const getProductDetail = async (type, slug) => {
  return await axios.get(`/products/${type}/${slug}`);
};

// 获取产品评价
export const getProductReviews = async (productId, page = 1, pageSize = 15) => {
  return await axios.get('/products/reviews', {
    params: { productId, page, pageSize }
  });
};

// 提交产品评价
export const submitReview = async (productId, rating, content, images = []) => {
  return await axios.post('/products/reviews', {
    productId,
    rating,
    content,
    images
  });
};

// 获取热门产品
export const getPopularProducts = async (type, limit = 10) => {
  return await axios.get('/products/popular', {
    params: { type, limit }
  });
};

// 获取推荐产品
export const getRecommendedProducts = async (limit = 10) => {
  return await axios.get('/products/recommended', {
    params: { limit }
  });
};

// 搜索产品
export const searchProducts = async (keyword, type = '', page = 1, pageSize = 15) => {
  return await axios.get('/products/search', {
    params: { keyword, type, page, pageSize }
  });
};