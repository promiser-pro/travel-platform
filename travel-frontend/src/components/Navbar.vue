<template>
  <nav class="navbar" :class="[currentTheme, { scrolled: isScrolled }]">
    <!-- 滚动进度条 -->
    <div class="scroll-progress" :style="{ width: scrollProgress + '%' }"></div>
    
    <!-- 鼠标跟随效果 -->
    <div class="mouse-follow" :style="{ left: mouseX + 'px', top: mouseY + 'px' }"></div>
    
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
        
        <div class="logo">
          <router-link to="/" class="logo-link">
            <svg class="logo-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path>
              <polyline points="9 22 9 12 15 12 15 22"></polyline>
            </svg>
            <span class="logo-text text-neon">旅行家</span>
          </router-link>
        </div>
      </div>
      
      <!-- 桌面端导航链接 -->
      <div class="nav-links desktop-only">
        <!-- 核心导航链接 -->
        <router-link to="/" class="nav-link text-nav-link text-fade-in text-fade-in-delay-1" :class="{ active: currentRoute === '/' }">首页</router-link>
        <router-link to="/attractions" class="nav-link text-nav-link text-fade-in text-fade-in-delay-2" :class="{ active: currentRoute === '/attractions' }">景点</router-link>
        <router-link to="/hotels" class="nav-link text-nav-link text-fade-in text-fade-in-delay-3" :class="{ active: currentRoute === '/hotels' }">酒店</router-link>
        <router-link to="/restaurants" class="nav-link text-nav-link text-fade-in text-fade-in-delay-4" :class="{ active: currentRoute === '/restaurants' }">餐饮</router-link>
        <router-link to="/posts" class="nav-link text-nav-link text-fade-in text-fade-in-delay-5" :class="{ active: currentRoute === '/posts' }">旅行游记</router-link>
        <router-link to="/questions" class="nav-link text-nav-link text-fade-in text-fade-in-delay-7" :class="{ active: currentRoute === '/questions' }">旅游问答</router-link>
        <router-link to="/orders" class="nav-link text-nav-link text-fade-in text-fade-in-delay-8" :class="{ active: currentRoute === '/orders' }">订单</router-link>
        <router-link to="/profile" class="nav-link text-nav-link text-fade-in text-fade-in-delay-9" :class="{ active: currentRoute === '/profile' || currentRoute.startsWith('/profile/') }">个人中心</router-link>
      </div>
      
      <!-- 用户区域 -->
      <div class="user-area desktop-only">

        
        <!-- 通知图标 -->
        <button class="icon-btn notification-btn" @click="toggleNotifications">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="icon">
            <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path>
            <path d="M13.73 21a2 2 0 0 1-3.46 0"></path>
          </svg>
          <span v-if="hasNotifications" class="notification-badge"></span>
        </button>
        
        <!-- 风格切换按钮 -->
        <button class="icon-btn theme-toggle-btn" @click="toggleTheme">
          <svg v-if="currentTheme === 'theme-light'" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="icon">
            <circle cx="12" cy="12" r="5"></circle>
            <line x1="12" y1="1" x2="12" y2="3"></line>
            <line x1="12" y1="21" x2="12" y2="23"></line>
            <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line>
            <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line>
            <line x1="1" y1="12" x2="3" y2="12"></line>
            <line x1="21" y1="12" x2="23" y2="12"></line>
            <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line>
            <line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line>
          </svg>
          <svg v-else xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="icon">
            <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>
          </svg>
        </button>
        
        <!-- 用户头像/登录按钮 -->
        <div v-if="isLoggedIn" class="user-dropdown">
          <button class="user-profile-btn">
            <div class="user-avatar">
              <img :src="user?.avatar || 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=user%20avatar%20profile%20picture&image_size=square'" alt="用户头像" class="avatar-img">
              <span v-if="user?.vip" class="vip-badge">VIP</span>
            </div>
          </button>
          <div class="dropdown-menu">
            <router-link to="/profile" class="dropdown-item">个人中心</router-link>
            <router-link to="/order/list" class="dropdown-item">我的订单</router-link>
            <router-link to="/favorites" class="dropdown-item">收藏夹</router-link>
            <router-link to="/reviews" class="dropdown-item">我的评价</router-link>
            <a href="#" class="dropdown-item logout-item" @click.prevent="logout">退出登录</a>
          </div>
        </div>
        <div v-else class="auth-buttons">
          <router-link to="/login" class="nav-link login-btn text-button text-fade-in text-fade-in-delay-10">登录</router-link>
          <router-link to="/register" class="nav-link register-btn text-button text-fade-in text-fade-in-delay-11">注册</router-link>
        </div>
      </div>
      
      <!-- 移动端汉堡菜单 -->
      <div class="mobile-menu-toggle mobile-only">

        <button @click="toggleMobileMenu" class="icon-btn menu-btn">
          <svg v-if="!mobileMenuOpen" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="icon">
            <line x1="3" y1="12" x2="21" y2="12"></line>
            <line x1="3" y1="6" x2="21" y2="6"></line>
            <line x1="3" y1="18" x2="21" y2="18"></line>
          </svg>
          <svg v-else xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="icon">
            <line x1="18" y1="6" x2="6" y2="18"></line>
            <line x1="6" y1="6" x2="18" y2="18"></line>
          </svg>
        </button>
      </div>
    </div>
    

    
    <!-- 移动端侧边栏 -->
    <div v-if="mobileMenuOpen" class="mobile-sidebar">
      <div class="sidebar-content">
        <div class="sidebar-header">
          <div class="sidebar-logo">
            <svg class="logo-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path>
              <polyline points="9 22 9 12 15 12 15 22"></polyline>
            </svg>
            <span class="logo-text">旅行家</span>
          </div>
          <button class="close-sidebar" @click="closeMobileMenu">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="icon">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </button>
        </div>
        
        <!-- 用户状态 -->
        <div v-if="isLoggedIn" class="sidebar-user">
          <div class="user-avatar">
            <img :src="user?.avatar || 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=user%20avatar%20profile%20picture&image_size=square'" alt="用户头像" class="avatar-img">
            <span v-if="user?.vip" class="vip-badge">VIP</span>
          </div>
          <div class="user-info">
            <span class="username">{{ user?.username || '用户' }}</span>
            <router-link to="/profile/info" class="edit-profile" @click="closeMobileMenu">编辑资料</router-link>
          </div>
        </div>
        <div v-else class="sidebar-auth">
          <router-link to="/login" class="auth-btn login-btn" @click="closeMobileMenu">登录</router-link>
          <router-link to="/register" class="auth-btn register-btn" @click="closeMobileMenu">注册</router-link>
        </div>
        
        <!-- 导航链接 -->
        <div class="sidebar-nav">
          <router-link to="/" class="sidebar-nav-link" :class="{ active: currentRoute === '/' }" @click="closeMobileMenu">首页</router-link>
          <router-link :to="{ name: 'ScenicSpotList' }" class="sidebar-nav-link" :class="{ active: currentRoute === '/scenic-spot/list' }" @click="closeMobileMenu">景点</router-link>
          <router-link to="/hotel/list" class="sidebar-nav-link" :class="{ active: currentRoute === '/hotel/list' }" @click="closeMobileMenu">酒店</router-link>
          <router-link to="/food/list" class="sidebar-nav-link" :class="{ active: currentRoute === '/food/list' }" @click="closeMobileMenu">餐饮</router-link>
          <router-link to="/posts" class="sidebar-nav-link" :class="{ active: currentRoute === '/posts' }" @click="closeMobileMenu">旅行游记</router-link>
          <router-link to="/questions" class="sidebar-nav-link" :class="{ active: currentRoute === '/questions' }" @click="closeMobileMenu">旅游问答</router-link>
          <router-link to="/order/list" class="sidebar-nav-link" :class="{ active: currentRoute === '/order/list' }" @click="closeMobileMenu">订单</router-link>
          <router-link to="/profile" class="sidebar-nav-link" :class="{ active: currentRoute === '/profile' || currentRoute.startsWith('/profile/') }" @click="closeMobileMenu">个人中心</router-link>
        </div>
        
        <!-- 用户菜单 -->
        <div v-if="isLoggedIn" class="sidebar-user-menu">
          <router-link to="/order/list" class="sidebar-nav-link" :class="{ active: currentRoute === '/order/list' }" @click="closeMobileMenu">我的订单</router-link>
          <router-link to="/favorites" class="sidebar-nav-link" @click="closeMobileMenu">收藏夹</router-link>
          <router-link to="/reviews" class="sidebar-nav-link" @click="closeMobileMenu">我的评价</router-link>
          <a href="#" class="sidebar-nav-link logout-link" @click.prevent="logoutAndCloseMenu">退出登录</a>
        </div>
      </div>
    </div>
  </nav>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, watch, nextTick } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useUserStore } from '../stores/user'

