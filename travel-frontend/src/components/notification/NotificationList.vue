<template>
  <div class="notification-list-page">
    <div class="page-header">
      <h1>消息中心</h1>
      <button v-if="notificationStore.hasUnread" @click="markAllRead" class="mark-all-btn">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <polyline points="20 6 9 17 4 12"></polyline>
        </svg>
        全部已读
      </button>
    </div>
    
    <div class="filter-tabs">
      <button 
        :class="{ active: activeFilter === 'all' }" 
        @click="setFilter('all')"
      >
        全部消息
      </button>
      <button 
        :class="{ active: activeFilter === 'unread' }" 
        @click="setFilter('unread')"
      >
        未读消息
        <span v-if="notificationStore.unreadCount > 0" class="count">
          {{ notificationStore.unreadCount }}
        </span>
      </button>
      <button 
        :class="{ active: activeFilter === 'order' }" 
        @click="setFilter('order')"
      >
        订单通知
      </button>
      <button 
        :class="{ active: activeFilter === 'system' }" 
        @click="setFilter('system')"
      >
        系统公告
      </button>
    </div>
    
    <div class="content-area">
      <div v-if="notificationStore.loading" class="loading-state">
        <div class="spinner"></div>
        <p>加载中...</p>
      </div>
      
      <div v-else-if="filteredNotifications.length === 0" class="empty-state">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
          <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path>
          <path d="M13.73 21a2 2 0 0 1-3.46 0"></path>
        </svg>
        <p>暂无{{ filterText }}消息</p>
      </div>
      
      <div v-else class="notification-list">
        <div 
          v-for="notification in filteredNotifications" 
          :key="notification.id"
          class="notification-card"
          :class="{ unread: !notification.isRead }"
          @click="handleClick(notification)"
        >
          <div class="card-header">
            <div class="notification-type" :class="notification.type">
              <svg v-if="notification.type === 'order'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"></path>
              </svg>
              <svg v-else-if="notification.type === 'system'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <circle cx="12" cy="12" r="10"></circle>
                <line x1="12" y1="16" x2="12" y2="12"></line>
                <line x1="12" y1="8" x2="12.01" y2="8"></line>
              </svg>
              <svg v-else viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"></path>
              </svg>
              <span>{{ getTypeText(notification.type) }}</span>
            </div>
            <div class="card-actions">
              <span class="time">{{ formatTime(notification.createdAt) }}</span>
              <button @click.stop="deleteNotification(notification.id)" class="delete-btn" title="删除">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <polyline points="3 6 5 6 21 6"></polyline>
                  <path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2"></path>
                </svg>
              </button>
            </div>
          </div>
          
          <div class="card-body">
            <h3 class="title">{{ notification.title }}</h3>
            <p class="content">{{ notification.content }}</p>
          </div>
          
          <div v-if="notification.relatedType && notification.relatedId" class="card-footer">
            <span class="link-hint">点击查看详情</span>
          </div>
          
          <div v-if="!notification.isRead" class="unread-dot"></div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useNotificationStore } from '../../stores/notificationStore'

const router = useRouter()
const notificationStore = useNotificationStore()

const activeFilter = ref('all')

const filteredNotifications = computed(() => {
  if (activeFilter.value === 'all') {
    return notificationStore.notifications
  }
  if (activeFilter.value === 'unread') {
    return notificationStore.notifications.filter(n => !n.isRead)
  }
  return notificationStore.notifications.filter(n => n.type === activeFilter.value)
})

const filterText = computed(() => {
  const texts = {
    all: '',
    unread: '未读',
    order: '订单',
    system: '系统'
  }
  return texts[activeFilter.value] || ''
})

const setFilter = (filter) => {
  activeFilter.value = filter
}

const handleClick = async (notification) => {
  if (!notification.isRead) {
    await notificationStore.markAsRead(notification.id)
  }
  
  if (notification.relatedType && notification.relatedId) {
    if (notification.relatedType === '订单') {
      router.push(`/orders/${notification.relatedId}`)
    } else if (notification.relatedType === '预约') {
      router.push(`/bookings/${notification.relatedId}`)
    }
  }
}

