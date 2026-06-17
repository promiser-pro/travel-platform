<template>
  <!-- 固定背景 -->
  <FixedBackground />
  
  <div class="order-list">
    <!-- 加载状态 -->
    <div v-if="loading" class="loading-container">
      <div class="loading-spinner"></div>
      <p>加载中...</p>
    </div>
    
    <!-- 错误状态 -->
    <div v-else-if="error" class="empty-container">
      <div class="empty-icon">⚠️</div>
      <p>获取订单列表失败</p>
      <button class="primary-btn" @click="getOrders">重新加载</button>
    </div>
    
    <!-- 无订单状态 -->
    <div v-else-if="orders.length === 0" class="empty-container">
      <div class="empty-icon">📋</div>
      <p>暂无订单，去探索吧</p>
      <button class="primary-btn" @click="goHome">去首页</button>
    </div>
    
    <!-- 订单列表 -->
    <div v-else class="container">
      <div class="page-header">
        <h1>我的订单</h1>
      </div>
      
      <!-- 状态筛选标签 -->
      <div class="status-filter">
        <button 
          v-for="tab in tabs" 
          :key="tab.name"
          :class="['filter-btn', { active: activeTab === tab.name }]"
          @click="switchTab(tab.name)"
        >
          {{ tab.label }}
        </button>
      </div>
      
      <!-- 订单卡片列表 -->
      <div class="order-cards">
        <div 
          v-for="(order, index) in filteredOrders" 
          :key="order.id || order.orderId" 
          class="order-card"
          :style="{ animationDelay: `${index * 0.1}s` }"
        >
          <!-- 订单头部 -->
          <div class="order-header">
            <div class="order-info">
              <span class="order-no">订单号：{{ order.orderNo }}</span>
              <span class="order-time">{{ order.createdAt }}</span>
            </div>
            <span :class="['status-tag', getStatusTagType(order.status)]">{{ getStatusText(order.status) }}</span>
          </div>
          
          <!-- 产品信息 -->
          <div class="product-info">
            <div class="product-icon">{{ getProductIcon(order.productType || order.type) }}</div>
            <div class="product-details">
              <h3 class="product-name" @click="goToProductDetail(order)">{{ order.productName }}</h3>
              <div class="product-meta">
                <span v-if="order.skuInfo && order.skuInfo.date" class="meta-item">
                  📅 {{ order.skuInfo.date }}
                </span>
                <span v-else-if="order.dateStart" class="meta-item">
                  📅 {{ order.dateStart }}{{ order.dateEnd ? ' 至 ' + order.dateEnd : '' }}
                </span>
                <span class="meta-item">
                  👥 {{ order.quantity || order.adults }}{{ order.children ? '成人 ' + order.children + '儿童' : '人' }}
                </span>
              </div>
            </div>
            <div class="order-price">
              ¥{{ ((order.payAmount ? order.payAmount / 100 : order.totalPrice)).toFixed(2) }}
            </div>
          </div>
          
          <!-- 操作按钮 -->
          <div class="order-actions">
            <button class="action-btn primary" @click="viewOrderDetail(order.orderNo)">查看详情</button>
            <button v-if="order.status === 'pending' || order.canPay" class="action-btn success" @click="goToPayment(order.orderNo)">立即支付</button>
            <button v-if="(order.status === 'pending' || order.status === 'pending_confirm') || order.canCancel" class="action-btn danger" @click="cancelOrder(order.id || order.orderId)">取消订单</button>
            <button v-if="order.status === 'completed' || order.canReview" class="action-btn warning" @click="writeReview(order.id || order.orderId)">写评价</button>
          </div>
        </div>
      </div>
      
      <!-- 翻页组件 -->
      <div class="pagination" v-if="total > pageSize">
        <button 
          class="pagination-btn" 
          :disabled="currentPage === 1"
          @click="changePage(currentPage - 1)"
        >
          上一页
        </button>
        <span class="pagination-info">
          第 {{ currentPage }} 页，共 {{ Math.ceil(total / pageSize) }} 页
        </span>
        <button 
          class="pagination-btn" 
          :disabled="currentPage >= Math.ceil(total / pageSize)"
          @click="changePage(currentPage + 1)"
        >
          下一页
        </button>
      </div>
    </div>
  </div>