// 状态管理
const router = useRouter()
const route = useRoute()
const currentRoute = ref('/')
const mobileMenuOpen = ref(false)
const currentTheme = ref('theme-dark')
const isScrolled = ref(false)

// 全局状态
const userStore = useUserStore()

// 新状态
const hasNotifications = ref(true)
const scrollProgress = ref(0)
const mouseX = ref(0)
const mouseY = ref(0)

// 引用

// 计算属性
const isLoggedIn = computed(() => {
  return userStore.isLoggedIn
})

const user = computed(() => {
  return userStore.user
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

// 方法
const loadUserData = () => {
  // 从 userStore 加载用户信息
  if (userStore.token && !userStore.user) {
    userStore.fetchUserProfile()
  }
}

// 返回上级
const goBack = () => {
  if (window.history.length > 1) {
    router.go(-1)
  } else {
    router.push('/')
  }
}

const loadTheme = () => {
  const savedTheme = localStorage.getItem('travel-theme')
  if (savedTheme) {
    currentTheme.value = savedTheme
  }
}

const logout = () => {
  // 显示确认对话框
  if (confirm('确定要退出登录吗？')) {
    try {
      // 使用 userStore 的 logout 方法
      userStore.logout()
      
      // 重定向到登录页面
      router.push('/login')
      
      // 提供成功反馈
      alert('退出登录成功！')
      
      // 防止浏览器后退
      window.history.pushState(null, null, window.location.href)
      window.onpopstate = function() {
        window.history.pushState(null, null, window.location.href)
      }
    } catch (error) {
      console.error('退出登录失败:', error)
      // 处理异常情况
      alert('退出登录失败，请稍后重试')
    }
  }
}

// 切换移动端菜单
const toggleMobileMenu = () => {
  mobileMenuOpen.value = !mobileMenuOpen.value
  // 阻止背景滚动
  if (mobileMenuOpen.value) {
    document.body.style.overflow = 'hidden'
  } else {
    document.body.style.overflow = ''
  }
}

// 关闭移动端菜单
const closeMobileMenu = () => {
  mobileMenuOpen.value = false
  document.body.style.overflow = ''
}

// 退出登录并关闭菜单
const logoutAndCloseMenu = () => {
  closeMobileMenu()
  logout()
}

const updateCurrentRoute = () => {
  currentRoute.value = route.path
}

// 滚动效果
const handleScroll = () => {
  isScrolled.value = window.scrollY > 100
  
  // 更新滚动进度条
  const scrollTop = window.pageYOffset
  const docHeight = document.documentElement.scrollHeight - window.innerHeight
  const scrollPercent = (scrollTop / docHeight) * 100
  scrollProgress.value = scrollPercent
}

// 鼠标跟随效果
const handleMouseMove = (e) => {
  mouseX.value = e.clientX
  mouseY.value = e.clientY
}



// 通知功能
const toggleNotifications = () => {
  // 这里可以实现通知面板的显示/隐藏
  console.log('Toggle notifications')
  hasNotifications.value = false
}

// 风格切换功能
const toggleTheme = () => {
  if (currentTheme.value === 'theme-light') {
    currentTheme.value = 'theme-dark'
  } else {
    currentTheme.value = 'theme-light'
  }
  // 保存主题到本地存储
  localStorage.setItem('travel-theme', currentTheme.value)
  // 添加主题切换动画
  document.body.classList.add('theme-transition')
  setTimeout(() => {
    document.body.classList.remove('theme-transition')
  }, 500)
}

// 监听localStorage变化
const handleStorageChange = (event) => {
  if (event.key === 'user') {
    loadUserData()
  } else if (event.key === 'travel-theme') {
    loadTheme()
  }
}

// 键盘事件处理
const handleKeyDown = (e) => {
  if (e.key === 'Escape') {
    closeMobileMenu()
  }
}

// 生命周期
onMounted(() => {
  // 初始化 userStore
  userStore.initialize()
  
  updateCurrentRoute()
  loadUserData()
  loadTheme()
  
  // 添加事件监听
  window.addEventListener('scroll', handleScroll)
  window.addEventListener('mousemove', handleMouseMove)
  window.addEventListener('storage', handleStorageChange)
  window.addEventListener('keydown', handleKeyDown)
  
  // 初始化滚动状态
  handleScroll()
})

onUnmounted(() => {
  // 清理事件监听
  window.removeEventListener('scroll', handleScroll)
  window.removeEventListener('mousemove', handleMouseMove)
  window.removeEventListener('storage', handleStorageChange)
  window.removeEventListener('keydown', handleKeyDown)
  document.body.style.overflow = ''
})

// 监听路由变化
watch(
  () => route.path,
  () => {
    updateCurrentRoute()
    // 路由变化时重新加载用户数据
    loadUserData()
    // 关闭所有面板
    closeMobileMenu()
  }
)
</script>

<style scoped>
/* 导航栏样式 */
.navbar {
  position: sticky;
  top: 0;
  z-index: 1000;
  backdrop-filter: blur(12px) saturate(180%);
  width: 100%;
  transition: all 0.3s cubic-bezier(0.2, 0.9, 0.4, 1.1);
  height: 50px;
  display: flex;
  align-items: center;
  overflow: hidden;
  flex-wrap: nowrap;
}

.navbar .container {
  flex-wrap: nowrap;
  overflow-x: auto;
  overflow-y: hidden;
}

.logo-text {
  white-space: nowrap;
}

/* 浅色主题 */
.navbar.theme-light {
  background-color: rgba(255, 255, 255, 0.9);
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);
  border-bottom: 1px solid rgba(243, 183, 107, 0.3);
}

/* 深色主题 */
.navbar.theme-dark {
  background-color: rgba(10, 20, 30, 0.9);
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.2);
  border-bottom: 1px solid rgba(243, 183, 107, 0.5);
}

