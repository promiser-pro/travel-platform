<template>
  <div class="sidebar-fixed">
    <!-- 用户头像区 -->
    <div class="user-avatar">
      <img src="https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=user%20avatar%20portrait&image_size=square" alt="用户头像" class="avatar-img">
      <h3 class="username">游客</h3>
      <p class="user-level">Lv.1 新手上路</p>
    </div>
    
    <!-- 导航菜单 -->
    <nav class="sidebar-nav">
      <a href="/profile" class="nav-item">
        <span class="nav-icon">👤</span>
        <span class="nav-text">个人中心</span>
      </a>
      <a href="/orders" class="nav-item">
        <span class="nav-icon">📋</span>
        <span class="nav-text">我的订单</span>
      </a>
      <a href="/favorites" class="nav-item">
        <span class="nav-icon">❤️</span>
        <span class="nav-text">我的收藏</span>
      </a>
      <a href="/footprint" class="nav-item">
        <span class="nav-icon">👣</span>
        <span class="nav-text">旅行足迹</span>
      </a>
      <a href="/posts" class="nav-item">
        <span class="nav-icon">✏️</span>
        <span class="nav-text">我的游记</span>
      </a>
      <a href="/achievements" class="nav-item">
        <span class="nav-icon">🏆</span>
        <span class="nav-text">成就墙</span>
      </a>
      <a href="/itineraries" class="nav-item">
        <span class="nav-icon">🗺️</span>
        <span class="nav-text">行程规划</span>
      </a>
    </nav>
    
    <!-- 退出登录按钮 -->
    <button class="logout-btn">
      <span class="logout-icon">🚪</span>
      <span class="logout-text">退出登录</span>
    </button>
  </div>
</template>

<script>
export default {
  name: 'FixedSidebar'
}
</script>

<style scoped>
/* 固定右侧侧边栏 */
.sidebar-fixed {
  position: fixed;
  top: 0;
  right: 0;
  width: 280px;
  height: 100vh;
  background: rgba(30, 20, 15, 0.85);
  backdrop-filter: blur(16px);
  border-left: 1px solid rgba(255, 200, 150, 0.3);
  z-index: 1000;
  overflow-y: auto;
  padding: 20px 0;
  display: flex;
  flex-direction: column;
}

/* 用户头像区 */
.user-avatar {
  text-align: center;
  padding: 20px;
  border-bottom: 1px solid rgba(255, 200, 150, 0.3);
  margin-bottom: 20px;
}

.avatar-img {
  width: 80px;
  height: 80px;
  border-radius: 50%;
  border: 2px solid #ff6600;
  cursor: pointer;
  transition: transform 0.3s ease;
}

.avatar-img:hover {
  transform: scale(1.05);
  box-shadow: 0 0 20px rgba(255, 102, 0, 0.5);
}

.username {
  margin: 10px 0 5px;
  color: #ffaa66;
  font-size: 16px;
  font-weight: 500;
}

.user-level {
  margin: 0;
  color: #fed7aa;
  font-size: 12px;
  opacity: 0.8;
}

/* 导航菜单 */
.sidebar-nav {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 0 20px;
}

.nav-item {
  display: flex;
  align-items: center;
  padding: 12px 16px;
  color: #fed7aa;
  text-decoration: none;
  border-left: 3px solid transparent;
  transition: all 0.2s;
  border-radius: 0 8px 8px 0;
}

.nav-item:hover {
  background: rgba(255, 102, 0, 0.2);
  border-left-color: #ff6600;
  color: #ffaa66;
  transform: translateX(-2px);
}

.nav-item.active {
  border-left-color: #ff6600;
  color: #ffaa66;
  background: rgba(255, 102, 0, 0.1);
}

.nav-icon {
  margin-right: 12px;
  font-size: 18px;
  width: 20px;
  text-align: center;
}

.nav-text {
  flex: 1;
  font-size: 14px;
}

/* 退出登录按钮 */
.logout-btn {
  margin: 20px;
  background: transparent;
  border: 1px solid #d9534f;
  color: #d9534f;
  padding: 10px;
  border-radius: 8px;
  cursor: pointer;
  transition: 0.2s;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  font-size: 14px;
}

.logout-btn:hover {
  background: rgba(217, 83, 79, 0.2);
  transform: translateY(-1px);
}

.logout-icon {
  font-size: 16px;
}

/* 滚动条样式 */
.sidebar-fixed::-webkit-scrollbar {
  width: 6px;
}

.sidebar-fixed::-webkit-scrollbar-track {
  background: rgba(255, 255, 255, 0.1);
}

.sidebar-fixed::-webkit-scrollbar-thumb {
  background: rgba(255, 102, 0, 0.5);
  border-radius: 3px;
}

.sidebar-fixed::-webkit-scrollbar-thumb:hover {
  background: rgba(255, 102, 0, 0.8);
}

/* 响应式处理 */
@media (max-width: 1024px) {
  .sidebar-fixed {
    width: 240px;
  }
}

@media (max-width: 768px) {
  .sidebar-fixed {
    display: none;
  }
}
</style>