// 订单服务
import axios from 'axios';
import apiService from './api.js';
import cacheService from './cacheService';

// 订单状态常量
export const ORDER_STATUS = {
  PENDING: 'pending',
  PENDING_CONFIRM: 'pending_confirm',
  CONFIRMED: 'confirmed',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled',
  REFUNDING: 'refunding'
};

// 订单状态映射
export const ORDER_STATUS_TEXT = {
  [ORDER_STATUS.PENDING]: '待支付',
  [ORDER_STATUS.PENDING_CONFIRM]: '待确认',
  [ORDER_STATUS.CONFIRMED]: '已确认',
  [ORDER_STATUS.COMPLETED]: '已完成',
  [ORDER_STATUS.CANCELLED]: '已取消',
  [ORDER_STATUS.REFUNDING]: '售后中'
};

// 订单状态类型
export const ORDER_STATUS_TYPE = {
  [ORDER_STATUS.PENDING]: 'warning',
  [ORDER_STATUS.PENDING_CONFIRM]: 'info',
  [ORDER_STATUS.CONFIRMED]: 'success',
  [ORDER_STATUS.COMPLETED]: 'success',
  [ORDER_STATUS.CANCELLED]: 'danger',
  [ORDER_STATUS.REFUNDING]: 'warning'
};

// 模拟订单数据
let orders = [];

// 从localStorage加载订单数据
const loadOrdersFromLocalStorage = (userId = null) => {
  try {
    if (!localStorage) {
      console.warn('localStorage不可用，使用默认订单数据');
      return;
    }
    
    const userStr = localStorage.getItem('user');
    if (userStr) {
      try {
        const user = JSON.parse(userStr);
        userId = user.id;
      } catch (e) {
        console.error('解析用户信息失败:', e);
      }
    }
    
    const key = userId ? `travelOrders_${userId}` : 'travelOrders';
    const savedOrders = localStorage.getItem(key);
    if (savedOrders) {
      try {
        const parsedOrders = JSON.parse(savedOrders);
        if (Array.isArray(parsedOrders)) {
          orders = parsedOrders;
        } else {
          console.error('localStorage中的订单数据格式错误，使用默认数据');
        }
      } catch (e) {
        console.error('解析订单数据失败:', e);
      }
    }
  } catch (error) {
    console.error('从localStorage加载订单失败:', error);
  }
};

// 保存订单数据到localStorage
const saveOrdersToLocalStorage = (userId = null) => {
  try {
    if (!localStorage) {
      console.warn('localStorage不可用，无法保存订单数据');
      return;
    }
    
    const userStr = localStorage.getItem('user');
    if (userStr) {
      try {
        const user = JSON.parse(userStr);
        userId = user.id;
      } catch (e) {
        console.error('解析用户信息失败:', e);
      }
    }
    
    const key = userId ? `travelOrders_${userId}` : 'travelOrders';
    localStorage.setItem(key, JSON.stringify(orders));
  } catch (error) {
    console.error('保存订单到localStorage失败:', error);
  }
};

// 生成订单号
const generateOrderNo = () => {
  const date = new Date();
  const dateStr = date.getFullYear().toString() + 
    String(date.getMonth() + 1).padStart(2, '0') + 
    String(date.getDate()).padStart(2, '0');
  const randomStr = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
  return `ORD${dateStr}${randomStr}`;
};

// 生成支付凭证号
const generatePaymentVoucher = () => {
  const date = new Date();
  const timestamp = date.getFullYear().toString() + 
    String(date.getMonth() + 1).padStart(2, '0') + 
    String(date.getDate()).padStart(2, '0') +
    String(date.getHours()).padStart(2, '0') +
    String(date.getMinutes()).padStart(2, '0') +
    String(date.getSeconds()).padStart(2, '0');
  const randomStr = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
  const voucher = `VOUCHER${timestamp}${randomStr}`;
  
  // 检查凭证号是否已存在，确保唯一性
  const existingVoucher = orders.find(order => order.paymentVoucher === voucher);
  if (existingVoucher) {
    // 如果已存在，重新生成
    return generatePaymentVoucher();
  }
  
  return voucher;
};

