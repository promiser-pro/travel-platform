<template>
  <div class="login-container">
    <!-- 左侧品牌区 -->
    <div class="brand-section">
      <div class="brand-content">
        <div class="logo">
          <i class="icon-home"></i>
          <span>旅行家</span>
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
          <h2>创建账号</h2>
          <p>注册一个账号，开启您的旅行之旅</p>
        </div>
        
        <!-- 注册状态反馈 -->
        <div v-if="message" :class="['login-status', messageType]">
          <span v-if="messageType === 'error'" class="status-icon error">×</span>
          <span v-else-if="messageType === 'success'" class="status-icon success">✓</span>
          <span v-else-if="messageType === 'info'" class="status-icon info">i</span>
          <span>{{ message }}</span>
        </div>
        
        <form @submit.prevent="register">
          <div class="form-group">
            <label class="input-label">用户名</label>
            <div class="input-wrapper" :class="{ 'error': errors.username }">
              <i class="icon-user"></i>
              <input type="text" id="username" v-model="form.username" @blur="validateUsername" placeholder="请输入用户名（4-20位，字母数字下划线）">
            </div>
            <div v-if="errors.username" class="error-message">{{ errors.username }}</div>
          </div>
          <div class="form-group">
            <label class="input-label">邮箱地址</label>
            <div class="input-wrapper" :class="{ 'error': errors.email }">
              <i class="icon-email"></i>
              <input type="email" id="email" v-model="form.email" @blur="validateEmail" placeholder="your@email.com">
            </div>
            <div v-if="errors.email" class="error-message">{{ errors.email }}</div>
          </div>
          <div class="form-group">
            <label class="input-label">手机号码</label>
            <div class="input-wrapper" :class="{ 'error': errors.phone }">
              <i class="icon-phone"></i>
              <input type="tel" id="phone" v-model="form.phone" @blur="validatePhone" placeholder="请输入手机号码">
            </div>
            <div v-if="errors.phone" class="error-message">{{ errors.phone }}</div>
          </div>

          <div class="form-group">
            <label class="input-label">密码</label>
            <div class="input-wrapper" :class="{ 'error': errors.password }">
              <i class="icon-lock"></i>
              <input :type="passwordVisible ? 'text' : 'password'" id="password" v-model="form.password" @blur="validatePassword" placeholder="请设置密码（至少8位，包含字母和数字）">
              <i :class="passwordVisible ? 'icon-hide' : 'icon-view'" class="password-toggle" @click="togglePassword"></i>
            </div>
            <div v-if="errors.password" class="error-message">{{ errors.password }}</div>
          </div>
          <div class="form-group">
            <label class="input-label">确认密码</label>
            <div class="input-wrapper" :class="{ 'error': errors.confirmPassword }">
              <i class="icon-lock"></i>
              <input :type="passwordVisible ? 'text' : 'password'" id="confirmPassword" v-model="form.confirmPassword" @blur="validateConfirmPassword" placeholder="请确认密码">
              <i :class="passwordVisible ? 'icon-hide' : 'icon-view'" class="password-toggle" @click="togglePassword"></i>
            </div>
            <div v-if="errors.confirmPassword" class="error-message">{{ errors.confirmPassword }}</div>
          </div>
          <div class="form-options">
            <div class="remember-me" :class="{ 'error': errors.agree }">
              <input type="checkbox" id="agree" v-model="form.agree" @change="validateAgree">
              <label for="agree">我已阅读并同意<a href="#" class="terms-link">用户协议</a>和<a href="#" class="terms-link">隐私政策</a></label>
            </div>
            <div v-if="errors.agree" class="error-message">{{ errors.agree }}</div>
          </div>
          <button type="submit" class="login-btn" :disabled="isLoading">
            <span v-if="isLoading" class="loading-spinner"></span>
            <span v-else>注册</span>
          </button>
          <div class="divider">
            <span>或使用以下方式注册</span>
          </div>
          <div class="third-party-login">
            <button type="button" class="third-party-btn google">
              <i class="icon-google"></i>
              Google
            </button>
            <button type="button" class="third-party-btn wechat">
              <i class="icon-wechat"></i>
              微信
            </button>
            <button type="button" class="third-party-btn github">
              <i class="icon-github"></i>
              GitHub
            </button>
          </div>
          <div class="register-link">
            已有账号？<router-link to="/login">立即登录</router-link>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script>
