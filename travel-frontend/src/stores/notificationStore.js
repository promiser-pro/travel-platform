import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import api from '../api'

export const useNotificationStore = defineStore('notification', () => {
  const notifications = ref([])
  const unreadCount = ref(0)
  const loading = ref(false)

  const hasUnread = computed(() => unreadCount.value > 0)

  const fetchNotifications = async (page = 1, size = 10) => {
    try {
      loading.value = true
      const response = await api.get('/notifications', {
        params: { page, size }
      })
      notifications.value = response.data.notifications || []
      unreadCount.value = response.data.unreadCount || 0
    } catch (error) {
      console.error('获取通知失败:', error)
    } finally {
      loading.value = false
    }
  }

  const fetchUnreadCount = async () => {
    try {
      const token = localStorage.getItem('accessToken') || document.cookie.includes('accessToken=')
      if (!token) {
        return
      }
      const response = await api.get('/notifications/unread-count')
      unreadCount.value = response.data || 0
    } catch (error) {
      if (error.response?.status !== 401) {
        console.error('获取未读数量失败:', error)
      }
    }
  }

  const markAsRead = async (notificationId) => {
    try {
      await api.put(`/notifications/${notificationId}/read`)
      const notification = notifications.value.find(n => n.id === notificationId)
      if (notification && !notification.isRead) {
        notification.isRead = true
        unreadCount.value = Math.max(0, unreadCount.value - 1)
      }
    } catch (error) {
      console.error('标记已读失败:', error)
    }
  }

  const markAllAsRead = async () => {
    try {
      await api.put('/notifications/read-all')
      notifications.value.forEach(n => n.isRead = true)
      unreadCount.value = 0
    } catch (error) {
      console.error('全部标记已读失败:', error)
    }
  }

  const deleteNotification = async (notificationId) => {
    try {
      await api.delete(`/notifications/${notificationId}`)
      const index = notifications.value.findIndex(n => n.id === notificationId)
      if (index > -1) {
        const notification = notifications.value[index]
        if (!notification.isRead) {
          unreadCount.value = Math.max(0, unreadCount.value - 1)
        }
        notifications.value.splice(index, 1)
      }
    } catch (error) {
      console.error('删除通知失败:', error)
    }
  }

  return {
    notifications,
    unreadCount,
    loading,
    hasUnread,
    fetchNotifications,
    fetchUnreadCount,
    markAsRead,
    markAllAsRead,
    deleteNotification
  }
})
