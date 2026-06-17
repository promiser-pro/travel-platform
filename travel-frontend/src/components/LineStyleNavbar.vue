<template>
  <nav class="line-navbar" :class="{ scrolled: isScrolled }">
    <!-- 底部细线 -->
    <div class="navbar-line"></div>
    
    <div class="container">
      <div class="navbar-left">
        <!-- 返回按钮（条件显示） -->
        <button v-if="showBackButton" class="back-btn" @click="goBack">
          <svg viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg">
            <!-- 外环 -->
            <circle cx="18" cy="18" r="14" stroke="#E60000" stroke-width="1" />
            <!-- 中环虚线 -->
            <circle cx="18" cy="18" r="10" stroke="#FF7A28" stroke-width="1" stroke-dasharray="3 3" />
            <!-- 内环点线 -->
            <circle cx="18" cy="18" r="6" stroke="#FFB347" stroke-width="1" stroke-dasharray="2 3" />
            <!-- 主力箭头 -->
            <path d="M12 18 L8 18 L11 15 M8 18 L11 21" stroke="#E60000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
            <!-- 辅助箭头 -->
            <path d="M14 16 L10 16 L12 14 M10 16 L12 18" stroke="#FF7A28" stroke-width="1" stroke-dasharray="2 2" opacity="0.6" />
            <path d="M14 20 L10 20 L12 18 M10 20 L12 22" stroke="#FFB347" stroke-width="1" stroke-dasharray="1 2" opacity="0.6" />
          </svg>
        </button>
        
        <!-- Logo -->
        <div class="logo">
          <router-link to="/" class="logo-link">
            <svg class="logo-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
              <circle cx="12" cy="12" r="10"/>
              <path d="M12 2 L12 6 M12 18 L12 22 M2 12 L6 12 M18 12 L22 12"/>
              <path d="M12 7 L15 12 L12 17 L9 12 Z"/>
            </svg>
            <span class="logo-text" data-text="旅行家">旅行家</span>
          </router-link>
        </div>
      </div>
      
      <!-- 桌面端导航链接 -->
      <div class="nav-links desktop-only">
        <router-link 
          v-for="item in navItems" 
          :key="item.path"
          :to="item.path" 
          class="nav-link"
          :class="{ active: isNavItemActive(item.path) }"
        >
          {{ item.name }}
        </router-link>
      </div>
      
      <!-- 用户区域 -->
      <div class="user-area desktop-only">
        <!-- 消息通知图标 -->
        <NotificationBell />
        
        <!-- 购物车图标 -->
        <CartIcon />
        
        <template v-if="isLoggedIn">
          <div class="user-dropdown">
            <router-link to="/profile/info" class="user-btn">
              <div class="avatar-ring">
                <img 
                  :src="avatarUrl" 
                  alt="头像" 
                  class="avatar-img"
                  @error="handleAvatarError"
                  v-if="avatarUrl"
                >
                <div v-else class="avatar-placeholder">
                  <span>{{ userInitials }}</span>
                </div>
              </div>
            </router-link>
            <div class="dropdown-menu">
              <router-link to="/profile/info" class="dropdown-item">个人中心</router-link>
              <router-link to="/orders" class="dropdown-item">我的订单</router-link>
              <router-link to="/favorites" class="dropdown-item">收藏夹</router-link>
              <div class="dropdown-divider"></div>
              <a href="#" class="dropdown-item logout" @click.prevent="logout">退出登录</a>
            </div>
          </div>
        </template>
        <template v-else>
          <router-link to="/login" class="nav-link">登录</router-link>
          <router-link to="/register" class="line-btn-small">注册</router-link>
        </template>
      </div>
      
      <!-- 移动端菜单按钮 -->
      <button class="menu-toggle mobile-only" @click="toggleMobileMenu">
        <span class="menu-line" :class="{ open: mobileMenuOpen }"></span>
        <span class="menu-line" :class="{ open: mobileMenuOpen }"></span>
        <span class="menu-line" :class="{ open: mobileMenuOpen }"></span>
      </button>
    </div>
    
    <!-- 移动端侧边栏 -->
    <div class="mobile-sidebar" :class="{ open: mobileMenuOpen }">
      <div class="sidebar-header">
        <span class="sidebar-title">导航菜单</span>
        <button class="close-btn" @click="closeMobileMenu">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
            <line x1="18" y1="6" x2="6" y2="18"></line>
            <line x1="6" y1="6" x2="18" y2="18"></line>
          </svg>
        </button>
      </div>
      
      <div class="sidebar-nav">
        <router-link 
          v-for="item in navItems" 
          :key="item.path"
          :to="item.path" 
          class="sidebar-nav-link"
          :class="{ active: isNavItemActive(item.path) }"
          @click="closeMobileMenu"
        >
          {{ item.name }}
        </router-link>
      </div>
      
      <div class="sidebar-footer">
        <router-link to="/cart" class="sidebar-nav-link cart-link" @click="closeMobileMenu">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" style="width: 18px; height: 18px; margin-right: 8px;">
            <circle cx="9" cy="21" r="1"/>
            <circle cx="20" cy="21" r="1"/>
            <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/>
          </svg>
          购物车
        </router-link>
        <template v-if="isLoggedIn">
          <router-link to="/profile/info" class="sidebar-nav-link" @click="closeMobileMenu">个人中心</router-link>
          <a href="#" class="sidebar-nav-link logout" @click.prevent="logoutAndClose">退出登录</a>
        </template>
        <template v-else>
          <router-link to="/login" class="sidebar-nav-link" @click="closeMobileMenu">登录</router-link>
          <router-link to="/register" class="line-btn" @click="closeMobileMenu">注册</router-link>
        </template>
      </div>
    </div>
    
    <!-- 遮罩层 -->
    <div class="sidebar-overlay" :class="{ show: mobileMenuOpen }" @click="closeMobileMenu"></div>
  </nav>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useUserStore } from '../stores/user'
