<template>
  <div class="booking-list-page">
    <div class="page-header">
      <h1>我的预订</h1>
    </div>

    <div v-if="loading" class="loading-container">
      <div class="loading-spinner"></div>
      <span>加载中...</span>
    </div>

    <div v-else-if="bookings.length === 0" class="empty-state">
      <div class="empty-icon">📋</div>
      <p>暂无预订记录</p>
      <router-link to="/attractions" class="browse-btn">浏览景点</router-link>
    </div>

    <div v-else class="booking-list">
      <div 
        v-for="booking in bookings" 
        :key="booking.id"
        class="booking-card"
        :class="'status-' + booking.status"
      >
        <div class="booking-header">
          <span class="booking-no">{{ booking.bookingNo }}</span>
          <span class="booking-status" :class="booking.status">
            {{ getStatusText(booking.status) }}
          </span>
        </div>
        
        <div class="booking-body">
          <div class="booking-info">
            <h3 class="item-name">{{ booking.itemName }}</h3>
            <div class="info-row">
              <span class="info-label">游玩日期</span>
              <span class="info-value">{{ booking.visitDate }}</span>
            </div>
            <div class="info-row">
              <span class="info-label">人数</span>
              <span class="info-value">
                {{ booking.adultCount }}成人
                <span v-if="booking.childCount > 0">+ {{ booking.childCount }}儿童</span>
              </span>
            </div>
            <div class="info-row">
              <span class="info-label">联系人</span>
              <span class="info-value">{{ booking.contactName }} {{ booking.contactPhone }}</span>
            </div>
          </div>
          
          <div class="booking-price">
            <span class="price-label">总价</span>
            <span class="price-value">¥{{ booking.totalPrice }}</span>
          </div>
        </div>
        
        <div class="booking-footer">
          <span class="booking-time">{{ formatTime(booking.createdAt) }}</span>
          <div class="booking-actions">
            <button 
              v-if="booking.status === 'pending'"
              class="action-btn primary"
              @click="handleConfirm(booking.id)"
            >
              确认
            </button>
            <button 
              v-if="booking.status === 'pending' || booking.status === 'confirmed'"
              class="action-btn secondary"
              @click="handleReschedule(booking)"
            >
              改期
            </button>
            <button 
              v-if="booking.status === 'pending' || booking.status === 'confirmed'"
              class="action-btn danger"
              @click="handleCancel(booking.id)"
            >
              取消
            </button>
            <button 
              class="action-btn secondary"
              @click="viewDetail(booking.id)"
            >
              详情
            </button>
          </div>
        </div>
      </div>
    </div>

    <div v-if="showRescheduleModal" class="modal-overlay" @click.self="closeRescheduleModal">
      <div class="modal-content">
        <h3>选择新日期</h3>
        <DatePicker 
          :item-type="rescheduleBooking.itemType"
          :item-id="rescheduleBooking.itemId"
          v-model="newDate"
          @select="handleNewDateSelect"
        />
        <div class="modal-actions">
          <button class="btn-secondary" @click="closeRescheduleModal">取消</button>
          <button 
            class="btn-primary" 
            :disabled="!newDate || rescheduling"
            @click="confirmReschedule"
          >
            {{ rescheduling ? '处理中...' : '确认改期' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import api from '../../api/index.js'
import DatePicker from '../../components/booking/DatePicker.vue'

const router = useRouter()
const bookings = ref([])
const loading = ref(false)
const showRescheduleModal = ref(false)
const rescheduleBooking = ref(null)
const newDate = ref(null)
const newDateStr = ref('')
const rescheduling = ref(false)

const statusTextMap = {
  pending: '待确认',
  confirmed: '已确认',
  paid: '已支付',
  cancelled: '已取消',
  completed: '已完成'
}

const getStatusText = (status) => {
  return statusTextMap[status] || status
}

const formatTime = (time) => {
  if (!time) return ''
  return new Date(time).toLocaleString('zh-CN')
}

const fetchBookings = async () => {
  loading.value = true
  try {
    const response = await api.get('/booking/list')
    if (response.data.success) {
      bookings.value = response.data.data || []
    }
  } catch (e) {
    console.error('获取预订列表失败:', e)
  } finally {
    loading.value = false
  }
}

const handleConfirm = async (bookingId) => {
  if (!confirm('确认预订？')) return
  
  try {
    const response = await api.put(`/booking/confirm/${bookingId}`)
    if (response.data.success) {
      await fetchBookings()
    } else {
      alert(response.data.message || '确认失败')
    }
  } catch (e) {
    alert('确认失败')
  }
}

const handleCancel = async (bookingId) => {
  const reason = prompt('请输入取消原因：')
  if (!reason) return
  
  try {
    const response = await api.put(`/booking/cancel/${bookingId}?reason=${encodeURIComponent(reason)}`)
    if (response.data.success) {
      await fetchBookings()
    } else {
      alert(response.data.message || '取消失败')
    }
  } catch (e) {
    alert('取消失败')
  }
}

const handleReschedule = (booking) => {
  rescheduleBooking.value = booking
  showRescheduleModal.value = true
}

const closeRescheduleModal = () => {
  showRescheduleModal.value = false
  rescheduleBooking.value = null
  newDate.value = null
  newDateStr.value = ''
}

const handleNewDateSelect = (info) => {
  newDateStr.value = info.dateStr
}

const confirmReschedule = async () => {
  if (!newDateStr.value || rescheduling.value) return
  
  rescheduling.value = true
  try {
    const response = await api.put(`/booking/reschedule/${rescheduleBooking.value.id}?newDate=${newDateStr.value}`)
    if (response.data.success) {
      closeRescheduleModal()
      await fetchBookings()
    } else {
      alert(response.data.message || '改期失败')
    }
  } catch (e) {
    alert('改期失败')
  } finally {
    rescheduling.value = false
  }
}

const viewDetail = (bookingId) => {
  router.push(`/booking/${bookingId}`)
}

onMounted(() => {
  fetchBookings()
})
</script>

<style scoped>
.booking-list-page {
  max-width: 900px;
  margin: 0 auto;
  padding: 20px;
}

.page-header {
  margin-bottom: 24px;
}

.page-header h1 {
  font-size: 24px;
  font-weight: 600;
  color: #333;
}

.loading-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 60px 0;
  color: #666;
}

.loading-spinner {
  width: 40px;
  height: 40px;
  border: 3px solid #eee;
  border-top-color: #4ecdc4;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
  margin-bottom: 15px;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.empty-state {
  text-align: center;
  padding: 60px 0;
}

.empty-icon {
  font-size: 60px;
  margin-bottom: 16px;
}

.empty-state p {
  color: #666;
  margin-bottom: 20px;
}

.browse-btn {
  display: inline-block;
  padding: 12px 24px;
  background: #4ecdc4;
  color: white;
  border-radius: 8px;
  text-decoration: none;
}

.booking-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.booking-card {
  background: white;
  border-radius: 12px;
  border: 1px solid #eee;
  overflow: hidden;
}

.booking-card.status-cancelled {
  opacity: 0.7;
}

.booking-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 16px;
  background: #f8f8f8;
  border-bottom: 1px solid #eee;
}

.booking-no {
  font-size: 13px;
  color: #666;
}

.booking-status {
  font-size: 13px;
  font-weight: 500;
  padding: 4px 10px;
  border-radius: 12px;
}

.booking-status.pending {
  background: #fff3e0;
  color: #ff9800;
}

.booking-status.confirmed {
  background: #e8f5e9;
  color: #4caf50;
}

.booking-status.paid {
  background: #e3f2fd;
  color: #2196f3;
}

.booking-status.cancelled {
  background: #fafafa;
  color: #999;
}

.booking-status.completed {
  background: #f3e5f5;
  color: #9c27b0;
}

.booking-body {
  display: flex;
  padding: 16px;
}

.booking-info {
  flex: 1;
}

.item-name {
  font-size: 16px;
  font-weight: 600;
  color: #333;
  margin-bottom: 12px;
}

.info-row {
  display: flex;
  font-size: 14px;
  margin-bottom: 6px;
}

.info-label {
  color: #999;
  width: 70px;
}

.info-value {
  color: #333;
}

.booking-price {
  text-align: right;
  min-width: 100px;
}

.price-label {
  display: block;
  font-size: 12px;
  color: #999;
  margin-bottom: 4px;
}

.price-value {
  font-size: 20px;
  font-weight: 600;
  color: #ff6b6b;
}

.booking-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 16px;
  border-top: 1px solid #eee;
}

