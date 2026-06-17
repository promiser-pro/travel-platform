<template>
  <div class="line-login-container">
    <div class="background-lines">
      <div class="line line-1"></div>
      <div class="line line-2"></div>
      <div class="line line-3"></div>
      <div class="line line-4"></div>
    </div>
    
    <div class="login-card">
      <div class="card-header">
        <router-link to="/" class="logo-link">
          <svg class="logo-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
            <circle cx="12" cy="12" r="10"/>
            <path d="M12 2 L12 6 M12 18 L12 22 M2 12 L6 12 M18 12 L22 12"/>
            <path d="M12 7 L15 12 L12 17 L9 12 Z"/>
          </svg>
          <span class="logo-text">旅行家</span>
        </router-link>
        <h1 class="form-title">{{ isLogin ? '欢迎回来' : '创建账号' }}</h1>
        <p class="form-subtitle">{{ isLogin ? '登录您的账号，开启旅程' : '注册新账号，探索世界' }}</p>
      </div>
      
      <div v-if="message" :class="['status-message', messageType]">
        <span class="status-icon">{{ messageType === 'success' ? '✓' : messageType === 'error' ? '✕' : '○' }}</span>
        <span>{{ message }}</span>
      </div>
      
      <form class="login-form" @submit.prevent="handleSubmit">
        <div class="form-group">
          <label class="input-label">用户名</label>
          <div class="input-wrapper">
            <input 
              type="text" 
              v-model="form.username" 
              placeholder="请输入用户名"
              autocomplete="username"
            />
            <span class="input-line"></span>
          </div>
        </div>
        
        <div v-if="!isLogin" class="form-group">
          <label class="input-label">邮箱</label>
          <div class="input-wrapper">
            <input 
              type="email" 
              v-model="form.email" 
              placeholder="请输入邮箱"
              autocomplete="email"
            />
            <span class="input-line"></span>
          </div>
        </div>
        
        <div class="form-group">
          <label class="input-label">密码</label>
          <div class="input-wrapper">
            <input 
              :type="passwordVisible ? 'text' : 'password'" 
              v-model="form.password" 
              placeholder="请输入密码"
              :autocomplete="isLogin ? 'current-password' : 'new-password'"
            />
            <span class="input-line"></span>
            <button type="button" class="password-toggle" @click="passwordVisible = !passwordVisible">
              {{ passwordVisible ? '隐藏' : '显示' }}
            </button>
          </div>
        </div>
        
        <div v-if="!isLogin" class="form-group">
          <label class="input-label">确认密码</label>
          <div class="input-wrapper">
            <input 
              type="password" 
              v-model="form.confirmPassword" 
              placeholder="请再次输入密码"
              autocomplete="new-password"
            />
            <span class="input-line"></span>
          </div>
        </div>
        
        <div v-if="isLogin" class="form-options">
          <label class="checkbox-label">
            <input type="checkbox" v-model="remember" />
            <span class="checkbox-custom"></span>
            <span>记住我</span>
          </label>
        </div>
        
        <button type="submit" class="submit-btn" :disabled="isLoading">
          <span v-if="isLoading" class="loading-spinner"></span>
          <span v-else>{{ isLogin ? '登 录' : '注 册' }}</span>
        </button>
      </form>
      
      <div class="card-footer">
        <span class="switch-text" @click="switchMode">
          {{ isLogin ? '没有账号？去注册' : '已有账号？去登录' }}
        </span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue';
import { useRouter } from 'vue-router';
import { useUserStore } from '../../stores/user';