</template>

<script>
import { useOrderStore } from '../stores/order'
import FixedBackground from '../components/FixedBackground.vue'
import { getStatusText, getStatusTagType } from '../utils/orderStatusUtils'

export default {
  components: {
    FixedBackground
  },
  setup() {
    const orderStore = useOrderStore()
    
    // 初始化 storage 监听器
    orderStore.setupStorageListener()
    
    return {
      orderStore
    }
  },
  data() {
    return {
      activeTab: 'all',
      tabs: [
        { name: 'all', label: '全部' },
        { name: 'pending', label: '待支付' },
        { name: 'confirmed', label: '出行中' },
        { name: 'completed', label: '已完成' },
        { name: 'refunding', label: '退款/售后' }
      ],
      searchKeyword: '',
      dateRange: {
        start: '',
        end: ''
      },
      searchTimer: null,
      error: false
    }
  },
  computed: {
    orders() {
      return this.orderStore.orders
    },
    loading() {
      return this.orderStore.loading
    },
    total() {
      return this.orderStore.total
    },
    pageSize() {
      return this.orderStore.pageSize
    },
    currentPage() {
      return this.orderStore.page
    },
    filteredOrders() {
      if (this.activeTab === 'all') {
        return this.orders
      } else {
        // 适配不同状态命名
        const statusMap = {
          'pending': ['pending', '待支付'],
          'confirmed': ['confirmed', 'ongoing', '出行中'],
          'completed': ['completed', '已完成'],
          'refunding': ['refunding', 'refund', '退款/售后']
        }
        const statuses = statusMap[this.activeTab] || [this.activeTab]
        return this.orders.filter(order => statuses.includes(order.status))
      }
    }
  },
  methods: {
    // 防抖搜索
    debouncedSearch() {
      clearTimeout(this.searchTimer)
      this.searchTimer = setTimeout(() => {
        this.orderStore.page = 1
        this.getOrders()
      }, 300)
    },
    // 切换标签
    switchTab(tabName) {
      this.activeTab = tabName
      this.orderStore.page = 1
      this.orderStore.currentStatus = tabName === 'all' ? 'all' : tabName
      this.orderStore.fetchOrders()
    },
    // 改变页码
    changePage(page) {
      if (page < 1 || page > Math.ceil(this.total / this.pageSize)) {
        return
      }
      this.orderStore.page = page
      this.orderStore.fetchOrders()
    },
    // 重置筛选
    resetFilters() {
      this.searchKeyword = ''
      this.dateRange.start = ''
      this.dateRange.end = ''
      this.orderStore.page = 1
      this.orderStore.fetchOrders()
    },
    // 获取订单列表
    getOrders() {
      // 这里可以添加额外的筛选逻辑
      this.error = false
      this.orderStore.fetchOrders().catch(() => {
        this.error = true
      })
    },
    // 获取产品图标
    getProductIcon(productType) {
      const icons = {
        'attraction': '🏞️',
        'hotel': '🏨',
        'restaurant': '🍽️',
        'tour': '🚌',
        'scenic': '🏞️'
      }
      return icons[productType] || '📦'
    },
    // 跳转到产品详情页
    goToProductDetail(order) {
      const productType = order.productType || order.type
      const productSlug = order.productSlug || order.slug
      if (!productType) return
      
      let path = ''
      switch (productType) {
        case 'attraction':
        case 'scenic':
          path = `/attraction/${productSlug || order.productId}`
          break
        case 'hotel':
          path = `/hotel/${productSlug || order.productId}`
          break
        case 'restaurant':
          path = `/restaurant/${productSlug || order.productId}`
          break
        case 'tour':
          path = `/route/detail/${order.productId}`
          break
        default:
          return
      }
      this.$router.push(path)
    },
    // 查看订单详情
    viewOrderDetail(orderNo) {
      this.$router.push(`/order/detail/${orderNo}`)
    },
    // 去支付
    goToPayment(orderNo) {
      this.$router.push(`/order/payment/${orderNo}`)
    },
    // 取消订单
    async cancelOrder(orderId) {
      try {
        const result = await this.orderStore.cancelOrder(orderId)
        if (result) {
          alert('订单已取消')
          this.orderStore.fetchOrders()
        } else {
          alert('取消订单失败')
        }
      } catch (error) {
        console.error('取消订单失败:', error)
        alert('取消订单失败')
      }
    },
    // 写评价
    writeReview(orderId) {
      // 这里可以跳转到评价页面或显示评价弹窗
      alert('写评价功能开发中')
    },
    // 申请退款
    async requestRefund(orderId) {
      try {
        const reason = prompt('请输入退款原因:')
        if (!reason) return
        
        // 这里可以调用 orderStore 的退款方法
        alert('退款申请已提交')
        this.orderStore.fetchOrders()
      } catch (error) {
        console.error('申请退款失败:', error)
        alert('申请退款失败')
      }
    },
    // 去首页
    goHome() {
      this.$router.push('/')
    },
    // 返回
    goBack() {
      this.$router.back()
    }
  },
  mounted() {
    // 初始化订单数据
    this.getOrders()
  }
}
</script>

