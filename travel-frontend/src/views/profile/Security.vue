<template>
  <div class="content-section">
    <div class="content-card">
      <h2 class="page-title">账户安全</h2>
      <!-- 修改密码 -->
      <div class="form-card">
        <h3 class="preferences-section-title">修改密码</h3>
        <div class="form-group">
          <label class="form-label">旧密码</label>
          <div class="input-wrapper">
            <input 
              type="password" 
              v-model="passwordForm.oldPassword" 
              class="line-input" 
              placeholder="输入当前密码"
            >
          </div>
        </div>
        <div class="form-group">
          <label class="form-label">新密码</label>
          <div class="input-wrapper">
            <input 
              type="password" 
              v-model="passwordForm.newPassword" 
              class="line-input" 
              placeholder="新密码（至少8位，含字母和数字）"
              @input="checkPasswordStrength"
            >
          </div>
          <div class="password-strength">
            <div class="strength-bar">
              <div 
                class="strength-segment" 
                :class="{ weak: passwordStrength >= 1, medium: passwordStrength >= 2, strong: passwordStrength >= 3 }"
              ></div>
              <div 
                class="strength-segment" 
                :class="{ medium: passwordStrength >= 2, strong: passwordStrength >= 3 }"
              ></div>
              <div 
                class="strength-segment" 
                :class="{ strong: passwordStrength >= 3 }"
              ></div>
            </div>
            <div class="strength-text">
              {{ passwordStrengthText }}
            </div>
          </div>
        </div>
        <div class="form-group">
          <label class="form-label">确认新密码</label>
          <div class="input-wrapper">
            <input 
              type="password" 
              v-model="passwordForm.confirmPassword" 
              class="line-input" 
              placeholder="再次输入新密码"
            >
          </div>
          <div v-if="passwordErrors.confirmPassword" class="error-message">{{ passwordErrors.confirmPassword }}</div>
        </div>
        <button 
          class="line-btn btn-block" 
          :disabled="isUpdatingPassword"
          @click="updatePassword"
        >
          {{ isUpdatingPassword ? '更新中...' : '更新密码' }}
        </button>
      </div>
      <!-- 登录设备管理 -->
      <div class="form-card" style="margin-top: 24px;">
        <h3 class="preferences-section-title">登录设备管理</h3>
        <div class="preferences-list">
          <div 
            v-for="device in devices" 
            :key="device.id"
            class="preference-item-row"
            :class="{ 'current-device': device.isCurrent }"
          >
            <div>
              <div class="device-name">{{ device.name }}</div>
              <div class="device-info">{{ device.ip }} · {{ device.location }} · {{ device.lastLogin }}</div>
              <div v-if="device.isCurrent" class="current-device-tag">当前设备</div>
            </div>
            <button 
              v-if="!device.isCurrent"
              class="line-btn btn-small"
              @click="removeDevice(device.id)"
            >
              踢出
            </button>
          </div>
        </div>
      </div>
    </div>
    
    <!-- 消息提示 -->
    <div v-if="message" :class="['message', message.type]" @click="message = null">
      {{ message.text }}
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '../../stores/user'

const router = useRouter()
const userStore = useUserStore()

// 响应式数据
const message = ref(null)

// 修改密码相关
const passwordForm = ref({
  oldPassword: '',
  newPassword: '',
  confirmPassword: ''
})
const passwordErrors = ref({})
const isUpdatingPassword = ref(false)
const passwordStrength = ref(0)

// 登录设备管理
const devices = ref([
  {
    id: 1,
    name: 'Chrome on Windows',
    ip: '192.168.1.100',
    location: '北京市',
    lastLogin: '2026-04-07 10:00',
    isCurrent: true
  },
  {
    id: 2,
    name: 'Safari on iPhone',
    ip: '192.168.1.101',
    location: '北京市',
    lastLogin: '2026-04-06 15:30',
    isCurrent: false
  }
])

// 计算属性
const passwordStrengthText = computed(() => {
  switch (passwordStrength.value) {
    case 0:
      return '请输入密码'
    case 1:
      return '弱'
    case 2:
      return '中'
    case 3:
      return '强'
    default:
      return ''
  }
})

// 方法
const showMessage = (text, type = 'success') => {
  message.value = { text, type }
  setTimeout(() => {
    message.value = null
  }, 3000)
}

const checkPasswordStrength = () => {
  const password = passwordForm.value.newPassword
  let strength = 0
  
  if (password.length >= 8) strength++
  if (/[A-Z]/.test(password)) strength++
  if (/[0-9]/.test(password)) strength++
  
  passwordStrength.value = strength
  
  // 验证确认密码
  if (passwordForm.value.confirmPassword && passwordForm.value.confirmPassword !== password) {
    passwordErrors.value.confirmPassword = '两次输入的密码不一致'
  } else {
    passwordErrors.value.confirmPassword = ''
  }
}