import CartIcon from './cart/CartIcon.vue'
import NotificationBell from './notification/NotificationBell.vue'

const route = useRoute()
const router = useRouter()
const userStore = useUserStore()

const currentRoute = ref('/')
const mobileMenuOpen = ref(false)
const isScrolled = ref(false)

const navItems = [
  { name: '首页', path: '/' },
  { name: '景点', path: '/attractions' },
  { name: '酒店', path: '/hotels' },
  { name: '餐饮', path: '/restaurants' },
  { name: '旅行游记', path: '/posts' },
  { name: '旅游问答', path: '/questions' },
  { name: '订单', path: '/orders' },
  { name: '个人中心', path: '/profile' },
]

const isLoggedIn = computed(() => userStore.isLoggedIn)
const user = computed(() => userStore.user)

// 头像URL（使用getter确保统一）
const avatarUrl = computed(() => {
  const url = userStore.avatarUrl
  // 如果是相对路径，拼接完整URL
  if (url && url.startsWith('/')) {
    return `${window.location.origin}${url}`
  }
  return url
})

// 用户姓名首字母（用于头像占位符）
const userInitials = computed(() => {
  const username = userStore.username
  return username ? username.charAt(0).toUpperCase() : 'U'
})

// 二级页面判断：路径包含具体产品类型详情（排除列表页）
const showBackButton = computed(() => {
  const path = route.path
  // 匹配详情页模式：/attraction/xxx, /hotel/xxx, /order/xxx, /post/xxx 等，且不是列表页（如 /attractions）
  const detailPatterns = [
    /^\/attraction\/[^\/]+$/,
    /^\/hotel\/[^\/]+$/,
    /^\/restaurant\/[^\/]+$/,
    /^\/tour\/[^\/]+$/,
    /^\/order\/\d+$/,
    /^\/post\/\d+$/,
    /^\/profile\/[^\/]+$/,
    /^\/question\/\d+$/,
    /^\/scenic-spot\/[^\/]+$/,
    /^\/food\/[^\/]+$/,
    /^\/route\/[^\/]+$/
  ]
  return detailPatterns.some(pattern => pattern.test(path))
})

