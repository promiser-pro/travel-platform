<template>
  <div class="register">
    <FixedBackground />
    <div class="register-container">
      <BaseCard padding="40px" class="register-card">
        <h2 class="register-title">注册账号</h2>
        <form @submit.prevent="handleRegister" class="register-form">
          <div class="form-group">
            <label for="username" class="form-label">用户名</label>
            <input 
              type="text" 
              id="username" 
              v-model="form.username" 
              class="form-input" 
              placeholder="请输入用户名（4-20位字母数字下划线）"
              required
              minlength="4"
              maxlength="20"
              @input="checkUsername"
            >
            <div class="form-hint" :class="{ success: usernameValid, error: !usernameValid && form.username }">
              {{ usernameHint }}
            </div>
          </div>
          <div class="form-group">
            <label for="email" class="form-label">邮箱（可选）</label>
            <input 
              type="email" 
              id="email" 
              v-model="form.email" 
              class="form-input" 
              placeholder="请输入邮箱"
              @input="checkEmail"
            >
            <div class="form-hint" :class="{ success: emailValid, error: !emailValid && form.email }">
              {{ emailHint }}
            </div>
          </div>
          <div class="form-group">
            <label for="phone" class="form-label">手机号（可选）</label>
            <input 
              type="tel" 
              id="phone" 
              v-model="form.phone" 
              class="form-input" 
              placeholder="请输入手机号"
              @input="checkPhone"
            >
            <div class="form-hint" :class="{ success: phoneValid, error: !phoneValid && form.phone }">
              {{ phoneHint }}
            </div>
          </div>
          <div class="form-group">
            <label for="password" class="form-label">密码</label>
            <input 
              type="password" 
              id="password" 
              v-model="form.password" 
              class="form-input" 
              placeholder="请输入密码（至少8位，包含字母和数字）"
              required
              minlength="8"
              @input="checkPassword"
            >
            <div class="password-strength">
              <div class="strength-bar">
                <div 
                  class="strength-level" 
                  :class="passwordStrength.level"
                  :style="{ width: passwordStrength.width }"
                ></div>
              </div>
              <div class="strength-text">{{ passwordStrength.text }}</div>
            </div>
          </div>
          <div class="form-group">
            <label for="confirmPassword" class="form-label">确认密码</label>
            <input 
              type="password" 
              id="confirmPassword" 
              v-model="form.confirmPassword" 
              class="form-input" 
              placeholder="请确认密码"
              required
              minlength="8"
              @input="checkConfirmPassword"
            >
            <div class="form-hint" :class="{ success: confirmPasswordValid, error: !confirmPasswordValid && form.confirmPassword }">
              {{ confirmPasswordHint }}
            </div>
          </div>
          <div class="form-group">
            <label class="form-label">旅行偏好（最多选3个）</label>
            <div class="preference-tags">
              <div 
                v-for="preference in preferences" 
                :key="preference.value"
                :class="['preference-tag', { selected: selectedPreferences.includes(preference.value) }]"
                @click="togglePreference(preference.value)"
              >
                {{ preference.label }}
              </div>
            </div>
          </div>
          <button type="submit" class="register-btn" :disabled="loading || !isFormValid">
            {{ loading ? '注册中...' : '注册' }}
          </button>
          <div class="register-links">
            <a href="/login" class="login-link">已有账号？去登录</a>
          </div>
        </form>
      </BaseCard>
    </div>
  </div>
</template>

<script>
import FixedBackground from '../../components/FixedBackground.vue'
import BaseCard from '../../components/common/BaseCard.vue'
import { useUserStore } from '../../stores/user'
import { ref, computed, watch } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'