.navbar.theme-light.scrolled {
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.1);
  background-color: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(16px) saturate(180%);
  border-bottom: 1px solid rgba(243, 183, 107, 0.5);
  height: 50px;
}

.navbar.theme-dark.scrolled {
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.3);
  background-color: rgba(10, 20, 30, 0.95);
  backdrop-filter: blur(16px) saturate(180%);
  border-bottom: 1px solid rgba(243, 183, 107, 0.7);
  height: 50px;
}

.navbar .container {
  max-width: 1200px;
  margin: 0 auto;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 24px;
  box-sizing: border-box;
  width: 100%;
  height: 100%;
  transition: all 0.3s cubic-bezier(0.2, 0.9, 0.4, 1.1);
}

/* 滚动进度条 */
.scroll-progress {
  position: absolute;
  top: 0;
  left: 0;
  height: 2px;
  background: linear-gradient(90deg, #f3b76b, #f7d794);
  transition: width 0.1s ease;
  z-index: 1001;
}

/* 鼠标跟随效果 */
.mouse-follow {
  position: absolute;
  width: 200px;
  height: 200px;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(243, 183, 107, 0.1) 0%, transparent 70%);
  pointer-events: none;
  z-index: -1;
  transform: translate(-50%, -50%);
  transition: transform 0.1s ease;
  will-change: transform;
}