const markAllRead = async () => {
  await notificationStore.markAllAsRead()
}

const deleteNotification = async (id) => {
  await notificationStore.deleteNotification(id)
}

const getTypeText = (type) => {
  const texts = {
    order: '订单通知',
    system: '系统公告',
    message: '消息'
  }
  return texts[type] || '通知'
}

const formatTime = (dateStr) => {
  if (!dateStr) return ''
  const date = new Date(dateStr)
  return date.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
}

onMounted(() => {
  notificationStore.fetchNotifications(1, 50)
})
</script>

<style scoped>
.notification-list-page {
  max-width: 800px;
  margin: 0 auto;
  padding: 24px;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
}

.page-header h1 {
  font-size: 24px;
  font-weight: 600;
  color: #333;
}

.mark-all-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px 16px;
  background: #f5f5f5;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  font-size: 14px;
  color: #666;
  transition: all 0.2s;
}

.mark-all-btn:hover {
  background: #e8e8e8;
  color: #333;
}

.mark-all-btn svg {
  width: 16px;
  height: 16px;
}

.filter-tabs {
  display: flex;
  gap: 8px;
  margin-bottom: 24px;
  padding-bottom: 16px;
  border-bottom: 1px solid #f0f0f0;
}

.filter-tabs button {
  padding: 8px 16px;
  background: none;
  border: 1px solid #e0e0e0;
  border-radius: 20px;
  cursor: pointer;
  font-size: 14px;
  color: #666;
  transition: all 0.2s;
  display: flex;
  align-items: center;
  gap: 4px;
}

.filter-tabs button:hover {
  border-color: #ccc;
  color: #333;
}

.filter-tabs button.active {
  background: #333;
  border-color: #333;
  color: white;
}

.filter-tabs .count {
  background: #ff6b6b;
  color: white;
  font-size: 12px;
  padding: 2px 6px;
  border-radius: 10px;
  min-width: 18px;
  text-align: center;
}

.content-area {
  min-height: 400px;
}

.loading-state,
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 80px 20px;
  color: #999;
}

.spinner {
  width: 40px;
  height: 40px;
  border: 3px solid #f0f0f0;
  border-top-color: #333;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
  margin-bottom: 16px;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.empty-state svg {
  width: 64px;
  height: 64px;
  margin-bottom: 16px;
  opacity: 0.5;
}

.notification-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.notification-card {
  background: white;
  border-radius: 12px;
  padding: 16px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  cursor: pointer;
  transition: all 0.2s;
  position: relative;
  overflow: hidden;
}

.notification-card:hover {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  transform: translateY(-2px);
}

.notification-card.unread {
  background: linear-gradient(to right, #f0f7ff, white);
  border-left: 3px solid #1890ff;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.notification-type {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  font-weight: 500;
}

.notification-type svg {
  width: 16px;
  height: 16px;
}

.notification-type.order {
  color: #1890ff;
}

.notification-type.system {
  color: #fa8c16;
}

.notification-type.message {
  color: #52c41a;
}

.card-actions {
  display: flex;
  align-items: center;
  gap: 12px;
}

.time {
  font-size: 12px;
  color: #999;
}

.delete-btn {
  width: 28px;
  height: 28px;
  border: none;
  background: none;
  cursor: pointer;
  color: #ccc;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 6px;
  transition: all 0.2s;
}

.delete-btn:hover {
  background: #fee;
  color: #ff4d4f;
}

.delete-btn svg {
  width: 16px;
  height: 16px;
}

.card-body .title {
  font-size: 16px;
  font-weight: 600;
  color: #333;
  margin-bottom: 8px;
}

.card-body .content {
  font-size: 14px;
  color: #666;
  line-height: 1.6;
}

.card-footer {
  margin-top: 12px;
  padding-top: 12px;
  border-top: 1px solid #f0f0f0;
}

.link-hint {
  font-size: 13px;
  color: #1890ff;
}

.unread-dot {
  position: absolute;
  top: 16px;
  right: 16px;
  width: 8px;
  height: 8px;
  background: #ff6b6b;
  border-radius: 50%;
}
</style>