import apiConfigService from '../services/apiConfig.js';
import authService from '../services/authService.js';
import { apiMethods } from '../services/api.js';

export default {
  data() {
    return {
      form: {
        username: '',
        password: '',
        confirmPassword: '',
        email: '',
        phone: '',
        agree: false
      },
      passwordVisible: false,
      message: '',
      messageType: '',
      isLoading: false,
      countdown: 0,
      countdownTimer: null,
      apiBaseUrl: null,
      errors: {
        username: '',
        password: '',
        confirmPassword: '',
        email: '',
        phone: '',
        agree: ''
      }
    }
  },
  mounted() {
    console.log('Register组件挂载完成');
    this.preloadApiBaseUrl();
  },
  methods: {
    async preloadApiBaseUrl() {
      try {
        this.apiBaseUrl = await apiConfigService.getApiBaseUrlRealTime();
        console.log('API基础URL预加载成功:', this.apiBaseUrl);
      } catch (error) {
        console.warn('API基础URL预加载失败:', error);
      }
    },
    togglePassword() {
      this.passwordVisible = !this.passwordVisible;
      console.log('密码可见性:', this.passwordVisible);
    },
    validateUsername() {
      if (!this.form.username) {
        this.errors.username = '请输入用户名';
      } else if (this.form.username.length < 4 || this.form.username.length > 20) {
        this.errors.username = '用户名长度应在4-20个字符之间';
      } else if (!/^[a-zA-Z0-9_]+$/.test(this.form.username)) {
        this.errors.username = '用户名只能包含字母、数字和下划线';
      } else {
        this.errors.username = '';
      }
    },
    validateEmail() {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!this.form.email) {
        this.errors.email = '请输入邮箱地址';
      } else if (!emailRegex.test(this.form.email)) {
        this.errors.email = '请输入有效的邮箱地址';
      } else {
        this.errors.email = '';
      }
    },
    validatePhone() {
      const phoneRegex = /^1[3-9]\d{9}$/;
      if (!this.form.phone) {
        this.errors.phone = '请输入手机号码';
      } else if (!phoneRegex.test(this.form.phone)) {
        this.errors.phone = '请输入有效的手机号码';
      } else {
        this.errors.phone = '';
      }
    },
    validateCode() {
      if (!this.form.code) {
        this.errors.code = '请输入验证码';
      } else if (this.form.code.length !== 6) {
        this.errors.code = '验证码长度为6位';
      } else {
        this.errors.code = '';
      }
    },
    validatePassword() {
      if (!this.form.password) {
        this.errors.password = '请设置密码';
      } else if (this.form.password.length < 8) {
        this.errors.password = '密码长度至少8位';
      } else if (!/^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d]{8,}$/.test(this.form.password)) {
        this.errors.password = '密码必须包含字母和数字';
      } else {
        this.errors.password = '';
      }
    },
    validateConfirmPassword() {
      if (!this.form.confirmPassword) {
        this.errors.confirmPassword = '请确认密码';
      } else if (this.form.confirmPassword !== this.form.password) {
        this.errors.confirmPassword = '两次输入的密码不一致';
      } else {
        this.errors.confirmPassword = '';
      }
    },
    validateAgree() {
      if (!this.form.agree) {
        this.errors.agree = '请同意用户协议和隐私政策';
      } else {
        this.errors.agree = '';
      }
    },
    validateForm() {
      this.validateUsername();
      this.validateEmail();
      this.validatePhone();
      this.validatePassword();
      this.validateConfirmPassword();
      this.validateAgree();
      
      return Object.values(this.errors).every(error => error === '');
    },
    startCountdown() {
      this.countdown = 60;
      if (this.countdownTimer) {
        clearInterval(this.countdownTimer);
      }
      this.countdownTimer = setInterval(() => {
        this.countdown--;
        if (this.countdown <= 0) {
          clearInterval(this.countdownTimer);
        }
      }, 1000);
    },
    async sendVerificationCode() {
      console.log('发送验证码');
      console.log('手机号:', this.form.phone);
      console.log('邮箱:', this.form.email);
      
      // 验证手机号或邮箱
      if (!this.form.phone && !this.form.email) {
        this.errors.phone = '请输入手机号或邮箱';
        this.errors.email = '请输入手机号或邮箱';
        return;
      }
      
      try {
        // 调用authService发送验证码
        const data = await authService.sendCode(this.form.email, this.form.phone, 'register');
        if (data.success) {
          this.message = '验证码已发送';
          this.messageType = 'success';
          this.startCountdown();
        } else {
          this.message = data.message || '发送验证码失败';
          this.messageType = 'error';
        }
      } catch (error) {
        console.error('发送验证码失败:', error);
        this.message = '发送验证码失败，请稍后重试';
        this.messageType = 'error';
      }
    },
    async register() {
      console.log('注册方法被调用');
      console.log('注册数据:', this.form);
      
      if (!this.validateForm()) {
        this.message = '请检查表单填写是否正确';
        this.messageType = 'error';
        return;
      }
      
      this.message = '正在注册...';
      this.messageType = 'info';
      this.isLoading = true;
      
      try {
        // 调用后端API注册
        const data = await apiMethods.register(
          this.form.username,
          this.form.email,
          this.form.phone,
          this.form.password
        );
        
        this.isLoading = false;
        
        if (data.success) {
          this.message = '注册成功！';
          this.messageType = 'success';
          
          setTimeout(() => {
            this.$router.push('/login');
          }, 1500);
        } else {
          this.message = data.message || '注册失败，请稍后重试';
          this.messageType = 'error';
        }
      } catch (error) {
        console.error('注册失败:', error);
        this.message = error.userMessage || '注册失败，请稍后重试';
        this.messageType = 'error';
        this.isLoading = false;
      }
    }
  }
}
</script>