// 头像加载错误处理
const handleAvatarError = (e) => {
  console.log('头像加载失败，使用默认头像')
  e.target.style.display = 'none'
  avatarUrl.value = ''
}

// 返回上级
const goBack = () => {
  if (window.history.length > 1) {
    router.go(-1)
  } else {
    router.push('/')
  }
}

const handleScroll = () => {
  isScrolled.value = window.scrollY > 50
}

const toggleMobileMenu = () => {
  mobileMenuOpen.value = !mobileMenuOpen.value
  document.body.style.overflow = mobileMenuOpen.value ? 'hidden' : ''
}

const closeMobileMenu = () => {
  mobileMenuOpen.value = false
  document.body.style.overflow = ''
}

const logout = () => {
  if (confirm('确定要退出登录吗？')) {
    userStore.logout()
  }
}

const logoutAndClose = () => {
  closeMobileMenu()
  logout()
}

// 跳转到个人中心
const goToProfile = () => {
  console.log('goToProfile called, isLoggedIn:', userStore.isLoggedIn)
  console.log('Navigating to /profile')
  router.push('/profile')
}

// 检查导航项是否激活
const isNavItemActive = (path) => {
  if (path === '/') {
    return currentRoute.value === '/'
  }
  // 对于非首页，使用前缀匹配
  return currentRoute.value.startsWith(path)
}

onMounted(() => {
  // 初始化用户状态
  userStore.initialize()
  // 初始化当前路由
  currentRoute.value = route.path
  window.addEventListener('scroll', handleScroll)
  handleScroll()
})

onUnmounted(() => {
  window.removeEventListener('scroll', handleScroll)
})

watch(() => route.path, (newPath) => {
  currentRoute.value = newPath
  closeMobileMenu()
})
</script>

<style scoped>
/* 导航栏基础样式 */
.line-navbar {
  position: sticky;
  top: 0;
  z-index: 10000;
  background: rgba(254, 247, 232, 0.95);
  backdrop-filter: blur(12px);
  transition: all 0.3s ease;
  width: 100%;
}

.line-navbar.scrolled {
  background: rgba(254, 247, 232, 0.98);
  box-shadow: 0 1px 0 var(--line-light);
}

.navbar-line {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  height: 1px;
  background-color: var(--line-light);
}

.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 var(--space-lg);
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 70px;
  border-bottom: 1px solid var(--line-accent);
}

/* 导航栏左侧区域 */
.navbar-left {
  display: flex;
  align-items: center;
  gap: 12px;
  height: 100%;
}

/* 返回按钮 */
.back-btn {
  width: 36px;
  height: 36px;
  background: transparent;
  border: none;
  cursor: pointer;
  padding: 0;
  transition: transform 0.2s;
  flex-shrink: 0;
}

.back-btn svg {
  width: 100%;
  height: 100%;
  transition: all 0.2s;
}

.back-btn:hover svg circle:first-child {
  stroke: #FF3333;
  stroke-width: 2;
}

.back-btn:hover svg circle:nth-child(2) {
  stroke-dasharray: 2 2;
  stroke-width: 1.5;
}

.back-btn:hover svg circle:nth-child(3) {
  stroke-dasharray: none;
  stroke-width: 1.5;
}

.back-btn:hover svg path:first-of-type {
  transform: translateX(2px);
  transition: transform 0.2s;
}

.back-btn:active {
  transform: scale(0.96);
}

/* Logo样式 - 双线描边 */
.logo {
  display: flex;
  align-items: center;
  height: 100%;
}

.logo-link {
  display: flex;
  align-items: center;
  gap: var(--space-sm);
  text-decoration: none;
}

.logo-icon {
  width: 28px;
  height: 28px;
  color: var(--line-accent);
}

.logo-text {
  font-size: var(--font-size-xl);
  font-weight: var(--font-weight-bold);
  -webkit-text-stroke: 0.5px var(--line-accent);
  color: transparent;
  position: relative;
}

