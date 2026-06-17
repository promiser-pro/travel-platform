<template>
  <div class="content-section">
    <div class="content-card">
      <h2 class="page-title">我的订单</h2>
      <div class="order-tabs">
        <button 
          class="order-tab" 
          :class="{ active: activeOrderTab === 'all' }"
          @click="activeOrderTab = 'all'"
        >
          全部
        </button>
        <button 
          class="order-tab" 
          :class="{ active: activeOrderTab === 'pending' }"
          @click="activeOrderTab = 'pending'"
        >
          待支付
        </button>
        <button 
          class="order-tab" 
          :class="{ active: activeOrderTab === 'ongoing' }"
          @click="activeOrderTab = 'ongoing'"
        >
          出行中
        </button>
        <button 
          class="order-tab" 
          :class="{ active: activeOrderTab === 'completed' }"
          @click="activeOrderTab = 'completed'"
        >
          已完成
        </button>
        <button 
          class="order-tab" 
          :class="{ active: activeOrderTab === 'refund' }"
          @click="activeOrderTab = 'refund'"
        >
          退款/售后
        </button>
      </div>
      <div class="order-list">
        <!-- 加载状态 -->
        <div v-if="orderStore.loading" class="loading-state">
          <div v-for="i in 3" :key="i" class="order-skeleton"></div>
        </div>
        
        <!-- 订单卡片 -->
        <div 
          v-else
          v-for="order in filteredOrders" 
          :key="order.orderId"
          class="order-card"
        >
          <div class="order-content">
            <img :src="order.image" :alt="order.productName" class="order-image">
            <div class="order-info">
              <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
                <h3 class="order-title">{{ order.productName }}</h3>
                <span class="order-number">订单号：{{ order.orderId }}</span>
              </div>
              <div class="order-details">
                <div style="margin-bottom: 4px;">📅 出行日期：{{ order.dateStart }} ~ {{ order.dateEnd }}</div>
                <div>👥 人数：{{ order.adults }}成人 · {{ order.children }}儿童</div>
              </div>
              <div class="order-price">¥{{ order.totalPrice.toLocaleString() }}</div>
              <div style="display: flex; justify-content: space-between; align-items: center; margin-top: 12px;">
                <div 
                  class="order-status" 
                  :class="statusClassMap[order.status]"
                >
                  {{ statusTextMap[order.status] }}
                </div>
                <div class="order-actions">
                  <button class="order-btn order-btn-secondary" @click="viewOrderDetail(order.orderId)">查看详情</button>
                  <button 
                    v-if="order.canCancel"
                    class="order-btn order-btn-secondary"
                    @click="cancelOrder(order.orderId)"
                  >
                    取消订单
                  </button>
                  <button 
                    v-if="order.canPay"
                    class="order-btn order-btn-primary"
                    @click="goToPay(order.orderId)"
                  >
                    去支付
                  </button>
                  <button 
                    v-if="order.status === 'ongoing'"
                    class="order-btn order-btn-secondary"
                  >
                    申请售后
                  </button>
                  <button 
                    v-if="order.canReview"
                    class="order-btn order-btn-primary"
                    @click="writeReview(order.orderId)"
                  >
                    写评价
                  </button>
                  <button 
                    v-if="order.status === 'refund'"
                    class="order-btn order-btn-secondary"
                    @click="contactSupport()"
                  >
                    联系客服
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
        <!-- 空状态卡片 -->
        <div v-if="!orderStore.loading && filteredOrders.length === 0" class="empty-state">
          <div class="empty-state-card">
            <div class="empty-state-image">
              <img src="https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=colorful%20hot%20air%20balloon%20flying%20in%20warm%20orange%20sky&image_size=square" alt="暂无订单" class="empty-illustration">
            </div>
            <h3 class="empty-state-title">{{ emptyStateConfig.title }}</h3>
            <p class="empty-state-subtitle">{{ emptyStateConfig.subtitle }}</p>
            <button class="btn btn-primary" @click="handleEmptyStateAction">{{ emptyStateConfig.buttonText }}</button>
          </div>
        </div>
      </div>
      <!-- 分页器 -->
      <div v-if="!orderStore.loading && filteredOrders.length > 0" class="pagination">
        <button class="pagination-btn" :disabled="orderStore.page === 1" @click="orderStore.setPage(orderStore.page - 1)">上一页</button>
        <span class="pagination-info">第 {{ orderStore.page }} 页，共 {{ Math.ceil(orderStore.total / orderStore.pageSize) }} 页</span>
        <button class="pagination-btn" :disabled="orderStore.page * orderStore.pageSize >= orderStore.total" @click="orderStore.setPage(orderStore.page + 1)">下一页</button>
      </div>
    </div>
    
    <!-- 消息提示 -->
    <div v-if="message" :class="['message', message.type]" @click="message = null">
      {{ message.text }}
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useOrderStore } from '../../stores/order'
import { getStatusText, getStatusClass } from '../../utils/orderStatusUtils'

