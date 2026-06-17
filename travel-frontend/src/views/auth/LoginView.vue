<template>
  <div class="login-page">
    <!-- 全屏背景网格线 -->
    <div class="grid-background"></div>
    
    <!-- 等高线背景 -->
    <canvas ref="contourCanvas" class="contour-canvas"></canvas>
    
    <!-- 动态波浪线 -->
    <svg class="wave-svg" viewBox="0 0 1200 200" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="none">
      <path class="wave-path wave-1" d="M0,100 Q300,50 600,100 T1200,100" fill="none" stroke="#e5d9c6" stroke-width="0.5"/>
      <path class="wave-path wave-2" d="M0,120 Q300,70 600,120 T1200,120" fill="none" stroke="#d4b68a" stroke-width="0.5" stroke-dasharray="5,5"/>
      <path class="wave-path wave-3" d="M0,80 Q300,30 600,80 T1200,80" fill="none" stroke="#e5d9c6" stroke-width="0.5"/>
    </svg>
    
    <!-- 背景装饰线条 -->
    <div class="background-lines">
      <div class="wave-line line-1"></div>
      <div class="wave-line line-2"></div>
      <div class="wave-line line-3"></div>
    </div>
    
    <!-- 错误提示 Toast -->
    <div v-if="errorMessage" class="error-toast" :class="{ shake: errorShake }">
      <svg class="error-icon" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
        <circle cx="12" cy="12" r="10" fill="none" stroke="#d9534f" stroke-width="1.5"/>
        <line x1="12" y1="8" x2="12" y2="13" stroke="#d9534f" stroke-width="1.5"/>
        <circle cx="12" cy="16" r="1" fill="#d9534f"/>
      </svg>
      <span>{{ errorMessage }}</span>
    </div>
    
    <div class="container">
      <!-- 左侧装饰区 -->
      <div class="left-section">
        <div class="decorations">
          <!-- 多层山脉线条 -->
          <svg class="mountains mountains-back" viewBox="0 0 400 300" xmlns="http://www.w3.org/2000/svg">
            <path d="M0,280 L60,220 L120,250 L180,200 L240,240 L300,190 L360,230 L400,210 L400,300 L0,300 Z" 
                  fill="none" stroke="#e5d9c6" stroke-width="1" />
          </svg>
          <svg class="mountains mountains-mid" viewBox="0 0 400 300" xmlns="http://www.w3.org/2000/svg">
            <path d="M0,260 L50,210 L100,240 L150,190 L200,230 L250,180 L300,220 L350,170 L400,210 L400,300 L0,300 Z" 
                  fill="none" stroke="#d4b68a" stroke-width="1.5" />
          </svg>
          <svg class="mountains mountains-front" viewBox="0 0 400 300" xmlns="http://www.w3.org/2000/svg">
            <path d="M0,250 L40,200 L80,230 L120,180 L160,220 L200,170 L240,210 L280,160 L320,200 L360,150 L400,190 L400,300 L0,300 Z" 
                  fill="none" stroke="#c0a080" stroke-width="2" />
          </svg>
          
          <!-- 太阳 -->
          <svg class="sun" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
            <circle cx="50" cy="50" r="15" fill="none" stroke="#d4b68a" stroke-width="1.5" stroke-dasharray="2 2" />
            <circle cx="50" cy="50" r="25" fill="none" stroke="#d4b68a" stroke-width="1" stroke-dasharray="3 3" />
            <circle cx="50" cy="50" r="35" fill="none" stroke="#d4b68a" stroke-width="0.5" stroke-dasharray="4 4" />
            <!-- 太阳光芒 -->
            <line x1="50" y1="5" x2="50" y2="15" stroke="#d4b68a" stroke-width="1" />
            <line x1="50" y1="85" x2="50" y2="95" stroke="#d4b68a" stroke-width="1" />
            <line x1="5" y1="50" x2="15" y2="50" stroke="#d4b68a" stroke-width="1" />
            <line x1="85" y1="50" x2="95" y2="50" stroke="#d4b68a" stroke-width="1" />
            <line x1="18" y1="18" x2="25" y2="25" stroke="#d4b68a" stroke-width="1" />
            <line x1="75" y1="75" x2="82" y2="82" stroke="#d4b68a" stroke-width="1" />
            <line x1="18" y1="82" x2="25" y2="75" stroke="#d4b68a" stroke-width="1" />
            <line x1="75" y1="25" x2="82" y2="18" stroke="#d4b68a" stroke-width="1" />
          </svg>
          
          <!-- 飞鸟 -->
          <svg class="bird bird-1" viewBox="0 0 50 30" xmlns="http://www.w3.org/2000/svg">
            <path d="M5,15 L15,8 L25,15 L15,22 L5,15" fill="none" stroke="#d4b68a" stroke-width="1" />
          </svg>
          <svg class="bird bird-2" viewBox="0 0 50 30" xmlns="http://www.w3.org/2000/svg">
            <path d="M5,15 L15,8 L25,15 L15,22 L5,15" fill="none" stroke="#d4b68a" stroke-width="1" />
          </svg>
          <svg class="bird bird-3" viewBox="0 0 50 30" xmlns="http://www.w3.org/2000/svg">
            <path d="M5,15 L15,8 L25,15 L15,22 L5,15" fill="none" stroke="#d4b68a" stroke-width="1" />
          </svg>
          <svg class="bird bird-4" viewBox="0 0 50 30" xmlns="http://www.w3.org/2000/svg">
            <path d="M5,15 L15,8 L25,15 L15,22 L5,15" fill="none" stroke="#d4b68a" stroke-width="1" />
          </svg>
        </div>
      </div>
      
      <!-- 右侧表单区 -->
      <div class="right-section">
        <div class="card" :class="{ 'shake-card': errorShake }">
          <!-- Logo -->
          <div class="logo-section">
            <svg class="logo-icon" viewBox="0 0 60 60" xmlns="http://www.w3.org/2000/svg">
              <path d="M30,8 L48,42 L12,42 L30,8" fill="none" stroke="#d4b68a" stroke-width="2" />
              <circle cx="30" cy="48" r="12" fill="none" stroke="#d4b68a" stroke-width="2" />
              <line x1="30" y1="42" x2="30" y2="48" stroke="#d4b68a" stroke-width="1" />
            </svg>
            <h1 class="logo-text">旅行家</h1>
            <p class="logo-subtitle">探索世界，发现美好</p>
          </div>
          
          <!-- 错误提示 -->
          <div v-if="formError" class="form-error">
            <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <circle cx="12" cy="12" r="10" fill="none" stroke="#d9534f" stroke-width="1.5"/>
              <line x1="12" y1="8" x2="12" y2="13" stroke="#d9534f" stroke-width="1.5"/>
              <circle cx="12" cy="16" r="1" fill="#d9534f"/>
            </svg>
            <span>{{ formError }}</span>
          </div>
          
          <!-- Tab切换 -->
          <div class="tabs">
            <button 
              class="tab" 
              :class="{ active: activeTab === 'login' }"
              @click="switchTab('login')"
            >
              <span class="tab-text">登录</span>
            </button>
            <button 
              class="tab" 
              :class="{ active: activeTab === 'register' }"
              @click="switchTab('register')"
            >
              <span class="tab-text">注册</span>
            </button>
          </div>
          
          <!-- 表单容器 -->
          <div class="form-container">
            <!-- 登录表单 -->
            <form v-if="activeTab === 'login'" class="form form-login" @submit.prevent="handleLogin">
              <div class="form-group" :class="{ 'has-error': loginErrors.account }">
                <label>
                  <span class="label-text">账号</span>
                  <span class="label-line"></span>
                </label>
                <div class="input-wrapper">
                  <svg class="input-icon" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path d="M12,4 C9,4 6,5.5 4.5,8 C3,10.5 3,13.5 4.5,16 C6,18.5 9,20 12,20 C15,20 18,18.5 19.5,16 C21,13.5 21,10.5 19.5,8 C18,5.5 15,4 12,4 M12,6 C14,6 16,7 17,9 C18.5,11 18.5,13 17,15 C16,17 14,18 12,18 C10,18 8,17 7,15 C5.5,13 5.5,11 7,9 C8,7 10,6 12,6" 
                        fill="none" stroke="#d4b68a" stroke-width="1.5" />
                  </svg>
                  <input 
                    type="text" 
                    v-model="loginForm.account" 
                    placeholder="请输入账号"
                    @focus="handleInputFocus"
                    @blur="handleInputBlur"
                  >
                  <div class="input-line"></div>
                  <div class="input-line-focus"></div>
                </div>
                <span v-if="loginErrors.account" class="error-text">{{ loginErrors.account }}</span>
              </div>
              <div class="form-group" :class="{ 'has-error': loginErrors.password }">
                <label>
                  <span class="label-text">密码</span>
                  <span class="label-line"></span>
                </label>
                <div class="input-wrapper">
                  <svg class="input-icon" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <rect x="5" y="11" width="14" height="10" rx="1" fill="none" stroke="#d4b68a" stroke-width="1.5"/>
                    <path d="M8,11 L8,8 C8,5.5 9.5,4 12,4 C14.5,4 16,5.5 16,8 L16,11" fill="none" stroke="#d4b68a" stroke-width="1.5"/>
                    <circle cx="12" cy="15" r="1.5" fill="#d4b68a"/>
                  </svg>
                  <input 
                    :type="showPassword ? 'text' : 'password'" 
                    v-model="loginForm.password" 
                    placeholder="请输入密码"
                    @focus="handleInputFocus"
                    @blur="handleInputBlur"
                  >
                  <span class="password-toggle" @click="showPassword = !showPassword">
                    <svg v-if="!showPassword" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                      <path d="M12,5 C7,5 3,8 1.5,12 C3,16 7,19 12,19 C17,19 21,16 22.5,12 C21,8 17,5 12,5 M12,8 C14,8 16,10 16,12 C16,14 14,16 12,16 C10,16 8,14 8,12 C8,10 10,8 12,8" 
                            fill="none" stroke="#d4b68a" stroke-width="1.5" />
                    </svg>
                    <svg v-else viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                      <path d="M12,5 C7,5 3,8 1.5,12 C3,16 7,19 12,19 C17,19 21,16 22.5,12 C21,8 17,5 12,5 M12,8 C14,8 16,10 16,12 C16,14 14,16 12,16 C10,16 8,14 8,12 C8,10 10,8 12,8 M3,3 L21,21" 
                            fill="none" stroke="#d4b68a" stroke-width="1.5" />
                    </svg>
                  </span>
                  <div class="input-line"></div>
                  <div class="input-line-focus"></div>
                </div>
                <span v-if="loginErrors.password" class="error-text">{{ loginErrors.password }}</span>
              </div>
              <div class="form-options">
                <label class="remember-me">
                  <input type="checkbox" v-model="loginForm.remember">
                  <span class="checkmark"></span>
                  <span>记住我</span>
                </label>
                <a href="#" class="forgot-password" @click.prevent="showForgotPassword = true">忘记密码？</a>
              </div>
              <button type="submit" class="btn btn-submit" :disabled="loading">
                <span class="btn-text">{{ loading ? '登录中...' : '登录' }}</span>
                <span class="btn-line"></span>
              </button>
              
              <div class="divider">
                <span class="divider-line"></span>
                <span class="divider-text">其他登录方式</span>
                <span class="divider-line"></span>
              </div>
              <div class="social-icons">
                <div class="social-icon" @click="socialLogin('wechat')">
                  <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path d="M9,14 C9,14.5 8.5,15 8,15 C7.5,15 7,14.5 7,14 C7,13.5 7.5,13 8,13 C8.5,13 9,13.5 9,14 M13,14 C13,14.5 12.5,15 12,15 C11.5,15 11,14.5 11,14 C11,13.5 11.5,13 12,13 C12.5,13 13,13.5 13,14 M17,10.5 C17,10 16.5,9.5 16,9.5 C15.5,9.5 15,10 15,10.5 C15,11 15.5,11.5 16,11.5 C16.5,11.5 17,11 17,10.5" 
                          fill="none" stroke="#d4b68a" stroke-width="1.5" />
                  </svg>
                </div>
                <div class="social-icon" @click="socialLogin('qq')">
                  <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <ellipse cx="12" cy="14" rx="6" ry="7" fill="none" stroke="#d4b68a" stroke-width="1.5"/>
                    <circle cx="9" cy="12" r="1.5" fill="#d4b68a"/>
                    <circle cx="15" cy="12" r="1.5" fill="#d4b68a"/>
                    <path d="M10,16 Q12,18 14,16" fill="none" stroke="#d4b68a" stroke-width="1.5"/>
                  </svg>
                </div>
                <div class="social-icon" @click="socialLogin('weibo')">
                  <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <circle cx="12" cy="12" r="9" fill="none" stroke="#d4b68a" stroke-width="1.5"/>
                    <circle cx="12" cy="10" r="2" fill="none" stroke="#d4b68a" stroke-width="1.5"/>
                    <path d="M8,15 C8,13 10,12 12,12 C14,12 16,13 16,15" fill="none" stroke="#d4b68a" stroke-width="1.5"/>
                  </svg>
                </div>
              </div>
            </form>
            
            <!-- 注册表单 -->
            <form v-else class="form form-register" @submit.prevent="handleRegister">
              <div class="form-group" :class="{ 'has-error': registerErrors.username }">
                <label>
                  <span class="label-text">用户名</span>
                  <span class="label-line"></span>
                </label>
                <div class="input-wrapper">
                  <svg class="input-icon" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path d="M12,4 C9,4 6,5.5 4.5,8 C3,10.5 3,13.5 4.5,16 C6,18.5 9,20 12,20 C15,20 18,18.5 19.5,16 C21,13.5 21,10.5 19.5,8 C18,5.5 15,4 12,4 M12,6 C14,6 16,7 17,9 C18.5,11 18.5,13 17,15 C16,17 14,18 12,18 C10,18 8,17 7,15 C5.5,13 5.5,11 7,9 C8,7 10,6 12,6" 
                          fill="none" stroke="#d4b68a" stroke-width="1.5" />
                  </svg>
                  <input 
                    type="text" 
                    v-model="registerForm.username" 
                    placeholder="请设置用户名"
                    @focus="handleInputFocus"
                    @blur="handleInputBlur"
                  >
                  <div class="input-line"></div>
                  <div class="input-line-focus"></div>
                </div>
                <span v-if="registerErrors.username" class="error-text">{{ registerErrors.username }}</span>
              </div>
              <div class="form-group" :class="{ 'has-error': registerErrors.email }">
                <label>
                  <span class="label-text">邮箱</span>
                  <span class="label-line"></span>
                </label>
                <div class="input-wrapper">
                  <svg class="input-icon" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <rect x="3" y="6" width="18" height="12" rx="1" fill="none" stroke="#d4b68a" stroke-width="1.5"/>
                    <path d="M3,8 L12,13 L21,8" fill="none" stroke="#d4b68a" stroke-width="1.5"/>
                  </svg>
                  <input 
                    type="email" 
                    v-model="registerForm.email" 
                    placeholder="请输入邮箱"
                    @focus="handleInputFocus"
                    @blur="handleInputBlur"
                  >
                  <div class="input-line"></div>
                  <div class="input-line-focus"></div>
                </div>
                <span v-if="registerErrors.email" class="error-text">{{ registerErrors.email }}</span>
              </div>
              <div class="form-group" :class="{ 'has-error': registerErrors.password }">
                <label>
                  <span class="label-text">密码</span>
                  <span class="label-line"></span>
                </label>
                <div class="input-wrapper">
                  <svg class="input-icon" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <rect x="5" y="11" width="14" height="10" rx="1" fill="none" stroke="#d4b68a" stroke-width="1.5"/>
                    <path d="M8,11 L8,8 C8,5.5 9.5,4 12,4 C14.5,4 16,5.5 16,8 L16,11" fill="none" stroke="#d4b68a" stroke-width="1.5"/>
                    <circle cx="12" cy="15" r="1.5" fill="#d4b68a"/>
                  </svg>
                  <input 
                    :type="showRegisterPassword ? 'text' : 'password'" 
                    v-model="registerForm.password" 
                    placeholder="请设置密码"
                    @focus="handleInputFocus"
                    @blur="handleInputBlur"
                  >
                  <span class="password-toggle" @click="showRegisterPassword = !showRegisterPassword">
                    <svg v-if="!showRegisterPassword" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                      <path d="M12,5 C7,5 3,8 1.5,12 C3,16 7,19 12,19 C17,19 21,16 22.5,12 C21,8 17,5 12,5 M12,8 C14,8 16,10 16,12 C16,14 14,16 12,16 C10,16 8,14 8,12 C8,10 10,8 12,8" 
                            fill="none" stroke="#d4b68a" stroke-width="1.5" />
                    </svg>
                    <svg v-else viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                      <path d="M12,5 C7,5 3,8 1.5,12 C3,16 7,19 12,19 C17,19 21,16 22.5,12 C21,8 17,5 12,5 M12,8 C14,8 16,10 16,12 C16,14 14,16 12,16 C10,16 8,14 8,12 C8,10 10,8 12,8 M3,3 L21,21" 
                            fill="none" stroke="#d4b68a" stroke-width="1.5" />
                    </svg>
                  </span>
                  <div class="input-line"></div>
                  <div class="input-line-focus"></div>
                </div>
                <span v-if="registerErrors.password" class="error-text">{{ registerErrors.password }}</span>
              </div>
              <button type="submit" class="btn btn-submit" :disabled="loading">
                <span class="btn-text">{{ loading ? '注册中...' : '注册' }}</span>
                <span class="btn-line"></span>
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
    
    <!-- 忘记密码弹窗 -->
    <div v-if="showForgotPassword" class="modal-overlay" @click.self="showForgotPassword = false">
      <div class="modal">
        <h3>重置密码</h3>
        <p>请输入您的邮箱，我们将发送重置密码链接</p>
        <div class="modal-input-wrapper">
          <input type="email" placeholder="请输入邮箱" class="modal-input" v-model="resetEmail">
          <div class="input-line"></div>
        </div>
        <div class="modal-buttons">
          <button class="btn-secondary" @click="showForgotPassword = false">取消</button>
          <button class="btn-primary" @click="resetPassword" :disabled="!resetEmail">发送</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, onMounted, onUnmounted, nextTick } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '../../stores/user'

