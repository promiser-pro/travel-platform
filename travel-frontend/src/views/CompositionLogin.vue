<template>
  <div class="login-container">
    <!-- 背景图片 -->
    <div class="login-bg"></div>
    
    <!-- 登录表单 -->
    <div class="login-form">
      <div class="form-header">
        <div class="logo">
          <i class="icon-home"></i>
          <span>旅行家</span>
        </div>
        <h2>欢迎回来</h2>
        <p>登录您的账号，开始您的旅行</p>
      </div>
      
      <div class="form-group">
        <div class="input-wrapper" :class="{ 'error': errors.username }">
          <i class="icon-user"></i>
          <input 
            type="text" 
            v-model="username" 
            placeholder="请输入用户名、邮箱或手机号"
            @blur="validateUsername"
            :maxlength="50"
          >
        </div>
        <div v-if="errors.username" class="error-message">{{ errors.username }}</div>
      </div>
      <div class="form-group">
        <div class="input-wrapper" :class="{ 'error': errors.password }">
          <i class="icon-lock"></i>
          <input 
            :type="passwordVisible ? 'text' : 'password'" 
            v-model="password" 
            placeholder="请输入密码"
            @blur="validatePassword"
            :minlength="6"
          >
          <i :class="passwordVisible ? 'icon-hide' : 'icon-view'" class="password-toggle" @click="togglePassword"></i>
        </div>
        <div v-if="errors.password" class="error-message">{{ errors.password }}</div>
      </div>
      <div class="form-options">
        <div class="remember-me">
          <input type="checkbox" v-model="remember">
          <label>记住我</label>
        </div>
        <a href="#" class="forgot-password">忘记密码？</a>
      </div>
      <button 
        type="button" 
        class="login-btn" 
        @click="handleLogin"
        :disabled="isLoading"
      >
        <span v-if="isLoading" class="loading-spinner"></span>
        <span v-else>登录</span>
      </button>
      <div class="divider">
        <span>或</span>
      </div>
      <div class="third-party-login">
        <button type="button" class="third-party-btn wechat">
          <i class="icon-wechat"></i>
          微信登录
        </button>
        <button type="button" class="third-party-btn qq">
          <i class="icon-qq"></i>
          QQ登录
        </button>
      </div>
      <div class="register-link">
        还没有账号？<router-link to="/register">立即注册</router-link>
      </div>
      <div v-if="message" :class="['message', messageType]">{{ message }}</div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { ElMessage } from 'element-plus'

// 响应式数据
const username = ref('')
const password = ref('')
const remember = ref(false)
const passwordVisible = ref(false)
const isLoading = ref(false)
const message = ref('')
const messageType = ref('')

const errors = reactive({
  username: '',
  password: ''
})

// 方法
const togglePassword = () => {
  passwordVisible.value = !passwordVisible.value
}

const validateUsername = () => {
  if (!username.value) {
    errors.username = '请输入用户名、邮箱或手机号'
  } else {
    errors.username = ''
  }
}

const validatePassword = () => {
  if (!password.value) {
    errors.password = '请输入密码'
  } else if (password.value.length < 6) {
    errors.password = '密码长度至少为6个字符'
  } else {
    errors.password = ''
  }
}

const validateForm = () => {
  validateUsername()
  validatePassword()
  return errors.username === '' && errors.password === ''
}

const handleLogin = () => {
  console.log('开始登录');
  if (!validateForm()) {
    console.log('表单验证失败');
    return
  }
  
  console.log('表单验证通过');
  isLoading.value = true
  message.value = '登录中...'
  messageType.value = 'error'
  console.log('设置message:', message.value);
  
  // 模拟登录请求
  setTimeout(() => {
    console.log('模拟登录请求完成');
    isLoading.value = false
    message.value = '登录失败：账户已被锁定，请1小时后再试'
    messageType.value = 'error'
    console.log('设置错误消息:', message.value);
    console.log('messageType:', messageType.value);
    
    // 使用Element Plus的ElMessage组件显示错误消息
    console.log('准备显示ElMessage');
    ElMessage({
      message: '登录失败：账户已被锁定，请1小时后再试',
      type: 'error',
      duration: 5000
    })
    console.log('ElMessage显示完成');
  }, 1000)
}
</script>

<style scoped>
.login-container {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100vh;
  position: relative;
  overflow: hidden;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.login-bg {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-image: url('https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=beautiful%20landscape%20mountain%20lake%20scenery%20travel%20background&image_size=landscape_16_9');
  background-size: cover;
  background-position: center;
  filter: brightness(0.3);
  z-index: 0;
}

.login-form {
  width: 420px;
  padding: 40px;
  background-color: rgba(255, 255, 255, 0.95);
  border-radius: 20px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.2);
  position: relative;
  z-index: 1;
  backdrop-filter: blur(10px);
  animation: slideIn 0.5s ease-out;
  transition: all 0.3s ease;
}

.login-form:hover {
  box-shadow: 0 25px 70px rgba(0, 0, 0, 0.25);
  transform: translateY(-5px);
}

