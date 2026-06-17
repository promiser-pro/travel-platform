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
          <h2>欢迎回来</h2>
          <p>{{ isAdminLogin ? '登录管理后台' : '登录您的账号，开始您的旅行' }}</p>
        </div>
        
        <!-- 端口检测状态 -->
        <div v-if="portDetectionStatus" :class="['port-detection-status', portDetectionStatus.status]">
          <span v-if="portDetectionStatus.status === 'loading'" class="loading-spinner"></span>
          <span>{{ portDetectionStatus.message }}</span>
        </div>
        
        <!-- 登录状态反馈 -->
        <div v-if="message" :class="['login-status', messageType]">
          <span v-if="messageType === 'error'" class="status-icon error">×</span>
          <span v-else-if="messageType === 'success'" class="status-icon success">✓</span>
          <span v-else-if="messageType === 'info'" class="status-icon info">i</span>
          <span>{{ message }}</span>
        </div>
        
        <!-- 登录方式切换 -->
        <div class="login-tabs" v-if="loginStep === 'credentials'">
          <button 
            :class="['tab-btn', { active: loginMethod === 'password' }]"
            @click="loginMethod = 'password'"
          >
            密码登录
          </button>
          <button 
            :class="['tab-btn', { active: loginMethod === 'code' }]"
            @click="loginMethod = 'code'"
          >
            验证码登录
          </button>
        </div>
        
        <!-- 密码登录 -->
        <div v-if="loginStep === 'credentials' && loginMethod === 'password'">
          <div class="form-group">
            <label class="input-label">邮箱 / 手机号</label>
            <div class="input-wrapper" :class="{ 'error': errors.username }">
              <i class="icon-user"></i>
              <input 
                type="text" 
                v-model="username" 
                placeholder="your@email.com"
                @blur="validateUsername"
                :maxlength="50"
              >
            </div>
            <div v-if="errors.username" class="error-message">{{ errors.username }}</div>
          </div>
          <div class="form-group">
            <label class="input-label">密码</label>
            <div class="input-wrapper" :class="{ 'error': errors.password }">
              <i class="icon-lock"></i>
              <input 
                :type="passwordVisible ? 'text' : 'password'" 
                v-model="password" 
                placeholder="········"
                @blur="validatePassword"
                :minlength="6"
              >
              <i :class="passwordVisible ? 'icon-hide' : 'icon-view'" class="password-toggle" @click="togglePassword"></i>
            </div>
            <div v-if="errors.password" class="error-message">{{ errors.password }}</div>
            <a href="#" class="forgot-password" @click.prevent="showForgotPassword = true">忘记密码？</a>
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
            @click="() => { console.log('登录按钮点击'); handlePasswordLogin(); }"
            :disabled="isLoading"
          >
            <span v-if="isLoading" class="loading-spinner"></span>
            <span v-else>登录</span>
          </button>
        </div>
        
        <!-- 验证码登录 -->
        <div v-if="loginStep === 'credentials' && loginMethod === 'code'">
          <div class="form-group">
            <label class="input-label">手机号</label>
            <div class="input-wrapper" :class="{ 'error': errors.phone }">
              <i class="icon-phone"></i>
              <input 
                type="tel" 
                v-model="phone" 
                placeholder="请输入手机号"
                @blur="validatePhone"
                :maxlength="11"
              >
            </div>
            <div v-if="errors.phone" class="error-message">{{ errors.phone }}</div>
          </div>
          <div class="form-group">
            <label class="input-label">验证码（任意6位数字）</label>
            <div class="input-wrapper" :class="{ 'error': errors.code }">
              <i class="icon-code"></i>
              <input 
                type="text" 
                v-model="verificationCode" 
                placeholder="请输入任意6位数字"
                @blur="validateCode"
                :maxlength="6"
              >
            </div>
            <div v-if="errors.code" class="error-message">{{ errors.code }}</div>
          </div>
          <button 
            type="button" 
            class="login-btn" 
            @click="handleCodeLogin()"
            :disabled="isLoading"
          >
            <span v-if="isLoading" class="loading-spinner"></span>
            <span v-else>登录</span>
          </button>
        </div>
        
        <!-- 忘记密码弹窗 -->
        <div v-if="showForgotPassword" class="forgot-password-modal">
          <div class="modal-content">
            <h3>忘记密码</h3>
            <p>输入您的手机号，我们将发送重置验证码</p>
            <div class="form-group">
              <label class="input-label">手机号</label>
              <div class="input-wrapper" :class="{ 'error': errors.resetPhone }">
                <i class="icon-phone"></i>
                <input 
                  type="tel" 
                  v-model="resetPhone" 
                  placeholder="请输入手机号"
                  @blur="validateResetPhone"
                  :maxlength="11"
                >
              </div>
              <div v-if="errors.resetPhone" class="error-message">{{ errors.resetPhone }}</div>
            </div>
            <div class="form-group">
              <label class="input-label">验证码</label>
              <div class="input-wrapper" :class="{ 'error': errors.resetCode }">
                <i class="icon-code"></i>
                <input 
                  type="text" 
                  v-model="resetCode" 
                  placeholder="请输入验证码"
                  @blur="validateResetCode"
                  :maxlength="6"
                >
                <button 
                  type="button" 
                  class="send-code-btn"
                  @click="sendResetCode"
                  :disabled="resetCountdown > 0"
                >
                  {{ resetCountdown > 0 ? `${resetCountdown}s后重发` : '发送验证码' }}
                </button>
              </div>
              <div v-if="errors.resetCode" class="error-message">{{ errors.resetCode }}</div>
            </div>
            <div class="form-group">
              <label class="input-label">新密码</label>
              <div class="input-wrapper" :class="{ 'error': errors.newPassword }">
                <i class="icon-lock"></i>
                <input 
                  :type="resetPasswordVisible ? 'text' : 'password'" 
                  v-model="newPassword" 
                  placeholder="请输入新密码（至少6位）"
                @blur="validateNewPassword"
                :minlength="6"
                >
                <i :class="resetPasswordVisible ? 'icon-hide' : 'icon-view'" class="password-toggle" @click="toggleResetPassword"></i>
              </div>
              <div v-if="errors.newPassword" class="error-message">{{ errors.newPassword }}</div>
            </div>
            <div class="modal-buttons">
              <button type="button" class="cancel-btn" @click="showForgotPassword = false">取消</button>
              <button type="button" class="confirm-btn" @click="resetPassword" :disabled="isLoading">重置密码</button>
            </div>
          </div>
        </div>
        
        <!-- 双因素认证 -->
        <div v-else-if="loginStep === '2fa'">
          <div class="form-header">
            <h3>双因素认证</h3>
            <p>请输入您的验证码</p>
          </div>
          <div class="form-group">
            <label class="input-label">验证码</label>
            <div class="input-wrapper" :class="{ 'error': errors.code }">
              <i class="icon-code"></i>
              <input 
                type="text" 
                v-model="verificationCode" 
                placeholder="请输入验证码"
                @blur="validateCode"
                :maxlength="6"
                @keyup.enter="verify2FA"
              >
            </div>
            <div v-if="errors.code" class="error-message">{{ errors.code }}</div>
          </div>
          <div class="form-options">
            <span class="countdown" v-if="countdown > 0">
              {{ countdown }}秒后重新发送
            </span>
            <a href="#" class="resend-code" v-else @click="resendCode">
              重新发送验证码
            </a>
          </div>
          <button 
            type="button" 
            class="login-btn" 
            @click="verify2FA"
            :disabled="isLoading"
          >
            <span v-if="isLoading" class="loading-spinner"></span>
            <span v-else>验证</span>
          </button>
          <button 
            type="button" 
            class="back-btn" 
            @click="backToCredentials"
          >
            返回登录
          </button>
        </div>
        
        <div class="divider" v-if="loginStep === 'credentials'">
          <span>或使用以下方式登录</span>
        </div>
        <div class="third-party-login" v-if="loginStep === 'credentials'">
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
        <div class="register-link" v-if="loginStep === 'credentials'">
          还没有账号？<router-link to="/register">立即注册</router-link>
        </div>
        <p v-if="showError && message" :class="['message', messageType]">{{ message }}</p>
      </div>
    </div>
  </div>