export default {
  name: 'LoginView',
  setup() {
    const router = useRouter()
    const userStore = useUserStore()
    const loading = ref(false)
    const error = ref(null)
    
    // 响应式数据
    const activeTab = ref('login')
    const showPassword = ref(false)
    const showRegisterPassword = ref(false)
    const showForgotPassword = ref(false)
    const resetEmail = ref('')
    const errorMessage = ref('')
    const errorShake = ref(false)
    const formError = ref('')
    const contourCanvas = ref(null)
    
    // 表单错误
    const loginErrors = ref({
      account: '',
      password: ''
    })
    const registerErrors = ref({
      username: '',
      email: '',
      password: ''
    })
    
    // 表单数据
    const loginForm = ref({
      account: '',
      password: '',
      remember: false
    })
    
    const registerForm = ref({
      username: '',
      email: '',
      password: ''
    })
    
    // 显示错误提示
    const showError = (message) => {
      formError.value = message
      errorShake.value = true
      setTimeout(() => {
        errorShake.value = false
      }, 500)
      
      // 3秒后自动清除错误
      setTimeout(() => {
        formError.value = ''
      }, 3000)
    }
    
    // 输入框聚焦
    const handleInputFocus = (e) => {
      const wrapper = e.target.closest('.input-wrapper')
      if (wrapper) {
        const focusLine = wrapper.querySelector('.input-line-focus')
        if (focusLine) {
          focusLine.classList.add('focused')
        }
      }
    }
    
    // 输入框失焦
    const handleInputBlur = (e) => {
      const wrapper = e.target.closest('.input-wrapper')
      if (wrapper) {
        const focusLine = wrapper.querySelector('.input-line-focus')
        if (focusLine) {
          focusLine.classList.remove('focused')
        }
      }
    }
    
    // Tab切换
    const switchTab = (tab) => {
      if (activeTab.value === tab) return
      activeTab.value = tab
      // 清除错误
      formError.value = ''
      loginErrors.value = { account: '', password: '' }
      registerErrors.value = { username: '', email: '', password: '' }
    }
    
    // 验证登录表单
    const validateLoginForm = () => {
      let isValid = true
      loginErrors.value = { account: '', password: '' }
      
      if (!loginForm.value.account.trim()) {
        loginErrors.value.account = '请输入账号'
        isValid = false
      }
      
      if (!loginForm.value.password) {
        loginErrors.value.password = '请输入密码'
        isValid = false
      } else if (loginForm.value.password.length < 6) {
        loginErrors.value.password = '密码长度不能少于6位'
        isValid = false
      }
      
      return isValid
    }
    
    // 验证注册表单
    const validateRegisterForm = () => {
      let isValid = true
      registerErrors.value = { username: '', email: '', password: '' }
      
      if (!registerForm.value.username.trim()) {
        registerErrors.value.username = '请输入用户名'
        isValid = false
      } else if (registerForm.value.username.length < 3) {
        registerErrors.value.username = '用户名长度不能少于3位'
        isValid = false
      }
      
      if (!registerForm.value.email.trim()) {
        registerErrors.value.email = '请输入邮箱'
        isValid = false
      } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(registerForm.value.email)) {
        registerErrors.value.email = '请输入有效的邮箱地址'
        isValid = false
      }
      
      if (!registerForm.value.password) {
        registerErrors.value.password = '请输入密码'
        isValid = false
      } else if (registerForm.value.password.length < 6) {
        registerErrors.value.password = '密码长度不能少于6位'
        isValid = false
      }
      
      return isValid
    }
    
    // 登录处理
    const handleLogin = async () => {
      if (!validateLoginForm()) {
        showError('请检查输入信息')
        return
      }
      
      loading.value = true
      try {
        const success = await userStore.login(loginForm.value.account, loginForm.value.password)
        if (success) {
          router.push('/')
        } else {
          showError(userStore.error || '登录失败')
        }
      } catch (err) {
        console.error('登录失败:', err)
        showError('网络错误，请稍后重试')
      } finally {
        loading.value = false
      }
    }
    
    // 注册处理
    const handleRegister = async () => {
      if (!validateRegisterForm()) {
        showError('请检查输入信息')
        return
      }
      
      loading.value = true
      try {
        const result = await userStore.register({
          username: registerForm.value.username,
          email: registerForm.value.email,
          password: registerForm.value.password
        })
        if (result && result.success) {
          showError('注册成功，请登录')
          activeTab.value = 'login'
          registerForm.value.password = ''
        } else {
          showError((result && result.message) || '注册失败')
        }
      } catch (err) {
        console.error('注册失败:', err)
        showError('网络错误，请稍后重试')
      } finally {
        loading.value = false
      }
    }
    
    // 第三方登录
    const socialLogin = (platform) => {
      showError(`${platform} 登录功能即将上线`)
    }
    
    // 重置密码
    const resetPassword = () => {
      if (!resetEmail.value) return
      showError('重置密码链接已发送到您的邮箱')
      showForgotPassword.value = false
      resetEmail.value = ''
    }
    
    // 绘制等高线
    const drawContours = () => {
      const canvas = contourCanvas.value
      if (!canvas) return
      
      const ctx = canvas.getContext('2d')
      const width = window.innerWidth
      const height = window.innerHeight
      
      canvas.width = width
      canvas.height = height
      
      ctx.strokeStyle = '#e5d9c6'
      ctx.lineWidth = 0.5
      ctx.globalAlpha = 0.3
      
      // 绘制等高线
      for (let i = 0; i < 8; i++) {
        ctx.beginPath()
        const offset = i * 80
        for (let x = 0; x < width; x += 10) {
          const y = height * 0.3 + Math.sin((x + offset) * 0.005) * 50 + Math.sin((x + offset) * 0.01) * 30
          if (x === 0) {
            ctx.moveTo(x, y)
          } else {
            ctx.lineTo(x, y)
          }
        }
        ctx.stroke()
      }
    }
    
    onMounted(() => {
      nextTick(() => {
        drawContours()
        window.addEventListener('resize', drawContours)
      })
    })
    
    onUnmounted(() => {
      window.removeEventListener('resize', drawContours)
    })
    
    return {
      activeTab,
      showPassword,
      showRegisterPassword,
      showForgotPassword,
      resetEmail,
      errorMessage,
      errorShake,
      formError,
      loginErrors,
      registerErrors,
      loginForm,
      registerForm,
      loading,
      error,
      contourCanvas,
      switchTab,
      handleInputFocus,
      handleInputBlur,
      handleLogin,
      handleRegister,
      socialLogin,
      resetPassword
    }
  }
}
</script>

