<template>
  <div class="order-list-view">
    <h2 class="section-title">
      <span class="title-line"></span>
      我的订单
      <span class="title-line"></span>
    </h2>
    
    <!-- 状态筛选 -->
    <div class="status-filter">
      <button 
        v-for="status in statuses" 
        :key="status.value"
        class="filter-btn"
        :class="{ active: activeStatus === status.value }"
        @click="activeStatus = status.value"
      >
        <span class="btn-inner">{{ status.label }}</span>
      </button>
    </div>
    
    <!-- 订单列表 -->
    <div class="order-list">
      <div 
        v-for="order in filteredOrders" 
        :key="order.id" 
        class="line-card order-card"
        @click="goToDetail(order.id)"
        style="cursor: pointer;"
      >
        <div class="corner-decoration top-left"></div>
        <div class="corner-decoration top-right"></div>
        <div class="corner-decoration bottom-left"></div>
        <div class="corner-decoration bottom-right"></div>
        
        <div class="order-header">
          <div class="order-id">订单号：{{ order.orderId }}</div>
          <div class="order-status" :class="order.status">{{ getStatusText(order.status) }}</div>
        </div>
        
        <div class="order-content">
          <div class="product-info">
            <div class="product-image">
              <div class="image-frame">
                <img :src="order.product.image" :alt="order.product.name" />
              </div>
            </div>
            <div class="product-details">
              <h3 class="product-name">{{ order.product.name }}</h3>
              <p class="product-desc">{{ order.product.description }}</p>
              <div class="order-meta">
                <span class="meta-item">出行日期：{{ order.travelDate }}</span>
                <span class="meta-item">人数：{{ order.peopleCount }}人</span>
              </div>
            </div>
          </div>
          
          <div class="order-divider"></div>
          
          <div class="order-footer">
            <div class="order-price">
              总价：<span class="price">{{ order.totalPrice }}元</span>
            </div>
            <div class="order-actions">
              <button 
                v-if="order.status === 'pending' " 
                class="grid-btn pay-btn"
                @click.stop="payOrder(order.id)"
              >
                <span class="btn-text">立即支付</span>
              </button>
              <button 
                v-if="order.status === 'pending' " 
                class="grid-btn cancel-btn"
                @click.stop="cancelOrder(order.id)"
              >
                <span class="btn-text">取消订单</span>
              </button>
              <button 
                v-if="order.status === 'completed' " 
                class="grid-btn review-btn"
                @click.stop="reviewOrder(order.id)"
              >
                <span class="btn-text">评价</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
    
    <!-- 空状态 -->
    <div class="empty-state" v-if="filteredOrders.length === 0">
      <div class="empty-icon">📋</div>
      <p>暂无订单记录</p>
    </div>
    
    <!-- 分页 -->
    <div class="line-pagination" v-if="filteredOrders.length > 0">
      <button 
        class="page-btn" 
        :disabled="currentPage === 1"
        @click="currentPage--"
      >
        <span class="btn-text">上一页</span>
      </button>
      <div class="page-numbers">
        <button 
          v-for="page in totalPages" 
          :key="page"
          class="page-number"
          :class="{ active: currentPage === page }"
          @click="currentPage = page"
        >
          {{ page }}
        </button>
      </div>
      <button 
        class="page-btn" 
        :disabled="currentPage === totalPages"
        @click="currentPage++"
      >
        <span class="btn-text">下一页</span>
      </button>
    </div>
    
    <!-- Toast提示 -->
    <div v-if="toast.show" class="line-toast" :class="toast.type">
      <div class="toast-border"></div>
      <span class="toast-text">{{ toast.message }}</span>
    </div>
    
    <!-- 凭证弹窗 -->
    <div v-if="voucherModal.show" class="voucher-modal-overlay" @click.self="closeVoucherModal">
      <div class="voucher-modal">
        <div class="voucher-header">
          <div class="voucher-icon">✓</div>
          <h3>支付成功</h3>
          <button class="close-btn" @click="closeVoucherModal">×</button>
        </div>
        
        <div class="voucher-body" v-if="voucherModal.data">
          <div class="voucher-product">
            <img v-if="voucherModal.data.productImage" :src="voucherModal.data.productImage" class="product-img" />
            <div class="product-info">
              <h4>{{ voucherModal.data.productName || '旅游产品' }}</h4>
              <p v-if="voucherModal.data.travelDate">出行日期：{{ voucherModal.data.travelDate }}</p>
            </div>
          </div>
          
          <div class="voucher-codes">
            <div class="code-item">
              <span class="code-label">凭证号</span>
              <span class="code-value">{{ voucherModal.data.voucherCode }}</span>
              <button class="copy-btn" @click="copyToClipboard(voucherModal.data.voucherCode)">复制</button>
            </div>
            <div class="code-item">
              <span class="code-label">兑换码</span>
              <span class="code-value">{{ voucherModal.data.redeemCode }}</span>
              <button class="copy-btn" @click="copyToClipboard(voucherModal.data.redeemCode)">复制</button>
            </div>
          </div>
          
          <div class="voucher-info">
            <div class="info-row">
              <span class="info-label">订单编号</span>
              <span class="info-value">{{ voucherModal.data.orderNo }}</span>
            </div>
            <div class="info-row">
              <span class="info-label">支付金额</span>
              <span class="info-value price">¥{{ voucherModal.data.totalAmount }}</span>
            </div>
            <div class="info-row">
              <span class="info-label">支付时间</span>
              <span class="info-value">{{ voucherModal.data.payTime }}</span>
            </div>
          </div>
          
          <div class="voucher-tips">
            <div class="tips-icon">💡</div>
            <p>{{ voucherModal.data.tips || '请携带有效身份证件，凭凭证码入园/入住。' }}</p>
          </div>
        </div>
        
        <div class="voucher-footer">
          <button class="btn-primary" @click="closeVoucherModal">完成</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onActivated, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useOrderStore } from '../../stores/order'
