<template>
  <div class="profile-root">
    <!-- 未登录状态 -->
    <UnauthorizedPrompt 
      v-if="!isAuthenticated" 
      title="尚未登录"
      message="你需要登录后才能访问个人中心"
      buttonText="去登录"
    />
    
    <!-- 已登录状态 -->
    <div v-else class="profile-layout">
      <!-- 左侧导航栏 -->
      <div class="profile-left">
        <div class="nav-card">
          <!-- 用户摘要 -->
          <div class="user-summary">
            <img 
              :src="userStore.user?.avatar || defaultAvatar" 
              :alt="userStore.user?.username || '用户头像'" 
              class="summary-avatar"
            >
            <div class="summary-info">
              <h3 class="summary-username">{{ userStore.user?.username || '未登录' }}</h3>
              <p class="summary-email">{{ userStore.user?.email || '未绑定邮箱' }}</p>
            </div>
          </div>
          
          <!-- 导航菜单 -->
          <nav class="profile-nav">
            <router-link 
              to="/profile/info" 
              class="nav-item" 
              active-class="active"
            >
              <span class="nav-icon">👤</span>
              <span class="nav-text">个人资料</span>
            </router-link>
            <router-link 
              to="/profile/security" 
              class="nav-item" 
              active-class="active"
            >
              <span class="nav-icon">🔒</span>
              <span class="nav-text">账户安全</span>
            </router-link>
            <router-link 
              to="/profile/orders" 
              class="nav-item" 
              active-class="active"
            >
              <span class="nav-icon">📋</span>
              <span class="nav-text">我的订单</span>
            </router-link>
            <router-link 
              to="/profile/favorites" 
              class="nav-item" 
              active-class="active"
            >
              <span class="nav-icon">❤️</span>
              <span class="nav-text">收藏夹</span>
            </router-link>
            <router-link 
              to="/profile/settings" 
              class="nav-item" 
              active-class="active"
            >
              <span class="nav-icon">⚙️</span>
              <span class="nav-text">偏好设置</span>
            </router-link>
            
            <!-- 退出登录按钮 -->
            <button 
              class="nav-item logout-btn" 
              @click="logout"
            >
              <span class="nav-icon">🚪</span>
              <span class="nav-text">退出登录</span>
            </button>
          </nav>
        </div>
      </div>
      
      <!-- 右侧内容区 -->
      <div class="profile-right">
        <transition name="fade" mode="out-in">
          <router-view />
        </transition>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '../stores/user'
import UnauthorizedPrompt from '../components/UnauthorizedPrompt.vue'

const router = useRouter()
const userStore = useUserStore()

// 响应式数据
const defaultAvatar = 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=user%20avatar%20placeholder&image_size=square'

// 计算属性
const isAuthenticated = computed(() => {
  return userStore.isLoggedIn
})

// 方法
const logout = () => {
  userStore.logout()
  router.push('/login')
}

// 生命周期
onMounted(() => {
  // 初始化 userStore
  userStore.initialize()
  
  // 检查登录状态
  if (!isAuthenticated.value) {
    // 未登录，保持显示未登录提示
  }
})
</script>

<style scoped>
/* 根容器 */
.profile-root {
  min-height: 100vh;
  background: transparent;
  position: relative;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1;
}

/* 页面容器 */
.profile-layout {
  min-height: 100vh;
  background: #1a120b;
  padding: 60px 0;
  position: relative;
  overflow: hidden;
  max-width: 1200px;
  margin: 0 auto;
  display: flex;
  gap: 40px;
  align-items: flex-start;
  padding: 60px 24px;
}

.profile-layout::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: radial-gradient(circle at 50% 50%, rgba(245, 158, 11, 0.1) 0%, rgba(249, 115, 22, 0.05) 50%, transparent 100%);
  z-index: 0;
}

/* 左侧导航栏 */
.profile-left {
  width: 280px;
  min-width: 280px;
  position: relative;
  z-index: 1;
}

/* 导航卡片 */
.nav-card {
  background: rgba(30, 20, 15, 0.75);
  backdrop-filter: blur(16px);
  border: 1px solid rgba(255, 200, 150, 0.25);
  border-radius: 24px;
  padding: 16px;
  box-shadow: 0 20px 35px -10px rgba(0, 0, 0, 0.4);
  animation: slideInLeft 0.8s ease-out;
  position: relative;
  z-index: 1;
}

/* 用户摘要 */
.user-summary {
  display: flex;
  align-items: center;
  margin-bottom: 24px;
  padding: 16px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 16px;
}

.summary-avatar {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  border: 2px solid rgba(245, 158, 11, 0.5);
  object-fit: cover;
  margin-right: 12px;
}

.summary-info {
  flex: 1;
}

.summary-username {
  font-size: 16px;
  font-weight: 600;
  color: #ffffff;
  margin-bottom: 4px;
}

.summary-email {
  font-size: 12px;
  color: #d4a373;
}

/* 导航菜单 */
.profile-nav {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.nav-item {
  display: flex;
  align-items: center;
  padding: 12px 16px;
  background: rgba(255, 255, 255, 0.1);
  border: none;
  border-radius: 12px;
  color: #d4a373;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
  position: relative;
  left: 0;
  text-decoration: none;
}

.nav-item:hover {
  background: rgba(255, 200, 150, 0.2);
  color: #fed7aa;
  left: 4px;
}

.nav-item.active {
  background: linear-gradient(135deg, #f59e0b, #f97316);
  color: white;
  left: 4px;
}

.nav-icon {
  margin-right: 12px;
  font-size: 16px;
  width: 20px;
  text-align: center;
}

.nav-text {
  flex: 1;
  text-align: left;
}

/* 退出登录按钮 */
.logout-btn {
  background: rgba(255, 200, 150, 0.15);
  border: 1px solid rgba(255, 200, 150, 0.3);
  border-radius: 40px;
  padding: 12px 24px;
  color: #fed7aa;
  font-size: 16px;
  cursor: pointer;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  margin-top: 24px;
}

.logout-btn:hover {
  background: rgba(239, 68, 68, 0.7);
  border-color: #ef4444;
  color: #ffffff;
  transform: translateY(-2px);
}

/* 右侧内容区 */
.profile-right {
  flex: 1;
  min-width: 0;
  position: relative;
  z-index: 1;
  animation: slideInRight 0.8s ease-out;
}

/* 过渡动画 */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

/* 动画 */
@keyframes slideInLeft {
  from {
    opacity: 0;
    transform: translateX(-50px);
  }
  to {
    opacity: 1;
    transform: translateX(0);
  }
}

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
  .profile-layout {
    flex-direction: column;
    padding: 20px 16px;
    gap: 20px;
  }
  
  .profile-left {
    width: 100%;
    min-width: 100%;
  }
  
  .nav-card {
    padding: 12px;
  }
  
  .user-summary {
    margin-bottom: 16px;
    padding: 12px;
  }
  
  .profile-nav {
    gap: 4px;
  }
  
  .nav-item {
    padding: 10px 12px;
    font-size: 13px;
  }
  
  .nav-icon {
    margin-right: 8px;
    font-size: 14px;
    width: 16px;
  }
  
  .logout-btn {
    margin-top: 16px;
    padding: 10px 20px;
    font-size: 14px;
  }
}
</style>