<style scoped>
/* 全局样式重置 */
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

/* 主容器 */
.login-container {
  display: flex;
  height: 100vh;
  overflow: hidden;
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
}

/* 左侧品牌区 */
.brand-section {
  width: 40%;
  background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 40px;
  position: relative;
  overflow: hidden;
  animation: slideInLeft 0.8s ease-out;
}

.brand-section::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-image: url('https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=abstract%20travel%20illustration%20minimalist%20style&image_size=landscape_16_9');
  background-size: cover;
  background-position: center;
  opacity: 0.1;
  z-index: 0;
}

.brand-content {
  position: relative;
  z-index: 1;
  color: white;
  text-align: center;
  max-width: 400px;
}

.brand-section .logo {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  margin-bottom: 40px;
}

.brand-section .logo i {
  font-size: 40px;
  color: white;
}

.brand-section .logo span {
  font-size: 32px;
  font-weight: 700;
  color: white;
  letter-spacing: -0.5px;
}

.brand-section h1 {
  font-size: 40px;
  font-weight: 600;
  margin-bottom: 20px;
  line-height: 1.2;
  letter-spacing: -0.5px;
}

.brand-section p {
  font-size: 18px;
  margin-bottom: 40px;
  opacity: 0.9;
  line-height: 1.5;
}

.brand-features {
  display: flex;
  flex-direction: column;
  gap: 16px;
  align-items: flex-start;
}

.feature-item {
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 16px;
  opacity: 0.9;
}

.feature-icon {
  width: 24px;
  height: 24px;
  background-color: rgba(255, 255, 255, 0.2);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: bold;
  font-size: 14px;
}

/* 右侧表单区 */
.form-section {
  width: 60%;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #f9fafb;
  animation: slideInRight 0.8s ease-out;
}