/* 导航栏左侧区域 */
.navbar-left {
  display: flex;
  align-items: center;
  gap: 12px;
  transition: all 0.3s cubic-bezier(0.2, 0.9, 0.4, 1.1);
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

/* Logo 样式 */
.logo {
  display: flex;
  align-items: center;
  transition: all 0.3s cubic-bezier(0.2, 0.9, 0.4, 1.1);
}

.navbar.theme-light .logo-link {
  display: flex;
  align-items: center;
  text-decoration: none;
  color: #333333;
  font-size: 18px;
  font-weight: 700;
  transition: all 0.3s cubic-bezier(0.2, 0.9, 0.4, 1.1);
  gap: 8px;
  font-family: 'PingFang SC', 'Microsoft YaHei', sans-serif;
  letter-spacing: -0.5px;
  text-shadow: 0 0 10px rgba(243, 183, 107, 0.3);
}

.navbar.theme-dark .logo-link {
  display: flex;
  align-items: center;
  text-decoration: none;
  color: #ffffff;
  font-size: 18px;
  font-weight: 700;
  transition: all 0.3s cubic-bezier(0.2, 0.9, 0.4, 1.1);
  gap: 8px;
  font-family: 'PingFang SC', 'Microsoft YaHei', sans-serif;
  letter-spacing: -0.5px;
  text-shadow: 0 0 10px rgba(243, 183, 107, 0.5);
}

.logo-link:hover {
  color: #f3b76b;
  transform: scale(1.02);
}

.logo-icon {
  width: 24px;
  height: 24px;
  color: var(--primary-color);
  transition: all 2s cubic-bezier(0.2, 0.9, 0.4, 1.1);
  background: linear-gradient(135deg, #f3b76b, #f7d794);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.logo-link:hover .logo-icon {
  transform: rotate(360deg);
}

/* 导航链接样式 */
.nav-links {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: nowrap;
  white-space: nowrap;
  transition: all 0.3s cubic-bezier(0.2, 0.9, 0.4, 1.1);
  flex-shrink: 1;
  overflow-x: auto;
  scrollbar-width: none;
}

.nav-links::-webkit-scrollbar {
  display: none;
}



.navbar.theme-light .nav-link {
  text-decoration: none;
  color: #e2e8f0;
  font-size: 15px;
  font-weight: 500;
  line-height: 1.5;
  transition: all 0.2s;
  position: relative;
  padding: 8px 12px;
  border-radius: 4px;
  display: inline-block;
  vertical-align: middle;
  white-space: nowrap;
  font-family: 'PingFang SC', 'Microsoft YaHei', sans-serif;
  cursor: pointer;
  user-select: none;
  background: transparent;
  flex-shrink: 0;
  letter-spacing: -0.3px;
}

.navbar.theme-dark .nav-link {
  text-decoration: none;
  color: #e2e8f0;
  font-size: 15px;
  font-weight: 500;
  line-height: 1.5;
  transition: all 0.2s;
  position: relative;
  padding: 8px 12px;
  border-radius: 4px;
  display: inline-block;
  vertical-align: middle;
  white-space: nowrap;
  font-family: 'PingFang SC', 'Microsoft YaHei', sans-serif;
  cursor: pointer;
  user-select: none;
  background: transparent;
  flex-shrink: 0;
  letter-spacing: -0.3px;
}

.nav-link:hover {
  color: #ffffff;
  background-color: rgba(243, 183, 107, 0.1);
  transform: translateY(-1px);
  box-shadow: 0 2px 8px rgba(243, 183, 107, 0.2);
}

.nav-link.active {
  font-weight: 600;
  background: linear-gradient(135deg, #f59e0b, #f97316);
  background-clip: text;
  -webkit-background-clip: text;
  color: transparent;
  position: relative;
}

.nav-link.active::after {
  content: '';
  position: absolute;
  bottom: -2px;
  left: 12px;
  right: 12px;
  height: 2px;
  background: linear-gradient(90deg, #f59e0b, #f97316);
  border-radius: 2px;
}

/* 用户区域 */
.user-area {
  display: flex;
  align-items: center;
  gap: 12px;
  transition: all 0.3s cubic-bezier(0.2, 0.9, 0.4, 1.1);
}

/* 图标按钮 */
.navbar.theme-light .icon-btn {
  background: rgba(243, 183, 107, 0.1);
  border: none;
  border-radius: 50%;
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.3s cubic-bezier(0.2, 0.9, 0.4, 1.1);
  color: #555555;
  position: relative;
}

.navbar.theme-dark .icon-btn {
  background: rgba(243, 183, 107, 0.2);
  border: none;
  border-radius: 50%;
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.3s cubic-bezier(0.2, 0.9, 0.4, 1.1);
  color: #ffffff;
  position: relative;
}

.icon-btn:hover {
  background: rgba(243, 183, 107, 0.3);
  color: #f3b76b;
  transform: scale(1.1);
  box-shadow: 0 4px 16px rgba(243, 183, 107, 0.4);
}

.theme-toggle-btn:hover {
  transform: rotate(30deg) scale(1.1);
}



.icon {
  width: 18px;
  height: 18px;
  color: currentColor;
  transition: all 0.3s cubic-bezier(0.2, 0.9, 0.4, 1.1);
}

/* 通知徽章 */
.notification-badge {
  position: absolute;
  top: -4px;
  right: -4px;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #f3b76b;
  animation: pulse 2s infinite;
}

@keyframes pulse {
  0%, 100% {
    transform: scale(1);
    opacity: 1;
  }
  50% {
    transform: scale(1.2);
    opacity: 0.7;
  }
}

/* 用户下拉菜单 */
.user-dropdown {
  position: relative;
  display: inline-block;
}

.user-profile-btn {
  background: none;
  border: none;
  cursor: pointer;
  transition: all 0.3s cubic-bezier(0.2, 0.9, 0.4, 1.1);
}

.user-profile-btn:hover {
  transform: scale(1.1);
}

.user-avatar {
  position: relative;
  display: flex;
  align-items: center;
}

.avatar-img {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  object-fit: cover;
  border: 2px solid #f3b76b;
  transition: all 0.3s cubic-bezier(0.2, 0.9, 0.4, 1.1);
}

.user-profile-btn:hover .avatar-img {
  box-shadow: 0 0 20px rgba(243, 183, 107, 0.5);
  transform: scale(1.1);
}

.vip-badge {
  position: absolute;
  top: -4px;
  right: -4px;
  background: linear-gradient(135deg, #f3b76b, #f7d794);
  color: #333333;
  font-size: 10px;
  font-weight: bold;
  padding: 2px 4px;
  border-radius: 8px;
  border: 1px solid rgba(255, 255, 255, 0.2);
  transition: all 0.3s cubic-bezier(0.2, 0.9, 0.4, 1.1);
}

.dropdown-menu {
  position: absolute;
  top: 100%;
  right: 0;
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(16px) saturate(180%);
  min-width: 200px;
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.1);
  border-radius: 20px;
  padding: 12px 0;
  margin-top: 8px;
  z-index: 1000;
  display: none;
  border: 1px solid rgba(243, 183, 107, 0.3);
  transition: all 0.3s cubic-bezier(0.2, 0.9, 0.4, 1.1);
}

.user-dropdown:hover .dropdown-menu {
  display: block;
  animation: slideIn 0.3s ease-in-out;
}

.dropdown-item {
  display: block;
  padding: 12px 20px;
  color: #555555;
  text-decoration: none;
  font-size: 14px;
  transition: all 0.3s cubic-bezier(0.2, 0.9, 0.4, 1.1);
  font-family: 'PingFang SC', 'Microsoft YaHei', sans-serif;
  display: flex;
  align-items: center;
  gap: 8px;
}

.dropdown-item:hover {
  background: linear-gradient(90deg, rgba(243, 183, 107, 0.2), rgba(247, 215, 148, 0.2));
  color: #f3b76b;
  padding-left: 24px;
  transform: translateX(4px);
}

.logout-item {
  color: #f56c6c !important;
}

.logout-item:hover {
  background: rgba(245, 108, 108, 0.1) !important;
}

/* 登录/注册按钮 */
.auth-buttons {
  display: flex;
  align-items: center;
  gap: 12px;
}

.navbar.theme-light .login-btn {
  color: #555555;
  border: 1px solid rgba(243, 183, 107, 0.3);
  background: transparent;
  padding: 8px 20px;
  border-radius: 40px;
  font-weight: 500;
  transition: all 0.3s cubic-bezier(0.2, 0.9, 0.4, 1.1);
  margin-right: 8px;
}

.navbar.theme-dark .login-btn {
  color: #ffffff;
  border: 1px solid rgba(243, 183, 107, 0.5);
  background: transparent;
  padding: 8px 20px;
  border-radius: 40px;
  font-weight: 500;
  transition: all 0.3s cubic-bezier(0.2, 0.9, 0.4, 1.1);
  margin-right: 8px;
}

.login-btn:hover {
  color: #f3b76b;
  border-color: #f3b76b;
  background: rgba(243, 183, 107, 0.1);
}

.register-btn {
  background: linear-gradient(135deg, #f59e0b, #f97316);
  color: white !important;
  padding: 8px 20px;
  border-radius: 40px;
  font-weight: 600;
  transition: all 0.2s;
  box-shadow: 0 4px 12px rgba(0,0,0,0.2);
  font-family: 'PingFang SC', 'Microsoft YaHei', sans-serif;
  cursor: pointer;
  user-select: none;
  border: none;
  outline: none;
  white-space: nowrap;
}

.register-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 20px rgba(245,158,11,0.5);
}

/* 移动端菜单 */
.mobile-menu-toggle {
  display: none;
  align-items: center;
  gap: 12px;
}



/* 移动端侧边栏 */
.mobile-sidebar {
  position: fixed;
  top: 0;
  right: 0;
  width: 80%;
  height: 100vh;
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(20px) saturate(180%);
  z-index: 1999;
  animation: slideInRight 0.3s cubic-bezier(0.2, 0.9, 0.4, 1.1);
  box-shadow: -10px 0 30px rgba(0, 0, 0, 0.1);
}

.sidebar-content {
  height: 100%;
  display: flex;
  flex-direction: column;
  padding: 24px;
}

.sidebar-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 32px;
}

.sidebar-logo {
  display: flex;
  align-items: center;
  gap: 12px;
}

.sidebar-logo .logo-icon {
  width: 28px;
  height: 28px;
  background: linear-gradient(135deg, #f3b76b, #f7d794);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.sidebar-logo .logo-text {
  font-size: 20px;
  font-weight: 700;
  color: #333333;
}

.close-sidebar {
  background: none;
  border: none;
  color: #555555;
  font-size: 24px;
  cursor: pointer;
  transition: all 0.3s cubic-bezier(0.2, 0.9, 0.4, 1.1);
}

.close-sidebar:hover {
  color: #f3b76b;
  transform: rotate(90deg);
}

/* 侧边栏用户状态 */
.sidebar-user {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: 32px;
  padding-bottom: 24px;
  border-bottom: 1px solid rgba(243, 183, 107, 0.3);
}

.sidebar-user .user-avatar {
  flex-shrink: 0;
}

.sidebar-user .avatar-img {
  width: 56px;
  height: 56px;
  border: 2px solid #f3b76b;
}

.user-info {
  flex: 1;
}

.username {
  display: block;
  font-size: 16px;
  font-weight: 600;
  color: #333333;
  margin-bottom: 4px;
}

.edit-profile {
  font-size: 14px;
  color: #f3b76b;
  text-decoration: none;
  transition: all 0.3s cubic-bezier(0.2, 0.9, 0.4, 1.1);
}

.edit-profile:hover {
  text-decoration: underline;
}

/* 侧边栏登录/注册 */
.sidebar-auth {
  display: flex;
  gap: 12px;
  margin-bottom: 32px;
  padding-bottom: 24px;
  border-bottom: 1px solid rgba(243, 183, 107, 0.3);
}

.auth-btn {
  flex: 1;
  padding: 12px 0;
  border-radius: 40px;
  font-size: 14px;
  font-weight: 600;
  text-align: center;
  text-decoration: none;
  transition: all 0.3s cubic-bezier(0.2, 0.9, 0.4, 1.1);
  font-family: 'PingFang SC', 'Microsoft YaHei', sans-serif;
}

.auth-btn.login-btn {
  background: transparent;
  border: 1px solid rgba(243, 183, 107, 0.3);
  color: #555555;
}

.auth-btn.login-btn:hover {
  border-color: #f3b76b;
  color: #f3b76b;
}

.auth-btn.register-btn {
  background: linear-gradient(135deg, #f59e0b, #f97316);
  color: white;
  border: none;
}

.auth-btn.register-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 20px rgba(245,158,11,0.5);
}

/* 侧边栏导航 */
.sidebar-nav {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-bottom: 32px;
}

.sidebar-nav-link {
  text-decoration: none;
  color: #555555;
  font-size: 16px;
  font-weight: 500;
  padding: 16px 20px;
  border-radius: 12px;
  transition: all 0.3s cubic-bezier(0.2, 0.9, 0.4, 1.1);
  font-family: 'PingFang SC', 'Microsoft YaHei', sans-serif;
  display: flex;
  align-items: center;
  gap: 12px;
}

.sidebar-nav-link:hover,
.sidebar-nav-link.active {
  color: #f3b76b;
  background: linear-gradient(90deg, rgba(243, 183, 107, 0.2), rgba(247, 215, 148, 0.2));
  transform: translateX(4px);
  box-shadow: 0 4px 12px rgba(243, 183, 107, 0.2);
}

/* 侧边栏用户菜单 */
.sidebar-user-menu {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-top: auto;
  padding-top: 24px;
  border-top: 1px solid rgba(243, 183, 107, 0.3);
}

.logout-link {
  color: #f56c6c !important;
}

.logout-link:hover {
  background: rgba(245, 108, 108, 0.1) !important;
}

/* 响应式设计 */
@media (max-width: 1280px) and (min-width: 951px) {
  .nav-links {
    gap: 6px;
  }
  
  .nav-link {
    padding: 6px 10px;
    font-size: 14px;
  }
  
  .navbar .container {
    padding: 0 16px;
  }
}

@media (max-width: 1200px) {
  .navbar .container {
    max-width: 1200px;
    padding: 0 20px;
  }
  
  .nav-links {
    gap: 8px;
  }
  
  .nav-link {
    padding: 8px 12px;
    font-size: 15px;
  }
  
  .user-area {
    gap: 8px;
  }
}

@media (max-width: 950px) {
  .desktop-only {
    display: none;
  }
  
  .mobile-only {
    display: flex;
  }
  
  .navbar .container {
    padding: 0 16px;
  }
  
  .mobile-menu-toggle {
    display: flex;
  }
  
  .logo-link {
    font-size: 18px;
  }
  
  .logo-icon {
    width: 24px;
    height: 24px;
  }
}

@media (max-width: 1024px) {
  .navbar {
    height: 70px;
  }
  
  .navbar.scrolled {
    height: 65px;
  }
  
  .logo-link {
    font-size: 20px;
  }
  
  .logo-icon {
    width: 28px;
    height: 28px;
  }
  
  .icon-btn {
    width: 36px;
    height: 36px;
  }
  
  .avatar-img {
    width: 36px;
    height: 36px;
  }
}

@media (max-width: 768px) {
  .mobile-sidebar {
    width: 80%;
  }
  
  .search-container {
    width: 90%;
  }
}

@media (max-width: 480px) {
  .navbar .container {
    padding: 0 12px;
  }
  
  .logo-link {
    font-size: 16px;
  }
  
  .logo-icon {
    width: 20px;
    height: 20px;
  }
  
  .mobile-sidebar {
    width: 100%;
  }
  
  .sidebar-content {
    padding: 16px;
  }
  
  .sidebar-nav-link {
    padding: 14px 16px;
    font-size: 15px;
  }
}

/* 动画效果 */
@keyframes slideIn {
  from {
    transform: translateY(10px);
    opacity: 0;
  }
  to {
    transform: translateY(0);
    opacity: 1;
  }
}

@keyframes slideDown {
  from {
    transform: translateY(-10px);
    opacity: 0;
  }
  to {
    transform: translateY(0);
    opacity: 1;
  }
}

@keyframes slideInRight {
  from {
    transform: translateX(100%);
    opacity: 0;
  }
  to {
    transform: translateX(0);
    opacity: 1;
  }
}

@keyframes fadeIn {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

@keyframes scaleIn {
  from {
    transform: scale(0.95);
    opacity: 0;
  }
  to {
    transform: scale(1);
    opacity: 1;
  }
}

/* 统一的过渡效果 */
.navbar {
  transition: all 0.3s cubic-bezier(0.2, 0.9, 0.4, 1.1);
}

.nav-link {
  transition: all 0.3s cubic-bezier(0.2, 0.9, 0.4, 1.1);
}

.logo-link {
  transition: all 0.3s cubic-bezier(0.2, 0.9, 0.4, 1.1);
}

.logo-icon {
  transition: all 0.3s cubic-bezier(0.2, 0.9, 0.4, 1.1);
}

.register-btn {
  transition: all 0.3s cubic-bezier(0.2, 0.9, 0.4, 1.1);
}

.avatar-img {
  transition: all 0.3s cubic-bezier(0.2, 0.9, 0.4, 1.1);
}

.vip-badge {
  transition: all 0.3s cubic-bezier(0.2, 0.9, 0.4, 1.1);
}

.dropdown-menu {
  transition: all 0.3s cubic-bezier(0.2, 0.9, 0.4, 1.1);
}

.dropdown-item {
  transition: all 0.3s cubic-bezier(0.2, 0.9, 0.4, 1.1);
}

.icon-btn {
  transition: all 0.3s cubic-bezier(0.2, 0.9, 0.4, 1.1);
}

.sidebar-nav-link {
  transition: all 0.3s cubic-bezier(0.2, 0.9, 0.4, 1.1);
}

/* 主题切换动画 */
.theme-transition {
  transition: background-color 0.5s ease, color 0.5s ease, border-color 0.5s ease;
}
</style>