</template>

<script>
// 导入apiConfigService
import apiConfigService from '../services/apiConfig.js';
import authService from '../services/authService.js';
import { apiMethods } from '../services/api.js';
import { useUserStore } from '../stores/user.js';

export default {
  data() {
    return {
      // 用户状态管理
      userStore: useUserStore(),
      username: 'user2',
      password: '123456',
      phone: '',
      remember: false,
      passwordVisible: false,
      isLoading: false,
      message: '',
      messageType: '',
      showError: true,
      loginMethod: 'password', // password, code
      showForgotPassword: false,
      resetPhone: '',
      resetCode: '',
      newPassword: '',
      resetPasswordVisible: false,
      resetCountdown: 0,
      resetCountdownTimer: null,
      errors: {
        username: '',
        password: '',
        phone: '',
        code: '',
        resetPhone: '',
        resetCode: '',
        newPassword: ''
      },
      loginStep: 'credentials', // credentials, 2fa
      verificationCode: '',
      countdown: 0,
      countdownTimer: null,
      loginSession: null, // 存储登录会话信息
      portDetectionStatus: null, // 端口检测状态
      apiBaseUrl: null, // 缓存API基础URL
      // 错误代码映射
      errorCodes: {
        // 后端连接错误
        BACKEND_CONNECTION_ERROR: 'BE001',
        NETWORK_ERROR: 'BE002',
        REQUEST_TIMEOUT: 'BE003',
        
        // 认证失败错误
        AUTHENTICATION_FAILED: 'AUTH001',
        USERNAME_NOT_FOUND: 'AUTH002',
        PASSWORD_ERROR: 'AUTH003',
        
        // 账号状态异常
        ACCOUNT_LOCKED: 'ACC001',
        ACCOUNT_DISABLED: 'ACC002',
        ACCOUNT_EXPIRED: 'ACC003',
        ACCOUNT_UNACTIVATED: 'ACC004',
        
        // 输入格式错误
        INVALID_USERNAME: 'INPUT001',
        INVALID_PASSWORD: 'INPUT002',
        INVALID_VERIFICATION_CODE: 'INPUT003',
        
        // 系统异常错误
        SYSTEM_ERROR: 'SYS001',
        SERVICE_UNAVAILABLE: 'SYS002',
        INTERNAL_SERVER_ERROR: 'SYS003'
      },
      
      // 错误提示映射
      errorMessages: {
        // 后端连接错误
        BACKEND_CONNECTION_ERROR: '无法访问后端服务，请检查网络连接或联系系统管理员',
        NETWORK_ERROR: '网络连接失败，请检查网络连接后重试',
        REQUEST_TIMEOUT: '请求超时，请检查网络连接后重试',
        
        // 认证失败错误
        AUTHENTICATION_FAILED: '账号或密码错误，请重新输入',
        USERNAME_NOT_FOUND: '用户名不存在，请检查输入是否正确',
        PASSWORD_ERROR: '密码错误，请重新输入',
        
        // 账号状态异常
        ACCOUNT_LOCKED: '账号已被锁定，请1小时后再试或联系客服',
        ACCOUNT_DISABLED: '账号已被禁用，请联系客服',
        ACCOUNT_EXPIRED: '账号已过期，请联系客服',
        ACCOUNT_UNACTIVATED: '账号未激活，请检查邮箱或联系客服',
        
        // 输入格式错误
        INVALID_USERNAME: '用户名格式不正确，请使用字母、数字或下划线',
        INVALID_PASSWORD: '密码长度不足8位，请重新设置',
        INVALID_VERIFICATION_CODE: '验证码格式不正确，请输入6位数字',
        
        // 系统异常错误
        SYSTEM_ERROR: '系统暂时无法处理请求，请稍后重试',
        SERVICE_UNAVAILABLE: '登录服务暂时不可用，请稍后重试',
        INTERNAL_SERVER_ERROR: '服务器内部错误，请稍后重试'
      }
    }
  },
  computed: {
    isAdminLogin() {
      return this.$route.path.includes('/admin');
    }
  },
  mounted() {
    // 页面加载完成，预获取API基础URL
    this.preloadApiBaseUrl();
  },
  methods: {
    // 预加载API基础URL
    async preloadApiBaseUrl() {
      try {
        this.apiBaseUrl = await apiConfigService.getApiBaseUrlRealTime();
        console.log('API基础URL预加载成功:', this.apiBaseUrl);
      } catch (error) {
        console.warn('API基础URL预加载失败:', error);
        // 预加载失败不影响登录，登录时会再次尝试获取
      }
    },
    togglePassword() {
      this.passwordVisible = !this.passwordVisible;
    },
    validateUsername() {
      if (!this.username) {
        const errorInfo = this.getValidationErrorMessage('username', 'required');
        this.errors.username = errorInfo.message;
      } else {
        this.errors.username = '';
      }
    },
    validatePassword() {
      if (!this.password) {
        const errorInfo = this.getValidationErrorMessage('password', 'required');
        this.errors.password = errorInfo.message;
      } else if (this.password.length < 6) {
        const errorInfo = this.getValidationErrorMessage('password', 'minlength');
        this.errors.password = errorInfo.message;
      } else {
        this.errors.password = '';
      }
    },
    validatePhone() {
      if (!this.phone) {
        this.errors.phone = '请输入手机号';
      } else if (!/^1[3-9]\d{9}$/.test(this.phone)) {
        this.errors.phone = '手机号格式不正确';
      } else {
        this.errors.phone = '';
      }
    },
    validateResetPhone() {
      if (!this.resetPhone) {
        this.errors.resetPhone = '请输入手机号';
      } else if (!/^1[3-9]\d{9}$/.test(this.resetPhone)) {
        this.errors.resetPhone = '手机号格式不正确';
      } else {
        this.errors.resetPhone = '';
      }
    },
    validateResetCode() {
      if (!this.resetCode) {
        this.errors.resetCode = '请输入验证码';
      } else if (this.resetCode.length !== 6) {
        this.errors.resetCode = '验证码长度为6位';
      } else {
        this.errors.resetCode = '';
      }
    },
    validateNewPassword() {
      if (!this.newPassword) {
        this.errors.newPassword = '请输入新密码';
      } else if (this.newPassword.length < 6) {
        this.errors.newPassword = '密码长度必须至少6位';
      } else {
        this.errors.newPassword = '';
      }
    },
    validateCode() {
      if (!this.verificationCode) {
        const errorInfo = this.getValidationErrorMessage('code', 'required');
        this.errors.code = errorInfo.message;
      } else if (this.verificationCode.length !== 6) {
        const errorInfo = this.getValidationErrorMessage('code', 'length');
        this.errors.code = errorInfo.message;
      } else {
        this.errors.code = '';
      }
    },
    validateForm() {
      this.validateUsername();
      this.validatePassword();
      if (this.loginStep === '2fa') {
        this.validateCode();
        return this.errors.code === '';
      }
      return this.errors.username === '' && this.errors.password === '';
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
    startResetCountdown() {
      this.resetCountdown = 60;
      if (this.resetCountdownTimer) {
        clearInterval(this.resetCountdownTimer);
      }
      this.resetCountdownTimer = setInterval(() => {
        this.resetCountdown--;
        if (this.resetCountdown <= 0) {
          clearInterval(this.resetCountdownTimer);
        }
      }, 1000);
    },
    async sendVerificationCode() {
      console.log('发送验证码');
      console.log('手机号:', this.phone);
      
      // 验证手机号
      this.validatePhone();
      if (this.errors.phone) {
        return;
      }
      
      try {
        // 调用apiMethods发送验证码
        const data = await apiMethods.sendCode(null, this.phone, 'login');
        if (data.code === 0) {
          this.message = '验证码已发送';
          this.messageType = 'success';
          this.startCountdown();
        } else {
          this.message = data.message || '发送验证码失败';
          this.messageType = 'error';
        }
      } catch (error) {
        this.message = error.userMessage || '发送验证码失败';
        this.messageType = 'error';
        console.error('发送验证码失败:', error);
      }
    },
    async sendResetCode() {
      console.log('发送重置密码验证码');
      console.log('手机号:', this.resetPhone);
      
      // 验证手机号
      this.validateResetPhone();
      if (this.errors.resetPhone) {
        return;
      }
      
      try {
        // 调用apiMethods发送验证码
        const data = await apiMethods.sendCode(null, this.resetPhone, 'reset');
        if (data.code === 0) {
          this.message = '验证码已发送';
          this.messageType = 'success';
          this.startResetCountdown();
        } else {
          this.message = data.message || '发送验证码失败';
          this.messageType = 'error';
        }
      } catch (error) {
        this.message = error.userMessage || '发送验证码失败';
        this.messageType = 'error';
        console.error('发送验证码失败:', error);
      }
    },
    async resendCode() {
      if (this.countdown > 0) return;
      
      try {
        // 实时获取API基础URL（优先使用缓存）
        let apiBaseUrl = this.apiBaseUrl;
        if (!apiBaseUrl) {
          apiBaseUrl = await apiConfigService.getApiBaseUrlRealTime();
          this.apiBaseUrl = apiBaseUrl; // 缓存API基础URL
        }
        const response = await fetch(`${apiBaseUrl}/auth/resend-2fa`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            sessionId: this.loginSession.sessionId
          })
        });
        
        if (response.ok) {
          this.message = '验证码已重新发送';
          this.messageType = 'success';
          this.startCountdown();
        } else {
          this.message = '重新发送验证码失败';
          this.messageType = 'error';
        }
      } catch (error) {
        this.message = '网络错误，请稍后重试';
        this.messageType = 'error';
      }
    },
    backToCredentials() {
      this.loginStep = 'credentials';
      this.verificationCode = '';
      this.errors.code = '';
      if (this.countdownTimer) {
        clearInterval(this.countdownTimer);
        this.countdown = 0;
      }
    },
    async resetPassword() {
      console.log('重置密码');
      console.log('手机号:', this.resetPhone);
      console.log('验证码:', this.resetCode);
      console.log('新密码:', this.newPassword);
      
      // 验证表单
      this.validateResetPhone();
      this.validateResetCode();
      this.validateNewPassword();
      
      if (this.errors.resetPhone || this.errors.resetCode || this.errors.newPassword) {
        return;
      }
      
      try {
        // 调用apiMethods重置密码
        const data = await apiMethods.resetPassword(null, this.resetPhone, this.resetCode, this.newPassword);
        if (data.code === 0) {
          this.message = '密码重置成功';
          this.messageType = 'success';
          this.showForgotPassword = false;
          // 清空表单
          this.resetPhone = '';
          this.resetCode = '';
          this.newPassword = '';
          this.resetPasswordVisible = false;
          this.errors.resetPhone = '';
          this.errors.resetCode = '';
          this.errors.newPassword = '';
        } else {
          this.message = data.message || '密码重置失败';
          this.messageType = 'error';
        }
      } catch (error) {
        this.message = error.userMessage || '密码重置失败';
        this.messageType = 'error';
        console.error('重置密码失败:', error);
      }
    },

    
    // 处理后端返回的错误信息
    getErrorMessage(message) {
      // 常见错误类型的处理
      const errorTypeMap = {
        '用户名不存在': 'USERNAME_NOT_FOUND',
        '密码错误': 'PASSWORD_ERROR',
        '账户已被锁定': 'ACCOUNT_LOCKED',
        '账户已禁用': 'ACCOUNT_DISABLED',
        '账户已过期': 'ACCOUNT_EXPIRED',
        '账户未激活': 'ACCOUNT_UNACTIVATED',
        '登录失败': 'AUTHENTICATION_FAILED',
        '验证码错误': 'INVALID_VERIFICATION_CODE',
        '验证码过期': 'INVALID_VERIFICATION_CODE',
        '系统错误': 'SYSTEM_ERROR',
        '无效的refresh token': 'AUTHENTICATION_FAILED',
        'Token刷新失败': 'AUTHENTICATION_FAILED',
        '未提供token': 'AUTHENTICATION_FAILED',
        '用户不存在': 'USERNAME_NOT_FOUND',
        '权限不足': 'AUTHENTICATION_FAILED'
      };
      
      // 检查是否包含常见错误关键词
      for (const key in errorTypeMap) {
        if (errorTypeMap.hasOwnProperty(key) && message.indexOf(key) !== -1) {
          const errorType = errorTypeMap[key];
          return {
            message: this.errorMessages[errorType],
            code: this.errorCodes[errorType],
            type: errorType
          };
        }
      }
      
      // 如果没有匹配的错误类型，返回系统错误
      return {
        message: this.errorMessages.SYSTEM_ERROR,
        code: this.errorCodes.SYSTEM_ERROR,
        type: 'SYSTEM_ERROR'
      };
    },
    
    // 处理网络错误
    getNetworkErrorMessage(error) {
      var errorMessage = error.message || '';
      if (errorMessage.indexOf('NetworkError') !== -1 || errorMessage.indexOf('Failed to fetch') !== -1) {
        return {
          message: this.errorMessages.NETWORK_ERROR,
          code: this.errorCodes.NETWORK_ERROR,
          type: 'NETWORK_ERROR'
        };
      } else if (errorMessage.indexOf('404') !== -1) {
        return {
          message: this.errorMessages.SERVICE_UNAVAILABLE,
          code: this.errorCodes.SERVICE_UNAVAILABLE,
          type: 'SERVICE_UNAVAILABLE'
        };
      } else if (errorMessage.indexOf('500') !== -1) {
        return {
          message: this.errorMessages.INTERNAL_SERVER_ERROR,
          code: this.errorCodes.INTERNAL_SERVER_ERROR,
          type: 'INTERNAL_SERVER_ERROR'
        };
      } else if (errorMessage.indexOf('401') !== -1) {
        return {
          message: this.errorMessages.AUTHENTICATION_FAILED,
          code: this.errorCodes.AUTHENTICATION_FAILED,
          type: 'AUTHENTICATION_FAILED'
        };
      } else if (errorMessage.indexOf('403') !== -1) {
        return {
          message: this.errorMessages.AUTHENTICATION_FAILED,
          code: this.errorCodes.AUTHENTICATION_FAILED,
          type: 'AUTHENTICATION_FAILED'
        };
      } else if (errorMessage.indexOf('abort') !== -1) {
        return {
          message: this.errorMessages.REQUEST_TIMEOUT,
          code: this.errorCodes.REQUEST_TIMEOUT,
          type: 'REQUEST_TIMEOUT'
        };
      } else if (errorMessage.indexOf('后端服务暂时不可用') !== -1) {
        return {
          message: this.errorMessages.BACKEND_CONNECTION_ERROR,
          code: this.errorCodes.BACKEND_CONNECTION_ERROR,
          type: 'BACKEND_CONNECTION_ERROR'
        };
      } else if (errorMessage.indexOf('HTTP错误') !== -1) {
        return {
          message: this.errorMessages.INTERNAL_SERVER_ERROR,
          code: this.errorCodes.INTERNAL_SERVER_ERROR,
          type: 'INTERNAL_SERVER_ERROR'
        };
      } else {
        return {
          message: this.errorMessages.NETWORK_ERROR,
          code: this.errorCodes.NETWORK_ERROR,
          type: 'NETWORK_ERROR'
        };
      }
    },
    
    // 处理输入验证错误
    getValidationErrorMessage(field, error) {
      const validationErrorMap = {
        username: {
          required: {
            message: '请输入用户名、邮箱或手机号',
            code: this.errorCodes.INVALID_USERNAME,
            type: 'INVALID_USERNAME'
          },
          format: {
            message: '用户名格式不正确，请使用字母、数字或下划线',
            code: this.errorCodes.INVALID_USERNAME,
            type: 'INVALID_USERNAME'
          }
        },
        password: {
          required: {
            message: '请输入密码',
            code: this.errorCodes.INVALID_PASSWORD,
            type: 'INVALID_PASSWORD'
          },
          minlength: {
            message: '密码长度不足6位，请重新设置',
            code: this.errorCodes.INVALID_PASSWORD,
            type: 'INVALID_PASSWORD'
          },
          complexity: {
            message: '密码复杂度不足，请包含大小写字母、数字和特殊字符',
            code: this.errorCodes.INVALID_PASSWORD,
            type: 'INVALID_PASSWORD'
          }
        },
        code: {
          required: {
            message: '请输入验证码',
            code: this.errorCodes.INVALID_VERIFICATION_CODE,
            type: 'INVALID_VERIFICATION_CODE'
          },
          length: {
            message: '验证码长度为6位',
            code: this.errorCodes.INVALID_VERIFICATION_CODE,
            type: 'INVALID_VERIFICATION_CODE'
          }
        }
      };
      
      return validationErrorMap[field] && validationErrorMap[field][error] 
        ? validationErrorMap[field][error] 
        : {
            message: '输入格式错误',
            code: this.errorCodes.INVALID_USERNAME,
            type: 'INVALID_USERNAME'
          };
    },
    // 执行端口检测
    async detectBackendPort() {
      try {
        this.portDetectionStatus = {
          status: 'loading',
          message: '正在检测后端服务端口...'
        };
        
        // 强制更新配置，确保获取最新的端口信息
        const result = await apiConfigService.forceUpdateConfig();
        
        this.portDetectionStatus = {
          status: 'success',
          message: `后端服务端口检测成功: ${result.port}`
        };
        
        return result.apiBaseUrl;
      } catch (error) {
        const errorMessage = `端口检测失败: ${error.message}`;
        this.portDetectionStatus = {
          status: 'error',
          message: errorMessage
        };
        this.message = errorMessage;
        this.messageType = 'error';
        throw error;
      }
    },
    async handlePasswordLogin() {
      console.log('开始密码登录处理');
      console.log('用户名:', this.username);
      console.log('密码:', this.password);
      
      const isValid = this.validateForm();
      console.log('表单验证结果:', isValid);
      console.log('错误信息:', this.errors);
      
      if (!isValid) {
        console.log('表单验证失败，返回');
        return;
      }
      
      console.log('表单验证成功，继续登录');
      this.isLoading = true;
      this.message = '';
      this.messageType = '';
      console.log('isLoading设置为true');
      
      try {
        // 调用apiMethods登录
        const data = await apiMethods.login(this.username, this.password, this.remember);
        this.isLoading = false;
        console.log('登录响应:', data);
        console.log('isLoading设置为false');
        
        // 检查响应结构 - 后端直接返回 accessToken，不是 data.accessToken
        if (data.success && data.accessToken) {
          // 存储token和用户信息
          authService.saveAuthData(data);
          // 更新 Pinia store
          this.userStore.token = data.accessToken;
          this.userStore.user = data.user;
          // 直接使用用户信息
          const userRole = data.user.role;
          const userId = data.user.id;
          const username = data.user.username;
          
          // 检查当前登录页面的来源，判断用户尝试登录的系统
          const currentPath = this.$route.path;
          const isAdminLogin = currentPath.includes('/admin');
          
          // 权限验证
          if (userRole === 'admin' && !isAdminLogin) {
            // 管理员尝试登录前端服务，显示无权限提示
            this.message = '权限不足，管理员账号只能登录管理后台';
            this.messageType = 'error';
          } else if (userRole === 'user' && isAdminLogin) {
            // 普通用户尝试登录管理后台，显示无权限提示
            this.message = '权限不足，普通用户账号只能登录旅行家网站';
            this.messageType = 'error';
          } else {
            // 登录成功
            this.message = '登录成功！';
            this.messageType = 'success';
            // 根据用户角色和重定向参数跳转到相应页面
            setTimeout(() => {
              if (userRole === 'admin') {
                // 管理员跳转到管理后台
                this.$router.push('/admin/dashboard');
              } else {
                // 检查是否有重定向参数
                const redirect = this.$route.query.redirect;
                if (redirect) {
                  // 跳转到重定向地址
                  this.$router.push(redirect);
                } else {
                  // 普通用户跳转到首页
                  this.$router.push('/');
                }
              }
            }, 300);
          }
        } else if (data.success && data.requires2FA) {
          // 需要双因素认证
          this.loginSession = data;
          this.loginStep = '2fa';
          this.startCountdown();
          this.message = '请输入验证码';
          this.messageType = 'info';
        } else {
          // 登录失败
          const errorInfo = this.getErrorMessage(data.message || '登录失败，请稍后重试');
          this.message = errorInfo.message;
          this.messageType = 'error';
          // 记录错误日志
          this.logError('登录失败', { message: errorInfo.message, code: errorInfo.code, type: errorInfo.type });
        }
      } catch (error) {
        this.isLoading = false;
        console.log('isLoading设置为false');
        // 使用API服务提供的用户友好错误消息
        this.message = error.userMessage || '登录失败，请重试';
        this.messageType = 'error';
        console.error('登录请求失败:', error);
        // 记录错误日志
        this.logError('登录请求失败', { message: error.userMessage, code: error.errorCode, type: error.errorCode, originalError: error });
      }
    },
    async handleCodeLogin() {
      console.log('开始验证码登录处理');
      console.log('手机号:', this.phone);
      console.log('验证码:', this.verificationCode);
      
      // 验证表单
      this.validatePhone();
      this.validateCode();
      
      if (this.errors.phone || this.errors.code) {
        console.log('表单验证失败，返回');
        return;
      }
      
      console.log('表单验证成功，继续登录');
      this.isLoading = true;
      this.message = '';
      this.messageType = '';
      console.log('isLoading设置为true');
      
      try {
        // 模拟登录成功，不依赖后端服务
        // 检查手机号是否存在（这里简单模拟，实际应该从本地存储或数据库查询）
        const users = JSON.parse(localStorage.getItem('users') || '[]');
        const user = users.find(u => u.phone === this.phone);
        
        if (!user) {
          this.isLoading = false;
          this.message = '用户不存在';
          this.messageType = 'error';
          return;
        }
        
        // 模拟生成token
        const token = 'mock-token-' + Date.now();
        const refreshToken = 'mock-refresh-token-' + Date.now();
        
        // 构造用户信息
        const userInfo = {
          id: user.id,
          username: user.username,
          email: user.email,
          phone: user.phone,
          avatar: user.avatar || '',
          role: user.role || 'user'
        };
        
        // 存储token和用户信息
        const authData = {
          accessToken: token,
          refreshToken: refreshToken,
          user: userInfo
        };
        
        // 存储到localStorage
        localStorage.setItem('accessToken', token);
        localStorage.setItem('refreshToken', refreshToken);
        localStorage.setItem('user', JSON.stringify(userInfo));
        // 更新 Pinia store
        this.userStore.token = token;
        this.userStore.user = userInfo;
        
        this.isLoading = false;
        console.log('isLoading设置为false');
        
        // 检查当前登录页面的来源，判断用户尝试登录的系统
        const currentPath = this.$route.path;
        const isAdminLogin = currentPath.includes('/admin');
        
        // 权限验证
        if (userInfo.role === 'admin' && !isAdminLogin) {
          // 管理员尝试登录前端服务，显示无权限提示
          this.message = '权限不足，管理员账号只能登录管理后台';
          this.messageType = 'error';
        } else if (userInfo.role === 'user' && isAdminLogin) {
          // 普通用户尝试登录管理后台，显示无权限提示
          this.message = '权限不足，普通用户账号只能登录旅行家网站';
          this.messageType = 'error';
        } else {
          // 登录成功
          this.message = '登录成功！';
          this.messageType = 'success';
          // 根据用户角色和重定向参数跳转到相应页面
          setTimeout(() => {
            if (userInfo.role === 'admin') {
              // 管理员跳转到管理后台
              this.$router.push('/admin/dashboard');
            } else {
              // 检查是否有重定向参数
              const redirect = this.$route.query.redirect;
              if (redirect) {
                // 跳转到重定向地址
                this.$router.push(redirect);
              } else {
                // 普通用户跳转到首页
                this.$router.push('/');
              }
            }
          }, 300);
        }
      } catch (error) {
        this.isLoading = false;
        console.log('isLoading设置为false');
        this.message = '登录失败，请重试';
        this.messageType = 'error';
        console.error('登录请求失败:', error);
      }
    },
    async verify2FA() {
      if (!this.validateForm()) {
        return;
      }
      
      this.isLoading = true;
      
      try {
        // 实时获取API基础URL（优先使用缓存）
        let apiBaseUrl = this.apiBaseUrl;
        if (!apiBaseUrl) {
          apiBaseUrl = await apiConfigService.getApiBaseUrlRealTime();
          this.apiBaseUrl = apiBaseUrl; // 缓存API基础URL
        }
        
        // 添加请求超时处理
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 5000);
        
        // 调用双因素认证验证API
        const response = await fetch(`${apiBaseUrl}/auth/verify-2fa`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            sessionId: this.loginSession.sessionId,
            code: this.verificationCode
          }),
          signal: controller.signal
        });
        
        clearTimeout(timeoutId);
        
        if (!response.ok) {
          throw new Error(`HTTP错误: ${response.status}`);
        }
        
        const data = await response.json();
        this.isLoading = false;
        
        // 检查响应结构
        if (data.data && data.data.accessToken) {
          // 从JWT token中解析用户角色
          const token = data.data.accessToken;
          const payload = JSON.parse(atob(token.split('.')[1]));
          const userRole = payload.role;
          
          // 登录成功
          this.message = '登录成功！';
          this.messageType = 'success';
          // 存储token和用户信息
          const userInfo = {
            id: payload.sub,
            username: payload.username,
            role: userRole
          };
          // 批量存储到localStorage
          localStorage.setItem('accessToken', data.data.accessToken);
          if (data.data.refreshToken) {
            localStorage.setItem('refreshToken', data.data.refreshToken);
          }
          localStorage.setItem('user', JSON.stringify(userInfo));
          // 更新 Pinia store
          this.userStore.token = data.data.accessToken;
          this.userStore.user = userInfo;
          // 根据用户角色跳转到相应页面
          setTimeout(() => {
            if (userRole === 'admin') {
              // 管理员跳转到管理后台
              this.$router.push('/admin/dashboard');
            } else {
              // 普通用户跳转到首页
              this.$router.push('/');
            }
          }, 300);
        } else {
          // 验证失败
          const errorInfo = this.getErrorMessage(data.message || '验证码错误，请重新输入');
          this.message = errorInfo.message;
          this.messageType = 'error';
          // 记录错误日志
          this.logError('双因素认证验证失败', { message: errorInfo.message, code: errorInfo.code, type: errorInfo.type });
        }
      } catch (error) {
        this.isLoading = false;
        const errorInfo = this.getNetworkErrorMessage(error);
        this.message = errorInfo.message;
        this.messageType = 'error';
        
        // 记录错误日志
        this.logError('双因素认证验证失败', { message: errorInfo.message, code: errorInfo.code, type: errorInfo.type, originalError: error });
        
        // 记录错误日志（仅在开发环境）
        if (process.env.NODE_ENV === 'development') {
          console.error('双因素认证验证失败:', error);
        }
      }
    },
    
    // 日志记录函数
    logError(operation, error) {
      try {
        // 构建错误日志
        const errorLog = {
          operation: operation,
          timestamp: new Date().toISOString(),
          error: {
            message: error.message || (error.originalError ? error.originalError.message : '未知错误'),
            code: error.code || 'UNKNOWN',
            type: error.type || 'UNKNOWN',
            stack: error.stack || (error.originalError ? error.originalError.stack : undefined)
          },
          user: {
            username: this.username
          },
          environment: {
            userAgent: navigator.userAgent,
            language: navigator.language,
            platform: navigator.platform,
            browser: this.getBrowserInfo(),
            screen: {
              width: window.screen.width,
              height: window.screen.height
            }
          },
          context: {
            url: window.location.href,
            path: window.location.pathname,
            method: 'POST',
            endpoint: '/auth/login'
          }
        };
        
        console.error('错误日志:', errorLog);
        
        // 这里可以添加发送错误日志到服务器的逻辑
        // 例如：fetch('/api/logs/error', { method: 'POST', body: JSON.stringify(errorLog) });
      } catch (logError) {
        console.error('记录错误日志失败:', logError);
      }
    },
    
    // 获取浏览器信息
    getBrowserInfo() {
      const userAgent = navigator.userAgent;
      let browser = 'Unknown';
      
      if (userAgent.indexOf('Chrome') > -1) {
        browser = 'Chrome';
      } else if (userAgent.indexOf('Firefox') > -1) {
        browser = 'Firefox';
      } else if (userAgent.indexOf('Safari') > -1) {
        browser = 'Safari';
      } else if (userAgent.indexOf('Edge') > -1) {
        browser = 'Edge';
      } else if (userAgent.indexOf('MSIE') > -1 || userAgent.indexOf('Trident/') > -1) {
        browser = 'Internet Explorer';
      }
      
      return browser;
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
  color: #e5e7eb;
  margin: 0;
}

