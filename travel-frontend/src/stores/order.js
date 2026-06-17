import { defineStore } from 'pinia'
import api from '../api'
import { useRefreshStore } from './refresh'
import { ORDER_STATUS, isPendingStatus, isOngoingStatus, isCompletedStatus, isCancelledStatus, isRefundStatus } from '../utils/orderStatusUtils'

export const useOrderStore = defineStore('order', {
  state: () => ({
    orders: [],
    currentOrder: null,
    loading: false,
    error: null,
    page: 1,
    pageSize: 10,
    total: 0,
    status: 'all'
  }),
  
  getters: {
    getOrder: (state) => (orderId) => {
      return state.orders.find(order => order.id === orderId)
    },
    
    pendingOrders: (state) => {
      return state.orders.filter(order => isPendingStatus(order.status))
    },
    
    ongoingOrders: (state) => {
      return state.orders.filter(order => isOngoingStatus(order.status))
    },
    
    completedOrders: (state) => {
      return state.orders.filter(order => isCompletedStatus(order.status))
    },
    
    cancelledOrders: (state) => {
      return state.orders.filter(order => isCancelledStatus(order.status) || isRefundStatus(order.status))
    }
  },
  
  actions: {
    transformOrder(backendOrder) {
      let productSnapshot = {};
      try {
        if (backendOrder.productSnapshot) {
          productSnapshot = JSON.parse(backendOrder.productSnapshot);
        }
      } catch (e) {
        console.warn('解析产品快照失败:', e);
      }
      
      const statusMap = {
        [ORDER_STATUS.待支付]: ORDER_STATUS.PENDING,
        [ORDER_STATUS.已支付]: ORDER_STATUS.ACTIVE,
        [ORDER_STATUS.出行中]: ORDER_STATUS.ONGOING,
        [ORDER_STATUS.已完成]: ORDER_STATUS.COMPLETED,
        [ORDER_STATUS.已取消]: ORDER_STATUS.CANCELLED,
        [ORDER_STATUS.已退款]: ORDER_STATUS.REFUND
      };
      
      const productImage = productSnapshot.productImage || backendOrder.productImage || 
        'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Huangshan%20Mountain%20peaks%20with%20clouds%20and%20sunlight%20real%20photo%20high%20quality&image_size=landscape_4_3';
      
      const productName = productSnapshot.productName || backendOrder.productName || '黄山风景区';
      
      return {
        id: backendOrder.id,
        orderId: backendOrder.orderNo,
        orderNo: backendOrder.orderNo,
        status: statusMap[backendOrder.status] || backendOrder.status,
        statusText: backendOrder.status,
        product: {
          id: productSnapshot.productId || backendOrder.productId,
          name: productName,
          image: productImage,
          description: productSnapshot.productLocation || backendOrder.productDesc || '',
          price: productSnapshot.productPrice || backendOrder.totalPrice,
          type: productSnapshot.productType || backendOrder.productType || 'attraction'
        },
        productImage: productImage,
        productName: productName,
        productType: productSnapshot.productType || backendOrder.productType || 'attraction',
        productDesc: productSnapshot.productLocation || backendOrder.productDesc || '',
        travelDate: backendOrder.checkInDate || backendOrder.orderDate || new Date().toISOString().split('T')[0],
        peopleCount: backendOrder.num || 1,
        num: backendOrder.num || 1,
        totalPrice: backendOrder.totalPrice,
        contactName: backendOrder.contactName,
        contactPhone: backendOrder.contactPhone,
        createdAt: backendOrder.createdAt,
        createTime: backendOrder.createdAt,
        payMethod: backendOrder.payMethod,
        payTime: backendOrder.payTime
      };
    },
    
    async fetchOrders(status = null) {
      this.loading = true
      this.error = null
      
      try {
        const params = {};
        if (status && status !== 'all') {
          params.status = status;
        }
        
        console.log('[订单列表] 请求参数:', params);
        const response = await api.get('/order/list', { params });
        console.log('[订单列表] 响应:', response.data);
        
        if (response.data.success) {
          const rawOrders = response.data.data || [];
          this.orders = rawOrders.map(order => this.transformOrder(order));
          console.log('[订单列表] 转换后订单:', this.orders);
          return this.orders
        } else {
          this.error = response.data.message
          return []
        }
      } catch (error) {
        this.error = '获取订单列表失败'
        console.error('获取订单列表失败:', error)
        return []
      } finally {
        this.loading = false
      }
    },
    
    async fetchOrderDetail(orderId) {
      this.loading = true
      this.error = null
      
      try {
        const response = await api.get(`/order/${orderId}`)
        if (response.data.success) {
          this.currentOrder = this.transformOrder(response.data.data)
          return this.currentOrder
        } else {
          this.error = response.data.message
          return null
        }
      } catch (error) {
        this.error = '获取订单详情失败'
        console.error('获取订单详情失败:', error)
        return null
      } finally {
        this.loading = false
      }
    },
    
    async cancelOrder(orderId) {
      this.loading = true
      this.error = null
      
      try {
        const response = await api.post(`/order/cancel/${orderId}`)
        if (response.data.success) {
          await this.fetchOrders()
          const refreshStore = useRefreshStore()
          refreshStore.triggerOrdersRefresh()
          return true
        } else {
          this.error = response.data.message
          throw new Error(response.data.message)
        }
      } catch (error) {
        this.error = error.userMessage || '取消订单失败'
        console.error('取消订单失败:', error)
        throw error
      } finally {
        this.loading = false
      }
    },
    
    async payOrder(orderId) {
      this.loading = true
      this.error = null
      
      try {
        const response = await api.post(`/order/pay/${orderId}`)
        if (response.data.success) {
          await this.fetchOrders()
          const refreshStore = useRefreshStore()
          refreshStore.triggerOrdersRefresh()
          return response.data.data
        } else {
          this.error = response.data.message
          throw new Error(response.data.message)
        }
      } catch (error) {
        this.error = error.userMessage || '支付订单失败'
        console.error('支付订单失败:', error)
        throw error
      } finally {
        this.loading = false
      }
    },
    
    async createOrder(orderData) {
      this.loading = true
      this.error = null
      
      try {
        const requestId = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
        console.log('[创建订单] 请求参数:', JSON.stringify(orderData, null, 2));
        console.log('[创建订单] X-Request-ID:', requestId);
        const response = await api.post('/order/create', orderData, {
          headers: {
            'X-Request-ID': requestId
          }
        })
        console.log('[创建订单] 响应:', response);
        if (response.data.success) {
          await this.fetchOrders()
          const refreshStore = useRefreshStore()
          refreshStore.triggerOrdersRefresh()
          return response.data.data
        } else {
          this.error = response.data.message
          throw new Error(response.data.message)
        }
      } catch (error) {
        this.error = error.userMessage || '创建订单失败'
        console.error('创建订单失败:', error)
        if (error.response) {
          console.error('[创建订单] 后端返回状态码:', error.response.status);
          console.error('[创建订单] 后端返回数据:', error.response.data);
        }
        throw error
      } finally {
        this.loading = false
      }
    },
    
    clearError() {
      this.error = null
    },
    
    setStatus(status) {
      this.status = status
    },
    
    setPage(page) {
      this.page = page
    },
    
    setupStorageListener() {
      window.addEventListener('storage', (e) => {
        if (e.key === 'orders-updated') {
          this.fetchOrders()
        }
      })
    }
  }
})