<style scoped>
/* 全局样式 */
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

/* 登录页面 */
.login-page {
  position: relative;
  width: 100vw;
  height: 100vh;
  background-color: #fef7e8;
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  overflow: hidden;
}

/* 全屏背景网格线 */
.grid-background {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-image: 
    repeating-linear-gradient(0deg, transparent, transparent 39px, rgba(229, 217, 198, 0.3) 39px, rgba(229, 217, 198, 0.3) 40px),
    repeating-linear-gradient(90deg, transparent, transparent 39px, rgba(229, 217, 198, 0.3) 39px, rgba(229, 217, 198, 0.3) 40px);
  z-index: 0;
  pointer-events: none;
}

/* 等高线画布 */
.contour-canvas {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: 0;
  pointer-events: none;
}

/* 动态波浪线 */
.wave-svg {
  position: absolute;
  bottom: 0;
  left: 0;
  width: 100%;
  height: 150px;
  z-index: 1;
  pointer-events: none;
}

.wave-path {
  stroke-dasharray: 1200;
  stroke-dashoffset: 1200;
  animation: drawWave 8s ease-in-out infinite;
}

.wave-1 {
  animation-delay: 0s;
}

.wave-2 {
  animation-delay: -2s;
}

.wave-3 {
  animation-delay: -4s;
}

