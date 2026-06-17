<template>
  <div class="orders-page">
    <!-- 未登录提示 -->
    <UnauthorizedPrompt 
      v-if="!isAuthenticated" 
      title="尚未登录"
      message="你需要登录后才能查看订单"
      buttonText="去登录"
    />
    
    <!-- 已登录状态下的订单内容 -->
    <div v-else class="container">
      <!-- 页面头部 -->
      <div class="page-header">
        <div class="breadcrumb">
          <router-link to="/">首页</router-link>
          <span> / </span>
          <span class="current">我的订单</span>
        </div>
        <h1>我的订单</h1>
        <p>管理您的所有旅行订单</p>
      </div>
      
      <!-- 订单状态标签栏 -->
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
      
      <!-- 订单列表 -->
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
import { ref, computed, onMounted, watch, onBeforeUnmount } from 'vue'
import { useRouter } from 'vue-router'
import { useOrderStore } from '../stores/order'
import UnauthorizedPrompt from '../components/UnauthorizedPrompt.vue'
import { getStatusText, getStatusClass } from '../utils/orderStatusUtils'

const router = useRouter()
const orderStore = useOrderStore()

// 响应式数据
const activeOrderTab = ref('all')
const message = ref(null)
const isAuthenticated = ref(false)
const loading = ref(true)

// 空状态配置
const emptyStateConfig = ref({
  title: '暂无订单',
  subtitle: '你还没有任何旅行订单，现在就去探索吧',
  buttonText: '探索目的地'
})

// 计算属性
const filteredOrders = computed(() => {
  return orderStore.orders
})

// 方法
const showMessage = (text, type = 'success') => {
  message.value = { text, type }
  setTimeout(() => {
    message.value = null
  }, 3000)
}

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
      router.push('/profile?tab=favorites')
      break
    case 'ongoing':
      // 跳转到首页热门行程
      router.push('/destinations')
      break
    case 'completed':
      // 跳转到评价页面
      router.push('/profile?tab=reviews')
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
})

// 方法
const checkAuth = async () => {
  const token = localStorage.getItem('accessToken')
  if (!token) {
    isAuthenticated.value = false
    loading.value = false
    return
  }
  
  // 尝试获取用户信息或简单验证 token
  try {
    // 这里可以调用后端验证接口，暂时简化处理
    isAuthenticated.value = true
  } catch (error) {
    if (error.response?.status === 401) {
      localStorage.removeItem('accessToken')
      localStorage.removeItem('refreshToken')
      isAuthenticated.value = false
    }
  } finally {
    loading.value = false
  }
}

const handleAuthExpired = () => {
  isAuthenticated.value = false
}

// 生命周期
onMounted(async () => {
  // 检查认证状态
  await checkAuth()
  
  // 认证通过后获取订单数据
  if (isAuthenticated.value) {
    orderStore.fetchOrders()
    // 设置 storage 监听器
    orderStore.setupStorageListener()
  }
  
  // 监听认证过期事件
  window.addEventListener('auth-expired', handleAuthExpired)
})

onBeforeUnmount(() => {
  // 移除事件监听器
  window.removeEventListener('auth-expired', handleAuthExpired)
})
</script>

<style scoped>
.orders-page {
  min-height: 100vh;
  background: #1a120b;
  padding: 60px 0;
  position: relative;
  overflow: hidden;
}

.orders-page::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: radial-gradient(circle at 50% 50%, rgba(245, 158, 11, 0.1) 0%, rgba(249, 115, 22, 0.05) 50%, transparent 100%);
  z-index: 0;
}

.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 24px;
  position: relative;
  z-index: 1;
}

/* 页面头部 */
.page-header {
  text-align: center;
  margin-bottom: 60px;
  position: relative;
  z-index: 1;
}

.breadcrumb {
  font-size: 14px;
  color: #d4a373;
  margin-bottom: 16px;
}

.breadcrumb a {
  color: #d4a373;
  text-decoration: none;
  transition: color 0.3s ease;
}

.breadcrumb a:hover {
  color: #f97316;
}

.breadcrumb .current {
  color: #f97316;
  font-weight: 500;
}