.login-form {
  width: 480px;
  padding: 48px 40px;
  background: rgba(255, 255, 255, 0.85);
  backdrop-filter: blur(10px);
  border-radius: 32px;
  box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25);
  transition: all 0.3s ease;
  max-height: 90vh;
  overflow-y: auto;
}

.login-form:hover {
  box-shadow: 0 30px 60px -15px rgba(0, 0, 0, 0.3);
  transform: translateY(-5px);
}

/* 表单头部 */
.form-header {
  text-align: center;
  margin-bottom: 40px;
}

.form-header h2 {
  font-size: 32px;
  font-weight: 600;
  color: #1f2937;
  margin-bottom: 12px;
  letter-spacing: -0.5px;
}

.form-header p {
  font-size: 16px;
  color: #6b7280;
  margin: 0;
}

/* 表单组 */
.form-group {
  margin-bottom: 24px;
}

.input-label {
  display: block;
  font-size: 14px;
  font-weight: 500;
  color: #4b5563;
  margin-bottom: 8px;
  opacity: 0.8;
}

.input-wrapper {
  position: relative;
  display: flex;
  align-items: center;
  background-color: #f9fafb;
  border-radius: 16px;
  padding: 0 20px;
  transition: all 0.3s ease;
  border: 1px solid #e5e7eb;
}

.input-wrapper:hover {
  background-color: #f3f4f6;
  border-color: #d1d5db;
}

.input-wrapper:focus-within {
  border-color: #6366f1;
  box-shadow: 0 0 0 4px rgba(99, 102, 241, 0.1);
}

.input-wrapper.error {
  border-color: #ef4444;
  background-color: #fef2f2;
}

.input-wrapper.error i {
  color: #ef4444;
}

.input-wrapper i {
  color: #9ca3af;
  margin-right: 12px;
  font-size: 18px;
  transition: color 0.3s ease;
}

.input-wrapper input {
  flex: 1;
  border: none;
  outline: none;
  background: transparent;
  padding: 16px 0;
  font-size: 16px;
  color: #1f2937;
  font-family: inherit;
}

.input-wrapper input::placeholder {
  color: #9ca3af;
}

.password-toggle {
  cursor: pointer;
  transition: color 0.3s ease;
  padding: 8px;
  border-radius: 8px;
}

.password-toggle:hover {
  color: #6366f1;
  background-color: rgba(99, 102, 241, 0.1);
}

.send-code-btn {
  padding: 8px 16px;
  background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%);
  color: white;
  border: none;
  border-radius: 12px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 4px 12px rgba(99, 102, 241, 0.3);
}

.send-code-btn:hover:not(:disabled) {
  background: linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%);
  transform: translateY(-2px);
  box-shadow: 0 6px 16px rgba(99, 102, 241, 0.4);
}

.send-code-btn:disabled {
  background: #e5e7eb;
  color: #9ca3af;
  cursor: not-allowed;
  transform: none;
  box-shadow: none;
}

.error-message {
  color: #ef4444;
  font-size: 12px;
  margin-top: 6px;
  margin-left: 4px;
}

/* 表单选项 */
.form-options {
  margin-bottom: 32px;
  font-size: 14px;
}

.remember-me {
  display: flex;
  align-items: center;
  gap: 8px;
  color: #6b7280;
  cursor: pointer;
}

.remember-me input {
  width: 18px;
  height: 18px;
  border: 2px solid #d1d5db;
  border-radius: 4px;
  cursor: pointer;
  accent-color: #6366f1;
}

.remember-me label {
  cursor: pointer;
  transition: color 0.3s ease;
}

.remember-me label:hover {
  color: #4b5563;
}

.terms-link {
  color: #6366f1;
  text-decoration: none;
  font-weight: 500;
  transition: color 0.3s ease;
}

.terms-link:hover {
  color: #4f46e5;
  text-decoration: underline;
}

