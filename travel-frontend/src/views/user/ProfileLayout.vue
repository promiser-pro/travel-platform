<template>
  <!-- 固定背景 -->
  <FixedBackground />
  
  <div class="profile-layout">
    <!-- 左侧导航栏 -->
    <div class="sidebar" :class="{ collapsed: isMobile }">
      <!-- 四角装饰线 -->
      <div class="corner top-left"></div>
      <div class="corner top-right"></div>
      <div class="corner bottom-left"></div>
      <div class="corner bottom-right"></div>
      
      <!-- 顶部用户摘要 -->
      <div class="user-summary" @click="handleAvatarClick">
        <div class="avatar-circle">
          <span></span>
          <img 
            v-if="userStore.avatarUrl" 
            :src="userStore.avatarUrl" 
            :alt="user?.username" 
            class="avatar"
            @error="handleAvatarError"
          />
          <div v-else class="avatar-placeholder">
            <span>{{ userInitials }}</span>
          </div>
        </div>
        <div class="user-info">
          <h3 class="username">{{ user?.username }}</h3>
          <div class="username-line"><span></span></div>
          <div class="email-container">
            <p class="email">{{ maskEmail(user?.email) }}</p>
            <div class="email-radial-lines">
              <span></span>
              <span></span>
              <span></span>
              <span></span>
              <span></span>
              <span></span>
            </div>
          </div>
        </div>
      </div>
      
      <!-- 菜单列表 -->
      <nav class="menu-list">
        <router-link to="/profile/info" class="menu-item" :class="{ active: activeMenu === 'info' }">
          <span>个人资料</span>
        </router-link>
        <router-link to="/profile/security" class="menu-item" :class="{ active: activeMenu === 'security' }">
          <span>账户安全</span>
        </router-link>
        <router-link to="/profile/orders" class="menu-item" :class="{ active: activeMenu === 'orders' }">
          <span>我的订单</span>
        </router-link>
        <router-link to="/profile/favorites" class="menu-item" :class="{ active: activeMenu === 'favorites' }">
          <span>收藏夹</span>
        </router-link>
        <router-link to="/profile/posts" class="menu-item" :class="{ active: activeMenu === 'posts' }">
          <span>我的游记</span>
        </router-link>
        <router-link to="/profile/achievements" class="menu-item" :class="{ active: activeMenu === 'achievements' }">
          <span>成就墙</span>
        </router-link>
        <router-link to="/profile/footprint" class="menu-item" :class="{ active: activeMenu === 'footprint' }">
          <span>旅行足迹</span>
        </router-link>
        <router-link to="/profile/itineraries" class="menu-item" :class="{ active: activeMenu === 'itineraries' }">
          <span>行程规划</span>
        </router-link>
        
        <!-- 分隔线 -->
        <div class="menu-divider"></div>
        
        <!-- 退出登录 -->
        <div class="menu-item logout-item" @click="handleLogout">
          <span>退出登录</span>
        </div>
      </nav>
    </div>
    
    <!-- 移动端汉堡菜单按钮 -->
    <button class="mobile-menu-toggle" @click="toggleMobileMenu" v-if="isMobile">
      <span class="menu-icon"></span>
    </button>
    
    <!-- 右侧内容区 -->
    <div class="content" :class="{ 'content-mobile': isMobile }">
      <router-view />
    </div>
    
    <!-- 退出登录确认弹窗 -->
    <div v-if="showLogoutConfirm" class="modal-overlay" @click.self="showLogoutConfirm = false">
      <div class="modal">
        <!-- 四角装饰线 -->
        <div class="corner top-left"></div>
        <div class="corner top-right"></div>
        <div class="corner bottom-left"></div>
        <div class="corner bottom-right"></div>
        
        <h3>确认退出</h3>
        <p>确定要退出登录吗？</p>
        <div class="modal-buttons">
          <button class="line-btn btn-secondary" @click="showLogoutConfirm = false">取消</button>
          <button class="line-btn btn-danger" @click="confirmLogout">确定</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useUserStore } from '../../stores/user'
import FixedBackground from '../../components/FixedBackground.vue'

const route = useRoute()
const router = useRouter()
const userStore = useUserStore()