const router = useRouter()
const orderStore = useOrderStore()

// 响应式数据
const message = ref(null)
const activeOrderTab = ref('all')

// 空状态配置
const emptyStateConfig = ref({
  title: '暂无订单',
  subtitle: '你还没有任何旅行订单，现在就去探索吧',
  buttonText: '探索目的地'
})

// 状态映射：前端标签 -> 后端状态（支持中文和英文）
const STATUS_MAP = {
  all: [],
  pending: ['pending', '待支付'],
  ongoing: ['active', 'ongoing', '已支付', '出行中'],
  completed: ['completed', '已完成'],
  refund: ['cancelled', 'refund', '已取消', '已退款', 'refunding']
}

// 计算属性
const filteredOrders = computed(() => {
  const allOrders = orderStore.orders
  const currentTab = activeOrderTab.value
  
  if (currentTab === 'all') {
    return allOrders
  }
  
  const targetStatuses = STATUS_MAP[currentTab] || []
  return allOrders.filter(order => {
    const orderStatus = order.status || order.statusText
    return targetStatuses.includes(orderStatus)
  })
})

// 方法
const showMessage = (text, type = 'success') => {
  message.value = { text, type }
  setTimeout(() => {
    message.value = null
  }, 3000)
}

// 订单操作相关方法
const viewOrderDetail = (orderId) => {
  showMessage(`查看订单详情：${orderId}`, 'info')
}

const cancelOrder = async (orderId) => {
  if (confirm('确认取消订单？取消后订单将进入退款流程，预计3-5个工作日到账。')) {
    const success = await orderStore.cancelOrder(orderId)
    if (success) {
      showMessage('订单已取消', 'success')
    } else {
      showMessage('取消订单失败，请稍后重试', 'error')
    }
  }
}

const goToPay = async (orderId) => {
  const success = await orderStore.payOrder(orderId)
  if (success) {
    showMessage('支付成功', 'success')
  } else {
    showMessage('支付失败，请稍后重试', 'error')
  }
}

const writeReview = async (orderId) => {
  // 模拟评价数据
  const reviewData = {
    rating: 5,
    content: '非常满意的旅行体验！',
    images: []
  }
  const success = await orderStore.submitReview(orderId, reviewData)
  if (success) {
    showMessage('评价成功', 'success')
  } else {
    showMessage('提交评价失败，请稍后重试', 'error')
  }
}

const contactSupport = () => {
  showMessage('联系客服', 'info')
}

const handleEmptyStateAction = () => {
  switch (activeOrderTab.value) {
    case 'all':
      // 跳转到首页
      router.push('/')
      break
    case 'pending':
      // 跳转到收藏夹
      router.push('/profile/favorites')
      break
    case 'ongoing':
      // 跳转到首页热门行程
      router.push('/destinations')
      break
    case 'completed':
      // 跳转到评价页面
      router.push('/profile/reviews')
      break
    case 'refund':
      // 联系客服
      contactSupport()
      break
  }
}

