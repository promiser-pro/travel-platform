<template>
  <div class="login-container">
    <!-- 背景图片 -->
    <div class="login-bg"></div>
    
    <!-- 登录表单 -->
    <div class="login-form">
      <div class="form-header">
        <div class="logo">
          <i class="icon-home"></i>
          <span>旅游管理系统</span>
        </div>
        <h2>欢迎回来</h2>
        <p>登录管理后台，开始管理工作</p>
      </div>
      
      <!-- 端口检测状态 -->
      <div v-if="portDetectionStatus" :class="['port-detection-status', portDetectionStatus.status]">
        <span v-if="portDetectionStatus.status === 'loading'" class="loading-spinner"></span>
        <span>{{ portDetectionStatus.message }}</span>
      </div>
      
      <!-- 用户名密码登录 -->
      <div>
        <div class="form-group">
          <div class="input-wrapper" :class="{ 'error': errors.username }">
            <i class="icon-user"></i>
            <input 
              type="text" 
              v-model="username" 
              placeholder="请输入用户名" 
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
      </div>
      
      <p v-if="showError && message" :class="['message', messageType]">{{ message }}</p>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import apiConfigService from '../services/apiConfig.js'

const router = useRouter()
const username = ref('admin')
const password = ref('123456')
const remember = ref(false)
const passwordVisible = ref(false)
const isLoading = ref(false)
const message = ref('')
const messageType = ref('')
const showError = ref(true)
const errors = ref({
  username: '',
  password: ''
})
const portDetectionStatus = ref(null)
const apiBaseUrl = ref(null) // 缓存API基础URL

onMounted(() => {
  // 从本地存储加载登录状态
  const savedUsername = localStorage.getItem('username')
  const savedPassword = localStorage.getItem('password')
  const savedRemember = localStorage.getItem('remember')
  
  if (savedRemember === 'true' && savedUsername) {
    username.value = savedUsername
    if (savedPassword) {
      password.value = savedPassword
    }
    remember.value = true
  }
  
  // 预加载API基础URL
  preloadApiBaseUrl()
})

const togglePassword = () => {
  passwordVisible.value = !passwordVisible.value
}

const validateUsername = () => {
  if (!username.value) {
    errors.value.username = '请输入用户名'
  } else {
    errors.value.username = ''
  }
}

const validatePassword = () => {
  if (!password.value) {
    errors.value.password = '请输入密码'
  } else if (password.value.length < 6) {
    errors.value.password = '密码长度至少为6个字符'
  } else {
    errors.value.password = ''
  }
}

const validateForm = () => {
  validateUsername()
  validatePassword()
  return errors.value.username === '' && errors.value.password === ''
}

// 预加载API基础URL
const preloadApiBaseUrl = async () => {
  try {
    apiBaseUrl.value = await apiConfigService.getApiBaseUrlRealTime()
    console.log('API基础URL预加载成功:', apiBaseUrl.value)
  } catch (error) {
    console.warn('API基础URL预加载失败:', error)
    // 预加载失败不影响登录，登录时会再次尝试获取
  }
}

// 处理后端返回的错误信息
const getErrorMessage = (message) => {
  // 常见错误类型的处理
  const errorMap = {
    '用户名不存在': '用户名不存在，请检查输入是否正确',
    '密码错误': '密码错误，请重新输入',
    '账户已被锁定': '账户已被锁定，请1小时后再试或联系客服',
    '账户已禁用': '账户已被禁用，请联系客服',
    '登录失败': '登录失败，请检查用户名和密码是否正确',
    '验证码错误': '验证码错误，请重新输入',
    '验证码过期': '验证码已过期，请重新获取',
    '系统错误': '系统暂时无法处理您的请求，请稍后重试',
    '无效的refresh token': '登录已过期，请重新登录',
    'Token刷新失败': '登录已过期，请重新登录',
    '未提供token': '请先登录',
    '用户不存在': '用户不存在，请检查输入是否正确',
    '权限不足': '权限不足，无法执行此操作'
  }
  
  // 检查是否包含常见错误关键词
  for (const key in errorMap) {
    if (errorMap.hasOwnProperty(key) && message.indexOf(key) !== -1) {
      return errorMap[key]
    }
  }
  
  // 如果没有匹配的错误类型，返回原始错误信息
  return message
}

// 处理网络错误
const getNetworkErrorMessage = (error) => {
  const errorMessage = error.message || ''
  if (errorMessage.indexOf('NetworkError') !== -1 || errorMessage.indexOf('Failed to fetch') !== -1) {
    return '网络连接失败，请检查网络连接后重试'
  } else if (errorMessage.indexOf('404') !== -1) {
    return '登录服务暂时不可用，请稍后重试'
  } else if (errorMessage.indexOf('500') !== -1) {
    return '服务器内部错误，请稍后重试'
  } else if (errorMessage.indexOf('401') !== -1) {
    return '认证失败，请检查用户名和密码'
  } else if (errorMessage.indexOf('403') !== -1) {
    return '权限不足，请联系管理员'
  } else if (errorMessage.indexOf('abort') !== -1) {
    return '请求超时，请检查网络连接后重试'
  } else if (errorMessage.indexOf('后端服务暂时不可用') !== -1) {
    return '后端服务暂时不可用，请稍后重试'
  } else if (errorMessage.indexOf('HTTP错误') !== -1) {
    return '服务器响应错误，请稍后重试'
  } else {
    return '登录失败，请稍后重试'
  }
}