import { useRefreshStore } from '../../stores/refresh'
import { getStatusText, getStatusClass, canCancelOrder, canPayOrder } from '../../utils/orderStatusUtils'

const router = useRouter()
const orderStore = useOrderStore()
const refreshStore = useRefreshStore()

// 响应式数据
const activeStatus = ref('all')
const currentPage = ref(1)
const pageSize = 5

// Toast
const toast = ref({
  show: false,
  message: '',
  type: 'success'
})

// 凭证弹窗
const voucherModal = ref({
  show: false,
  data: null
})

const showToast = (message, type = 'success') => {
  toast.value = { show: true, message, type }
  setTimeout(() => {
    toast.value.show = false
  }, 3000)
}

const showVoucherModal = (data) => {
  voucherModal.value = { show: true, data }
}

const closeVoucherModal = () => {
  voucherModal.value = { show: false, data: null }
}

const copyToClipboard = (text) => {
  if (navigator.clipboard) {
    navigator.clipboard.writeText(text).then(() => {
      showToast('已复制到剪贴板', 'success')
    }).catch(() => {
      fallbackCopy(text)
    })
  } else {
    fallbackCopy(text)
  }
}

const fallbackCopy = (text) => {
  const textArea = document.createElement('textarea')
  textArea.value = text
  textArea.style.position = 'fixed'
  textArea.style.left = '-9999px'
  document.body.appendChild(textArea)
  textArea.select()
  try {
    document.execCommand('copy')
    showToast('已复制到剪贴板', 'success')
  } catch (err) {
    showToast('复制失败', 'error')
  }
  document.body.removeChild(textArea)
}

// 状态列表
const statuses = [
  { value: 'all', label: '全部' },
  { value: 'pending', label: '待支付' },
  { value: 'ongoing', label: '出行中' },
  { value: 'completed', label: '已完成' },
  { value: 'cancelled', label: '已取消' }
]

// 状态映射：前端标签 -> 可能的状态值
const STATUS_FILTER_MAP = {
  all: [],
  pending: ['pending', '待支付'],
  ongoing: ['active', 'ongoing', '已支付', '出行中'],
  completed: ['completed', '已完成'],
  cancelled: ['cancelled', 'refund', '已取消', '已退款']
}

// 加载订单数据
const loadOrders = async () => {
  try {
    await orderStore.fetchOrders(activeStatus.value === 'all' ? null : activeStatus.value)
  } catch (error) {
    console.error('加载订单失败:', error)
  }
}

// 筛选订单
const filteredOrders = computed(() => {
  let result = orderStore.orders
  if (activeStatus.value !== 'all') {
    const targetStatuses = STATUS_FILTER_MAP[activeStatus.value] || []
    result = result.filter(order => {
      const orderStatus = order.status || order.statusText
      return targetStatuses.includes(orderStatus)
    })
  }
  // 分页
  const start = (currentPage.value - 1) * pageSize
  const end = start + pageSize
  return result.slice(start, end)
})

// 总页数
const totalPages = computed(() => {
  let count = orderStore.orders.length
  if (activeStatus.value !== 'all') {
    const targetStatuses = STATUS_FILTER_MAP[activeStatus.value] || []
    count = orderStore.orders.filter(order => {
      const orderStatus = order.status || order.statusText
      return targetStatuses.includes(orderStatus)
    }).length
  }
  return Math.ceil(count / pageSize)
})