.logo-text::before {
  content: attr(data-text);
  position: absolute;
  top: 0;
  left: 0;
  -webkit-text-stroke: 0.5px var(--text-dark);
  color: transparent;
  z-index: -1;
  transform: translate(1px, 1px);
}

/* 导航链接样式 - 底部线条动画 */
.nav-links {
  display: flex;
  align-items: center;
  gap: var(--space-xs);
  height: 100%;
}

.nav-link {
  position: relative;
  padding: 0 var(--space-md);
  line-height: 70px;
  color: var(--text-mid);
  text-decoration: none;
  font-size: var(--font-size-base);
  font-weight: var(--font-weight-medium);
  transition: color 0.3s ease;
}

.nav-link::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 50%;
  transform: translateX(-50%);
  width: 0;
  height: 2px;
  background-color: var(--line-accent);
  transition: width 0.3s ease;
}

.nav-link:hover {
  color: var(--line-accent);
}

.nav-link:hover::after {
  width: calc(100% - 32px);
  left: 16px;
  transform: none;
}

.nav-link.active {
  color: var(--line-accent);
}

.nav-link.active::after {
  width: calc(100% - 32px);
  left: 16px;
  transform: none;
}

/* 用户区域 */
.user-area {
  display: flex;
  align-items: center;
  gap: var(--space-md);
  height: 100%;
}

/* 小型线条按钮 */
.line-btn-small {
  display: inline-flex;
  align-items: center;
  padding: var(--space-xs) var(--space-lg);
  background: transparent;
  border: 1.5px solid #e67e22;
  color: #e67e22;
  font-size: var(--font-size-sm);
  font-weight: var(--font-weight-medium);
  text-decoration: none;
  transition: all 0.3s ease;
}

.line-btn-small:hover {
  background: rgba(230, 126, 34, 0.08);
  border-color: #d35400;
  color: #d35400;
}

/* 用户下拉菜单 */
.user-dropdown {
  position: relative;
}

.user-btn {
  background: none;
  border: none;
  cursor: pointer;
  padding: 0;
}

.avatar-ring {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  border: 1.5px solid var(--line-mid);
  padding: 2px;
  transition: border-color 0.3s ease;
}

.avatar-ring:hover {
  border-color: var(--line-accent);
}

.avatar-img {
  width: 100%;
  height: 100%;
  border-radius: 50%;
  object-fit: cover;
}

.avatar-placeholder {
  width: 100%;
  height: 100%;
  border-radius: 50%;
  background: var(--line-light);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 16px;
  font-weight: 600;
  color: var(--text-mid);
}

.dropdown-menu {
  position: absolute;
  top: calc(100% + var(--space-sm));
  right: 0;
  min-width: 160px;
  background: var(--card-bg);
  border: 1px solid var(--line-light);
  border-radius: var(--radius-md);
  padding: var(--space-sm) 0;
  opacity: 0;
  visibility: hidden;
  transform: translateY(-10px);
  transition: all 0.3s ease;
}

.user-dropdown:hover .dropdown-menu {
  opacity: 1;
  visibility: visible;
  transform: translateY(0);
}

.dropdown-item {
  display: block;
  padding: var(--space-sm) var(--space-lg);
  color: var(--text-dark);
  text-decoration: none;
  font-size: var(--font-size-sm);
  transition: all 0.2s ease;
}

.dropdown-item:hover {
  color: var(--line-accent);
  background: rgba(184, 124, 79, 0.05);
}

.dropdown-divider {
  height: 1px;
  background: var(--line-light);
  margin: var(--space-sm) 0;
}

.dropdown-item.logout {
  color: var(--error);
}

.dropdown-item.logout:hover {
  background: rgba(217, 83, 79, 0.05);
}

/* 移动端菜单按钮 - 三条线 */
.menu-toggle {
  display: none;
  flex-direction: column;
  justify-content: center;
  gap: 5px;
  width: 32px;
  height: 32px;
  background: none;
  border: none;
  cursor: pointer;
  padding: 0;
}