export default {
  name: 'RegisterView',
  components: {
    FixedBackground,
    BaseCard
  },
  setup() {
    const router = useRouter()
    const userStore = useUserStore()
    const loading = ref(false)
    const error = ref(null)
    
    // 表单数据
    const form = ref({
      username: '',
      email: '',
      phone: '',
      password: '',
      confirmPassword: ''
    })
    
    // 验证状态
    const usernameValid = ref(false)
    const emailValid = ref(false)
    const phoneValid = ref(false)
    const passwordValid = ref(false)
    const confirmPasswordValid = ref(false)
    
    // 提示信息
    const usernameHint = ref('')
    const emailHint = ref('')
    const phoneHint = ref('')
    const confirmPasswordHint = ref('')
    
    // 密码强度
    const passwordStrength = ref({
      level: 'weak',
      width: '33%',
      text: '弱'
    })
    
    // 旅行偏好
    const preferences = ref([
      { value: 'nature', label: '自然' },
      { value: 'culture', label: '文化' },
      { value: 'adventure', label: '冒险' },
      { value: 'food', label: '美食' },
      { value: 'shopping', label: '购物' }
    ])
    
    const selectedPreferences = ref([])
    
    // 防抖函数
    const debounce = (func, delay) => {
      let timeoutId
      return (...args) => {
        clearTimeout(timeoutId)
        timeoutId = setTimeout(() => func.apply(null, args), delay)
      }
    }
    
    // 用户名验证
    const checkUsername = debounce(() => {
      const username = form.value.username
      if (!username) {
        usernameValid.value = false
        usernameHint.value = ''
        return
      }
      
      const usernameRegex = /^[a-zA-Z0-9_]{4,20}$/
      if (!usernameRegex.test(username)) {
        usernameValid.value = false
        usernameHint.value = '用户名必须是4-20位字母数字下划线'
        return
      }
      
      // 模拟异步验证用户名唯一性
      setTimeout(() => {
        usernameValid.value = true
        usernameHint.value = '用户名可用'
      }, 500)
    }, 300)
    
    // 邮箱验证
    const checkEmail = debounce(() => {
      const email = form.value.email
      if (!email) {
        emailValid.value = true
        emailHint.value = ''
        return
      }
      
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
      if (!emailRegex.test(email)) {
        emailValid.value = false
        emailHint.value = '邮箱格式不正确'
        return
      }
      
      // 模拟异步验证邮箱唯一性
      setTimeout(() => {
        emailValid.value = true
        emailHint.value = '邮箱可用'
      }, 500)
    }, 300)
    
    // 手机号验证
    const checkPhone = debounce(() => {
      const phone = form.value.phone
      if (!phone) {
        phoneValid.value = true
        phoneHint.value = ''
        return
      }
      
      const phoneRegex = /^1[3-9]\d{9}$/
      if (!phoneRegex.test(phone)) {
        phoneValid.value = false
        phoneHint.value = '手机号格式不正确'
        return
      }
      
      // 模拟异步验证手机号唯一性
      setTimeout(() => {
        phoneValid.value = true
        phoneHint.value = '手机号可用'
      }, 500)
    }, 300)
    
    // 密码强度检测
    const checkPassword = () => {
      const password = form.value.password
      if (!password) {
        passwordValid.value = false
        passwordStrength.value = {
          level: 'weak',
          width: '33%',
          text: '弱'
        }
        return
      }
      
      let strength = 0
      if (password.length >= 8) strength++
      if (/[a-zA-Z]/.test(password)) strength++
      if (/[0-9]/.test(password)) strength++
      if (/[^a-zA-Z0-9]/.test(password)) strength++
      
      switch (strength) {
        case 0:
        case 1:
          passwordStrength.value = {
            level: 'weak',
            width: '33%',
            text: '弱'
          }
          passwordValid.value = false
          break
        case 2:
          passwordStrength.value = {
            level: 'medium',
            width: '66%',
            text: '中'
          }
          passwordValid.value = true
          break
        case 3:
        case 4:
          passwordStrength.value = {
            level: 'strong',
            width: '100%',
            text: '强'
          }
          passwordValid.value = true
          break
      }
    }
    
    // 确认密码验证
    const checkConfirmPassword = () => {
      const confirmPassword = form.value.confirmPassword
      if (!confirmPassword) {
        confirmPasswordValid.value = false
        confirmPasswordHint.value = ''
        return
      }
      
      if (confirmPassword !== form.value.password) {
        confirmPasswordValid.value = false
        confirmPasswordHint.value = '两次输入的密码不一致'
        return
      }
      
      confirmPasswordValid.value = true
      confirmPasswordHint.value = '密码一致'
    }
    
    // 切换旅行偏好
    const togglePreference = (value) => {
      const index = selectedPreferences.value.indexOf(value)
      if (index > -1) {
        selectedPreferences.value.splice(index, 1)
      } else {
        if (selectedPreferences.value.length < 3) {
          selectedPreferences.value.push(value)
        }
      }
    }
    
    // 表单是否有效
    const isFormValid = computed(() => {
      return (
        usernameValid.value &&
        emailValid.value &&
        phoneValid.value &&
        passwordValid.value &&
        confirmPasswordValid.value &&
        form.value.username &&
        form.value.password &&
        form.value.confirmPassword
      )
    })

    const handleRegister = async () => {
      if (!isFormValid.value) {
        return
      }

      loading.value = true
      try {
        // 调用后端注册接口
        const response = await fetch('/api/auth/register', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            username: form.value.username,
            password: form.value.password,
            confirmPassword: form.value.confirmPassword,
            email: form.value.email,
            phone: form.value.phone
          })
        })
        
        const data = await response.json()
        if (data.success) {
          // 注册成功，自动登录
          if (data.data) {
            // 保存 token 和用户信息
            userStore.token = data.data.accessToken
            localStorage.setItem('accessToken', data.data.accessToken)
            userStore.user = data.data.user
            localStorage.setItem('user', JSON.stringify(data.data.user))
            // 跳转到首页
            ElMessage.success('注册成功，已自动登录')
            router.push('/')
          } else {
            // 如果没有返回数据，跳转到登录页
            router.push('/login')
          }
        } else {
          // 注册失败，显示错误信息
          const { message } = data
          ElMessage.error(message || '注册失败')
        }
      } catch (err) {
        console.error('注册失败:', err)
        ElMessage.error('网络错误，请稍后重试')
      } finally {
        loading.value = false
      }
    }

    return {
      form,
      loading,
      error,
      usernameValid,
      emailValid,
      phoneValid,
      passwordValid,
      confirmPasswordValid,
      usernameHint,
      emailHint,
      phoneHint,
      confirmPasswordHint,
      passwordStrength,
      preferences,
      selectedPreferences,
      isFormValid,
      checkUsername,
      checkEmail,
      checkPhone,
      checkPassword,
      checkConfirmPassword,
      togglePreference,
      handleRegister
    }
  }
}
</script>