<style scoped>
.order-list {
  min-height: 100vh;
  padding: 20px;
  position: relative;
  z-index: 1;
}

/* 容器 */
.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 24px;
}

/* 页面标题 */
.page-header {
  margin-bottom: 32px;
  text-align: center;
}

.page-header h1 {
  font-size: 32px;
  font-weight: 800;
  color: white;
  background: linear-gradient(135deg, #f59e0b, #f97316);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  margin: 0;
}

/* 状态筛选标签 */
.status-filter {
  display: flex;
  gap: 12px;
  margin-bottom: 32px;
  overflow-x: auto;
  padding-bottom: 12px;
  scrollbar-width: thin;
  scrollbar-color: rgba(255, 200, 150, 0.5) rgba(30, 20, 15, 0.5);
}

.status-filter::-webkit-scrollbar {
  height: 8px;
}

.status-filter::-webkit-scrollbar-track {
  background: rgba(30, 20, 15, 0.5);
  border-radius: 4px;
}

.status-filter::-webkit-scrollbar-thumb {
  background: rgba(255, 200, 150, 0.5);
  border-radius: 4px;
}

.filter-btn {
  padding: 10px 24px;
  background: rgba(30, 20, 15, 0.7);
  backdrop-filter: blur(16px);
  border: 1px solid rgba(255, 200, 150, 0.25);
  border-radius: 25px;
  color: #d4a373;
  cursor: pointer;
  font-size: 14px;
  font-weight: 500;
  transition: all 0.3s ease;
  white-space: nowrap;
}

.filter-btn:hover {
  background: rgba(45, 30, 20, 0.8);
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
}

.filter-btn.active {
  background: linear-gradient(135deg, #f59e0b, #f97316);
  color: white;
  border-color: transparent;
  box-shadow: 0 4px 12px rgba(245, 158, 11, 0.3);
}

/* 订单卡片列表 */
.order-cards {
  display: flex;
  flex-direction: column;
  gap: 24px;
  margin-bottom: 32px;
}

/* 订单卡片 */
.order-card {
  background: rgba(30, 20, 15, 0.75);
  backdrop-filter: blur(16px);
  border: 1px solid rgba(255, 200, 150, 0.25);
  border-radius: 24px;
  padding: 24px;
  box-shadow: 0 20px 35px -10px rgba(0, 0, 0, 0.4);
  transition: all 0.3s ease;
  animation: slideUp 0.6s ease-out forwards;
  opacity: 0;
  transform: translateY(30px);
}

.order-card:hover {
  background: rgba(45, 30, 20, 0.85);
  backdrop-filter: blur(20px);
  box-shadow: 0 30px 45px -12px rgba(0, 0, 0, 0.5);
  transform: translateY(-5px);
  border-color: rgba(255, 200, 150, 0.4);
}

/* 订单头部 */
.order-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  padding-bottom: 16px;
  border-bottom: 1px solid rgba(255, 200, 150, 0.15);
}

.order-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.order-no {
  font-size: 14px;
  color: #d4a373;
  font-weight: 500;
}

.order-time {
  font-size: 12px;
  color: rgba(212, 163, 115, 0.7);
}

/* 状态标签 */
.status-tag {
  padding: 6px 16px;
  border-radius: 16px;
  font-size: 14px;
  font-weight: 600;
  transition: all 0.3s ease;
}

.status-tag.warning {
  background: rgba(255, 193, 7, 0.2);
  color: #ffc107;
  border: 1px solid rgba(255, 193, 7, 0.3);
  animation: pulse 2s ease-in-out infinite;
}

.status-tag.info {
  background: rgba(23, 162, 184, 0.2);
  color: #17a2b8;
  border: 1px solid rgba(23, 162, 184, 0.3);
}

.status-tag.success {
  background: rgba(40, 167, 69, 0.2);
  color: #28a745;
  border: 1px solid rgba(40, 167, 69, 0.3);
}

.status-tag.danger {
  background: rgba(220, 53, 69, 0.2);
  color: #dc3545;
  border: 1px solid rgba(220, 53, 69, 0.3);
}

@keyframes pulse {
  0%, 100% {
    box-shadow: 0 0 0 0 rgba(255, 193, 7, 0.4);
  }
  70% {
    box-shadow: 0 0 0 10px rgba(255, 193, 7, 0);
  }
}

/* 产品信息 */
.product-info {
  display: flex;
  align-items: flex-start;
  gap: 20px;
  margin-bottom: 20px;
  padding-bottom: 20px;
  border-bottom: 1px solid rgba(255, 200, 150, 0.15);
}

.product-icon {
  font-size: 32px;
  flex-shrink: 0;
  margin-top: 4px;
}

.product-details {
  flex: 1;
}

.product-name {
  font-size: 18px;
  font-weight: 600;
  color: white;
  margin-bottom: 12px;
  cursor: pointer;
  transition: color 0.3s ease;
}

.product-name:hover {
  color: #f59e0b;
}

.product-meta {
  display: flex;
  gap: 20px;
  flex-wrap: wrap;
}

.meta-item {
  font-size: 14px;
  color: #d4a373;
  display: flex;
  align-items: center;
  gap: 4px;
}

.order-price {
  font-size: 24px;
  font-weight: 700;
  color: #f59e0b;
  flex-shrink: 0;
  text-align: right;
}

/* 操作按钮 */
.order-actions {
  display: flex;
  gap: 12px;
  justify-content: flex-end;
  flex-wrap: wrap;
}

.action-btn {
  padding: 8px 20px;
  border: none;
  border-radius: 12px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
  flex-shrink: 0;
}

.action-btn.primary {
  background: rgba(255, 200, 150, 0.2);
  color: #f59e0b;
  border: 1px solid rgba(255, 200, 150, 0.3);
}

.action-btn.primary:hover {
  background: rgba(255, 200, 150, 0.3);
  transform: translateY(-2px);
}

.action-btn.success {
  background: linear-gradient(135deg, #28a745, #218838);
  color: white;
}

.action-btn.success:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(40, 167, 69, 0.3);
}

.action-btn.danger {
  background: linear-gradient(135deg, #dc3545, #c82333);
  color: white;
}

.action-btn.danger:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(220, 53, 69, 0.3);
}

.action-btn.warning {
  background: linear-gradient(135deg, #ffc107, #e0a800);
  color: #212529;
}

.action-btn.warning:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(255, 193, 7, 0.3);
}

/* 加载状态 */
.loading-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 100px 0;
  text-align: center;
  position: relative;
  z-index: 1;
}

