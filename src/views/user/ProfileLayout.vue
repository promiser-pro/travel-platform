<template>
  <div class="profile-layout">
    <Sidebar />
    <div class="profile-content">
      <div class="profile-header">
        <div class="header-bg">
          <div class="bg-overlay"></div>
        </div>
        <div class="user-info">
          <div class="avatar-container">
            <img v-if="userInfo?.avatar" :src="userInfo.avatar" alt="用户头像" class="avatar">
            <span v-else class="avatar-placeholder">{{ userInfo?.username?.charAt(0) || '用' }}</span>
          </div>
          <div class="user-details">
            <h2 class="username">{{ userInfo?.username || '用户' }}</h2>
            <p class="user-email">{{ userInfo?.email || '未设置邮箱' }}</p>
            <div class="user-stats">
              <div class="stat-item">
                <span class="stat-value">{{ userInfo?.achievements?.length || 0 }}</span>
                <span class="stat-label">成就</span>
              </div>
              <div class="stat-item">
                <span class="stat-value">{{ userInfo?.favorites?.length || 0 }}</span>
                <span class="stat-label">收藏</span>
              </div>
              <div class="stat-item">
                <span class="stat-value">{{ userInfo?.orders?.length || 0 }}</span>
                <span class="stat-label">订单</span>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <div class="profile-nav">
        <router-link to="/profile/info" class="nav-item">个人资料</router-link>
        <router-link to="/profile/orders" class="nav-item">我的订单</router-link>
        <router-link to="/profile/favorites" class="nav-item">收藏夹</router-link>
        <router-link to="/profile/achievements" class="nav-item">成就墙</router-link>
        <router-link to="/profile/itineraries" class="nav-item">行程规划</router-link>
      </div>
      
      <div class="profile-body">
        <router-view />
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useAuth } from '@/composables/useAuth';
import Sidebar from '@/components/layout/Sidebar.vue';

const { userInfo, fetchUser } = useAuth();

onMounted(() => {
  fetchUser();
});
</script>

<style scoped>
.profile-layout {
  display: flex;
  min-height: 100vh;
  background: linear-gradient(135deg, #1a1a1a 0%, #2a2a2a 100%);
}

.profile-content {
  flex: 1;
  margin-left: 250px;
  transition: margin-left 0.3s ease;
}

.profile-header {
  position: relative;
  height: 300px;
  overflow: hidden;
}

.header-bg {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: linear-gradient(45deg, #ff7e5f, #feb47b);
  opacity: 0.8;
}

.bg-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(30, 20, 15, 0.7);
}

.user-info {
  position: absolute;
  bottom: -50px;
  left: 2rem;
  display: flex;
  align-items: center;
  gap: 2rem;
  z-index: 10;
}

.avatar-container {
  position: relative;
}

.avatar {
  width: 120px;
  height: 120px;
  border-radius: 50%;
  object-fit: cover;
  border: 4px solid #fff;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
}

.avatar-placeholder {
  width: 120px;
  height: 120px;
  border-radius: 50%;
  background: linear-gradient(45deg, #ff7e5f, #feb47b);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 2.5rem;
  font-weight: bold;
  color: #fff;
  border: 4px solid #fff;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
}

.user-details {
  color: #fff;
}

.username {
  font-size: 1.8rem;
  font-weight: bold;
  margin-bottom: 0.5rem;
}

.user-email {
  font-size: 1rem;
  color: rgba(255, 255, 255, 0.7);
  margin-bottom: 1rem;
}

.user-stats {
  display: flex;
  gap: 2rem;
}

.stat-item {
  text-align: center;
}

.stat-value {
  display: block;
  font-size: 1.5rem;
  font-weight: bold;
  color: #ff7e5f;
}

.stat-label {
  display: block;
  font-size: 0.9rem;
  color: rgba(255, 255, 255, 0.7);
  margin-top: 0.25rem;
}

.profile-nav {
  background: rgba(30, 20, 15, 0.85);
  backdrop-filter: blur(16px);
  border-bottom: 1px solid rgba(255, 200, 150, 0.25);
  padding: 1rem 2rem;
  margin-top: 50px;
}

.profile-nav {
  display: flex;
  gap: 2rem;
  overflow-x: auto;
}

.nav-item {
  color: rgba(255, 255, 255, 0.7);
  text-decoration: none;
  font-size: 1rem;
  font-weight: 500;
  padding: 0.5rem 1rem;
  border-radius: 20px;
  transition: all 0.3s ease;
  white-space: nowrap;
}

.nav-item:hover {
  color: #fff;
  background: rgba(255, 255, 255, 0.1);
}

.nav-item.router-link-active {
  color: #fff;
  background: linear-gradient(45deg, #ff7e5f, #feb47b);
}

.profile-body {
  padding: 2rem;
  min-height: calc(100vh - 400px);
}

@media (max-width: 768px) {
  .profile-content {
    margin-left: 0;
  }
  
  .user-info {
    flex-direction: column;
    text-align: center;
    left: 50%;
    transform: translateX(-50%);
    bottom: -70px;
    gap: 1rem;
  }
  
  .user-stats {
    justify-content: center;
  }
  
  .profile-nav {
    justify-content: center;
  }
  
  .profile-body {
    padding: 1rem;
  }
}
</style>