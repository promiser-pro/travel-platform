<template>
  <div class="mobile-tab-bar" v-if="isMobile">
    <router-link to="/" class="tab-item" :class="{ active: activeTab === 'home' }">
      <el-icon class="tab-icon"><House /></el-icon>
      <span class="tab-label">首页</span>
    </router-link>
    
    <router-link to="/attractions" class="tab-item" :class="{ active: activeTab === 'explore' }">
      <el-icon class="tab-icon"><Compass /></el-icon>
      <span class="tab-label">探索</span>
    </router-link>
    
    <router-link to="/orders" class="tab-item" :class="{ active: activeTab === 'orders' }">
      <el-icon class="tab-icon"><Tickets /></el-icon>
      <span class="tab-label">订单</span>
      <span v-if="orderCount > 0" class="tab-badge">{{ orderCount }}</span>
    </router-link>
    
    <router-link to="/profile" class="tab-item" :class="{ active: activeTab === 'profile' }">
      <el-icon class="tab-icon"><User /></el-icon>
      <span class="tab-label">我的</span>
      <span v-if="hasNotification" class="tab-dot"></span>
    </router-link>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRoute } from 'vue-router'
import { House, Compass, Tickets, User } from '@element-plus/icons-vue'

const route = useRoute()

// 响应式数据
const isMobile = ref(false)
const orderCount = ref(0)
const hasNotification = ref(false)

// 计算当前激活的tab
const activeTab = computed(() => {
  const path = route.path
  if (path === '/') return 'home'
  if (path.startsWith('/attractions') || path.startsWith('/hotels') || path.startsWith('/restaurants') || path.startsWith('/tours')) return 'explore'
  if (path.startsWith('/orders')) return 'orders'
  if (path.startsWith('/profile')) return 'profile'
  return 'home'
})

// 检查屏幕尺寸
const checkScreenSize = () => {
  isMobile.value = window.innerWidth < 768
}

// 生命周期
onMounted(() => {
  checkScreenSize()
  window.addEventListener('resize', checkScreenSize)
})

onUnmounted(() => {
  window.removeEventListener('resize', checkScreenSize)
})
</script>

<style scoped>
.mobile-tab-bar {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  height: 64px;
  background: rgba(20, 15, 10, 0.95);
  backdrop-filter: blur(20px);
  border-top: 1px solid rgba(255, 165, 0, 0.2);
  display: flex;
  justify-content: space-around;
  align-items: center;
  z-index: 1000;
  padding-bottom: env(safe-area-inset-bottom);
  box-shadow: 0 -4px 20px rgba(0, 0, 0, 0.3);
}

.tab-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4px;
  padding: 8px 16px;
  color: rgba(255, 255, 255, 0.6);
  text-decoration: none;
  transition: all 0.3s ease;
  position: relative;
  flex: 1;
}

.tab-item:hover {
  color: rgba(255, 255, 255, 0.8);
}

.tab-item.active {
  color: #ff8c00;
}

.tab-item.active .tab-icon {
  transform: scale(1.1);
  filter: drop-shadow(0 0 8px rgba(255, 165, 0, 0.6));
}

.tab-icon {
  font-size: 24px;
  transition: all 0.3s ease;
}

.tab-label {
  font-size: 12px;
  font-weight: 500;
}

.tab-badge {
  position: absolute;
  top: 4px;
  right: 20%;
  min-width: 18px;
  height: 18px;
  padding: 0 5px;
  background: #ef4444;
  border-radius: 9px;
  font-size: 11px;
  font-weight: 600;
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  animation: badge-pulse 2s ease-in-out infinite;
}

@keyframes badge-pulse {
  0%, 100% {
    transform: scale(1);
  }
  50% {
    transform: scale(1.1);
  }
}

.tab-dot {
  position: absolute;
  top: 6px;
  right: 25%;
  width: 8px;
  height: 8px;
  background: #ef4444;
  border-radius: 50%;
  animation: dot-pulse 2s ease-in-out infinite;
}

@keyframes dot-pulse {
  0%, 100% {
    opacity: 1;
    transform: scale(1);
  }
  50% {
    opacity: 0.7;
    transform: scale(1.2);
  }
}

/* 适配iPhone底部安全区域 */
@supports (padding-bottom: env(safe-area-inset-bottom)) {
  .mobile-tab-bar {
    padding-bottom: max(8px, env(safe-area-inset-bottom));
  }
}
</style>