// 响应式数据
const user = ref(null)
const isMobile = ref(false)
const showLogoutConfirm = ref(false)

// 计算属性
const activeMenu = computed(() => {
  const path = route.path
  const lastSegment = path.split('/').pop()
  return lastSegment || 'info'
})

// 用户姓名首字母（用于头像占位符）
const userInitials = computed(() => {
  const username = userStore.username
  return username ? username.charAt(0).toUpperCase() : 'U'
})

// 头像加载错误处理
const handleAvatarError = (e) => {
  console.log('头像加载失败，使用默认头像')
  e.target.style.display = 'none'
  if (user.value) {
    user.value.avatar = ''
  }
}

// 邮箱脱敏
const maskEmail = (email) => {
  if (!email) return ''
  const parts = email.split('@')
  if (parts.length !== 2) return email
  const username = parts[0]
  const domain = parts[1]
  if (username.length <= 3) {
    return username + '***@' + domain
  } else {
    return username.substring(0, 3) + '***@' + domain
  }
}

// 头像点击处理
const handleAvatarClick = () => {
  // 触发头像修改弹窗
  // 这里可以打开一个弹窗让用户上传新头像
  console.log('更换头像')
}

// 移动端菜单切换
const toggleMobileMenu = () => {
  isMobile.value = !isMobile.value
}

// 退出登录处理
const handleLogout = () => {
  showLogoutConfirm.value = true
}

const confirmLogout = async () => {
  try {
    // 调用后端退出接口（可选）
    // await api.post('/api/auth/logout')
    
    // 清除前端状态
    userStore.logout()
    
    // 跳转到登录页
    router.push('/login')
  } catch (error) {
    console.error('退出登录失败:', error)
    // 即使失败也要清除前端状态
    userStore.logout()
    router.push('/login')
  }
}



// 响应式处理
const handleResize = () => {
  isMobile.value = window.innerWidth < 1024
}

// 生命周期
onMounted(() => {
  // 获取用户信息
  user.value = userStore.user
  
  // 检查是否登录
  if (!userStore.isLoggedIn) {
    router.push('/login')
  }
  
  // 初始化响应式状态
  handleResize()
  window.addEventListener('resize', handleResize)
})

onUnmounted(() => {
  window.removeEventListener('resize', handleResize)
})

// 监听用户状态变化
watch(
  () => userStore.user,
  (newUser) => {
    user.value = newUser
  }
)
</script>

<style scoped>
/* 全局线条变量 */
:root {
  --line-primary: #e67e22;
  --line-hover: #d35400;
  --line-light: #f39c12;
  --text-dark: #333;
  --text-light: #666;
  --danger: #d9534f;
  --bg-body: #fef7e8;
}



.profile-layout {
  position: relative;
  min-height: 100vh;
  background: transparent;
}

/* 左侧导航栏 */
.sidebar {
  position: fixed;
  left: 0;
  top: 80px;
  width: 280px;
  height: calc(100vh - 80px);
  background: transparent;
  margin: 24px;
  border-radius: 0;
  padding: 24px;
  z-index: 10;
  transition: all 0.3s ease;
  overflow-y: auto;
  /* 三重边框 */
  border: 1.5px solid var(--line-primary);
  box-shadow: 
    0 0 0 2px var(--line-primary),
    0 0 0 4px transparent,
    0 0 0 6px var(--line-primary);
}

.sidebar::before {
  content: '';
  position: absolute;
  top: 2px;
  left: 2px;
  right: 2px;
  bottom: 2px;
  border: 1px dashed var(--line-light);
  pointer-events: none;
}

.sidebar::after {
  content: '';
  position: absolute;
  top: 4px;
  left: 4px;
  right: 4px;
  bottom: 4px;
  border: 1px dotted var(--line-primary);
  pointer-events: none;
}

.sidebar.collapsed {
  transform: translateX(-100%);
}

/* 四角装饰线 */
.corner {
  position: absolute;
  width: 20px;
  height: 20px;
  border-color: var(--line-primary);
  border-style: solid;
  border-width: 0;
}
.top-left {
  top: 0;
  left: 0;
  border-top-width: 1px;
  border-left-width: 1px;
}
.top-right {
  top: 0;
  right: 0;
  border-top-width: 1px;
  border-right-width: 1px;
}
.bottom-left {
  bottom: 0;
  left: 0;
  border-bottom-width: 1px;
  border-left-width: 1px;
}
.bottom-right {
  bottom: 0;
  right: 0;
  border-bottom-width: 1px;
  border-right-width: 1px;
}