// 订单服务
const orderService = {
  // 日志记录方法
  logError(error, context) {
    const timestamp = new Date().toISOString();
    console.error(`[${timestamp}] [${context}] 错误:`, error.message || error);
  },
  
  // 初始化订单数据
  initOrders(userId = null) {
    const userStr = localStorage.getItem('user');
    const user = userStr ? JSON.parse(userStr) : { id: 1 };
    
    loadOrdersFromLocalStorage(user.id);
    
    if (orders.length === 0) {
      const defaultOrders = [
        {
          id: 1,
          orderNo: 'ORD202603190001',
          userId: user.id,
          productId: 1,
          productName: '故宫博物院',
          skuInfo: { date: '2026-03-20', ticketType: '成人票' },
          quantity: 2,
          totalPrice: 12000, // 分
          discountAmount: 0,
          payAmount: 12000,
          status: ORDER_STATUS.COMPLETED,
          contactName: '张三',
          contactPhone: '13800138001',
          travelers: [
            { name: '张三', idType: '身份证', idNumber: '110101199001011234' },
            { name: '李四', idType: '身份证', idNumber: '110101199001015678' }
          ],
          paymentVoucher: 'VOUCHER202603191000001234',
          paidAt: '2026-03-19 10:15:00',
          confirmedAt: '2026-03-19 10:20:00',
          completedAt: '2026-03-20 18:00:00',
          createdAt: '2026-03-19 10:00:00'
        },
        {
          id: 2,
          orderNo: 'ORD202603190002',
          userId: user.id,
          productId: 4,
          productName: '黄山',
          skuInfo: { date: '2026-03-25', ticketType: '成人票' },
          quantity: 1,
          totalPrice: 23000,
          discountAmount: 0,
          payAmount: 23000,
          status: ORDER_STATUS.PENDING,
          contactName: '王五',
          contactPhone: '13900139001',
          travelers: [
            { name: '王五', idType: '身份证', idNumber: '110101199001019876' }
          ],
          paymentDeadline: '2026-03-19 11:30:00',
          createdAt: '2026-03-19 11:00:00'
        },
        {
          id: 3,
          orderNo: 'ORD202603190003',
          userId: user.id,
          productId: 2,
          productName: '华东五市6日游',
          skuInfo: { date: '2026-04-01', packageType: '标准套餐' },
          quantity: 2,
          totalPrice: 736000,
          discountAmount: 10000,
          payAmount: 726000,
          status: ORDER_STATUS.PENDING_CONFIRM,
          contactName: '赵六',
          contactPhone: '13700137001',
          travelers: [
            { name: '赵六', idType: '身份证', idNumber: '110101199001014321' },
            { name: '钱七', idType: '身份证', idNumber: '110101199001018765' }
          ],
          paymentVoucher: 'VOUCHER202603191200005678',
          paidAt: '2026-03-19 12:30:00',
          createdAt: '2026-03-19 12:00:00'
        }
      ];
      
      orders = defaultOrders;
      saveOrdersToLocalStorage(user.id);
    }
  },

  // 获取订单列表
  async getOrders(page = 1, pageSize = 10, userId = null, filters = {}) {
    try {
      const userStr = localStorage.getItem('user');
      const user = userStr ? JSON.parse(userStr) : { id: 1 };
      
      // 生成缓存键
      const cacheKey = `orders_${user.id}_${page}_${pageSize}_${JSON.stringify(filters)}`;
      
      // 尝试从缓存获取
      const cachedData = cacheService.get(cacheKey);
      if (cachedData) {
        return cachedData;
      }
      
      // 从localStorage加载订单数据
      loadOrdersFromLocalStorage(user.id);
      
      // 应用过滤条件
      let filteredOrders = orders;
      if (userId) {
        filteredOrders = filteredOrders.filter(order => order.userId === userId);
      }
      
      // 应用搜索过滤
      if (filters.searchKeyword) {
        const keyword = filters.searchKeyword.toLowerCase();
        filteredOrders = filteredOrders.filter(order => 
          order.orderNo.toLowerCase().includes(keyword) ||
          order.productName.toLowerCase().includes(keyword) ||
          (order.contactName && order.contactName.toLowerCase().includes(keyword)) ||
          (order.contactPhone && order.contactPhone.includes(keyword))
        );
      }
      
      // 应用日期范围过滤
      if (filters.startDate) {
        const startDate = new Date(filters.startDate);
        filteredOrders = filteredOrders.filter(order => new Date(order.createdAt) >= startDate);
      }
      if (filters.endDate) {
        const endDate = new Date(filters.endDate);
        endDate.setHours(23, 59, 59, 999);
        filteredOrders = filteredOrders.filter(order => new Date(order.createdAt) <= endDate);
      }
      
      // 应用状态过滤
      if (filters.status) {
        filteredOrders = filteredOrders.filter(order => order.status === filters.status);
      }
      
      // 实现真正的分页加载
      const start = (page - 1) * pageSize;
      const end = start + pageSize;
      const paginatedOrders = filteredOrders.slice(start, end);
      
      const result = {
        data: paginatedOrders,
        total: filteredOrders.length
      };
      
      // 缓存结果，有效期5分钟
      cacheService.set(cacheKey, result, 5 * 60 * 1000);
      
      return result;
    } catch (error) {
      this.logError(error, '获取订单列表');
      return {
        data: [],
        total: 0
      };
    }
  },
  
  // 获取订单详情
  async getOrderByOrderNo(orderNo) {
    try {
      const userStr = localStorage.getItem('user');
      const user = userStr ? JSON.parse(userStr) : { id: 1 };
      
      const cacheKey = `order_detail_${user.id}_${orderNo}`;
      const cachedOrder = cacheService.getCachedApiResponse(cacheKey);
      if (cachedOrder) {
        return cachedOrder;
      }
      
      loadOrdersFromLocalStorage(user.id);
      const order = orders.find(order => order.orderNo === orderNo);
      
      if (order) {
        // 验证订单归属，确保用户只能访问自己的订单
        if (order.userId !== user.id) {
          throw new Error('无权访问此订单');
        }
        
        cacheService.cacheApiResponse(cacheKey, order, 600000);
      }
      return order;
    } catch (error) {
      this.logError(error, '获取订单详情');
      return null;
    }
  },
  
  // 创建订单
  async createOrder(orderData) {
    try {
      // 验证参数
      if (!orderData || !orderData.items || orderData.items.length === 0) {
        throw new Error('订单商品不能为空');
      }
      if (!orderData.totalPrice || orderData.totalPrice <= 0) {
        throw new Error('订单金额必须大于0');
      }
      if (!orderData.contactName || !orderData.contactPhone) {
        throw new Error('联系人信息不能为空');
      }
      if (!orderData.travelers || orderData.travelers.length === 0) {
        throw new Error('旅客信息不能为空');
      }
      
      const userStr = localStorage.getItem('user');
      const user = userStr ? JSON.parse(userStr) : { id: 1 };
      
      const product = orderData.items[0];
      const newOrder = {
        id: orders.length + 1,
        orderNo: generateOrderNo(),
        userId: user.id,
        productId: product.productId,
        productName: product.name,
        skuInfo: product.skuInfo || {},
        quantity: product.quantity,
        totalPrice: orderData.totalPrice * 100, // 转换为分
        discountAmount: (orderData.discountAmount || 0) * 100,
        payAmount: (orderData.totalPrice - (orderData.discountAmount || 0)) * 100,
        status: ORDER_STATUS.PENDING,
        contactName: orderData.contactName,
        contactPhone: orderData.contactPhone,
        travelers: orderData.travelers,
        paymentDeadline: new Date(Date.now() + 30 * 60 * 1000).toLocaleString('zh-CN'), // 30分钟后
        createdAt: new Date().toLocaleString('zh-CN')
      };
      
      orders.push(newOrder);
      saveOrdersToLocalStorage(user.id);
      
      return newOrder;
    } catch (error) {
      this.logError(error, '创建订单');
      throw error;
    }
  },
  
  // 模拟支付
  async payOrder(orderNo, isPaid) {
    try {
      const userStr = localStorage.getItem('user');
      const user = userStr ? JSON.parse(userStr) : { id: 1 };
      
      loadOrdersFromLocalStorage(user.id);
      const order = orders.find(order => order.orderNo === orderNo);
      
      if (!order) {
        throw new Error('订单不存在');
      }
      
      // 验证订单归属
      if (order.userId !== user.id) {
        throw new Error('无权操作此订单');
      }
      
      if (order.status !== ORDER_STATUS.PENDING) {
        throw new Error('订单状态不允许支付');
      }
      
      if (isPaid) {
        // 支付成功
        // 检查产品是否为即时确认类型
        // 这里可以根据产品类型判断，暂时默认所有景点为即时确认
        const isInstantConfirm = true; // 实际项目中应该从产品信息中获取
        
        order.status = isInstantConfirm ? ORDER_STATUS.CONFIRMED : ORDER_STATUS.PENDING_CONFIRM;
        order.paymentVoucher = generatePaymentVoucher();
        order.paidAt = new Date().toLocaleString('zh-CN');
        
        if (isInstantConfirm) {
          order.confirmedAt = new Date().toLocaleString('zh-CN');
        }
        
        // 模拟库存扣减
        this.reduceInventory(order);
        
        // 记录操作日志
        this.logOrderAction(order.id, 'pay', ORDER_STATUS.PENDING, order.status);
      }
      
      saveOrdersToLocalStorage(user.id);
      return order;
    } catch (error) {
      this.logError(error, '支付订单');
      throw error;
    }
  },
  
  // 取消订单
  async cancelOrder(orderId) {
    try {
      const userStr = localStorage.getItem('user');
      const user = userStr ? JSON.parse(userStr) : { id: 1 };
      
      loadOrdersFromLocalStorage(user.id);
      const order = orders.find(order => order.id === parseInt(orderId));
      
      if (!order) {
        throw new Error('订单不存在');
      }
      
      // 验证订单归属
      if (order.userId !== user.id) {
        throw new Error('无权操作此订单');
      }
      
      if (order.status !== ORDER_STATUS.PENDING && order.status !== ORDER_STATUS.PENDING_CONFIRM) {
        throw new Error('订单状态不允许取消');
      }
      
      const beforeStatus = order.status;
      order.status = ORDER_STATUS.CANCELLED;
      
      // 恢复库存
      if (beforeStatus === ORDER_STATUS.PENDING_CONFIRM) {
        this.restoreInventory(order);
      }
      
      // 记录操作日志
      this.logOrderAction(order.id, 'cancel', beforeStatus, order.status);
      
      saveOrdersToLocalStorage(user.id);
      return order;
    } catch (error) {
      this.logError(error, '取消订单');
      throw error;
    }
  },
  
  // 申请退款
  async requestRefund(orderId, reason) {
    try {
      const userStr = localStorage.getItem('user');
      const user = userStr ? JSON.parse(userStr) : { id: 1 };
      
      loadOrdersFromLocalStorage(user.id);
      const order = orders.find(order => order.id === parseInt(orderId));
      
      if (!order) {
        throw new Error('订单不存在');
      }
      
      // 验证订单归属
      if (order.userId !== user.id) {
        throw new Error('无权操作此订单');
      }
      
      if (order.status !== ORDER_STATUS.CONFIRMED) {
        throw new Error('订单状态不允许退款');
      }
      
      const beforeStatus = order.status;
      order.status = ORDER_STATUS.REFUNDING;
      order.refundReason = reason;
      order.refundRequestTime = new Date().toLocaleString('zh-CN');
      
      // 记录操作日志
      this.logOrderAction(order.id, 'refund', beforeStatus, order.status);
      
      saveOrdersToLocalStorage(user.id);
      return order;
    } catch (error) {
      this.logError(error, '申请退款');
      throw error;
    }
  },
  
  // 后台确认订单
  async confirmOrder(orderId) {
    try {
      loadOrdersFromLocalStorage();
      const order = orders.find(order => order.id === parseInt(orderId));
      
      if (!order) {
        throw new Error('订单不存在');
      }
      
      if (order.status !== ORDER_STATUS.PENDING_CONFIRM) {
        throw new Error('订单状态不允许确认');
      }
      
      const beforeStatus = order.status;
      order.status = ORDER_STATUS.CONFIRMED;
      order.confirmedAt = new Date().toLocaleString('zh-CN');
      
      // 记录操作日志
      this.logOrderAction(order.id, 'confirm', beforeStatus, order.status);
      
      saveOrdersToLocalStorage(order.userId);
      return order;
    } catch (error) {
      this.logError(error, '确认订单');
      throw error;
    }
  },
  
  // 完成订单
  async completeOrder(orderId) {
    try {
      loadOrdersFromLocalStorage();
      const order = orders.find(order => order.id === parseInt(orderId));
      
      if (!order) {
        throw new Error('订单不存在');
      }
      
      if (order.status !== ORDER_STATUS.CONFIRMED) {
        throw new Error('订单状态不允许完成');
      }
      
      const beforeStatus = order.status;
      order.status = ORDER_STATUS.COMPLETED;
      order.completedAt = new Date().toLocaleString('zh-CN');
      
      // 记录操作日志
      this.logOrderAction(order.id, 'complete', beforeStatus, order.status);
      
      saveOrdersToLocalStorage(order.userId);
      return order;
    } catch (error) {
      this.logError(error, '完成订单');
      throw error;
    }
  },
  
  // 修改订单
  async modifyOrder(orderId, modificationData) {
    try {
      const userStr = localStorage.getItem('user');
      const user = userStr ? JSON.parse(userStr) : { id: 1 };
      
      loadOrdersFromLocalStorage(user.id);
      const order = orders.find(order => order.id === parseInt(orderId));
      
      if (!order) {
        throw new Error('订单不存在');
      }
      
      // 验证订单归属
      if (order.userId !== user.id) {
        throw new Error('无权操作此订单');
      }
      
      if (order.status !== ORDER_STATUS.PENDING && order.status !== ORDER_STATUS.PENDING_CONFIRM) {
        throw new Error('订单状态不允许修改');
      }
      
      const beforeStatus = order.status;
      
      // 记录修改前的订单状态
      const beforeData = {
        skuInfo: { ...order.skuInfo },
        quantity: order.quantity,
        contactName: order.contactName,
        contactPhone: order.contactPhone,
        travelers: [...order.travelers]
      };
      
      // 更新订单信息
      if (modificationData.skuInfo) {
        order.skuInfo = { ...order.skuInfo, ...modificationData.skuInfo };
      }
      if (modificationData.quantity !== undefined) {
        order.quantity = modificationData.quantity;
      }
      if (modificationData.contactName) {
        order.contactName = modificationData.contactName;
      }
      if (modificationData.contactPhone) {
        order.contactPhone = modificationData.contactPhone;
      }
      if (modificationData.travelers) {
        order.travelers = modificationData.travelers;
      }
      
      // 重新计算价格（如果数量或sku信息改变）
      if (modificationData.quantity || modificationData.skuInfo) {
        // 这里应该调用价格计算服务，暂时使用简单逻辑
        const basePrice = order.totalPrice / order.quantity / 100;
        order.quantity = modificationData.quantity || order.quantity;
        order.totalPrice = Math.round(basePrice * order.quantity * 100);
        order.payAmount = order.totalPrice - order.discountAmount;
      }
      
      // 记录操作日志
      this.logOrderAction(order.id, 'modify', beforeStatus, order.status, {
        beforeData,
        afterData: modificationData
      });
      
      saveOrdersToLocalStorage(user.id);
      return order;
    } catch (error) {
      this.logError(error, '修改订单');
      throw error;
    }
  },

  // 取消订单
  async cancelOrder(orderId, cancellationReason = '') {
    try {
      loadOrdersFromLocalStorage();
      const order = orders.find(order => order.id === parseInt(orderId));
      
      if (!order) {
        throw new Error('订单不存在');
      }
      
      if (order.status !== ORDER_STATUS.PENDING && 
          order.status !== ORDER_STATUS.PENDING_CONFIRM && 
          order.status !== ORDER_STATUS.CONFIRMED) {
        throw new Error('订单状态不允许取消');
      }
      
      const beforeStatus = order.status;
      order.status = ORDER_STATUS.CANCELLED;
      order.cancellationReason = cancellationReason;
      order.cancelledAt = new Date().toLocaleString('zh-CN');
      
      // 计算退款金额（根据退款政策）
      const refundAmount = this.calculateRefundAmount(order);
      order.refundAmount = refundAmount;
      
      // 记录操作日志
      this.logOrderAction(order.id, 'cancel', beforeStatus, order.status, {
        reason: cancellationReason,
        refundAmount: refundAmount
      });
      
      saveOrdersToLocalStorage(order.userId);
      return order;
    } catch (error) {
      this.logError(error, '取消订单');
      throw error;
    }
  },

  // 计算退款金额
  calculateRefundAmount(order) {
    // 根据订单状态和时间计算退款金额
    const now = new Date();
    const orderDate = new Date(order.createdAt);
    const hoursDiff = (now - orderDate) / (1000 * 60 * 60);
    
    let refundRate = 0;
    
    if (order.status === ORDER_STATUS.PENDING) {
      // 未支付订单，全额退款
      refundRate = 1;
    } else if (order.status === ORDER_STATUS.PENDING_CONFIRM) {
      // 待确认订单，90%退款
      refundRate = 0.9;
    } else if (order.status === ORDER_STATUS.CONFIRMED) {
      if (hoursDiff < 24) {
        // 24小时内，80%退款
        refundRate = 0.8;
      } else if (hoursDiff < 72) {
        // 72小时内，50%退款
        refundRate = 0.5;
      } else {
        // 超过72小时，不退款
        refundRate = 0;
      }
    }
    
    return Math.round(order.payAmount * refundRate);
  },
  
  // 模拟库存扣减
  reduceInventory(order) {
    console.log('库存扣减:', order);
    // 实际项目中这里应该调用库存服务
  },
  
  // 模拟库存恢复
  restoreInventory(order) {
    console.log('库存恢复:', order);
    // 实际项目中这里应该调用库存服务
  },
  
  // 获取订单统计
  getOrderStats(userId = null) {
    loadOrdersFromLocalStorage();
    
    let filteredOrders = orders;
    if (userId) {
      filteredOrders = filteredOrders.filter(order => order.userId === userId);
    }
    
    const stats = {
      totalOrders: filteredOrders.length,
      pendingOrders: filteredOrders.filter(order => order.status === ORDER_STATUS.PENDING).length,
      pendingConfirmOrders: filteredOrders.filter(order => order.status === ORDER_STATUS.PENDING_CONFIRM).length,
      confirmedOrders: filteredOrders.filter(order => order.status === ORDER_STATUS.CONFIRMED).length,
      completedOrders: filteredOrders.filter(order => order.status === ORDER_STATUS.COMPLETED).length,
      cancelledOrders: filteredOrders.filter(order => order.status === ORDER_STATUS.CANCELLED).length,
      refundingOrders: filteredOrders.filter(order => order.status === ORDER_STATUS.REFUNDING).length,
      totalAmount: filteredOrders.reduce((sum, order) => {
        return sum + (order.payAmount || 0);
      }, 0) / 100 // 转换为元
    };
    
    return stats;
  },
  
  // 记录订单操作日志
  logOrderAction(orderId, action, beforeStatus, afterStatus, additionalData = {}) {
    try {
      const userStr = localStorage.getItem('user');
      const user = userStr ? JSON.parse(userStr) : { id: 'system' };
      
      const logEntry = {
        id: Date.now(),
        orderId: orderId,
        operator: user.id.toString(),
        action: action,
        beforeStatus: beforeStatus,
        afterStatus: afterStatus,
        additionalData: additionalData,
        createdAt: new Date().toLocaleString('zh-CN')
      };
      
      // 保存日志到localStorage
      const logs = JSON.parse(localStorage.getItem('orderLogs') || '[]');
      logs.push(logEntry);
      localStorage.setItem('orderLogs', JSON.stringify(logs));
      
      console.log('订单操作日志记录:', logEntry);
    } catch (error) {
      console.error('记录订单操作日志失败:', error);
    }
  },

  // 提交评价
  async submitReview(orderId, reviewData) {
    try {
      loadOrdersFromLocalStorage();
      const order = orders.find(order => order.id === parseInt(orderId));
      
      if (!order) {
        throw new Error('订单不存在');
      }
      
      if (order.status !== ORDER_STATUS.COMPLETED) {
        throw new Error('订单状态不允许评价');
      }
      
      // 模拟评价提交
      // 实际项目中这里应该调用后端API
      console.log('提交评价:', orderId, reviewData);
      
      // 在订单中添加评价信息
      order.review = {
        rating: reviewData.rating,
        content: reviewData.content,
        images: reviewData.images,
        submittedAt: new Date().toLocaleString('zh-CN')
      };
      
      // 保存到localStorage
      saveOrdersToLocalStorage(order.userId);
      
      // 记录操作日志
      this.logOrderAction(order.id, 'review', order.status, order.status, {
        reviewData: reviewData
      });
      
      return order;
    } catch (error) {
      this.logError(error, '提交评价');
      throw error;
    }
  },

  // 清除订单缓存
  clearOrderCache(userId = null) {
    try {
      for (let page = 1; page <= 10; page++) {
        for (let pageSize = 10; pageSize <= 100; pageSize += 10) {
          const cacheKey1 = `orders_${userId || 'all'}_${page}_${pageSize}`;
          const cacheKey2 = `api_${cacheKey1}`;
          cacheService.remove(cacheKey1);
          cacheService.remove(cacheKey2);
        }
      }
      
      orders.forEach(order => {
        const cacheKey = `order_detail_${order.orderNo}`;
        const apiCacheKey = `api_${cacheKey}`;
        cacheService.remove(cacheKey);
        cacheService.remove(apiCacheKey);
      });
    } catch (error) {
      console.error('清除订单缓存失败:', error);
    }
  }
};

export default orderService;