@keyframes slideIn {
  from {
    opacity: 0;
    transform: translateY(30px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.form-header {
  text-align: center;
  margin-bottom: 30px;
}

.logo {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  margin-bottom: 20px;
}

.logo i {
  font-size: 32px;
  color: #4CAF50;
}

.logo span {
  font-size: 24px;
  font-weight: 700;
  color: #303133;
}

.form-header h2 {
  font-size: 24px;
  font-weight: 600;
  color: #303133;
  margin-bottom: 10px;
}

.form-header p {
  font-size: 14px;
  color: #606266;
  margin: 0;
}

.form-group {
  margin-bottom: 20px;
}

.input-wrapper {
  position: relative;
  display: flex;
  align-items: center;
  background-color: #f5f7fa;
  border-radius: 10px;
  padding: 0 15px;
  transition: all 0.3s ease;
  border: 1px solid transparent;
}

.input-wrapper:hover {
  background-color: #e4e7ed;
}

.input-wrapper.error {
  border-color: #f56c6c;
  background-color: #fef0f0;
}

.input-wrapper.error i {
  color: #f56c6c;
}

.input-wrapper i {
  color: #909399;
  margin-right: 10px;
  font-size: 16px;
  transition: color 0.3s ease;
}

.input-wrapper input {
  flex: 1;
  border: none;
  outline: none;
  background: transparent;
  padding: 15px 0;
  font-size: 14px;
  color: #303133;
}

.input-wrapper input::placeholder {
  color: #909399;
}

.password-toggle {
  cursor: pointer;
  transition: color 0.3s ease;
}

.password-toggle:hover {
  color: #4CAF50;
}

.error-message {
  color: #f56c6c;
  font-size: 12px;
  margin-top: 5px;
  margin-left: 5px;
}

.form-options {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 25px;
  font-size: 14px;
}

.remember-me {
  display: flex;
  align-items: center;
  gap: 8px;
  color: #606266;
}

.remember-me input {
  width: 16px;
  height: 16px;
  cursor: pointer;
}

.forgot-password {
  color: #4CAF50;
  text-decoration: none;
  transition: color 0.3s ease;
}

.forgot-password:hover {
  color: #45a049;
  text-decoration: underline;
}

.login-btn {
  width: 100%;
  padding: 15px;
  background-color: #4CAF50;
  color: #fff;
  border: none;
  border-radius: 10px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  margin-bottom: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
}

.login-btn:hover:not(:disabled) {
  background-color: #45a049;
  transform: translateY(-2px);
  box-shadow: 0 8px 20px rgba(76, 175, 80, 0.3);
}

.login-btn:disabled {
  background-color: #c0c4cc;
  cursor: not-allowed;
  transform: none;
  box-shadow: none;
}

.loading-spinner {
  width: 16px;
  height: 16px;
  border: 2px solid rgba(255, 255, 255, 0.3);
  border-radius: 50%;
  border-top-color: #fff;
  animation: spin 1s ease-in-out infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

.divider {
  display: flex;
  align-items: center;
  margin: 20px 0;
}

.divider::before,
.divider::after {
  content: '';
  flex: 1;
  height: 1px;
  background-color: #e4e7ed;
}

.divider span {
  padding: 0 15px;
  color: #909399;
  font-size: 14px;
}

.third-party-login {
  display: flex;
  gap: 15px;
  margin-bottom: 20px;
}

.third-party-btn {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 12px;
  border: 1px solid #dcdfe6;
  border-radius: 10px;
  background-color: #fff;
  cursor: pointer;
  transition: all 0.3s ease;
  font-size: 14px;
  color: #606266;
}

.third-party-btn:hover {
  border-color: #4CAF50;
  color: #4CAF50;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(76, 175, 80, 0.2);
}

.third-party-btn i {
  font-size: 18px;
}

.register-link {
  text-align: center;
  font-size: 14px;
  color: #606266;
  margin-bottom: 10px;
}

.register-link a {
  color: #4CAF50;
  text-decoration: none;
  transition: color 0.3s ease;
}

.register-link a:hover {
  color: #45a049;
  text-decoration: underline;
}

.message {
  margin-top: 15px;
  padding: 12px;
  border-radius: 8px;
  text-align: center;
  font-size: 14px;
  transition: all 0.3s ease;
}

.message.success {
  background-color: #f0f9eb;
  color: #67c23a;
  border: 1px solid #e1f3d8;
}

.message.error {
  background-color: #fef0f0;
  color: #f56c6c;
  border: 1px solid #fbc4c4;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .login-form {
    width: 90%;
    max-width: 400px;
    padding: 30px;
  }
  
  .third-party-login {
    flex-direction: column;
  }
  
  .form-options {
    flex-direction: column;
    align-items: flex-start;
    gap: 10px;
  }
}

/* 自定义图标 */
.icon-home::before {
  content: '🏠';
}

.icon-user::before {
  content: '👤';
}

.icon-lock::before {
  content: '🔒';
}

.icon-view::before {
  content: '👁️';
}

.icon-hide::before {
  content: '🙈';
}

.icon-wechat::before {
  content: '💬';
}

.icon-qq::before {
  content: '🐧';
}
</style>