.page-header h1 {
  font-size: 36px;
  font-weight: 700;
  color: #ffffff;
  margin-bottom: 16px;
  background: linear-gradient(135deg, #f59e0b, #f97316);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.page-header p {
  font-size: 16px;
  color: #d4a373;
  max-width: 600px;
  margin: 0 auto;
}

/* 订单状态标签栏 */
.order-tabs {
  display: flex;
  gap: 12px;
  margin-bottom: 24px;
  overflow-x: auto;
  padding-bottom: 8px;
  justify-content: center;
}

.order-tab {
  padding: 8px 16px;
  background: rgba(255, 200, 150, 0.15);
  border: none;
  border-radius: 20px;
  color: #fed7aa;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  white-space: nowrap;
  transition: all 0.3s ease;
}

.order-tab.active {
  background: linear-gradient(135deg, #f59e0b, #f97316);
  color: white;
}

.order-tab:hover {
  background: rgba(255, 200, 150, 0.3);
}

/* 订单列表 */
.order-list {
  margin-bottom: 24px;
  min-height: 200px;
}

/* 加载状态 */
.loading-state {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.order-skeleton {
  background: rgba(30, 20, 15, 0.75);
  backdrop-filter: blur(16px);
  border: 1px solid rgba(255, 200, 150, 0.25);
  border-radius: 24px;
  padding: 20px;
  height: 160px;
  animation: pulse 1.5s ease-in-out infinite;
}

@keyframes pulse {
  0%, 100% {
    opacity: 1;
  }
  50% {
    opacity: 0.6;
  }
}

/* 订单卡片 */
.order-card {
  background: rgba(30, 20, 15, 0.75);
  backdrop-filter: blur(16px);
  border: 1px solid rgba(255, 200, 150, 0.25);
  border-radius: 24px;
  padding: 20px;
  margin-bottom: 20px;
  transition: all 0.3s ease;
  animation: fadeIn 0.5s ease;
}

.order-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 20px 35px -10px rgba(0, 0, 0, 0.4);
  border-color: rgba(255, 200, 150, 0.5);
}

.order-content {
  display: flex;
  gap: 20px;
}

.order-image {
  width: 120px;
  height: 120px;
  border-radius: 16px;
  object-fit: cover;
  flex-shrink: 0;
}

.order-info {
  flex: 1;
}

.order-title {
  font-size: 18px;
  font-weight: 600;
  color: white;
  margin-bottom: 8px;
}

.order-number {
  font-size: 12px;
  color: #fed7aa;
}

.order-details {
  font-size: 16px;
  color: #fed7aa;
  margin-bottom: 8px;
}

.order-price {
  font-size: 20px;
  font-weight: 600;
  color: #f97316;
  margin-bottom: 12px;
}

.order-status {
  display: inline-block;
  padding: 4px 12px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 500;
  color: white;
  margin-right: 12px;
}

.order-status.order-status-pending {
  background: #ef4444;
}

.order-status.order-status-ongoing {
  background: #f59e0b;
}

.order-status.order-status-completed {
  background: #10b981;
}

.order-status.order-status-refund {
  background: #94a3b8;
}

.order-actions {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.order-btn {
  padding: 6px 12px;
  border: none;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
}

.order-btn-primary {
  background: linear-gradient(135deg, #f59e0b, #f97316);
  color: white;
}

.order-btn-secondary {
  background: rgba(255, 200, 150, 0.2);
  border: 1px solid rgba(255, 200, 150, 0.25);
  color: #fed7aa;
}

.order-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
}

/* 空状态 */
.empty-state {
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 60px 0;
}

.empty-state-card {
  background: rgba(30, 20, 15, 0.75);
  backdrop-filter: blur(16px);
  border: 1px solid rgba(255, 200, 150, 0.25);
  border-radius: 24px;
  padding: 48px 32px;
  text-align: center;
  max-width: 400px;
  animation: slideUp 0.4s ease;
}

.empty-illustration {
  width: 160px;
  height: 160px;
  margin-bottom: 24px;
  animation: float 3s ease-in-out infinite;
}

.empty-state-title {
  font-size: 24px;
  font-weight: 600;
  color: white;
  margin-bottom: 12px;
}

.empty-state-subtitle {
  font-size: 16px;
  color: #fed7aa;
  margin-bottom: 24px;
}

/* 分页器 */
.pagination {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 16px;
  margin-top: 32px;
}

.pagination-btn {
  padding: 8px 16px;
  background: rgba(255, 200, 150, 0.2);
  border: 1px solid rgba(255, 200, 150, 0.25);
  border-radius: 20px;
  color: #fed7aa;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.pagination-btn:hover:not(:disabled) {
  background: linear-gradient(135deg, #f59e0b, #f97316);
  color: white;
  border-color: transparent;
  transform: translateY(-2px);
}

.pagination-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.pagination-info {
  font-size: 14px;
  color: #fed7aa;
}

/* 按钮样式 */
.btn {
  display: inline-block;
  padding: 12px 24px;
  border: none;
  border-radius: 40px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  text-align: center;
  text-decoration: none;
}

.btn-primary {
  background: linear-gradient(135deg, #f59e0b, #f97316);
  color: white;
  box-shadow: 0 4px 12px rgba(249, 115, 22, 0.3);
}

.btn-primary:hover {
  background: linear-gradient(135deg, #fbbf24, #f97316);
  transform: translateY(-2px);
  box-shadow: 0 6px 16px rgba(249, 115, 22, 0.4);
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
  z-index: 1000;
  animation: slideIn 0.3s ease;
  cursor: pointer;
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

@keyframes slideIn {
  from {
    transform: translateX(100%);
    opacity: 0;
  }
  to {
    transform: translateX(0);
    opacity: 1;
  }
}

@keyframes slideUp {
  from {
    transform: translateY(20px);
    opacity: 0;
  }
  to {
    transform: translateY(0);
    opacity: 1;
  }
}

@keyframes float {
  0%, 100% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(-10px);
  }
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* 响应式设计 */
@media (max-width: 768px) {
  .orders-page {
    padding: 40px 0;
  }
  
  .container {
    padding: 0 16px;
  }
  
  .page-header h1 {
    font-size: 28px;
  }
  
  .order-content {
    flex-direction: column;
    gap: 12px;
  }
  
  .order-image {
    width: 100%;
    height: 160px;
  }
  
  .order-actions {
    justify-content: center;
  }
  
  .order-btn {
    flex: 1;
    min-width: 120px;
  }
  
  .pagination {
    flex-direction: column;
    gap: 12px;
  }
  
  .pagination-btn {
    width: 100%;
    max-width: 200px;
  }
}
</style>