// 监听订单标签切换，更新空状态配置和订单列表
watch(activeOrderTab, (newTab) => {
  // 更新空状态配置
  const emptyStateConfigs = {
    all: {
      title: '暂无订单',
      subtitle: '你还没有任何旅行订单，现在就去探索吧',
      buttonText: '探索目的地'
    },
    pending: {
      title: '没有待支付的订单',
      subtitle: '你已经有心仪的行程了吗？快去支付吧',
      buttonText: '查看我的收藏'
    },
    ongoing: {
      title: '暂无出行中的行程',
      subtitle: '预订行程后，这里会展示你的旅途安排',
      buttonText: '浏览热门行程'
    },
    completed: {
      title: '还没有完成的旅行',
      subtitle: '完成订单后，可以在这里评价和晒图哦',
      buttonText: '去看看精彩评价'
    },
    refund: {
      title: '没有售后订单',
      subtitle: '如有问题，请联系客服',
      buttonText: '联系客服'
    }
  }
  emptyStateConfig.value = emptyStateConfigs[newTab]
  
  // 更新订单状态并获取订单列表
  orderStore.setStatus(newTab)
  orderStore.fetchOrders()
})

// 生命周期
onMounted(() => {
  // 初始化订单数据
  orderStore.fetchOrders()
  // 设置 storage 监听器
  orderStore.setupStorageListener()
})
</script>

<style scoped>
/* 内容区域 */
.content-section {
  margin-bottom: 40px;
}

.content-card {
  background: rgba(30, 20, 15, 0.75);
  backdrop-filter: blur(16px);
  border: 1px solid rgba(255, 200, 150, 0.25);
  border-radius: 24px;
  padding: 32px;
  box-shadow: 0 20px 35px -10px rgba(0, 0, 0, 0.4);
  animation: slideInRight 0.8s ease-out;
  position: relative;
  z-index: 1;
}

