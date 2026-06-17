<template>
  <div class="login-container">
    <!-- 左侧品牌区 -->
    <div class="brand-section">
      <div class="brand-content">
        <div class="logo">
          <span class="logo-icon">◈</span>
          <span class="logo-text">旅行家</span>
        </div>
        <h1>连接无限可能</h1>
        <p>探索世界的每一个角落，创造属于你的旅行故事</p>
        <div class="brand-features">
          <div class="feature-item">
            <span class="feature-icon">✓</span>
            <span>安全可靠的身份认证</span>
          </div>
          <div class="feature-item">
            <span class="feature-icon">✓</span>
            <span>便捷的多设备登录</span>
          </div>
          <div class="feature-item">
            <span class="feature-icon">✓</span>
            <span>智能旅行规划服务</span>
          </div>
        </div>
      </div>
    </div>
    
    <!-- 右侧表单区 -->
    <div class="form-section">
      <div class="login-form">
        <div class="form-header">
          <h2>{{ isLogin ? '欢迎回来' : '创建账号' }}</h2>
          <p>{{ isLogin ? '登录您的账号，开始您的旅行' : '注册新账号，开启旅行之旅' }}</p>
        </div>
        
        <!-- 登录状态反馈 -->
        <div v-if="message" :class="['login-status', messageType]">
          <span v-if="messageType === 'error'" class="status-icon error">×</span>
          <span v-else-if="messageType === 'success'" class="status-icon success">✓</span>
          <span v-else-if="messageType === 'info'" class="status-icon info">i</span>
          <span>{{ message }}</span>
        </div>
        
        <!-- 登录表单 -->
        <div class="form-content">
          <div class="form-group">
            <label class="input-label">用户名</label>
            <div class="input-wrapper">
              <span class="input-icon">👤</span>
              <input 
                type="text" 
                v-model="form.username" 
                placeholder="请输入用户名"
                @keyup.enter="handleSubmit"
              />
            </div>
          </div>
          
          <div v-if="!isLogin" class="form-group">
            <label class="input-label">邮箱</label>
            <div class="input-wrapper">
              <span class="input-icon">📧</span>
              <input 
                type="email" 
                v-model="form.email" 
                placeholder="请输入邮箱"
              />
            </div>
          </div>
          
          <div class="form-group">
            <label class="input-label">密码</label>
            <div class="input-wrapper">
              <span class="input-icon">🔒</span>
              <input 
                :type="passwordVisible ? 'text' : 'password'" 
                v-model="form.password" 
                placeholder="请输入密码"
                @keyup.enter="handleSubmit"
              />
              <span class="password-toggle" @click="passwordVisible = !passwordVisible">
                {{ passwordVisible ? '🙈' : '👁️' }}
              </span>
            </div>
          </div>
          
          <div v-if="!isLogin" class="form-group">
            <label class="input-label">确认密码</label>
            <div class="input-wrapper">
              <span class="input-icon">🔒</span>
              <input 
                type="password" 
                v-model="form.confirmPassword" 
                placeholder="请再次输入密码"
              />
            </div>
          </div>
          
          <div v-if="isLogin" class="form-options">
            <label class="remember-me">
              <input type="checkbox" v-model="remember" />
              <span>记住我</span>
            </label>
          </div>
          
          <button 
            type="button" 
            class="login-btn" 
            @click="handleSubmit"
            :disabled="isLoading"
          >
            <span v-if="isLoading" class="loading-spinner"></span>
            <span v-else>{{ isLogin ? '登录' : '注册' }}</span>
          </button>
          
          <div class="switch-mode">
            <span @click="switchMode">
              {{ isLogin ? '没有账号？去注册' : '已有账号？去登录' }}
            </span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue';
import { useRouter } from 'vue-router';
import authService from '../services/authServiceNew.js';

const router = useRouter();

const isLogin = ref(true);
const isLoading = ref(false);
const message = ref('');
const messageType = ref('error');
const passwordVisible = ref(false);
const remember = ref(false);

const form = reactive({
  username: '',
  email: '',
  password: '',
  confirmPassword: ''
});

const switchMode = () => {
  isLogin.value = !isLogin.value;
  message.value = '';
  form.username = '';
  form.email = '';
  form.password = '';
  form.confirmPassword = '';
};

const handleSubmit = async () => {
  message.value = '';
  
  if (!form.username || !form.password) {
    message.value = '请输入用户名和密码';
    messageType.value = 'error';
    return;
  }
  
  if (!isLogin.value) {
    if (!form.email) {
      message.value = '请输入邮箱';
      messageType.value = 'error';
      return;
    }
    if (form.password !== form.confirmPassword) {
      message.value = '两次密码不一致';
      messageType.value = 'error';
      return;
    }
  }
  
  isLoading.value = true;
  message.value = isLogin.value ? '正在登录...' : '正在注册...';
  messageType.value = 'info';
  
  try {
    let result;
    
    if (isLogin.value) {
      result = await authService.login(form.username, form.password);
    } else {
      result = await authService.register({
        username: form.username,
        email: form.email,
        password: form.password
      });
    }
    
    isLoading.value = false;
    message.value = result.message;
    messageType.value = result.success ? 'success' : 'error';
    
    if (result.success) {
      if (isLogin.value) {
        setTimeout(() => {
          router.push('/');
        }, 500);
      } else {
        setTimeout(() => {
          isLogin.value = true;
          message.value = '注册成功，请登录';
          messageType.value = 'success';
        }, 1000);
      }
    }
  } catch (error) {
    isLoading.value = false;
    message.value = '操作失败，请重试';
    messageType.value = 'error';
    console.error('[Login] 操作异常:', error);
  }
};
</script>

