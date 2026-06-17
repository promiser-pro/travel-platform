<template>
  <Teleport to="body">
    <!-- 遮罩层 -->
    <div v-if="visible" class="sidebar-mask" @click="close"></div>
    
    <!-- 侧边栏内容 -->
    <div class="sidebar" :class="{ 'sidebar-open': visible }">
      <!-- 用户头部 -->
      <div class="sidebar-header">
        <div class="user-avatar">
          <img :src="userAvatar" alt="头像">
          <div class="user-name">{{ username }}</div>
          <div class="user-email">{{ userEmail }}</div>
        </div>
        <button class="close-btn" @click="close">✕</button>
      </div>

      <!-- 个人中心菜单（正确内容） -->
      <nav class="sidebar-nav">
        <router-link to="/profile/info" @click="close" class="nav-item">
          <span class="icon">👤</span>
          <span>个人资料</span>
        </router-link>
        <router-link to="/profile/orders" @click="close" class="nav-item">
          <span class="icon">📦</span>
          <span>我的订单</span>
        </router-link>
        <router-link to="/profile/favorites" @click="close" class="nav-item">
          <span class="icon">❤️</span>
          <span>收藏夹</span>
        </router-link>
        <router-link to="/profile/achievements" @click="close" class="nav-item">
          <span class="icon">🏆</span>
          <span>成就墙</span>
        </router-link>
        <router-link to="/profile/footprint" @click="close" class="nav-item">
          <span class="icon">🗺️</span>
          <span>旅行足迹</span>
        </router-link>
        <router-link to="/profile/itinerary" @click="close" class="nav-item">
          <span class="icon">📅</span>
          <span>行程规划</span>
        </router-link>
        <button class="nav-item logout-btn" @click="handleLogout">
          <span class="icon">🚪</span>
          <span>退出登录</span>
        </button>
      </nav>
    </div>
  </Teleport>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { useUserStore } from '../stores/user';

const props = defineProps(['visible']);
const emit = defineEmits(['update:visible']);
const router = useRouter();
const userStore = useUserStore();

const close = () => {
  emit('update:visible', false);
};

const handleLogout = () => {
  userStore.logout();
  router.push('/login');
  close();
};

// 初始化 userStore
onMounted(() => {
  userStore.initialize();
});

// 用户信息
const userAvatar = computed(() => userStore.user?.avatar || 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=user%20avatar%20portrait&image_size=square');
const username = computed(() => userStore.user?.username || '未登录');
const userEmail = computed(() => userStore.user?.email || '');
</script>

<style scoped>
/* 遮罩层 */
.sidebar-mask {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.5);
  backdrop-filter: blur(2px);
  z-index: 9980;
}

/* 侧边栏容器 */
.sidebar {
  position: fixed;
  top: 0;
  right: -320px;
  width: 320px;
  height: 100%;
  background: rgba(30, 20, 15, 0.95);
  backdrop-filter: blur(20px);
  border-left: 1px solid rgba(255, 200, 150, 0.3);
  z-index: 9990;
  transition: right 0.3s ease;
  display: flex;
  flex-direction: column;
  padding: 20px;
  overflow-y: auto;
}

.sidebar-open {
  right: 0;
}

/* 头部 */
.sidebar-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 30px;
  padding-bottom: 20px;
  border-bottom: 1px solid rgba(255, 200, 150, 0.3);
}
.user-avatar {
  text-align: center;
  flex: 1;
}
.user-avatar img {
  width: 80px;
  height: 80px;
  border-radius: 50%;
  border: 2px solid #ff6600;
  object-fit: cover;
  transition: transform 0.3s ease;
}
.user-avatar img:hover {
  transform: scale(1.05);
  box-shadow: 0 0 20px rgba(255, 102, 0, 0.5);
}
.user-name {
  font-size: 18px;
  font-weight: 500;
  color: #fff;
  margin-top: 12px;
}
.user-email {
  font-size: 12px;
  color: #fed7aa;
  margin-top: 4px;
}
.close-btn {
  background: transparent;
  border: 1px solid #ff6600;
  color: #ff6600;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  cursor: pointer;
  font-size: 18px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s ease;
}
.close-btn:hover {
  background: rgba(255, 102, 0, 0.2);
  transform: scale(1.05);
}

/* 导航菜单 */
.sidebar-nav {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.nav-item {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 12px 16px;
  color: #fed7aa;
  text-decoration: none;
  border-left: 3px solid transparent;
  transition: all 0.2s;
  background: transparent;
  font-size: 16px;
  cursor: pointer;
  border-radius: 0 8px 8px 0;
}
.nav-item .icon {
  width: 24px;
  text-align: center;
  font-size: 20px;
}
.nav-item:hover {
  background: rgba(255, 102, 0, 0.2);
  border-left-color: #ff6600;
  color: #ffaa66;
  transform: translateX(2px);
}
.logout-btn {
  margin-top: 20px;
  border: 1px solid #d9534f;
  border-left: none;
  color: #d9534f;
  border-radius: 8px;
}
.logout-btn:hover {
  border-left-color: #d9534f;
  background: rgba(217, 83, 79, 0.2);
}

/* 滚动条样式 */
.sidebar::-webkit-scrollbar {
  width: 6px;
}

.sidebar::-webkit-scrollbar-track {
  background: rgba(255, 255, 255, 0.1);
}

.sidebar::-webkit-scrollbar-thumb {
  background: rgba(255, 102, 0, 0.5);
  border-radius: 3px;
}

.sidebar::-webkit-scrollbar-thumb:hover {
  background: rgba(255, 102, 0, 0.8);
}
</style>