// 日志记录函数
const logError = (operation, error) => {
  try {
    // 构建错误日志
    const errorLog = {
      operation: operation,
      timestamp: new Date().toISOString(),
      error: {
        message: error.message,
        stack: error.stack
      },
      user: {
        username: username.value
      },
      environment: {
        userAgent: navigator.userAgent,
        language: navigator.language,
        platform: navigator.platform
      }
    }
    
    console.error('错误日志:', errorLog)
    
    // 这里可以添加发送错误日志到服务器的逻辑
    // 例如：fetch('/api/logs/error', { method: 'POST', body: JSON.stringify(errorLog) });
  } catch (logError) {
    console.error('记录错误日志失败:', logError)
  }
}

// 执行端口检测
const detectBackendPort = async () => {
  try {
    portDetectionStatus.value = {
      status: 'loading',
      message: '正在检测后端服务端口...'
    }
    
    // 强制更新配置，确保获取最新的端口信息
    const result = await apiConfigService.forceUpdateConfig()
    
    portDetectionStatus.value = {
      status: 'success',
      message: `后端服务端口检测成功: ${result.port}`
    }
    
    return result.apiBaseUrl
  } catch (error) {
    const errorMessage = `端口检测失败: ${error.message}`
    portDetectionStatus.value = {
      status: 'error',
      message: errorMessage
    }
    throw error
  }
}

const handleLogin = async () => {
  if (!validateForm()) {
    return
  }
  
  isLoading.value = true
  message.value = ''
  messageType.value = ''
  
  try {
    // 使用API配置服务获取API基础URL
    const apiUrl = await apiConfigService.getApiBaseUrlRealTime()
    console.log('API基础URL:', apiUrl)
    
    // 添加请求超时处理
    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), 8000) // 8秒超时
    
    // 调用真实的登录API
    const response = await fetch(`${apiUrl}/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ username: username.value, password: password.value }),
      signal: controller.signal
    })
    
    clearTimeout(timeoutId)
    
    if (!response.ok) {
      throw new Error(`HTTP错误: ${response.status}`)
    }
    
    const data = await response.json()
    isLoading.value = false
    
    // 检查响应结构
    if (data.data && data.data.accessToken) {
      // 从JWT token中解析用户角色
      const token = data.data.accessToken
      const payload = JSON.parse(atob(token.split('.')[1]))
      const userRole = payload.role
      
      console.log('用户角色:', userRole)
      
      if (userRole !== 'admin') {
        message.value = '权限不足，普通用户账号不能登录旅游管理后台'
        messageType.value = 'error'
        return
      }
      
      // 存储token和用户信息
      const userInfo = {
        id: payload.sub,
        username: payload.username,
        role: userRole
      }
      // 批量存储到localStorage
      localStorage.setItem('accessToken', data.data.accessToken)
      if (data.data.refreshToken) {
        localStorage.setItem('refreshToken', data.data.refreshToken)
      }
      localStorage.setItem('user', JSON.stringify(userInfo))
      
      // 记住登录状态
      if (remember.value) {
        localStorage.setItem('username', username.value)
        localStorage.setItem('password', password.value)
        localStorage.setItem('remember', 'true')
      } else {
        localStorage.removeItem('username')
        localStorage.removeItem('password')
        localStorage.removeItem('remember')
      }
      
      message.value = '登录成功！'
      messageType.value = 'success'
      console.log('登录成功，跳转到仪表板')
      
      // 延迟跳转，让用户看到成功提示
      setTimeout(() => {
        router.push('/dashboard')
      }, 500)
    } else {
      message.value = getErrorMessage(data.message || '登录失败，请稍后重试')
      messageType.value = 'error'
    }
  } catch (error) {
    isLoading.value = false
    // 更详细的错误信息
    message.value = getNetworkErrorMessage(error)
    messageType.value = 'error'
    console.error('登录失败:', error)
    
    // 记录错误日志
    logError('登录请求失败', error)
  }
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

/* 端口检测状态 */
.port-detection-status {
  padding: 12px;
  border-radius: 8px;
  margin-bottom: 20px;
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 14px;
  transition: all 0.3s ease;
}

.port-detection-status.loading {
  background-color: #f0f9eb;
  color: #67c23a;
  border: 1px solid #e1f3d8;
}

.port-detection-status.success {
  background-color: #f0f9eb;
  color: #67c23a;
  border: 1px solid #e1f3d8;
}

.port-detection-status.error {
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
</style>