/* 顶部用户摘要 */
.user-summary {
  padding: 24px 0;
  border-bottom: 1px dotted var(--line-primary);
  margin-bottom: 32px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.avatar-circle {
  position: relative;
  width: 80px;
  height: 80px;
  margin: 0 auto 24px;
  border-radius: 50%;
  border: 1.5px solid var(--line-primary);
  display: flex;
  align-items: center;
  justify-content: center;
  background: transparent;
  transition: all 0.3s ease;
  overflow: hidden;
}

/* 5 层同心圆 */
.avatar-circle::before,
.avatar-circle::after,
.avatar-circle span::before,
.avatar-circle span::after {
  content: '';
  position: absolute;
  border-radius: 50%;
  pointer-events: none;
  transition: all 0.3s ease;
}

.avatar-circle::before {
  top: -3px;
  left: -3px;
  right: -3px;
  bottom: -3px;
  border: 1px dashed var(--line-light);
}

.avatar-circle::after {
  top: -6px;
  left: -6px;
  right: -6px;
  bottom: -6px;
  border: 1px dotted var(--line-primary);
}

.avatar-circle span::before {
  content: '';
  position: absolute;
  top: -9px;
  left: -9px;
  right: -9px;
  bottom: -9px;
  border: 1px double var(--line-light);
  border-radius: 50%;
}

.avatar-circle span::after {
  content: '';
  position: absolute;
  top: -12px;
  left: -12px;
  right: -12px;
  bottom: -12px;
  border: 1px solid var(--line-primary);
  border-radius: 50%;
}

.avatar-circle:hover {
  border-width: 2px;
  border-color: var(--line-hover);
  transform: scale(1.05);
}

.avatar-circle:hover::before {
  border-style: solid;
  border-color: var(--line-hover);
  transform: scale(1.05);
}

.avatar-circle:hover::after {
  border-style: solid;
  border-color: var(--line-hover);
  transform: scale(1.1);
}

.avatar-circle:hover span::before {
  border-color: var(--line-hover);
  transform: scale(1.15);
}

.avatar-circle:hover span::after {
  border-color: var(--line-hover);
  transform: scale(1.2);
}

.avatar {
  width: 100%;
  height: 100%;
  border-radius: 50%;
  object-fit: cover;
}

.avatar-placeholder {
  width: 100%;
  height: 100%;
  border-radius: 50%;
  background: transparent;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 32px;
  font-weight: 600;
  color: var(--line-primary);
}

.user-info {
  text-align: center;
}

.username {
  font-size: 18px;
  font-weight: 400;
  color: var(--text-dark);
  margin-bottom: 12px;
  position: relative;
}

.username-line {
  position: relative;
  width: 100px;
  height: 6px;
  margin: 0 auto 16px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.username-line::before,
.username-line::after,
.username-line span {
  content: '';
  position: absolute;
  height: 1px;
  background: var(--line-primary);
  width: 80px;
  transition: all 0.3s ease;
}

.username-line::before {
  top: 0;
  border-style: dashed;
}

.username-line span {
  top: 2px;
  width: 60px;
}

.username-line::after {
  top: 4px;
  border-style: dotted;
}

.email-container {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
}

.email {
  font-size: 14px;
  color: var(--text-light);
  position: relative;
  z-index: 1;
}

.email-radial-lines {
  position: absolute;
  right: -20px;
  top: 50%;
  transform: translateY(-50%);
  width: 20px;
  height: 20px;
}

.email-radial-lines::before {
  content: '';
  position: absolute;
  top: 50%;
  left: 50%;
  width: 1px;
  height: 1px;
  background: var(--line-primary);
  border-radius: 50%;
}

.email-radial-lines::after {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: 
    linear-gradient(45deg, transparent 45%, var(--line-primary) 45%, var(--line-primary) 55%, transparent 55%),
    linear-gradient(-45deg, transparent 45%, var(--line-primary) 45%, var(--line-primary) 55%, transparent 55%),
    linear-gradient(90deg, transparent 45%, var(--line-primary) 45%, var(--line-primary) 55%, transparent 55%),
    linear-gradient(0deg, transparent 45%, var(--line-primary) 45%, var(--line-primary) 55%, transparent 55%);
  background-size: 100% 100%;
  background-position: center;
  background-repeat: no-repeat;
}

.email-radial-lines span {
  position: absolute;
  top: 50%;
  left: 50%;
  width: 1px;
  height: 8px;
  background: var(--line-primary);
  transform-origin: bottom center;
  transform: translateX(-50%) translateY(-50%);
}

.email-radial-lines span:nth-child(1) { transform: translateX(-50%) translateY(-50%) rotate(0deg); }
.email-radial-lines span:nth-child(2) { transform: translateX(-50%) translateY(-50%) rotate(60deg); }
.email-radial-lines span:nth-child(3) { transform: translateX(-50%) translateY(-50%) rotate(120deg); }
.email-radial-lines span:nth-child(4) { transform: translateX(-50%) translateY(-50%) rotate(180deg); }
.email-radial-lines span:nth-child(5) { transform: translateX(-50%) translateY(-50%) rotate(240deg); }
.email-radial-lines span:nth-child(6) { transform: translateX(-50%) translateY(-50%) rotate(300deg); }

/* 菜单列表 */
.menu-list {
  display: flex;
  flex-direction: column;
  gap: 0;
}

.menu-item {
  display: flex;
  align-items: center;
  padding: 16px 0;
  color: var(--text-dark);
  text-decoration: none;
  transition: all 0.3s ease;
  position: relative;
  border-bottom: 1px double var(--line-primary);
  font-size: 16px;
  overflow: hidden;
  z-index: 1;
}

/* 左右两组平行折线 */
.menu-item::before,
.menu-item::after {
  content: '';
  position: absolute;
  top: 20%;
  bottom: 20%;
  width: 40px;
  border: 1px solid transparent;
  border-left: 1px solid var(--line-primary);
  border-right: 1px solid var(--line-primary);
  transform: skewX(45deg);
  opacity: 0.3;
  transition: all 0.3s ease;
  z-index: -1;
}

.menu-item::before {
  left: -20px;
  border-right: none;
}

.menu-item::after {
  right: -20px;
  border-left: none;
}

.menu-item:hover {
  color: var(--line-primary);
  transform: translateX(8px);
}

.menu-item:hover::before,
.menu-item:hover::after {
  opacity: 0.8;
  width: 60px;
}

/* 激活状态 */
.menu-item.active {
  color: #E66000 !important;
  font-weight: 600;
  border-bottom: 1px solid var(--line-hover);
  font-size: inherit !important;
}

.menu-item.active span {
  color: #E66000 !important;
  font-size: inherit !important;
  opacity: 1 !important;
}

/* 激活状态左侧三条垂直平行线 */
.menu-item.active::before {
  content: '';
  position: absolute;
  left: -24px;
  top: 20%;
  bottom: 20%;
  width: 12px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  border: none;
  transform: none;
  background: 
    linear-gradient(to bottom, var(--line-hover) 0%, var(--line-hover) 100%) 0% 50% / 2px 60% no-repeat,
    linear-gradient(to bottom, var(--line-hover) 0%, var(--line-hover) 100%) 50% 50% / 1px 40% no-repeat,
    linear-gradient(to bottom, var(--line-hover) 0%, var(--line-hover) 100%) 100% 50% / 1px 20% no-repeat;
}

.menu-item.active::after {
  right: -10px;
  border-right: 3px solid var(--line-hover);
  opacity: 1;
}

/* 分隔线 */
.menu-divider {
  height: 2px;
  background: repeating-linear-gradient(90deg, var(--line-light), var(--line-light) 4px, transparent 4px, transparent 8px);
  margin: 24px 0;
}

/* 退出登录按钮 */
.logout-item {
  cursor: pointer;
  color: var(--danger);
  border: 1.5px solid var(--danger);
  border-radius: 0;
  padding: 12px 0;
  text-align: center;
  transition: all 0.3s ease;
  background: 
    repeating-linear-gradient(45deg, var(--danger) 0px, var(--danger) 1px, transparent 1px, transparent 4px),
    repeating-linear-gradient(-45deg, var(--danger) 0px, var(--danger) 1px, transparent 1px, transparent 4px);
  background-size: 8px 8px;
  background-opacity: 0.1;
  margin-top: 16px;
  position: relative;
  overflow: hidden;
}

.logout-item::before {
  content: '';
  position: absolute;
  top: 2px;
  left: 2px;
  right: 2px;
  bottom: 2px;
  border: 1px solid var(--danger);
  pointer-events: none;
}

.logout-item::after {
  content: '';
  position: absolute;
  top: 4px;
  left: 4px;
  right: 4px;
  bottom: 4px;
  border: 1px dotted var(--danger);
  pointer-events: none;
}

.logout-item:hover {
  border-width: 2px;
  background-size: 6px 6px;
  transform: rotate(1deg);
  animation: rotate 0.5s ease-in-out;
}

@keyframes rotate {
  0% { transform: rotate(0deg); }
  50% { transform: rotate(2deg); }
  100% { transform: rotate(0deg); }
}

/* 移动端菜单按钮 */
.mobile-menu-toggle {
  position: fixed;
  top: 20px;
  left: 20px;
  width: 48px;
  height: 48px;
  border: 1.5px solid var(--line-primary);
  background: transparent;
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 20;
  cursor: pointer;
  transition: all 0.2s ease;
  border-radius: 0;
}

.mobile-menu-toggle:hover {
  border-color: var(--line-hover);
  border-width: 2px;
}

.menu-icon {
  display: block;
  width: 20px;
  height: 2px;
  background: var(--line-primary);
  position: relative;
  transition: all 0.2s ease;
}

.menu-icon::before,
.menu-icon::after {
  content: '';
  position: absolute;
  width: 20px;
  height: 2px;
  background: var(--line-primary);
  left: 0;
  transition: all 0.2s ease;
}

.menu-icon::before {
  top: -6px;
}

.menu-icon::after {
  top: 6px;
}

.mobile-menu-toggle:hover .menu-icon,
.mobile-menu-toggle:hover .menu-icon::before,
.mobile-menu-toggle:hover .menu-icon::after {
  background: var(--line-hover);
}

/* 右侧内容区 */
.content {
  margin-left: 328px;
  min-height: calc(100vh - 80px);
  padding: 40px;
  position: relative;
  transition: all 0.3s ease;
  margin-top: 80px;
}

.content-mobile {
  margin-left: 0;
  padding: 20px;
}

/* 内容卡片样式 */
.content-card {
  position: relative;
  background: transparent;
  padding: 32px;
  margin-bottom: 32px;
  border: 1px solid var(--line-primary);
  transition: all 0.3s ease;
}

/* 三层边框 */
.content-card::before,
.content-card::after {
  content: '';
  position: absolute;
  pointer-events: none;
  transition: all 0.3s ease;
}

.content-card::before {
  top: 6px;
  left: 6px;
  right: 6px;
  bottom: 6px;
  border: 0.8px dashed var(--line-primary);
}

.content-card::after {
  top: 12px;
  left: 12px;
  right: 12px;
  bottom: 12px;
  border: 1px dotted var(--line-light);
}

/* 四个角的 L 形装饰线 */
.content-card .corner-decoration {
  position: absolute;
  width: 20px;
  height: 20px;
  border-color: var(--line-primary);
  border-style: solid;
  border-width: 0;
}

.content-card .corner-decoration.top-left {
  top: 0;
  left: 0;
  border-top-width: 1px;
  border-left-width: 1px;
}

.content-card .corner-decoration.top-right {
  top: 0;
  right: 0;
  border-top-width: 1px;
  border-right-width: 1px;
}

.content-card .corner-decoration.bottom-left {
  bottom: 0;
  left: 0;
  border-bottom-width: 1px;
  border-left-width: 1px;
}

.content-card .corner-decoration.bottom-right {
  bottom: 0;
  right: 0;
  border-bottom-width: 1px;
  border-right-width: 1px;
}

/* 角上的放射线 */
.content-card .corner-decoration::after {
  content: '';
  position: absolute;
  width: 8px;
  height: 1px;
  background: var(--line-primary);
  opacity: 0.7;
}

.content-card .corner-decoration.top-left::after {
  top: -1px;
  left: -8px;
  transform: rotate(45deg);
  transform-origin: right center;
}

.content-card .corner-decoration.top-right::after {
  top: -1px;
  right: -8px;
  transform: rotate(-45deg);
  transform-origin: left center;
}

.content-card .corner-decoration.bottom-left::after {
  bottom: -1px;
  left: -8px;
  transform: rotate(-45deg);
  transform-origin: right center;
}

.content-card .corner-decoration.bottom-right::after {
  bottom: -1px;
  right: -8px;
  transform: rotate(45deg);
  transform-origin: left center;
}

.content-card:hover {
  border-color: var(--line-hover);
}

.content-card:hover::before {
  border-color: var(--line-hover);
  border-style: solid;
}

.content-card:hover::after {
  border-color: var(--line-hover);
  border-style: dashed;
}

.content-card:hover .corner-decoration {
  border-color: var(--line-hover);
}

/* 基础线条按钮 */
.line-btn {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  background: transparent;
  border: 1.5px solid var(--line-primary);
  color: var(--line-primary);
  font-size: 16px;
  font-weight: 500;
  padding: 8px 24px;
  cursor: pointer;
  transition: all 0.2s ease;
  border-radius: 0;
  position: relative;
  overflow: hidden;
}

.line-btn:hover {
  border-width: 2px;
  border-color: var(--line-hover);
  color: var(--line-hover);
  background-image: repeating-linear-gradient(45deg, rgba(230,126,34,0.08) 0px, rgba(230,126,34,0.08) 3px, transparent 3px, transparent 8px);
}

.line-btn:active {
  transform: scale(0.97);
  background-image: none;
}

.line-btn.btn-secondary {
  border-color: var(--text-dark);
  color: var(--text-dark);
}

.line-btn.btn-secondary:hover {
  border-color: var(--line-primary);
  color: var(--line-primary);
}

.line-btn.btn-danger {
  border-color: var(--danger);
  color: var(--danger);
}

.line-btn.btn-danger:hover {
  border-color: var(--danger);
  color: var(--danger);
  background-image: repeating-linear-gradient(45deg, rgba(217, 83, 79, 0.08) 0px, rgba(217, 83, 79, 0.08) 3px, transparent 3px, transparent 8px);
}

/* 模态框 */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 100;
}

.modal {
  background: transparent;
  border: 1.5px solid var(--line-primary);
  border-radius: 0;
  padding: 32px;
  width: 90%;
  max-width: 400px;
  text-align: center;
  position: relative;
}

.modal h3 {
  color: var(--text-dark);
  margin-bottom: 16px;
  font-size: 20px;
  font-weight: 400;
  letter-spacing: 1px;
}

.modal p {
  color: var(--text-light);
  margin-bottom: 24px;
}

.modal-buttons {
  display: flex;
  gap: 16px;
  justify-content: center;
}

/* 响应式设计 */
@media (max-width: 1023px) {
  .sidebar {
    transform: translateX(-100%);
    margin: 16px;
    width: calc(100% - 32px);
  }
  
  .content {
    margin-left: 0;
  }
}

@media (max-width: 767px) {
  .content {
    padding: 20px;
  }
  
  .user-summary {
    padding: 16px 0;
  }
  
  .menu-item {
    padding: 12px 0;
  }
  
  .modal {
    padding: 24px;
    margin: 16px;
    width: calc(100% - 32px);
  }
  
  .modal-buttons {
    flex-direction: column;
  }
  
  .line-btn {
    width: 100%;
    justify-content: center;
  }
  
  .avatar-circle {
    width: 60px;
    height: 60px;
  }
  
  .avatar-placeholder {
    font-size: 24px;
  }
}

/* 滚动条样式 */
.sidebar::-webkit-scrollbar {
  width: 6px;
}

.sidebar::-webkit-scrollbar-track {
  background: transparent;
}

.sidebar::-webkit-scrollbar-thumb {
  background: var(--line-primary);
  border-radius: 3px;
  opacity: 0.5;
}

.sidebar::-webkit-scrollbar-thumb:hover {
  background: var(--line-hover);
  opacity: 0.8;
}
</style>