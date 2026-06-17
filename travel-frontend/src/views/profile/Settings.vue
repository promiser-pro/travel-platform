<template>
  <div class="content-section">
    <div class="content-card">
      <h2 class="page-title">偏好设置</h2>
      
      <div class="settings-card">
        <h3 class="settings-section-title">通知设置</h3>
        <div class="setting-item">
          <span>接收订单通知</span>
          <label class="switch">
            <input type="checkbox" v-model="notifications.order">
            <span class="slider"></span>
          </label>
        </div>
        <div class="setting-item">
          <span>接收优惠活动通知</span>
          <label class="switch">
            <input type="checkbox" v-model="notifications.promotions">
            <span class="slider"></span>
          </label>
        </div>
        <div class="setting-item">
          <span>接收系统通知</span>
          <label class="switch">
            <input type="checkbox" v-model="notifications.system">
            <span class="slider"></span>
          </label>
        </div>
      </div>
      
      <div class="settings-card">
        <h3 class="settings-section-title">隐私设置</h3>
        <div class="setting-item">
          <span>公开我的个人资料</span>
          <label class="switch">
            <input type="checkbox" v-model="privacy.publicProfile">
            <span class="slider"></span>
          </label>
        </div>
        <div class="setting-item">
          <span>允许其他人查看我的收藏</span>
          <label class="switch">
            <input type="checkbox" v-model="privacy.showFavorites">
            <span class="slider"></span>
          </label>
        </div>
      </div>
      
      <div class="settings-card">
        <h3 class="settings-section-title">账户管理</h3>
        <button class="danger-btn" @click="confirmDeleteAccount">删除账户</button>
      </div>
      
      <div class="settings-card">
        <h3 class="settings-section-title">关于</h3>
        <div class="about-info">
          <p>版本：1.0.0</p>
          <p>© 2024 旅行家</p>
        </div>
      </div>
      
      <div class="save-button-container">
        <button class="btn btn-primary" @click="saveSettings">保存设置</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'

// 通知设置
const notifications = ref({
  order: true,
  promotions: true,
  system: true
})

// 隐私设置
const privacy = ref({
  publicProfile: false,
  showFavorites: false
})

// 从本地存储加载设置
onMounted(() => {
  const savedSettings = localStorage.getItem('userSettings')
  if (savedSettings) {
    try {
      const settings = JSON.parse(savedSettings)
      if (settings.notifications) {
        notifications.value = { ...notifications.value, ...settings.notifications }
      }
      if (settings.privacy) {
        privacy.value = { ...privacy.value, ...settings.privacy }
      }
    } catch (e) {
      console.error('加载设置失败:', e)
    }
  }
})

// 保存设置
const saveSettings = () => {
  const settings = {
    notifications: notifications.value,
    privacy: privacy.value
  }
  localStorage.setItem('userSettings', JSON.stringify(settings))
  alert('设置已保存')
}

// 确认删除账户
const confirmDeleteAccount = () => {
  if (confirm('确定要删除账户吗？此操作不可撤销。')) {
    // 这里可以添加删除账户的逻辑
    alert('账户删除功能暂未实现')
  }
}
</script>

<style scoped>
:root {
  --bg-body: #fef7e8;
  --card-border: #ddd;
  --text-dark: #333;
  --text-light: #666;
  --line-accent: #000;
  --error: #d9534f;
  --success: #10b981;
}

/* 内容区域 */
.content-section {
  margin-bottom: 40px;
}

.content-card {
  background: white;
  border: 1px solid var(--card-border);
  border-radius: 0;
  padding: 32px;
  animation: slideInRight 0.8s ease-out;
  position: relative;
}

.page-title {
  font-size: 24px;
  font-weight: 500;
  color: var(--text-dark);
  margin-bottom: 32px;
  position: relative;
}

.page-title::after {
  content: '';
  position: absolute;
  bottom: -8px;
  left: 0;
  width: 60px;
  height: 2px;
  background: var(--line-accent);
}

/* 设置卡片 */
.settings-card {
  border: 1px solid var(--card-border);
  border-radius: 0;
  padding: 24px;
  margin-bottom: 24px;
}

.settings-section-title {
  font-size: 16px;
  font-weight: 500;
  color: var(--text-dark);
  margin-bottom: 20px;
  border-bottom: 1px solid var(--card-border);
  padding-bottom: 8px;
}

.setting-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 0;
  border-bottom: 1px solid var(--card-border);
}

.setting-item:last-child {
  border-bottom: none;
}

.setting-item span {
  font-size: 16px;
  color: var(--text-dark);
}

/* 开关样式 */
.switch {
  position: relative;
  display: inline-block;
  width: 50px;
  height: 24px;
}

.switch input {
  opacity: 0;
  width: 0;
  height: 0;
}

.slider {
  position: absolute;
  cursor: pointer;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: var(--card-border);
  transition: .4s;
  border: 1px solid var(--card-border);
}

.slider:before {
  position: absolute;
  content: "";
  height: 18px;
  width: 18px;
  left: 3px;
  bottom: 2px;
  background-color: white;
  transition: .4s;
  border: 1px solid var(--card-border);
}

input:checked + .slider {
  background: var(--line-accent);
  border-color: var(--line-accent);
}

input:checked + .slider:before {
  transform: translateX(26px);
  border-color: var(--line-accent);
}

.about-info {
  font-size: 14px;
  color: var(--text-light);
  line-height: 1.5;
}

.danger-btn {
  background: transparent;
  color: var(--error);
  border: 1.5px solid var(--error);
  border-radius: 0;
  padding: 10px 20px;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.danger-btn:hover {
  border-width: 2px;
  background-image: repeating-linear-gradient(
    45deg,
    rgba(217, 83, 79, 0.05) 0px,
    rgba(217, 83, 79, 0.05) 2px,
    transparent 2px,
    transparent 6px
  );
}

/* 消息提示 */
.message {
  position: fixed;
  top: 20px;
  right: 20px;
  padding: 12px 24px;
  border: 1px solid var(--card-border);
  background: white;
  color: var(--text-dark);
  font-size: 14px;
  font-weight: 500;
  z-index: 1000;
  cursor: pointer;
  animation: slideInRight 0.3s ease;
  border-radius: 0;
}

.message.success {
  border-color: var(--success);
  color: var(--success);
}

.message.error {
  border-color: var(--error);
  color: var(--error);
}

.message.info {
  border-color: var(--text-light);
  color: var(--text-light);
}

/* 动画 */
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
  .content-card {
    padding: 20px;
  }
  
  .page-title {
    font-size: 20px;
    margin-bottom: 24px;
  }
  
  .settings-card {
    padding: 16px;
  }
  
  .setting-item {
    padding: 10px 0;
  }
  
  .setting-item span {
    font-size: 14px;
  }
  
  .danger-btn {
    padding: 8px 16px;
  }
}
</style>