@keyframes drawWave {
  0% {
    stroke-dashoffset: 1200;
  }
  50% {
    stroke-dashoffset: 0;
  }
  100% {
    stroke-dashoffset: -1200;
  }
}

/* 背景装饰线条 */
.background-lines {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: 1;
  pointer-events: none;
}

.wave-line {
  position: absolute;
  width: 100%;
  height: 1px;
  background: linear-gradient(90deg, transparent, rgba(212, 182, 138, 0.4), transparent);
  animation: waveMove 15s linear infinite;
}

.line-1 {
  top: 15%;
  animation-delay: 0s;
}

.line-2 {
  top: 45%;
  animation-delay: -5s;
}

.line-3 {
  top: 75%;
  animation-delay: -10s;
}

@keyframes waveMove {
  0% {
    transform: translateX(-100%);
  }
  100% {
    transform: translateX(100%);
  }
}

/* 错误提示 Toast */
.error-toast {
  position: fixed;
  top: 20px;
  left: 50%;
  transform: translateX(-50%);
  background: rgba(255, 255, 255, 0.95);
  border: 1px solid #d9534f;
  border-radius: 8px;
  padding: 12px 24px;
  display: flex;
  align-items: center;
  gap: 8px;
  z-index: 1000;
  box-shadow: 0 4px 12px rgba(217, 83, 79, 0.15);
}