.menu-line {
  width: 24px;
  height: 1.5px;
  background-color: var(--text-dark);
  transition: all 0.3s ease;
  transform-origin: center;
}

.menu-line.open:nth-child(1) {
  transform: translateY(6.5px) rotate(45deg);
}

.menu-line.open:nth-child(2) {
  opacity: 0;
}

.menu-line.open:nth-child(3) {
  transform: translateY(-6.5px) rotate(-45deg);
}

/* 移动端侧边栏 */
.mobile-sidebar {
  position: fixed;
  top: 0;
  right: -100%;
  width: 80%;
  max-width: 320px;
  height: 100vh;
  background: var(--card-bg);
  border-left: 1px solid var(--line-light);
  z-index: 1001;
  transition: right 0.3s ease;
  display: flex;
  flex-direction: column;
}

.mobile-sidebar.open {
  right: 0;
}

.sidebar-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: var(--space-lg);
  border-bottom: 1px solid var(--line-light);
}

.sidebar-title {
  font-size: var(--font-size-lg);
  font-weight: var(--font-weight-semibold);
  color: var(--text-dark);
}

.close-btn {
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: none;
  border: 1px solid var(--line-light);
  border-radius: var(--radius-sm);
  cursor: pointer;
  color: var(--text-mid);
  transition: all 0.2s ease;
}

.close-btn:hover {
  border-color: var(--line-accent);
  color: var(--line-accent);
}

.close-btn svg {
  width: 18px;
  height: 18px;
}

.sidebar-nav {
  flex: 1;
  padding: var(--space-md) 0;
  overflow-y: auto;
}

.sidebar-nav-link {
  display: block;
  padding: var(--space-md) var(--space-lg);
  color: var(--text-mid);
  text-decoration: none;
  font-size: var(--font-size-base);
  border-left: 3px solid transparent;
  transition: all 0.2s ease;
}

.sidebar-nav-link:hover,
.sidebar-nav-link.active {
  color: #e67e22;
  border-left-color: #e67e22;
  background: rgba(230, 126, 34, 0.05);
}

.sidebar-footer {
  padding: var(--space-lg);
  border-top: 1px solid var(--line-light);
}

.sidebar-footer .line-btn {
  display: block;
  width: 100%;
  text-align: center;
  margin-top: var(--space-md);
}

.sidebar-nav-link.logout {
  color: var(--error);
}

.sidebar-nav-link.logout:hover {
  background: rgba(217, 83, 79, 0.05);
}

/* 遮罩层 */
.sidebar-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(74, 59, 44, 0.3);
  opacity: 0;
  visibility: hidden;
  transition: all 0.3s ease;
  z-index: 1000;
}

.sidebar-overlay.show {
  opacity: 1;
  visibility: visible;
}

/* 线条按钮 */
.line-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: var(--space-sm) var(--space-lg);
  background: transparent;
  border: 1.5px solid #e67e22;
  color: #e67e22;
  font-size: var(--font-size-base);
  font-weight: var(--font-weight-medium);
  text-decoration: none;
  cursor: pointer;
  transition: all 0.2s ease;
  border-radius: 0;
}

.line-btn:hover {
  border-color: #d35400;
  color: #d35400;
  background-image: repeating-linear-gradient(45deg, rgba(230,126,34,0.08), rgba(230,126,34,0.08) 4px, transparent 4px, transparent 8px);
}

.line-btn:active {
  transform: scale(0.98);
  background-image: none;
}

/* 响应式 */
@media (max-width: 950px) {
  .desktop-only {
    display: none !important;
  }
  
  .mobile-only {
    display: flex !important;
  }
  
  .container {
    padding: 0 var(--space-md);
  }
}

@media (min-width: 951px) {
  .mobile-only {
    display: none !important;
  }
}

@media (max-width: 768px) {
  .container {
    height: 60px;
  }
  
  .logo-text {
    font-size: var(--font-size-lg);
  }
  
  .mobile-sidebar {
    width: 85%;
  }
}
</style>