/* 登录按钮 */
.login-btn {
  width: 100%;
  height: 56px;
  background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%);
  color: white;
  border: none;
  border-radius: 28px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  margin-bottom: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  box-shadow: 0 10px 25px rgba(99, 102, 241, 0.3);
}

.login-btn:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 12px 30px rgba(99, 102, 241, 0.4);
  background: linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%);
}

.login-btn:disabled {
  background: #e5e7eb;
  color: #9ca3af;
  cursor: not-allowed;
  transform: none;
  box-shadow: none;
}

/* 加载动画 */
.loading-spinner {
  width: 20px;
  height: 20px;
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

/* 分割线 */
.divider {
  display: flex;
  align-items: center;
  margin: 32px 0;
}

.divider::before,
.divider::after {
  content: '';
  flex: 1;
  height: 1px;
  background-color: #e5e7eb;
}

.divider span {
  padding: 0 16px;
  color: #9ca3af;
  font-size: 14px;
  font-weight: 500;
}

/* 第三方登录 */
.third-party-login {
  display: flex;
  gap: 16px;
  margin-bottom: 32px;
}

.third-party-btn {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  padding: 14px;
  border: 1px solid #e5e7eb;
  border-radius: 16px;
  background-color: white;
  cursor: pointer;
  transition: all 0.3s ease;
  font-size: 14px;
  font-weight: 500;
  color: #4b5563;
}

.third-party-btn:hover {
  border-color: #6366f1;
  color: #6366f1;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(99, 102, 241, 0.2);
}

.third-party-btn i {
  font-size: 20px;
  margin-right: 0;
}

/* 注册链接 */
.register-link {
  text-align: center;
  font-size: 14px;
  color: #6b7280;
  margin-bottom: 16px;
}

.register-link a {
  color: #6366f1;
  text-decoration: none;
  font-weight: 500;
  transition: color 0.3s ease;
}

.register-link a:hover {
  color: #4f46e5;
  text-decoration: underline;
}

/* 状态反馈 */
.login-status {
  padding: 16px;
  border-radius: 12px;
  margin-bottom: 24px;
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 14px;
  transition: all 0.3s ease;
  animation: slideIn 0.3s ease-out;
}

.login-status.error {
  background-color: #fef2f2;
  color: #ef4444;
  border: 1px solid #fee2e2;
}

.login-status.success {
  background-color: #ecfdf5;
  color: #10b981;
  border: 1px solid #d1fae5;
}

.login-status.info {
  background-color: #eff6ff;
  color: #3b82f6;
  border: 1px solid #dbeafe;
}

.status-icon {
  font-size: 18px;
  font-weight: bold;
  width: 24px;
  height: 24px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.status-icon.error {
  background-color: #fee2e2;
  color: #ef4444;
}

.status-icon.success {
  background-color: #d1fae5;
  color: #10b981;
}

.status-icon.info {
  background-color: #dbeafe;
  color: #3b82f6;
}

/* 动画 */
@keyframes slideInLeft {
  from {
    opacity: 0;
    transform: translateX(-50px);
  }
  to {
    opacity: 1;
    transform: translateX(0);
  }
}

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

@keyframes slideIn {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* 响应式设计 */
@media (max-width: 768px) {
  .login-container {
    flex-direction: column;
  }
  
  .brand-section {
    width: 100%;
    height: 40vh;
    padding: 20px;
  }
  
  .form-section {
    width: 100%;
    height: 60vh;
  }
  
  .login-form {
    width: 90%;
    max-width: 400px;
    padding: 32px 24px;
  }
  
  .third-party-login {
    flex-direction: column;
  }
  
  .form-options {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }
  
  .remember-me {
    margin-bottom: 8px;
  }
}

/* 自定义图标 */
.icon-home::before {
  content: '🏠';
}

.icon-user::before {
  content: '👤';
}

.icon-email::before {
  content: '📧';
}

.icon-phone::before {
  content: '📱';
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

.icon-github::before {
  content: '🐙';
}

.icon-google::before {
  content: '🔍';
}

.icon-code::before {
  content: '🔢';
}
</style>