const router = useRouter();
const userStore = useUserStore();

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
    if (isLogin.value) {
      const success = await userStore.login(form.username, form.password);
      isLoading.value = false;
      
      if (success) {
        message.value = '登录成功';
        messageType.value = 'success';
        setTimeout(() => {
          router.push('/');
        }, 500);
      } else {
        message.value = userStore.error || '登录失败';
        messageType.value = 'error';
      }
    } else {
      const result = await userStore.register({
        username: form.username,
        email: form.email,
        password: form.password
      });
      isLoading.value = false;
      
      if (result && result.success) {
        message.value = '注册成功，请登录';
        messageType.value = 'success';
        setTimeout(() => {
          isLogin.value = true;
          form.password = '';
          form.confirmPassword = '';
          message.value = '';
        }, 1000);
      } else {
        message.value = (result && result.message) || '注册失败';
        messageType.value = 'error';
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
@import '../../assets/styles/line-style-variables.css';

.line-login-container {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #fef7e8 0%, #fff5eb 50%, #fef3e2 100%);
  position: relative;
  overflow: hidden;
  padding: 20px;
}

.background-lines {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  pointer-events: none;
}

.line {
  position: absolute;
  background: var(--line-light);
}

.line-1 {
  width: 1px;
  height: 100%;
  left: 20%;
  opacity: 0.3;
}

.line-2 {
  width: 1px;
  height: 100%;
  right: 20%;
  opacity: 0.3;
}

.line-3 {
  width: 100%;
  height: 1px;
  top: 30%;
  opacity: 0.2;
}

.line-4 {
  width: 100%;
  height: 1px;
  bottom: 30%;
  opacity: 0.2;
}

.login-card {
  width: 100%;
  max-width: 420px;
  background: rgba(255, 255, 255, 0.95);
  border: 1px solid var(--line-light);
  padding: 40px;
  position: relative;
}

.login-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 3px;
  background: linear-gradient(90deg, var(--line-accent), var(--line-mid), var(--line-accent));
}

.card-header {
  text-align: center;
  margin-bottom: 32px;
}

.logo-link {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  text-decoration: none;
  margin-bottom: 24px;
}

.logo-icon {
  width: 32px;
  height: 32px;
  color: var(--line-accent);
}

.logo-text {
  font-size: 24px;
  font-weight: 600;
  color: var(--text-dark);
  letter-spacing: 2px;
}

.form-title {
  font-size: 24px;
  font-weight: 600;
  color: var(--text-dark);
  margin-bottom: 8px;
}

.form-subtitle {
  font-size: 14px;
  color: var(--text-mid);
}

.status-message {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 16px;
  margin-bottom: 24px;
  border: 1px solid;
  font-size: 14px;
}

.status-message.success {
  background: rgba(39, 174, 96, 0.1);
  border-color: #27ae60;
  color: #27ae60;
}

.status-message.error {
  background: rgba(231, 76, 60, 0.1);
  border-color: #e74c3c;
  color: #e74c3c;
}

.status-message.info {
  background: rgba(52, 152, 219, 0.1);
  border-color: #3498db;
  color: #3498db;
}

.status-icon {
  width: 18px;
  height: 18px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  font-weight: 600;
}

.login-form {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.input-label {
  font-size: 13px;
  font-weight: 500;
  color: var(--text-mid);
  letter-spacing: 0.5px;
}

.input-wrapper {
  position: relative;
}

.input-wrapper input {
  width: 100%;
  padding: 12px 0;
  border: none;
  border-bottom: 1px solid var(--line-light);
  background: transparent;
  font-size: 15px;
  color: var(--text-dark);
  transition: border-color 0.3s;
}

.input-wrapper input:focus {
  outline: none;
}

.input-wrapper input:focus + .input-line {
  transform: scaleX(1);
}

.input-line {
  position: absolute;
  bottom: 0;
  left: 0;
  width: 100%;
  height: 2px;
  background: var(--line-accent);
  transform: scaleX(0);
  transition: transform 0.3s ease;
}

.password-toggle {
  position: absolute;
  right: 0;
  top: 50%;
  transform: translateY(-50%);
  background: none;
  border: none;
  color: var(--text-mid);
  font-size: 12px;
  cursor: pointer;
  padding: 4px 8px;
  transition: color 0.3s;
}

.password-toggle:hover {
  color: var(--line-accent);
}

.form-options {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.checkbox-label {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  color: var(--text-mid);
  cursor: pointer;
}

.checkbox-label input {
  display: none;
}

.checkbox-custom {
  width: 16px;
  height: 16px;
  border: 1px solid var(--line-mid);
  position: relative;
  transition: all 0.3s;
}

.checkbox-label input:checked + .checkbox-custom {
  background: var(--line-accent);
  border-color: var(--line-accent);
}

.checkbox-label input:checked + .checkbox-custom::after {
  content: '✓';
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  color: white;
  font-size: 10px;
}

.submit-btn {
  width: 100%;
  padding: 14px;
  background: transparent;
  border: 1.5px solid var(--line-accent);
  color: var(--line-accent);
  font-size: 15px;
  font-weight: 500;
  letter-spacing: 2px;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
}

.submit-btn:hover:not(:disabled) {
  background: var(--line-accent);
  color: white;
}

.submit-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.loading-spinner {
  width: 16px;
  height: 16px;
  border: 2px solid var(--line-light);
  border-top-color: var(--line-accent);
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.card-footer {
  margin-top: 24px;
  text-align: center;
}

.switch-text {
  color: var(--text-mid);
  font-size: 14px;
  cursor: pointer;
  transition: color 0.3s;
}

.switch-text:hover {
  color: var(--line-accent);
}

@media (max-width: 480px) {
  .login-card {
    padding: 24px;
  }
  
  .form-title {
    font-size: 20px;
  }
}
</style>