// 方法
const payOrder = async (orderId) => {
  try {
    const order = orderStore.orders.find(o => o.id === orderId)
    if (!order) {
      showToast('订单不存在', 'error')
      return
    }
    
    const result = await orderStore.payOrder(orderId)
    
    await loadOrders()
    
    if (result) {
      showVoucherModal(result)
    } else {
      showToast('支付成功！', 'success')
    }
  } catch (error) {
    console.error('支付失败:', error)
    showToast(error.userMessage || '支付失败，请重试', 'error')
  }
}

const cancelOrder = async (orderId) => {
  if (!confirm('确定要取消该订单吗？')) return
  
  try {
    // 使用orderStore取消订单
    await orderStore.cancelOrder(orderId)
    // 重新加载订单列表
    await loadOrders()
    showToast('订单已取消')
  } catch (error) {
    console.error('取消订单失败:', error)
    showToast(error.userMessage || '取消失败，请重试', 'error')
  }
}

const reviewOrder = (orderId) => {
  // 跳转到评价页面
  showToast('跳转到评价页面')
}

const goToDetail = (orderId) => {
  router.push(`/order/${orderId}`)
}

// 生命周期
onMounted(() => {
  loadOrders()
})

// 每次激活时刷新数据
onActivated(() => {
  loadOrders()
  // 重置页码
  currentPage.value = 1
})

// 监听全局刷新事件
watch(() => refreshStore.ordersRefreshKey, () => {
  loadOrders()
  // 重置页码
  currentPage.value = 1
})
</script>

<style scoped>
/* 基础变量 */
:root {
  --line-primary: #e67e22;
  --line-hover: #d35400;
  --line-light: #f39c12;
  --text-dark: #333;
  --text-mid: #666;
  --text-light: #999;
  --bg-body: #fef7e8;
  --error: #e74c3c;
  --success: #27ae60;
}

.order-list-view {
  color: var(--text-dark);
}

/* 线条卡片 - 三重边框 */
.line-card {
  position: relative;
  background: transparent;
  border: 1.5px solid var(--line-primary);
  border-radius: 16px;
  padding: 24px;
  margin-bottom: 24px;
}

.line-card::before {
  content: '';
  position: absolute;
  top: 6px;
  left: 6px;
  right: 6px;
  bottom: 6px;
  border: 1px dashed var(--line-light);
  border-radius: 12px;
  pointer-events: none;
}

.line-card::after {
  content: '';
  position: absolute;
  top: 10px;
  left: 10px;
  right: 10px;
  bottom: 10px;
  border: 1px dotted var(--line-primary);
  border-radius: 10px;
  pointer-events: none;
}

/* 四角装饰 */
.corner-decoration {
  position: absolute;
  width: 20px;
  height: 20px;
  border-color: var(--line-primary);
  border-style: solid;
  border-width: 0;
  z-index: 1;
}

.corner-decoration.top-left {
  top: -1px;
  left: -1px;
  border-top-width: 2px;
  border-left-width: 2px;
  border-radius: 16px 0 0 0;
}

.corner-decoration.top-right {
  top: -1px;
  right: -1px;
  border-top-width: 2px;
  border-right-width: 2px;
  border-radius: 0 16px 0 0;
}

.corner-decoration.bottom-left {
  bottom: -1px;
  left: -1px;
  border-bottom-width: 2px;
  border-left-width: 2px;
  border-radius: 0 0 0 16px;
}

.corner-decoration.bottom-right {
  bottom: -1px;
  right: -1px;
  border-bottom-width: 2px;
  border-right-width: 2px;
  border-radius: 0 0 16px 0;
}

/* 标题 */
.section-title {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 16px;
  font-size: 24px;
  font-weight: 600;
  color: var(--text-dark);
  margin-bottom: 32px;
}

.title-line {
  flex: 1;
  height: 1px;
  background: repeating-linear-gradient(90deg, var(--line-primary), var(--line-primary) 8px, transparent 8px, transparent 16px);
  max-width: 100px;
}

/* 状态筛选 - 胶囊形状 */
.status-filter {
  display: flex;
  gap: 12px;
  margin-bottom: 24px;
  flex-wrap: wrap;
}