.error-toast.shake {
  animation: shake 0.5s ease-in-out;
}

.error-icon {
  width: 20px;
  height: 20px;
  flex-shrink: 0;
}

.error-toast span {
  color: #d9534f;
  font-size: 14px;
  font-weight: 500;
}

@keyframes shake {
  0%, 100% { transform: translateX(-50%) translateX(0); }
  20% { transform: translateX(-50%) translateX(-10px); }
  40% { transform: translateX(-50%) translateX(10px); }
  60% { transform: translateX(-50%) translateX(-5px); }
  80% { transform: translateX(-50%) translateX(5px); }
}

/* 容器 */
.container {
  position: relative;
  z-index: 2;
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 40px;
}

/* 左侧装饰区 */
.left-section {
  flex: 0 0 35%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
}

.decorations {
  position: relative;
  width: 100%;
  height: 100%;
}

/* 多层山脉 */
.mountains {
  position: absolute;
  bottom: 0;
  left: 0;
  width: 100%;
  height: 60%;
}

.mountains-back {
  stroke-dasharray: 1000;
  stroke-dashoffset: 1000;
  animation: drawPath 4s ease forwards, mountainFloat 12s ease-in-out infinite 4s;
}

.mountains-mid {
  stroke-dasharray: 1000;
  stroke-dashoffset: 1000;
  animation: drawPath 3s ease forwards 0.5s, mountainFloat 10s ease-in-out infinite 3.5s;
}