<style scoped>
.register {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  overflow-x: hidden;
  padding: 20px;
}

.register-container {
  position: relative;
  z-index: 1;
  width: 100%;
  max-width: 450px;
}

.register-card {
  text-align: center;
}

.register-title {
  font-size: 2rem;
  color: white;
  margin-bottom: 30px;
  font-weight: 600;
}

.register-form {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.form-group {
  text-align: left;
}

.form-label {
  display: block;
  color: rgba(255, 255, 255, 0.9);
  margin-bottom: 8px;
  font-size: 14px;
  font-weight: 500;
}

.form-input {
  width: 100%;
  padding: 12px 16px;
  border: 1px solid rgba(255, 200, 150, 0.3);
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.1);
  color: white;
  font-size: 16px;
  backdrop-filter: blur(10px);
  transition: all 0.3s ease;
}

.form-input:focus {
  outline: none;
  border-color: #f59e0b;
  box-shadow: 0 0 0 0.2rem rgba(245, 158, 11, 0.25);
}

.form-input::placeholder {
  color: rgba(255, 255, 255, 0.6);
}

/* 表单提示 */
.form-hint {
  font-size: 12px;
  margin-top: 5px;
  transition: all 0.3s ease;
}

.form-hint.success {
  color: #10b981;
}

.form-hint.error {
  color: #ef4444;
}

/* 密码强度 */
.password-strength {
  margin-top: 10px;
}

.strength-bar {
  width: 100%;
  height: 8px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 4px;
  overflow: hidden;
  margin-bottom: 5px;
}

.strength-level {
  height: 100%;
  transition: all 0.3s ease;
  border-radius: 4px;
}

.strength-level.weak {
  background: #ef4444;
}

.strength-level.medium {
  background: #f59e0b;
}

.strength-level.strong {
  background: #10b981;
}

.strength-text {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.7);
  text-align: right;
}

/* 旅行偏好 */
.preference-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 10px;
}

.preference-tag {
  padding: 8px 16px;
  border: 1px solid rgba(255, 200, 150, 0.3);
  border-radius: 20px;
  background: rgba(255, 255, 255, 0.1);
  color: rgba(255, 255, 255, 0.8);
  font-size: 14px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.preference-tag:hover {
  background: rgba(245, 158, 11, 0.2);
  transform: translateY(-2px);
}

.preference-tag.selected {
  background: linear-gradient(135deg, #f59e0b, #f97316);
  color: white;
  border-color: #f59e0b;
}

.register-btn {
  padding: 14px;
  background: linear-gradient(135deg, #f59e0b, #f97316);
  border: none;
  border-radius: 12px;
  color: white;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  margin-top: 10px;
}

.register-btn:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(245, 158, 11, 0.3);
}

.register-btn:disabled {
  opacity: 0.7;
  cursor: not-allowed;
  transform: none;
  box-shadow: none;
}

.register-links {
  margin-top: 20px;
  text-align: center;
}

.login-link {
  color: #f59e0b;
  text-decoration: none;
  font-size: 14px;
  transition: color 0.3s ease;
}

.login-link:hover {
  color: #f97316;
  text-decoration: underline;
}

@media (max-width: 768px) {
  .register-container {
    max-width: 90%;
  }
  
  .register-card {
    padding: 30px 20px;
  }
  
  .register-title {
    font-size: 1.5rem;
  }
  
  .preference-tags {
    justify-content: center;
  }
}
</style>