.booking-time {
  font-size: 12px;
  color: #999;
}

.booking-actions {
  display: flex;
  gap: 8px;
}

.action-btn {
  padding: 6px 12px;
  border-radius: 4px;
  font-size: 13px;
  cursor: pointer;
  transition: all 0.2s;
}

.action-btn.primary {
  background: #4ecdc4;
  color: white;
  border: none;
}

.action-btn.secondary {
  background: white;
  color: #666;
  border: 1px solid #ddd;
}

.action-btn.danger {
  background: white;
  color: #ff6b6b;
  border: 1px solid #ff6b6b;
}

.action-btn:hover {
  opacity: 0.8;
}

.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.modal-content {
  background: white;
  border-radius: 12px;
  padding: 24px;
  max-width: 400px;
  width: 90%;
}

.modal-content h3 {
  font-size: 18px;
  margin-bottom: 16px;
}

.modal-actions {
  display: flex;
  gap: 12px;
  margin-top: 20px;
}

.btn-primary,
.btn-secondary {
  flex: 1;
  padding: 12px;
  border-radius: 8px;
  font-size: 14px;
  cursor: pointer;
}

.btn-primary {
  background: #4ecdc4;
  color: white;
  border: none;
}

.btn-primary:disabled {
  background: #ccc;
  cursor: not-allowed;
}

.btn-secondary {
  background: white;
  color: #666;
  border: 1px solid #ddd;
}
</style>