.mountains-front {
  stroke-dasharray: 1000;
  stroke-dashoffset: 1000;
  animation: drawPath 2s ease forwards 1s, mountainFloat 8s ease-in-out infinite 3s;
}

@keyframes drawPath {
  to {
    stroke-dashoffset: 0;
  }
}

@keyframes mountainFloat {
  0%, 100% {
    transform: translateY(0px);
  }
  50% {
    transform: translateY(-8px);
  }
}

/* 太阳 */
.sun {
  position: absolute;
  top: 15%;
  right: 15%;
  width: 100px;
  height: 100px;
  animation: sunRotate 30s linear infinite;
}

@keyframes sunRotate {
  0% {
    transform: rotate(0deg);
  }
  100% {
    transform: rotate(360deg);
  }
}

/* 飞鸟 */
.bird {
  position: absolute;
  width: 30px;
  height: 18px;
  animation: birdFly 20s linear infinite;
}

.bird-1 {
  top: 25%;
  left: 5%;
  animation-delay: 0s;
}

.bird-2 {
  top: 35%;
  left: 15%;
  animation-delay: -5s;
}

.bird-3 {
  top: 20%;
  left: 25%;
  animation-delay: -10s;
}

.bird-4 {
  top: 40%;
  left: 8%;
  animation-delay: -15s;
}

@keyframes birdFly {
  0% {
    transform: translateX(-100px) translateY(0) rotate(0deg);
    opacity: 0;
  }
  10% {
    opacity: 1;
  }
  90% {
    opacity: 1;
  }
  100% {
    transform: translateX(500px) translateY(-30px) rotate(5deg);
    opacity: 0;
  }
}

/* 右侧表单区 */
.right-section {
  flex: 0 0 50%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
}

/* 卡片 */
.card {
  width: 100%;
  max-width: 420px;
  background-color: rgba(255, 255, 255, 0.9);
  border: 1px solid #e5d9c6;
  border-radius: 24px;
  padding: 40px;
  position: relative;
}

.card.shake-card {
  animation: cardShake 0.5s ease-in-out;
}