.loading-spinner {
  border: 4px solid rgba(255, 200, 150, 0.2);
  border-top: 4px solid #f59e0b;
  border-radius: 50%;
  width: 40px;
  height: 40px;
  animation: spin 1s linear infinite;
  margin-bottom: 20px;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.loading-container p {
  color: #d4a373;
  font-size: 16px;
  margin: 0;
}

/* 空状态 */
.empty-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 100px 0;
  text-align: center;
  position: relative;
  z-index: 1;
}

.empty-icon {
  font-size: 64px;
  margin-bottom: 20px;
}

.empty-container p {
  font-size: 18px;
  color: #d4a373;
  margin-bottom: 24px;
}

/* 按钮 */
.primary-btn {
  padding: 12px 32px;
  background: linear-gradient(135deg, #f59e0b, #f97316);
  color: white;
  border: none;
  border-radius: 25px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 4px 12px rgba(245, 158, 11, 0.3);
}

.primary-btn:hover {
  transform: translateY(-3px);
  box-shadow: 0 8px 16px rgba(245, 158, 11, 0.4);
}

/* 分页 */
.pagination {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 16px;
  margin-top: 32px;
  position: relative;
  z-index: 1;
}

.pagination-btn {
  padding: 10px 20px;
  background: rgba(30, 20, 15, 0.7);
  backdrop-filter: blur(16px);
  border: 1px solid rgba(255, 200, 150, 0.25);
  border-radius: 12px;
  color: #d4a373;
  cursor: pointer;
  font-size: 14px;
  transition: all 0.3s ease;
}

.pagination-btn:hover:not(:disabled) {
  background: rgba(45, 30, 20, 0.8);
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
}

.pagination-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
  transform: none;
  box-shadow: none;
}