/* 登录方式切换 */
.login-tabs {
  display: flex;
  gap: 12px;
  margin-bottom: 32px;
  background-color: #f3f4f6;
  padding: 4px;
  border-radius: 16px;
}

.tab-btn {
  flex: 1;
  padding: 12px 24px;
  border: none;
  background: transparent;
  border-radius: 12px;
  font-size: 16px;
  font-weight: 500;
  color: #6b7280;
  cursor: pointer;
  transition: all 0.3s ease;
}

.tab-btn.active {
  background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%);
  color: white;
  box-shadow: 0 4px 12px rgba(99, 102, 241, 0.3);
}

/* 表单组 */
.form-group {
  margin-bottom: 24px;
}

.input-label {
  display: block;
  font-size: 14px;
  font-weight: 500;
  color: #f3f4f6;
  margin-bottom: 8px;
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
  color: #d1d5db;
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

.error-message {
  color: #ef4444;
  font-size: 12px;
  margin-top: 6px;
  margin-left: 4px;
}

.forgot-password {
  color: #6366f1;
  text-decoration: none;
  font-size: 14px;
  font-weight: 500;
  transition: color 0.3s ease;
  display: block;
  margin-top: 8px;
  text-align: right;
}

.forgot-password:hover {
  color: #4f46e5;
  text-decoration: underline;
}

/* 表单选项 */
.form-options {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 32px;
  font-size: 14px;
}

.remember-me {
  display: flex;
  align-items: center;
  gap: 8px;
  color: #e5e7eb;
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
  color: #e5e7eb;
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
  color: #1f2937;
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
  color: #e5e7eb;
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
.port-detection-status {
  padding: 16px;
  border-radius: 12px;
  margin-bottom: 24px;
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 14px;
  transition: all 0.3s ease;
}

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
  display: flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  border-radius: 50%;
}

.status-icon.error {
  background-color: #ef4444;
  color: white;
}

.status-icon.success {
  background-color: #10b981;
  color: white;
}

.status-icon.info {
  background-color: #3b82f6;
  color: white;
}

.port-detection-status.loading {
  background-color: #f3f4f6;
  color: #6b7280;
  border: 1px solid #e5e7eb;
}

.port-detection-status.success {
  background-color: #ecfdf5;
  color: #10b981;
  border: 1px solid #d1fae5;
}

.port-detection-status.error {
  background-color: #fef2f2;
  color: #ef4444;
  border: 1px solid #fee2e2;
}

/* 忘记密码弹窗 */
.forgot-password-modal {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  animation: fadeIn 0.3s ease-out;
}

.modal-content {
  background: white;
  border-radius: 32px;
  padding: 40px;
  width: 480px;
  max-width: 90%;
  box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25);
  animation: slideIn 0.3s ease-out;
}