@keyframes cardShake {
  0%, 100% { transform: translateX(0); }
  20% { transform: translateX(-10px); }
  40% { transform: translateX(10px); }
  60% { transform: translateX(-5px); }
  80% { transform: translateX(5px); }
}

/* Logo区 */
.logo-section {
  display: flex;
  flex-direction: column;
  align-items: center;
  margin-bottom: 32px;
}

.logo-icon {
  width: 56px;
  height: 56px;
  margin-bottom: 12px;
}

.logo-text {
  font-size: 28px;
  font-weight: 700;
  -webkit-text-stroke: 1px #b87c4f;
  color: transparent;
  position: relative;
  margin-bottom: 8px;
}

.logo-text::before {
  content: '旅行家';
  position: absolute;
  top: 0;
  left: 0;
  -webkit-text-stroke: 1px #4a3b2c;
  color: transparent;
  z-index: -1;
  transform: translate(1.5px, 1.5px);
}

.logo-subtitle {
  font-size: 13px;
  color: #f5f5f5;
  letter-spacing: 2px;
  position: relative;
}

.logo-subtitle::after {
  content: '';
  position: absolute;
  bottom: -4px;
  left: 50%;
  transform: translateX(-50%);
  width: 40px;
  height: 1px;
  background: linear-gradient(90deg, transparent, #d4b68a, transparent);
}

/* 表单错误提示 */
.form-error {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 16px;
  margin-bottom: 20px;
  background: rgba(217, 83, 79, 0.05);
  border: 1px solid rgba(217, 83, 79, 0.3);
  border-radius: 8px;
}

.form-error svg {
  width: 18px;
  height: 18px;
  flex-shrink: 0;
}

.form-error span {
  color: #d9534f;
  font-size: 13px;
  font-weight: 500;
}

/* Tab切换 */
.tabs {
  display: flex;
  margin-bottom: 24px;
  border-bottom: 1px solid #e5d9c6;
  position: relative;
}

.tab {
  flex: 1;
  padding: 14px 0;
  border: none;
  background: none;
  color: #f5f5f5;
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
  position: relative;
  transition: all 0.3s ease;
}

.tab:hover {
  color: #b87c4f;
}

.tab.active {
  color: #b87c4f;
}

.tab.active::after {
  content: '';
  position: absolute;
  bottom: -1px;
  left: 0;
  width: 100%;
  height: 2px;
  background-color: #b87c4f;
  animation: tabSlide 0.3s ease;
}

@keyframes tabSlide {
  from {
    transform: scaleX(0);
  }
  to {
    transform: scaleX(1);
  }
}

.tab-text {
  position: relative;
}

/* 表单 */
.form {
  width: 100%;
}

/* 表单组 */
.form-group {
  margin-bottom: 20px;
}

.form-group.has-error .input-wrapper input {
  color: #d9534f;
}

.form-group.has-error .input-line {
  background-color: #d9534f;
}

.form-group label {
  display: block;
  margin-bottom: 6px;
  position: relative;
}

.label-text {
  color: #f5f5f5;
  font-size: 13px;
  font-weight: 600;
}

.label-line {
  display: block;
  width: 24px;
  height: 1px;
  background-color: #d4b68a;
  margin-top: 2px;
}

.error-text {
  display: block;
  margin-top: 4px;
  color: #d9534f;
  font-size: 12px;
}

/* 输入框 */
.input-wrapper {
  position: relative;
}

.input-icon {
  position: absolute;
  left: 0;
  top: 50%;
  transform: translateY(-50%);
  width: 20px;
  height: 20px;
  z-index: 1;
}

.input-wrapper input {
  width: 100%;
  padding: 12px 12px 12px 36px;
  border: none;
  background: none;
  color: #f5f5f5;
  font-size: 15px;
  transition: all 0.3s ease;
  position: relative;
}

.input-wrapper input:focus {
  outline: none;
}

.input-wrapper input::placeholder {
  color: #e5e5e5;
}

.input-line {
  position: absolute;
  bottom: 0;
  left: 0;
  width: 100%;
  height: 1px;
  background-color: #e5d9c6;
}

.input-line-focus {
  position: absolute;
  bottom: 0;
  left: 50%;
  width: 0;
  height: 2px;
  background-color: #b87c4f;
  transition: all 0.3s ease;
  transform: translateX(-50%);
}

.input-line-focus.focused {
  width: 100%;
}

/* 密码切换 */
.password-toggle {
  position: absolute;
  right: 0;
  top: 50%;
  transform: translateY(-50%);
  width: 20px;
  height: 20px;
  cursor: pointer;
  z-index: 1;
}

/* 表单选项 */
.form-options {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
  font-size: 13px;
}

.remember-me {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  color: #f5f5f5;
}

.remember-me input {
  display: none;
}

.checkmark {
  width: 16px;
  height: 16px;
  border: 1px solid #d4b68a;
  border-radius: 3px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.3s ease;
}

.remember-me input:checked + .checkmark {
  background-color: #b87c4f;
  border-color: #b87c4f;
}

.remember-me input:checked + .checkmark::after {
  content: '';
  width: 4px;
  height: 8px;
  border: solid white;
  border-width: 0 1.5px 1.5px 0;
  transform: rotate(45deg);
}

.forgot-password {
  color: #b87c4f;
  text-decoration: none;
  position: relative;
  font-weight: 500;
}

.forgot-password::after {
  content: '';
  position: absolute;
  bottom: -2px;
  left: 0;
  width: 0;
  height: 1px;
  background-color: #b87c4f;
  transition: width 0.3s ease;
}

.forgot-password:hover::after {
  width: 100%;
}

/* 按钮 */
.btn {
  width: 100%;
  padding: 14px;
  border: 1.5px solid #b87c4f;
  background: none;
  color: #b87c4f;
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  position: relative;
  overflow: hidden;
}

.btn-submit {
  border-radius: 0;
  margin-bottom: 24px;
}

.btn-text {
  position: relative;
  z-index: 1;
}

.btn-line {
  position: absolute;
  bottom: 0;
  right: 0;
  width: 20px;
  height: 20px;
  border-right: 2px solid #b87c4f;
  border-bottom: 2px solid #b87c4f;
  transition: all 0.3s ease;
}

.btn::before {
  content: '';
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  background: repeating-linear-gradient(
    45deg,
    transparent,
    transparent 10px,
    rgba(184, 124, 79, 0.05) 10px,
    rgba(184, 124, 79, 0.05) 20px
  );
  transition: left 0.5s ease;
}

.btn:hover::before {
  left: 0;
}

.btn:hover {
  background-color: rgba(184, 124, 79, 0.08);
  border-width: 2px;
}

.btn:hover .btn-line {
  width: 30px;
  height: 30px;
}

.btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

/* 分隔线 */
.divider {
  display: flex;
  align-items: center;
  margin: 20px 0;
  gap: 12px;
}

.divider-line {
  flex: 1;
  height: 1px;
  background: repeating-linear-gradient(90deg, #e5d9c6, #e5d9c6 4px, transparent 4px, transparent 8px);
}

.divider-text {
  color: #f5f5f5;
  font-size: 12px;
  white-space: nowrap;
}

/* 社交图标 */
.social-icons {
  display: flex;
  justify-content: center;
  gap: 20px;
}

.social-icon {
  width: 44px;
  height: 44px;
  border: 1px solid #d4b68a;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.3s ease;
}

.social-icon:hover {
  border-color: #b87c4f;
  background-color: rgba(184, 124, 79, 0.08);
  transform: translateY(-2px);
}

.social-icon svg {
  width: 22px;
  height: 22px;
}

/* 弹窗 */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: rgba(0, 0, 0, 0.4);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 100;
}

.modal {
  background-color: rgba(255, 255, 255, 0.95);
  border: 1px solid #e5d9c6;
  border-radius: 16px;
  padding: 32px;
  width: 90%;
  max-width: 380px;
}

.modal h3 {
  margin-bottom: 12px;
  color: #4a3b2c;
  font-size: 18px;
  font-weight: 700;
}

.modal p {
  margin-bottom: 20px;
  color: #f5f5f5;
  font-size: 14px;
}

.modal-input-wrapper {
  position: relative;
  margin-bottom: 24px;
}

.modal-input {
  width: 100%;
  padding: 12px 0;
  border: none;
  border-bottom: 1px solid #e5d9c6;
  background: none;
  font-size: 15px;
  color: #4a3b2c;
}

.modal-input:focus {
  outline: none;
  border-bottom-color: #b87c4f;
}

.modal-buttons {
  display: flex;
  gap: 12px;
}

.btn-secondary {
  flex: 1;
  padding: 12px;
  border: 1px solid #e5d9c6;
  background: none;
  color: #4a3b2c;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.btn-secondary:hover {
  border-color: #b87c4f;
  color: #b87c4f;
}

.btn-primary {
  flex: 1;
  padding: 12px;
  border: 1px solid #b87c4f;
  background: none;
  color: #b87c4f;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.btn-primary:hover {
  background-color: rgba(184, 124, 79, 0.08);
}

.btn-primary:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

/* 响应式 */
@media (max-width: 1024px) {
  .container {
    flex-direction: column;
    padding: 20px;
  }
  
  .left-section {
    flex: 0 0 25%;
  }
  
  .right-section {
    flex: 0 0 75%;
  }
  
  .card {
    max-width: 400px;
  }
  
  .mountains {
    height: 50%;
  }
}

@media (max-width: 768px) {
  .left-section {
    display: none;
  }
  
  .right-section {
    flex: 1;
  }
  
  .card {
    width: 100%;
    max-width: 380px;
    padding: 32px;
  }
  
  .grid-background {
    background-image: 
      repeating-linear-gradient(0deg, transparent, transparent 29px, rgba(229, 217, 198, 0.2) 29px, rgba(229, 217, 198, 0.2) 30px),
      repeating-linear-gradient(90deg, transparent, transparent 29px, rgba(229, 217, 198, 0.2) 29px, rgba(229, 217, 198, 0.2) 30px);
  }
}

@media (max-width: 480px) {
  .container {
    padding: 16px;
  }
  
  .card {
    padding: 24px;
    border-radius: 20px;
  }
  
  .logo-text {
    font-size: 24px;
  }
  
  .form-group {
    margin-bottom: 16px;
  }
  
  .btn {
    padding: 12px;
  }
}
</style>