.filter-btn {
  position: relative;
  padding: 2px;
  background: transparent;
  border: 1.5px solid var(--line-primary);
  border-radius: 24px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.filter-btn .btn-inner {
  display: block;
  padding: 8px 24px;
  font-size: 14px;
  color: var(--text-mid);
  border: 1px dashed var(--line-light);
  border-radius: 22px;
  transition: all 0.3s ease;
}

.filter-btn:hover {
  border-color: var(--line-hover);
}

.filter-btn.active {
  border-color: var(--line-hover);
  border-width: 2px;
}

.filter-btn.active .btn-inner {
  color: var(--line-hover);
  border-style: solid;
  border-color: var(--line-hover);
  font-weight: 600;
}

/* 订单卡片 */
.order-card {
  position: relative;
  overflow: hidden;
}

.order-card::before {
  content: '';
  position: absolute;
  top: 50%;
  left: 0;
  right: 0;
  height: 2px;
  background: repeating-linear-gradient(90deg, transparent, transparent 8px, var(--line-light) 8px, var(--line-light) 12px, transparent 12px, transparent 20px);
  transform: translateY(-50%);
  pointer-events: none;
  opacity: 0.3;
}

.order-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  position: relative;
  z-index: 1;
}

.order-id {
  font-size: 14px;
  color: var(--text-mid);
  font-weight: 500;
}

.order-status {
  padding: 4px 16px;
  border: 1.5px solid var(--line-light);
  border-radius: 12px;
  font-size: 12px;
  font-weight: 600;
  color: var(--text-mid);
}

.order-status.pending {
  border-color: #f39c12;
  color: #d35400;
  background: rgba(243, 156, 18, 0.1);
}

.order-status.active {
  border-color: #3498db;
  color: #2980b9;
  background: rgba(52, 152, 219, 0.1);
}

.order-status.completed {
  border-color: var(--success);
  color: var(--success);
  background: rgba(39, 174, 96, 0.1);
}

.order-status.cancelled {
  border-color: var(--error);
  color: var(--error);
  background: rgba(231, 76, 60, 0.1);
}

.order-content {
  position: relative;
  z-index: 1;
}

.product-info {
  display: flex;
  gap: 20px;
  margin-bottom: 20px;
}

.product-image {
  flex-shrink: 0;
  width: 120px;
  height: 90px;
}

.image-frame {
  width: 100%;
  height: 100%;
  border: 1.5px solid var(--line-primary);
  border-radius: 8px;
  overflow: hidden;
  position: relative;
}

.image-frame::before {
  content: '';
  position: absolute;
  top: 4px;
  left: 4px;
  right: 4px;
  bottom: 4px;
  border: 1px dashed var(--line-light);
  border-radius: 4px;
  pointer-events: none;
}

.product-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.product-details {
  flex: 1;
}

.product-name {
  font-size: 16px;
  font-weight: 600;
  color: var(--text-dark);
  margin-bottom: 8px;
}

.product-desc {
  font-size: 14px;
  color: var(--text-mid);
  margin-bottom: 12px;
  line-height: 1.4;
}

.order-meta {
  display: flex;
  gap: 24px;
  font-size: 13px;
  color: var(--text-light);
}

.order-divider {
  height: 1px;
  background: repeating-linear-gradient(90deg, var(--line-light), var(--line-light) 8px, transparent 8px, transparent 16px);
  margin: 20px 0;
}

.order-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.order-price {
  font-size: 16px;
  color: var(--text-dark);
}

.order-price .price {
  font-size: 20px;
  font-weight: 600;
  color: var(--line-primary);
}

.order-actions {
  display: flex;
  gap: 12px;
}

/* 网格按钮 - 交叉斜线 */
.grid-btn {
  position: relative;
  padding: 8px 16px;
  font-size: 13px;
  font-weight: 500;
  color: var(--line-primary);
  background: 
    repeating-linear-gradient(45deg, transparent, transparent 4px, rgba(230, 126, 34, 0.1) 4px, rgba(230, 126, 34, 0.1) 8px),
    repeating-linear-gradient(-45deg, transparent, transparent 4px, rgba(230, 126, 34, 0.05) 4px, rgba(230, 126, 34, 0.05) 8px);
  border: 1.5px solid var(--line-primary);
  cursor: pointer;
  transition: all 0.3s ease;
  overflow: hidden;
  border-radius: 8px;
}

.grid-btn::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  border: 1px dashed var(--line-light);
  margin: 2px;
  pointer-events: none;
  border-radius: 6px;
}

.grid-btn:hover {
  background: 
    repeating-linear-gradient(45deg, transparent, transparent 3px, rgba(230, 126, 34, 0.2) 3px, rgba(230, 126, 34, 0.2) 6px),
    repeating-linear-gradient(-45deg, transparent, transparent 3px, rgba(230, 126, 34, 0.1) 3px, rgba(230, 126, 34, 0.1) 6px);
  transform: rotate(1deg);
}

.grid-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.btn-text {
  position: relative;
  z-index: 1;
}

