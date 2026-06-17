import { defineStore } from 'pinia';
import { ref, computed } from 'vue';

export const useOrderStore = defineStore('order', () => {
  // 状态
  const orderList = ref([]);
  const currentOrder = ref(null);
  const pagination = ref({
    currentPage: 1,
    pageSize: 15,
    total: 0
  });
  const isLoading = ref(false);
  const error = ref(null);

  // 计算属性
  const filteredOrders = computed(() => {
    return orderList.value;
  });

  const paginatedOrders = computed(() => {
    const start = (pagination.value.currentPage - 1) * pagination.value.pageSize;
    const end = start + pagination.value.pageSize;
    return filteredOrders.value.slice(start, end);
  });

  // Actions
  const fetchOrders = async (page = 1, pageSize = 15) => {
    isLoading.value = true;
    error.value = null;
    try {
      // 模拟API调用
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // 模拟订单数据
      const mockOrders = generateMockOrders(page, pageSize);
      
      orderList.value = mockOrders.items;
      pagination.value = {
        currentPage: page,
        pageSize: pageSize,
        total: mockOrders.total
      };
      
      return mockOrders;
    } catch (err) {
      error.value = err.message || '获取订单列表失败';
      return null;
    } finally {
      isLoading.value = false;
    }
  };

  const fetchOrderDetail = async (orderId) => {
    isLoading.value = true;
    error.value = null;
    try {
      // 模拟API调用
      await new Promise(resolve => setTimeout(resolve, 500));
      
      // 模拟订单详情数据
      const mockOrder = generateMockOrderDetail(orderId);
      currentOrder.value = mockOrder;
      
      return mockOrder;
    } catch (err) {
      error.value = err.message || '获取订单详情失败';
      return null;
    } finally {
      isLoading.value = false;
    }
  };

  const createOrder = async (productId, quantity, dates) => {
    isLoading.value = true;
    error.value = null;
    try {
      // 模拟API调用
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // 模拟创建订单
      const newOrder = {
        id: Date.now(),
        productId: productId,
        productName: '模拟产品',
        productImage: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=travel%20destination%2C%20beautiful%20landscape&image_size=landscape_16_9',
        quantity: quantity,
        price: 100 * quantity,
        status: 'pending',
        createdAt: new Date().toISOString(),
        orderNumber: 'ORD' + Date.now(),
        dates: dates
      };
      
      orderList.value.unshift(newOrder);
      pagination.value.total++;
      
      return newOrder;
    } catch (err) {
      error.value = err.message || '创建订单失败';
      return null;
    } finally {
      isLoading.value = false;
    }
  };

  const cancelOrder = async (orderId) => {
    isLoading.value = true;
    error.value = null;
    try {
      // 模拟API调用
      await new Promise(resolve => setTimeout(resolve, 500));
      
      // 更新订单状态
      const order = orderList.value.find(o => o.id === orderId);
      if (order) {
        order.status = 'cancelled';
      }
      
      if (currentOrder.value && currentOrder.value.id === orderId) {
        currentOrder.value.status = 'cancelled';
      }
      
      return true;
    } catch (err) {
      error.value = err.message || '取消订单失败';
      return false;
    } finally {
      isLoading.value = false;
    }
  };

  const simulatePay = async (orderId) => {
    isLoading.value = true;
    error.value = null;
    try {
      // 模拟API调用
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // 更新订单状态
      const order = orderList.value.find(o => o.id === orderId);
      if (order) {
        order.status = 'paid';
      }
      
      if (currentOrder.value && currentOrder.value.id === orderId) {
        currentOrder.value.status = 'paid';
      }
      
      return true;
    } catch (err) {
      error.value = err.message || '支付失败';
      return false;
    } finally {
      isLoading.value = false;
    }
  };

  const submitReview = async (orderId, rating, content) => {
    isLoading.value = true;
    error.value = null;
    try {
      // 模拟API调用
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // 更新订单状态
      const order = orderList.value.find(o => o.id === orderId);
      if (order) {
        order.status = 'reviewed';
        order.review = {
          rating: rating,
          content: content,
          createdAt: new Date().toISOString()
        };
      }
      
      if (currentOrder.value && currentOrder.value.id === orderId) {
        currentOrder.value.status = 'reviewed';
        currentOrder.value.review = {
          rating: rating,
          content: content,
          createdAt: new Date().toISOString()
        };
      }
      
      return true;
    } catch (err) {
      error.value = err.message || '提交评价失败';
      return false;
    } finally {
      isLoading.value = false;
    }
  };

  // 辅助函数：生成模拟订单数据
  const generateMockOrders = (page, pageSize) => {
    const items = [];
    const total = 50;
    const statuses = ['pending', 'paid', 'completed', 'cancelled', 'reviewed'];
    const products = [
      {
        id: 1,
        name: '故宫博物院',
        image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=The%20Forbidden%20City%20in%20Beijing%2C%20China%2C%20aerial%20view%2C%20sunset%2C%20majestic%20palace&image_size=landscape_16_9'
      },
      {
        id: 2,
        name: '长城',
        image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=The%20Great%20Wall%20of%20China%2C%20mountainous%20landscape%2C%20sunrise%2C%20majestic&image_size=landscape_16_9'
      },
      {
        id: 3,
        name: '上海迪士尼',
        image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Shanghai%20Disneyland%2C%20castle%2C%20colorful%2C%20happy%20atmosphere&image_size=landscape_16_9'
      }
    ];

    for (let i = (page - 1) * pageSize + 1; i <= page * pageSize && i <= total; i++) {
      const product = products[Math.floor(Math.random() * products.length)];
      const status = statuses[Math.floor(Math.random() * statuses.length)];
      const quantity = Math.floor(1 + Math.random() * 5);
      const price = 100 * quantity;
      const createdAt = new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString();
      
      items.push({
        id: i,
        productId: product.id,
        productName: product.name,
        productImage: product.image,
        quantity: quantity,
        price: price,
        status: status,
        createdAt: createdAt,
        orderNumber: 'ORD' + (100000 + i),
        dates: status === 'pending' ? '2024-06-01 至 2024-06-03' : null
      });
    }

    return { items, total };
  };

  // 辅助函数：生成模拟订单详情数据
  const generateMockOrderDetail = (orderId) => {
    const statuses = ['pending', 'paid', 'completed', 'cancelled', 'reviewed'];
    const products = [
      {
        id: 1,
        name: '故宫博物院',
        image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=The%20Forbidden%20City%20in%20Beijing%2C%20China%2C%20aerial%20view%2C%20sunset%2C%20majestic%20palace&image_size=landscape_16_9'
      },
      {
        id: 2,
        name: '长城',
        image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=The%20Great%20Wall%20of%20China%2C%20mountainous%20landscape%2C%20sunrise%2C%20majestic&image_size=landscape_16_9'
      },
      {
        id: 3,
        name: '上海迪士尼',
        image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Shanghai%20Disneyland%2C%20castle%2C%20colorful%2C%20happy%20atmosphere&image_size=landscape_16_9'
      }
    ];

    const product = products[Math.floor(Math.random() * products.length)];
    const status = statuses[Math.floor(Math.random() * statuses.length)];
    const quantity = Math.floor(1 + Math.random() * 5);
    const price = 100 * quantity;
    const createdAt = new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString();
    
    const order = {
      id: orderId,
      productId: product.id,
      productName: product.name,
      productImage: product.image,
      quantity: quantity,
      price: price,
      status: status,
      createdAt: createdAt,
      orderNumber: 'ORD' + (100000 + orderId),
      dates: status === 'pending' ? '2024-06-01 至 2024-06-03' : null,
      customerInfo: {
        name: '张三',
        phone: '13800138000',
        email: 'zhangsan@example.com'
      }
    };

    if (status === 'reviewed') {
      order.review = {
        rating: 4 + Math.random(),
        content: '非常棒的体验，强烈推荐！',
        createdAt: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000).toISOString()
      };
    }

    return order;
  };

  return {
    // 状态
    orderList,
    currentOrder,
    pagination,
    isLoading,
    error,
    // 计算属性
    filteredOrders,
    paginatedOrders,
    // Actions
    fetchOrders,
    fetchOrderDetail,
    createOrder,
    cancelOrder,
    simulatePay,
    submitReview
  };
});