.pagination-info {
  font-size: 14px;
  color: #d4a373;
  font-weight: 500;
}

/* 动画 */
@keyframes slideUp {
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* 响应式设计 */
@media (max-width: 1024px) {
  .order-card {
    padding: 20px;
  }
  
  .product-info {
    gap: 16px;
  }
  
  .product-icon {
    font-size: 28px;
  }
  
  .order-price {
    font-size: 20px;
  }
}

@media (max-width: 768px) {
  .order-list {
    padding: 12px;
  }
  
  .container {
    padding: 0 16px;
  }
  
  .page-header h1 {
    font-size: 24px;
  }
  
  .status-filter {
    gap: 8px;
  }
  
  .filter-btn {
    padding: 8px 16px;
    font-size: 12px;
  }
  
  .order-card {
    padding: 16px;
    border-radius: 16px;
  }
  
  .order-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }
  
  .product-info {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }
  
  .product-icon {
    font-size: 24px;
  }
  
  .product-meta {
    gap: 12px;
  }
  
  .order-price {
    align-self: flex-end;
    font-size: 20px;
  }
  
  .order-actions {
    flex-direction: column;
    align-items: stretch;
  }
  
  .action-btn {
    padding: 10px;
    text-align: center;
  }
  
  .pagination {
    flex-direction: column;
    gap: 8px;
  }
  
  .pagination-btn {
    padding: 8px 16px;
    font-size: 12px;
  }
}

@media (max-width: 480px) {
  .page-header h1 {
    font-size: 20px;
  }
  
  .product-name {
    font-size: 16px;
  }
  
  .meta-item {
    font-size: 12px;
  }
  
  .order-price {
    font-size: 18px;
  }
  
  .action-btn {
    font-size: 12px;
    padding: 8px;
  }
}
</style>