.pay-btn {
  color: #fff;
  background: 
    repeating-linear-gradient(45deg, var(--line-primary), var(--line-primary) 4px, var(--line-hover) 4px, var(--line-hover) 8px),
    repeating-linear-gradient(-45deg, transparent, transparent 4px, rgba(255, 255, 255, 0.1) 4px, rgba(255, 255, 255, 0.1) 8px);
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.5);
  font-weight: 600;
}

.pay-btn:hover {
  background: 
    repeating-linear-gradient(45deg, var(--line-hover), var(--line-hover) 3px, var(--line-primary) 3px, var(--line-primary) 6px),
    repeating-linear-gradient(-45deg, transparent, transparent 3px, rgba(255, 255, 255, 0.15) 3px, rgba(255, 255, 255, 0.15) 6px);
  text-shadow: 0 1px 3px rgba(0, 0, 0, 0.7);
}

.cancel-btn {
  color: var(--text-mid);
  border-color: var(--text-light);
  background: 
    repeating-linear-gradient(45deg, transparent, transparent 4px, rgba(153, 153, 153, 0.05) 4px, rgba(153, 153, 153, 0.05) 8px),
    repeating-linear-gradient(-45deg, transparent, transparent 4px, rgba(153, 153, 153, 0.03) 4px, rgba(153, 153, 153, 0.03) 8px);
}

.cancel-btn:hover {
  border-color: var(--text-mid);
  color: var(--text-dark);
}

.review-btn {
  color: var(--success);
  border-color: var(--success);
}

.review-btn:hover {
  background: rgba(39, 174, 96, 0.1);
}

/* 空状态 */
.empty-state {
  text-align: center;
  padding: 80px 20px;
  color: var(--text-light);
}

.empty-icon {
  font-size: 64px;
  margin-bottom: 24px;
  opacity: 0.6;
}

.empty-state p {
  font-size: 16px;
  color: var(--text-mid);
}

/* 分页 - 线框数字 */
.line-pagination {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 16px;
  margin-top: 40px;
  padding: 20px;
  border: 1px solid var(--line-light);
  border-radius: 12px;
  background: transparent;
}

.page-btn {
  position: relative;
  padding: 8px 16px;
  font-size: 14px;
  color: var(--text-mid);
  background: transparent;
  border: 1.5px solid var(--line-light);
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.page-btn:hover:not(:disabled) {
  border-color: var(--line-primary);
  color: var(--line-primary);
}

.page-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.page-numbers {
  display: flex;
  gap: 8px;
}

.page-number {
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  color: var(--text-mid);
  background: transparent;
  border: 1.5px solid var(--line-light);
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.page-number:hover {
  border-color: var(--line-primary);
  color: var(--line-primary);
}

.page-number.active {
  border-color: var(--line-primary);
  background: var(--line-primary);
  color: #fff;
  font-weight: 600;
}

/* Toast */
.line-toast {
  position: fixed;
  top: 20px;
  left: 50%;
  transform: translateX(-50%);
  padding: 16px 32px;
  background: var(--bg-body);
  border: 1.5px solid var(--line-primary);
  border-radius: 8px;
  z-index: 2000;
  animation: slideDown 0.3s ease;
}

.line-toast.error {
  border-color: var(--error);
}

.toast-border {
  position: absolute;
  top: 3px;
  left: 3px;
  right: 3px;
  bottom: 3px;
  border: 1px dashed var(--line-light);
  border-radius: 5px;
  pointer-events: none;
}

.line-toast.error .toast-border {
  border-color: rgba(231, 76, 60, 0.5);
}

.toast-text {
  font-size: 14px;
  color: var(--text-dark);
}

@keyframes slideDown {
  from {
    opacity: 0;
    transform: translateX(-50%) translateY(-20px);
  }
  to {
    opacity: 1;
    transform: translateX(-50%) translateY(0);
  }
}

/* 响应式 */
@media (max-width: 768px) {
  .line-card {
    padding: 20px;
  }
  
  .product-info {
    flex-direction: column;
    gap: 16px;
  }
  
  .product-image {
    width: 100%;
    height: 180px;
  }
  
  .order-footer {
    flex-direction: column;
    align-items: flex-start;
    gap: 16px;
  }
  
  .order-actions {
    width: 100%;
    justify-content: space-between;
  }
  
  .grid-btn {
    flex: 1;
  }
  
  .status-filter {
    justify-content: center;
  }
  
  .line-pagination {
    flex-wrap: wrap;
    gap: 12px;
  }
  
  .page-numbers {
    order: -1;
    width: 100%;
    justify-content: center;
  }
}
</style>
