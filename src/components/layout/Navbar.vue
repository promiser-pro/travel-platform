<template>
  <nav class="navbar">
    <div class="navbar-container">
      <div class="navbar-brand">
        <router-link to="/" class="brand">
          <span class="brand-icon">✈️</span>
          <span class="brand-text">旅游行家</span>
        </router-link>
      </div>
      
      <div class="navbar-menu">
        <router-link to="/" class="menu-item">首页</router-link>
        <router-link to="/attractions" class="menu-item">景点</router-link>
        <router-link to="/hotels" class="menu-item">酒店</router-link>
        <router-link to="/restaurants" class="menu-item">餐饮</router-link>
        <router-link to="/tours" class="menu-item">线路</router-link>
        <router-link to="/posts" class="menu-item">游记</router-link>
        <router-link to="/questions" class="menu-item">问答</router-link>
      </div>
      
      <div class="navbar-actions">
        <div v-if="isAuthenticated" class="user-actions">
          <router-link to="/profile" class="action-item user-profile">
            <img v-if="userInfo?.avatar" :src="userInfo.avatar" alt="用户头像" class="avatar">
            <span v-else class="avatar-placeholder">{{ userInfo?.username?.charAt(0) || '用' }}</span>
            <span class="username">{{ userInfo?.username || '用户' }}</span>
          </router-link>
          <button @click="logout" class="action-item logout">退出</button>
        </div>
        <div v-else class="auth-actions">
          <router-link to="/login" class="action-item login">登录</router-link>
          <router-link to="/register" class="action-item register">注册</router-link>
        </div>
      </div>
    </div>
  </nav>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { useAuth } from '@/composables/useAuth';

const router = useRouter();
const { isAuthenticated, userInfo, logout } = useAuth();
</script>

<style scoped>
.navbar {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 1000;
  background: rgba(30, 20, 15, 0.85);
  backdrop-filter: blur(16px);
  border-bottom: 1px solid rgba(255, 200, 150, 0.25);
  padding: 0 2rem;
  height: 70px;
  transition: all 0.3s ease;
}

.navbar-container {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 100%;
  max-width: 1400px;
  margin: 0 auto;
}

.navbar-brand {
  display: flex;
  align-items: center;
}

.brand {
  display: flex;
  align-items: center;
  text-decoration: none;
  color: #fff;
  font-size: 1.5rem;
  font-weight: bold;
  transition: all 0.3s ease;
}

.brand:hover {
  transform: scale(1.05);
}

.brand-icon {
  font-size: 2rem;
  margin-right: 0.5rem;
}

.brand-text {
  background: linear-gradient(45deg, #ff7e5f, #feb47b);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.navbar-menu {
  display: flex;
  gap: 2rem;
}

.menu-item {
  color: #fff;
  text-decoration: none;
  font-size: 1rem;
  font-weight: 500;
  transition: all 0.3s ease;
  position: relative;
  padding: 0.5rem 0;
}

.menu-item::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 0;
  width: 0;
  height: 2px;
  background: linear-gradient(45deg, #ff7e5f, #feb47b);
  transition: width 0.3s ease;
}

.menu-item:hover::after {
  width: 100%;
}

.menu-item.router-link-active::after {
  width: 100%;
}

.navbar-actions {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.auth-actions, .user-actions {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.action-item {
  color: #fff;
  text-decoration: none;
  font-size: 0.9rem;
  font-weight: 500;
  padding: 0.5rem 1rem;
  border-radius: 20px;
  transition: all 0.3s ease;
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 200, 150, 0.25);
}

.action-item:hover {
  background: rgba(255, 255, 255, 0.2);
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(255, 126, 95, 0.3);
}

.login {
  background: transparent;
  border: 1px solid rgba(255, 200, 150, 0.25);
}

.register {
  background: linear-gradient(45deg, #ff7e5f, #feb47b);
  border: none;
}

.register:hover {
  background: linear-gradient(45deg, #feb47b, #ff7e5f);
}

.user-profile {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 200, 150, 0.25);
  padding: 0.5rem 1rem;
  border-radius: 20px;
  text-decoration: none;
  color: #fff;
  transition: all 0.3s ease;
}

.user-profile:hover {
  background: rgba(255, 255, 255, 0.2);
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(255, 126, 95, 0.3);
}

.avatar {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  object-fit: cover;
  border: 2px solid rgba(255, 200, 150, 0.5);
}

.avatar-placeholder {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: linear-gradient(45deg, #ff7e5f, #feb47b);
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: bold;
  border: 2px solid rgba(255, 200, 150, 0.5);
}

.username {
  font-size: 0.9rem;
  font-weight: 500;
}

.logout {
  background: transparent;
  border: 1px solid rgba(255, 200, 150, 0.25);
  color: #fff;
  cursor: pointer;
  font-size: 0.9rem;
  font-weight: 500;
  padding: 0.5rem 1rem;
  border-radius: 20px;
  transition: all 0.3s ease;
}

.logout:hover {
  background: rgba(255, 255, 255, 0.2);
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(255, 126, 95, 0.3);
}

@media (max-width: 768px) {
  .navbar {
    padding: 0 1rem;
  }
  
  .navbar-menu {
    display: none;
  }
  
  .brand-text {
    font-size: 1.2rem;
  }
  
  .action-item {
    padding: 0.4rem 0.8rem;
    font-size: 0.8rem;
  }
  
  .username {
    display: none;
  }
}
</style>