.modal-content h3 {
  font-size: 24px;
  font-weight: 600;
  color: #1f2937;
  margin-bottom: 12px;
  text-align: center;
}

.modal-content p {
  font-size: 16px;
  color: #6b7280;
  margin-bottom: 32px;
  text-align: center;
}

.modal-buttons {
  display: flex;
  gap: 16px;
  margin-top: 32px;
}

.cancel-btn {
  flex: 1;
  padding: 14px;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  background-color: white;
  color: #6b7280;
  font-size: 16px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
}

.cancel-btn:hover {
  border-color: #d1d5db;
  background-color: #f9fafb;
}

.confirm-btn {
  flex: 1;
  padding: 14px;
  border: none;
  border-radius: 12px;
  background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%);
  color: white;
  font-size: 16px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
}

.confirm-btn:hover:not(:disabled) {
  background: linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%);
  transform: translateY(-1px);
}

.confirm-btn:disabled {
  background: #e5e7eb;
  color: #9ca3af;
  cursor: not-allowed;
}

/* 双因素认证 */
.back-btn {
  width: 100%;
  padding: 14px;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  background-color: white;
  color: #6b7280;
  font-size: 16px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
  margin-top: 16px;
}

.back-btn:hover {
  border-color: #d1d5db;
  background-color: #f9fafb;
}