.page-title {
  font-size: 24px;
  font-weight: 700;
  color: #ffffff;
  margin-bottom: 32px;
  background: linear-gradient(135deg, #f59e0b, #f97316);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

/* 订单标签 */
.order-tabs {
  display: flex;
  gap: 8px;
  margin-bottom: 24px;
  overflow-x: auto;
  padding-bottom: 8px;
}

.order-tab {
  padding: 8px 16px;
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 200, 150, 0.3);
  border-radius: 20px;
  color: #d4a373;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
  white-space: nowrap;
}

.order-tab:hover {
  background: rgba(255, 200, 150, 0.2);
  color: #fed7aa;
}

.order-tab.active {
  background: linear-gradient(135deg, #f59e0b, #f97316);
  color: white;
  border-color: #f59e0b;
}

/* 订单列表 */
.order-list {
  margin-bottom: 24px;
}

/* 加载状态 */
.loading-state {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.order-skeleton {
  height: 120px;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 12px;
  animation: skeleton-loading 1.5s ease-in-out infinite;
}

@keyframes skeleton-loading {
  0% {
    opacity: 0.5;
  }
  50% {
    opacity: 1;
  }
  100% {
    opacity: 0.5;
  }
}

/* 订单卡片 */
.order-card {
  background: rgba(255, 255, 255, 0.05);
  border-radius: 16px;
  padding: 16px;
  margin-bottom: 16px;
  transition: all 0.3s ease;
}

.order-card:hover {
  background: rgba(255, 255, 255, 0.08);
  transform: translateY(-2px);
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.2);
}

.order-content {
  display: flex;
  gap: 16px;
}

.order-image {
  width: 120px;
  height: 120px;
  object-fit: cover;
  border-radius: 8px;
  flex-shrink: 0;
}

.order-info {
  flex: 1;
  min-width: 0;
}

.order-title {
  font-size: 16px;
  font-weight: 600;
  color: #ffffff;
  margin-bottom: 8px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.order-number {
  font-size: 12px;
  color: #d4a373;
}

.order-details {
  font-size: 14px;
  color: #d4a373;
  margin-bottom: 8px;
}

.order-price {
  font-size: 18px;
  font-weight: 600;
  color: #f59e0b;
  margin-bottom: 12px;
}

.order-status {
  font-size: 14px;
  font-weight: 500;
  padding: 4px 12px;
  border-radius: 12px;
}

.order-status-pending {
  background: rgba(245, 158, 11, 0.2);
  color: #f59e0b;
}

.order-status-ongoing {
  background: rgba(16, 185, 129, 0.2);
  color: #10b981;
}

.order-status-completed {
  background: rgba(59, 130, 246, 0.2);
  color: #3b82f6;
}

.order-status-refund {
  background: rgba(239, 68, 68, 0.2);
  color: #ef4444;
}

.order-actions {
  display: flex;
  gap: 8px;
}

.order-btn {
  padding: 6px 12px;
  border: none;
  border-radius: 6px;
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
}

.order-btn-primary {
  background: linear-gradient(135deg, #f59e0b, #f97316);
  color: white;
}

.order-btn-primary:hover {
  transform: translateY(-1px);
  box-shadow: 0 2px 4px rgba(245, 158, 11, 0.3);
}

.order-btn-secondary {
  background: rgba(255, 200, 150, 0.2);
  color: #fed7aa;
  border: 1px solid rgba(255, 200, 150, 0.3);
}

.order-btn-secondary:hover {
  background: rgba(255, 200, 150, 0.3);
  transform: translateY(-1px);
}

/* 空状态 */
.empty-state {
  text-align: center;
  padding: 40px 0;
}

.empty-state-card {
  background: rgba(255, 255, 255, 0.05);
  border-radius: 16px;
  padding: 32px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
}

.empty-state-image {
  margin-bottom: 16px;
}

.empty-illustration {
  width: 120px;
  height: 120px;
  object-fit: cover;
  border-radius: 50%;
}

.empty-state-title {
  font-size: 18px;
  font-weight: 600;
  color: #ffffff;
  margin-bottom: 8px;
}

.empty-state-subtitle {
  font-size: 14px;
  color: #d4a373;
  margin-bottom: 16px;
}

/* 分页器 */
.pagination {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 16px;
  margin-top: 24px;
}

.pagination-btn {
  padding: 8px 16px;
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 200, 150, 0.3);
  border-radius: 8px;
  color: #d4a373;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
}

.pagination-btn:hover:not(:disabled) {
  background: rgba(255, 200, 150, 0.2);
  color: #fed7aa;
}

.pagination-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.pagination-info {
  font-size: 14px;
  color: #d4a373;
}

/* 按钮 */
.btn {
  padding: 12px 24px;
  border: none;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
}

.btn-primary {
  background: linear-gradient(135deg, #f59e0b, #f97316);
  color: white;
}

.btn-primary:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 8px rgba(245, 158, 11, 0.3);
}

/* 消息提示 */
.message {
  position: fixed;
  top: 20px;
  right: 20px;
  padding: 12px 24px;
  border-radius: 8px;
  color: white;
  font-size: 14px;
  font-weight: 500;
  z-index: 1000;
  cursor: pointer;
  animation: slideInRight 0.3s ease;
}

.message.success {
  background: rgba(16, 185, 129, 0.9);
}

.message.error {
  background: rgba(239, 68, 68, 0.9);
}

.message.info {
  background: rgba(59, 130, 246, 0.9);
}

/* 动画 */
@keyframes slideInRight {
  from {
    opacity: 0;
    transform: translateX(50px);
  }
  to {
    opacity: 1;
    transform: translateX(0);
  }
}

/* 响应式设计 */
@media (max-width: 768px) {
  .content-card {
    padding: 20px;
  }
  
  .page-title {
    font-size: 20px;
    margin-bottom: 24px;
  }
  
  .order-content {
    flex-direction: column;
    gap: 12px;
  }
  
  .order-image {
    width: 100%;
    height: 180px;
  }
  
  .order-actions {
    flex-wrap: wrap;
  }
  
  .order-btn {
    flex: 1;
    min-width: 80px;
  }
  
  .empty-state-card {
    padding: 24px;
  }
  
  .empty-illustration {
    width: 100px;
    height: 100px;
  }
  
  .empty-state-title {
    font-size: 16px;
  }
  
  .empty-state-subtitle {
    font-size: 13px;
  }
  
  .pagination {
    gap: 12px;
  }
  
  .pagination-btn {
    padding: 6px 12px;
    font-size: 13px;
  }
  
  .pagination-info {
    font-size: 13px;
  }
}
</style>