<style scoped>
.login-container {
  display: flex;
  min-height: 100vh;
  background: #f8f9fa;
}

/* 左侧品牌区 */
.brand-section {
  flex: 1;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 40px;
  position: relative;
  overflow: hidden;
}

.brand-section::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E");
}

.brand-content {
  position: relative;
  z-index: 1;
  color: white;
  max-width: 400px;
}

.logo {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 30px;
}

.logo-icon {
  font-size: 36px;
  color: white;
}

.logo-text {
  font-size: 28px;
  font-weight: 600;
  letter-spacing: 2px;
}

.brand-content h1 {
  font-size: 36px;
  font-weight: 600;
  margin-bottom: 16px;
  line-height: 1.3;
}

.brand-content p {
  font-size: 16px;
  opacity: 0.9;
  margin-bottom: 40px;
  line-height: 1.6;
}

.brand-features {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.feature-item {
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 14px;
}

.feature-icon {
  width: 24px;
  height: 24px;
  background: rgba(255, 255, 255, 0.2);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
}

/* 右侧表单区 */
.form-section {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 40px;
  background: white;
}

.login-form {
  width: 100%;
  max-width: 400px;
}

.form-header {
  text-align: center;
  margin-bottom: 30px;
}

.form-header h2 {
  font-size: 28px;
  font-weight: 600;
  color: #333;
  margin-bottom: 8px;
}

.form-header p {
  font-size: 14px;
  color: #666;
}

/* 登录状态反馈 */
.login-status {
  padding: 12px 16px;
  border-radius: 8px;
  margin-bottom: 20px;
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 14px;
}

.login-status.success {
  background: #d4edda;
  color: #155724;
  border: 1px solid #c3e6cb;
}

.login-status.error {
  background: #f8d7da;
  color: #721c24;
  border: 1px solid #f5c6cb;
}

.login-status.info {
  background: #cce5ff;
  color: #004085;
  border: 1px solid #b8daff;
}

.status-icon {
  width: 20px;
  height: 20px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  font-weight: bold;
}

.status-icon.success {
  background: #28a745;
  color: white;
}

.status-icon.error {
  background: #dc3545;
  color: white;
}

.status-icon.info {
  background: #007bff;
  color: white;
}

/* 表单内容 */
.form-content {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.input-label {
  font-size: 14px;
  font-weight: 500;
  color: #333;
}

.input-wrapper {
  display: flex;
  align-items: center;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  padding: 0 12px;
  transition: border-color 0.3s, box-shadow 0.3s;
  background: white;
}

.input-wrapper:focus-within {
  border-color: #667eea;
  box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
}

.input-icon {
  font-size: 18px;
  margin-right: 10px;
}

.input-wrapper input {
  flex: 1;
  border: none;
  outline: none;
  padding: 14px 0;
  font-size: 14px;
  background: transparent;
}

.password-toggle {
  cursor: pointer;
  font-size: 18px;
  padding: 4px;
}

.form-options {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.remember-me {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  color: #666;
  cursor: pointer;
}

.remember-me input {
  width: 16px;
  height: 16px;
  cursor: pointer;
}

/* 登录按钮 */
.login-btn {
  width: 100%;
  padding: 14px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 16px;
  font-weight: 500;
  cursor: pointer;
  transition: opacity 0.3s, transform 0.3s;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
}

.login-btn:hover:not(:disabled) {
  opacity: 0.9;
  transform: translateY(-1px);
}

.login-btn:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}

.loading-spinner {
  width: 18px;
  height: 18px;
  border: 2px solid rgba(255, 255, 255, 0.3);
  border-top-color: white;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

/* 切换模式 */
.switch-mode {
  text-align: center;
  margin-top: 20px;
}

.switch-mode span {
  color: #667eea;
  cursor: pointer;
  font-size: 14px;
  transition: color 0.3s;
}

.switch-mode span:hover {
  color: #764ba2;
  text-decoration: underline;
}

/* 响应式 */
@media (max-width: 768px) {
  .login-container {
    flex-direction: column;
  }
  
  .brand-section {
    padding: 30px;
    min-height: auto;
  }
  
  .brand-content h1 {
    font-size: 28px;
  }
  
  .brand-features {
    display: none;
  }
  
  .form-section {
    padding: 30px;
  }
}
</style>