.countdown {
  color: #6b7280;
  font-size: 14px;
}

.resend-code {
  color: #6366f1;
  text-decoration: none;
  font-size: 14px;
  font-weight: 500;
  transition: color 0.3s ease;
}

.resend-code:hover {
  color: #4f46e5;
  text-decoration: underline;
}

/* 消息提示 */
.message {
  margin-top: 16px;
  padding: 16px;
  border-radius: 12px;
  text-align: center;
  font-size: 14px;
  transition: all 0.3s ease;
}

.message.success {
  background-color: #ecfdf5;
  color: #10b981;
  border: 1px solid #d1fae5;
}

.message.error {
  background-color: #fef2f2;
  color: #ef4444;
  border: 1px solid #fee2e2;
}

/* 动画 */
@keyframes slideInLeft {
  from {
    opacity: 0;
    transform: translateX(-30px);
  }
  to {
    opacity: 1;
    transform: translateX(0);
  }
}

@keyframes slideInRight {
  from {
    opacity: 0;
    transform: translateX(30px);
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

@keyframes fadeIn {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

/* 响应式设计 */
@media (max-width: 1200px) {
  .brand-section {
    width: 35%;
  }
  
  .form-section {
    width: 65%;
  }
  
  .login-form {
    width: 440px;
  }
}

@media (max-width: 991px) {
  .brand-section {
    display: none;
  }
  
  .form-section {
    width: 100%;
  }
  
  .login-form {
    width: 80%;
    max-width: 480px;
  }
}

@media (max-width: 768px) {
  .login-form {
    width: 90%;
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
  
  .modal-content {
    padding: 32px 24px;
  }
  
  .modal-buttons {
    flex-direction: column;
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

.icon-github::before {
  content: '🐱';
}

.icon-google::before {
  content: '🔍';
}

.icon-code::before {
  content: '🔢';
}

.icon-phone::before {
  content: '📱';
}
</style>