const updatePassword = async () => {
  // 验证表单
  const errors = {}
  
  if (!passwordForm.value.oldPassword) {
    errors.oldPassword = '请输入旧密码'
  }
  
  if (!passwordForm.value.newPassword) {
    errors.newPassword = '请输入新密码'
  } else if (passwordForm.value.newPassword.length < 8) {
    errors.newPassword = '新密码至少8位'
  } else if (!/[A-Z]/.test(passwordForm.value.newPassword) || !/[0-9]/.test(passwordForm.value.newPassword)) {
    errors.newPassword = '新密码必须包含字母和数字'
  }
  
  if (passwordForm.value.confirmPassword !== passwordForm.value.newPassword) {
    errors.confirmPassword = '两次输入的密码不一致'
  }
  
  passwordErrors.value = errors
  if (Object.keys(errors).length > 0) {
    return
  }
  
  isUpdatingPassword.value = true
  try {
    // 使用 userStore 更新密码
    const success = await userStore.updatePassword(passwordForm.value.oldPassword, passwordForm.value.newPassword)
    if (success) {
      // 显示成功消息
      showMessage('密码修改成功，请重新登录', 'success')
      
      // 3秒后跳转到登录页面
      setTimeout(() => {
        userStore.logout()
        router.push('/login')
      }, 3000)
    } else {
      showMessage(userStore.error || '修改失败，请稍后重试', 'error')
    }
  } catch (error) {
    console.error('修改密码失败:', error)
    showMessage('修改失败，请稍后重试', 'error')
  } finally {
    isUpdatingPassword.value = false
  }
}

const removeDevice = (id) => {
  if (confirm('确定要踢出该设备吗？')) {
    const index = devices.value.findIndex(device => device.id === id)
    if (index !== -1) {
      devices.value.splice(index, 1)
      showMessage('设备已踢出', 'success')
    }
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

/* 表单卡片 */
.form-card {
  border: 1px solid var(--card-border);
  border-radius: 0;
  padding: 24px;
}

.preferences-section-title {
  font-size: 16px;
  font-weight: 500;
  color: var(--text-dark);
  margin-bottom: 20px;
  padding-bottom: 8px;
  border-bottom: 1px solid var(--card-border);
}

/* 表单组 */
.form-group {
  margin-bottom: 24px;
}

.form-label {
  display: block;
  font-size: 14px;
  font-weight: 500;
  color: var(--text-dark);
  margin-bottom: 8px;
}

.input-wrapper {
  position: relative;
}

/* 线条输入框 */
.line-input {
  width: 100%;
  border: none;
  border-bottom: 1px solid var(--card-border);
  background: transparent;
  padding: 8px 0;
  font-size: 16px;
  color: var(--text-dark);
  transition: all 0.2s ease;
  border-radius: 0;
}

.line-input:focus {
  outline: none;
  border-bottom-color: var(--line-accent);
  border-bottom-width: 2px;
}

/* 密码强度 */
.password-strength {
  margin-top: 12px;
}

.strength-bar {
  display: flex;
  gap: 4px;
  height: 6px;
  margin-bottom: 8px;
}

.strength-segment {
  flex: 1;
  background: var(--card-border);
  transition: all 0.3s ease;
}

.strength-segment.weak {
  background: var(--error);
}

.strength-segment.medium {
  background: #f59e0b;
}

.strength-segment.strong {
  background: var(--success);
}

.strength-text {
  font-size: 12px;
  color: var(--text-light);
}

/* 错误消息 */
.error-message {
  font-size: 12px;
  color: var(--error);
  margin-top: 4px;
}

/* 基础线条按钮 */
.line-btn {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  background: transparent;
  border: 1.5px solid var(--text-dark);
  color: var(--text-dark);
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
  border-color: var(--line-accent);
  color: var(--line-accent);
  background-image: repeating-linear-gradient(
    45deg,
    rgba(0,0,0,0.05) 0px,
    rgba(0,0,0,0.05) 2px,
    transparent 2px,
    transparent 6px
  );
}

.line-btn:active {
  transform: scale(0.97);
  background-image: none;
}

.line-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
  border-color: var(--card-border);
  color: var(--text-light);
}

.line-btn.btn-block {
  width: 100%;
  justify-content: center;
}

.line-btn.btn-small {
  padding: 6px 16px;
  font-size: 14px;
}

/* 设备列表 */
.preferences-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.preference-item-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px;
  border: 1px solid var(--card-border);
  border-radius: 0;
  transition: all 0.2s ease;
  position: relative;
}

.preference-item-row:hover {
  border-color: var(--line-accent);
}

.preference-item-row.current-device {
  border-left: 3px solid var(--line-accent);
}

.device-name {
  font-weight: 500;
  color: var(--text-dark);
  margin-bottom: 4px;
}

.device-info {
  font-size: 12px;
  color: var(--text-light);
  margin-bottom: 4px;
}

.current-device-tag {
  font-size: 12px;
  color: var(--success);
  font-weight: 500;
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
  
  .form-card {
    padding: 16px;
  }
  
  .form-group {
    margin-bottom: 20px;
  }
  
  .line-input {
    padding: 10px 0;
  }
  
  .line-btn {
    padding: 10px 20px;
  }
  
  .line-btn.btn-small {
    padding: 4px 12px;
    font-size: 12px;
  }
  
  .preference-item-row {
    padding: 12px;
  }
}
</style>