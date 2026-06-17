import axios from '@/utils/axiosInstance';

// 创建订单
export const createOrder = async (productId, quantity, dates, customerInfo) => {
  return await axios.post('/orders', {
    productId,
    quantity,
    dates,
    customerInfo
  });
};

// 获取订单列表
export const getOrders = async (page = 1, pageSize = 15, status = '') => {
  return await axios.get('/orders', {
    params: { page, pageSize, status }
  });
};

// 获取订单详情
export const getOrderDetail = async (orderId) => {
  return await axios.get(`/orders/${orderId}`);
};

// 取消订单
export const cancelOrder = async (orderId) => {
  return await axios.put(`/orders/${orderId}/cancel`);
};

// 模拟支付
export const simulatePay = async (orderId) => {
  return await axios.put(`/orders/${orderId}/pay`);
};

// 提交订单评价
export const submitOrderReview = async (orderId, rating, content, images = []) => {
  return await axios.post(`/orders/${orderId}/review`, {
    rating,
    content,
    images
  });
};

// 获取订单统计
export const getOrderStats = async () => {
  return await axios.get('/orders/stats');
};