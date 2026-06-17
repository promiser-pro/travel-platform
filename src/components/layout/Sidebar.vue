<template>
  <aside class="sidebar" :class="{ 'collapsed': isCollapsed }">
    <div class="sidebar-header">
      <div class="sidebar-brand" v-if="!isCollapsed">
        <span class="brand-icon">✈️</span>
        <span class="brand-text">旅游行家</span>
      </div>
      <button @click="toggleCollapse" class="collapse-btn">
        {{ isCollapsed ? '▶' : '◀' }}
      </button>
    </div>
    
    <nav class="sidebar-nav">
      <div class="nav-group" v-if="isAdmin">
        <h3 class="nav-group-title" v-if="!isCollapsed">管理</h3>
        <ul class="nav-links">
          <li>
            <router-link to="/admin/dashboard" class="nav-link">
              <span class="nav-icon">📊</span>
              <span class="nav-text" v-if="!isCollapsed">仪表盘</span>
            </router-link>
          </li>
          <li>
            <router-link to="/admin/users" class="nav-link">
              <span class="nav-icon">👥</span>
              <span class="nav-text" v-if="!isCollapsed">用户管理</span>
            </router-link>
          </li>
          <li>
            <router-link to="/admin/products" class="nav-link">
              <span class="nav-icon">🏨</span>
              <span class="nav-text" v-if="!isCollapsed">产品管理</span>
            </router-link>
          </li>
          <li>
            <router-link to="/admin/orders" class="nav-link">
              <span class="nav-icon">📋</span>
              <span class="nav-text" v-if="!isCollapsed">订单管理</span>
            </router-link>
          </li>
        </ul>
      </div>
      
      <div class="nav-group" v-if="isAuthenticated">
        <h3 class="nav-group-title" v-if="!isCollapsed">个人中心</h3>
        <ul class="nav-links">
          <li>
            <router-link to="/profile/info" class="nav-link">
              <span class="nav-icon">👤</span>
              <span class="nav-text" v-if="!isCollapsed">个人资料</span>
            </router-link>
          </li>
          <li>
            <router-link to="/profile/orders" class="nav-link">
              <span class="nav-icon">📋</span>
              <span class="nav-text" v-if="!isCollapsed">我的订单</span>
            </router-link>
          </li>
          <li>
            <router-link to="/profile/favorites" class="nav-link">
              <span class="nav-icon">❤️</span>
              <span class="nav-text" v-if="!isCollapsed">收藏夹</span>
            </router-link>
          </li>
          <li>
            <router-link to="/profile/achievements" class="nav-link">
              <span class="nav-icon">🏆</span>
              <span class="nav-text" v-if="!isCollapsed">成就墙</span>
            </router-link>
          </li>
          <li>
            <router-link to="/profile/itineraries" class="nav-link">
              <span class="nav-icon">🗺️</span>
              <span class="nav-text" v-if="!isCollapsed">行程规划</span>
            </router-link>
          </li>
        </ul>
      </div>
      
      <div class="nav-group">
        <h3 class="nav-group-title" v-if="!isCollapsed">网站导航</h3>
        <ul class="nav-links">
          <li>
            <router-link to="/" class="nav-link">
              <span class="nav-icon">🏠</span>
              <span class="nav-text" v-if="!isCollapsed">首页</span>
            </router-link>
          </li>
          <li>
            <router-link to="/attractions" class="nav-link">
              <span class="nav-icon">🏞️</span>
              <span class="nav-text" v-if="!isCollapsed">景点</span>
            </router-link>
          </li>
          <li>
            <router-link to="/hotels" class="nav-link">
              <span class="nav-icon">🏨</span>
              <span class="nav-text" v-if="!isCollapsed">酒店</span>
            </router-link>
          </li>
          <li>
            <router-link to="/restaurants" class="nav-link">
              <span class="nav-icon">🍽️</span>
              <span class="nav-text" v-if="!isCollapsed">餐饮</span>
            </router-link>
          </li>
          <li>
            <router-link to="/tours" class="nav-link">
              <span class="nav-icon">🚌</span>
              <span class="nav-text" v-if="!isCollapsed">线路</span>
            </router-link>
          </li>
          <li>
            <router-link to="/posts" class="nav-link">
              <span class="nav-icon">📝</span>
              <span class="nav-text" v-if="!isCollapsed">游记</span>
            </router-link>
          </li>
          <li>
            <router-link to="/questions" class="nav-link">
              <span class="nav-icon">❓</span>
              <span class="nav-text" v-if="!isCollapsed">问答</span>
            </router-link>
          </li>
        </ul>
      </div>
    </nav>
  </aside>
</template>

<script setup>
import { ref, computed } from 'vue';
import { useAuth } from '@/composables/useAuth';

const isCollapsed = ref(false);
const { isAuthenticated, userInfo } = useAuth();

const isAdmin = computed(() => userInfo.value?.role === 'admin');

const toggleCollapse = () => {
  isCollapsed.value = !isCollapsed.value;
};
</script>

<style scoped>
.sidebar {
  position: fixed;
  left: 0;
  top: 70px;
  bottom: 0;
  width: 250px;
  background: rgba(30, 20, 15, 0.85);
  backdrop-filter: blur(16px);
  border-right: 1px solid rgba(255, 200, 150, 0.25);
  transition: all 0.3s ease;
  z-index: 999;
  overflow-y: auto;
}

.sidebar.collapsed {
  width: 60px;
}

.sidebar-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 1rem;
  border-bottom: 1px solid rgba(255, 200, 150, 0.25);
}

.sidebar-brand {
  display: flex;
  align-items: center;
  font-size: 1.2rem;
  font-weight: bold;
}

.brand-icon {
  font-size: 1.5rem;
  margin-right: 0.5rem;
}

.brand-text {
  background: linear-gradient(45deg, #ff7e5f, #feb47b);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.collapse-btn {
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 200, 150, 0.25);
  color: #fff;
  border-radius: 50%;
  width: 30px;
  height: 30px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.3s ease;
}

.collapse-btn:hover {
  background: rgba(255, 255, 255, 0.2);
  transform: scale(1.1);
}

.sidebar-nav {
  padding: 1rem 0;
}

.nav-group {
  margin-bottom: 1.5rem;
}

.nav-group-title {
  font-size: 0.8rem;
  font-weight: bold;
  color: rgba(255, 200, 150, 0.7);
  text-transform: uppercase;
  letter-spacing: 0.5px;
  padding: 0 1rem 0.5rem;
  margin: 0;
}

.nav-links {
  list-style: none;
  padding: 0;
  margin: 0;
}

.nav-link {
  display: flex;
  align-items: center;
  padding: 0.75rem 1rem;
  color: rgba(255, 255, 255, 0.7);
  text-decoration: none;
  transition: all 0.3s ease;
  border-left: 3px solid transparent;
}

.nav-link:hover {
  background: rgba(255, 255, 255, 0.1);
  color: #fff;
  border-left-color: #ff7e5f;
  transform: translateX(5px);
}

.nav-link.router-link-active {
  background: rgba(255, 255, 255, 0.15);
  color: #fff;
  border-left-color: #ff7e5f;
}

.nav-icon {
  font-size: 1.2rem;
  margin-right: 0.75rem;
  width: 20px;
  text-align: center;
}

@media (max-width: 768px) {
  .sidebar {
    transform: translateX(-100%);
  }
  
  .sidebar.open {
    transform: translateX(0);
  }
  
  .sidebar.collapsed {
    width: 250px;
  }
}
</style>