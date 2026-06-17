<template>
  <div class="security-view">
    <div class="line-card">
      <div class="corner-decoration top-left"></div>
      <div class="corner-decoration top-right"></div>
      <div class="corner-decoration bottom-left"></div>
      <div class="corner-decoration bottom-right"></div>
      
      <h2 class="section-title">
        <span class="title-line"></span>
        账户安全
        <span class="title-line"></span>
      </h2>
      
      <div class="security-content">
        <div class="security-level">
          <h3 class="level-title">安全等级</h3>
          <div class="level-indicator">
            <div class="level-bar">
              <div class="level-progress" :style="{ width: securityLevel.percent + '%' }"></div>
            </div>
            <span class="level-text" :style="{ color: securityLevel.color }">{{ securityLevel.text }}</span>
          </div>
        </div>
        
        <div class="security-items">
          <div class="security-item">
            <div class="item-icon">🔑</div>
            <div class="item-info">
              <h4>修改密码</h4>
              <p>定期修改密码，提高账户安全性</p>
            </div>
            <button class="grid-btn action-btn" @click="showChangePasswordModal = true">
              <span class="btn-text">修改</span>
            </button>
          </div>
          
          <div class="security-item">
            <div class="item-icon">📱</div>
            <div class="item-info">
              <h4>绑定手机</h4>
              <p>{{ maskedPhone }}</p>
            </div>
            <button class="grid-btn action-btn" @click="openBindPhoneModal">
              <span class="btn-text">{{ userStore.phone ? '修改' : '绑定' }}</span>
            </button>
          </div>
          
          <div class="security-item">
            <div class="item-icon">📧</div>
            <div class="item-info">
              <h4>绑定邮箱</h4>
              <p>{{ maskedEmail }}</p>
            </div>
            <button class="grid-btn action-btn" @click="openBindEmailModal">
              <span class="btn-text">{{ userStore.email ? '修改' : '绑定' }}</span>
            </button>
          </div>
          
          <div class="security-item">
            <div class="item-icon">💻</div>
            <div class="item-info">
              <h4>登录设备管理</h4>
              <p>查看和管理登录过的设备</p>
            </div>
            <button class="grid-btn action-btn" @click="loadDevices">
              <span class="btn-text">管理</span>
            </button>
          </div>
          
          <div class="security-item">
            <div class="item-icon">📋</div>
            <div class="item-info">
              <h4>登录日志</h4>
              <p>查看最近的登录记录</p>
            </div>
            <button class="grid-btn action-btn" @click="loadLoginLogs">
              <span class="btn-text">查看</span>
            </button>
          </div>
        </div>
      </div>
    </div>
    
    <!-- 修改密码弹窗 -->
    <div v-if="showChangePasswordModal" class="modal-overlay" @click.self="showChangePasswordModal = false">
      <div class="line-modal">
        <div class="corner-decoration top-left"></div>
        <div class="corner-decoration top-right"></div>
        <div class="corner-decoration bottom-left"></div>
        <div class="corner-decoration bottom-right"></div>
        
        <h3>修改密码</h3>
        <div class="modal-form">
          <div class="form-group">
            <label class="form-label">原密码</label>
            <div class="line-input-wrapper">
              <input type="password" v-model="passwordForm.oldPassword" placeholder="请输入原密码" class="line-input" />
              <div class="input-lines"><span class="line-solid"></span><span class="line-dashed"></span><span class="line-dotted"></span></div>
            </div>
          </div>
          <div class="form-group">
            <label class="form-label">新密码</label>
            <div class="line-input-wrapper">
              <input type="password" v-model="passwordForm.newPassword" placeholder="请输入新密码（至少6位）" class="line-input" />
              <div class="input-lines"><span class="line-solid"></span><span class="line-dashed"></span><span class="line-dotted"></span></div>
            </div>
            <div v-if="passwordForm.newPassword" class="password-strength">
              <div class="strength-bar">
                <div class="strength-fill" :style="{ width: passwordStrength.percent + '%', background: passwordStrength.color }"></div>
              </div>
              <span class="strength-text" :style="{ color: passwordStrength.color }">{{ passwordStrength.text }}</span>
            </div>
          </div>
          <div class="form-group">
            <label class="form-label">确认新密码</label>
            <div class="line-input-wrapper">
              <input type="password" v-model="passwordForm.confirmPassword" placeholder="请确认新密码" class="line-input" />
              <div class="input-lines"><span class="line-solid"></span><span class="line-dashed"></span><span class="line-dotted"></span></div>
            </div>
          </div>
        </div>
        <div class="modal-actions">
          <button class="grid-btn cancel-btn" @click="showChangePasswordModal = false"><span class="btn-text">取消</span></button>
          <button class="grid-btn confirm-btn" @click="changePassword" :disabled="isChangingPassword"><span class="btn-text">{{ isChangingPassword ? '修改中...' : '确定' }}</span></button>
        </div>
      </div>
    </div>
    
    <!-- 绑定手机弹窗 -->
    <div v-if="showBindPhoneModal" class="modal-overlay" @click.self="showBindPhoneModal = false">
      <div class="line-modal">
        <div class="corner-decoration top-left"></div>
        <div class="corner-decoration top-right"></div>
        <div class="corner-decoration bottom-left"></div>
        <div class="corner-decoration bottom-right"></div>
        
        <h3>{{ userStore.phone ? '修改手机' : '绑定手机' }}</h3>
        <div class="modal-form">
          <div class="form-group">
            <label class="form-label">手机号</label>
            <div class="line-input-wrapper">
              <input type="tel" v-model="phoneForm.phone" placeholder="请输入手机号" class="line-input" maxlength="11" />
              <div class="input-lines"><span class="line-solid"></span><span class="line-dashed"></span><span class="line-dotted"></span></div>
            </div>
          </div>
          <div class="form-group">
            <label class="form-label">验证码</label>
            <div class="code-input-wrapper">
              <div class="line-input-wrapper code-input">
                <input type="text" v-model="phoneForm.code" placeholder="请输入验证码" class="line-input" maxlength="6" />
                <div class="input-lines"><span class="line-solid"></span><span class="line-dashed"></span><span class="line-dotted"></span></div>
              </div>
              <button class="grid-btn code-btn" @click="sendPhoneCode" :disabled="phoneCountdown > 0">
                <span class="btn-text">{{ phoneCountdown > 0 ? `${phoneCountdown}s` : '获取验证码' }}</span>
              </button>
            </div>
          </div>
        </div>
        <div class="modal-actions">
          <button class="grid-btn cancel-btn" @click="showBindPhoneModal = false"><span class="btn-text">取消</span></button>
          <button class="grid-btn confirm-btn" @click="bindPhone" :disabled="isBindingPhone"><span class="btn-text">{{ isBindingPhone ? '绑定中...' : '确定' }}</span></button>
        </div>
      </div>
    </div>
    
    <!-- 绑定邮箱弹窗 -->
    <div v-if="showBindEmailModal" class="modal-overlay" @click.self="showBindEmailModal = false">
      <div class="line-modal">
        <div class="corner-decoration top-left"></div>
        <div class="corner-decoration top-right"></div>
        <div class="corner-decoration bottom-left"></div>
        <div class="corner-decoration bottom-right"></div>
        
        <h3>{{ userStore.email ? '修改邮箱' : '绑定邮箱' }}</h3>
        <div class="modal-form">
          <div class="form-group">
            <label class="form-label">邮箱地址</label>
            <div class="line-input-wrapper">
              <input type="email" v-model="emailForm.email" placeholder="请输入邮箱地址" class="line-input" />
              <div class="input-lines"><span class="line-solid"></span><span class="line-dashed"></span><span class="line-dotted"></span></div>
            </div>
          </div>
          <div class="form-group">
            <label class="form-label">验证码</label>
            <div class="code-input-wrapper">
              <div class="line-input-wrapper code-input">
                <input type="text" v-model="emailForm.code" placeholder="请输入验证码" class="line-input" maxlength="6" />
                <div class="input-lines"><span class="line-solid"></span><span class="line-dashed"></span><span class="line-dotted"></span></div>
              </div>
              <button class="grid-btn code-btn" @click="sendEmailCode" :disabled="emailCountdown > 0">
                <span class="btn-text">{{ emailCountdown > 0 ? `${emailCountdown}s` : '获取验证码' }}</span>
              </button>
            </div>
          </div>
        </div>
        <div class="modal-actions">
          <button class="grid-btn cancel-btn" @click="showBindEmailModal = false"><span class="btn-text">取消</span></button>
          <button class="grid-btn confirm-btn" @click="bindEmail" :disabled="isBindingEmail"><span class="btn-text">{{ isBindingEmail ? '绑定中...' : '确定' }}</span></button>
        </div>
      </div>
    </div>
    
    <!-- 设备管理弹窗 -->
    <div v-if="showDeviceManager" class="modal-overlay" @click.self="showDeviceManager = false">
      <div class="line-modal device-modal">
        <div class="corner-decoration top-left"></div>
        <div class="corner-decoration top-right"></div>
        <div class="corner-decoration bottom-left"></div>
        <div class="corner-decoration bottom-right"></div>
        
        <h3>登录设备管理</h3>
        <div class="device-list">
          <div v-if="devices.length === 0" class="empty-tip">暂无设备记录</div>
          <div v-for="device in devices" :key="device.id" class="device-item">
            <div class="device-icon">{{ getDeviceIcon(device.deviceName || device.userAgent) }}</div>
            <div class="device-info">
              <h4>{{ device.deviceName || '未知设备' }}</h4>
              <p>IP: {{ device.lastLoginIp || device.ipAddress || '-' }}</p>
              <p>{{ formatTime(device.lastLoginTime || device.loginTime) }}</p>
            </div>
            <div class="device-status" :class="{ current: device.current }">
              {{ device.current ? '当前设备' : '其他设备' }}
            </div>
            <button v-if="!device.current" class="grid-btn kick-btn" @click="kickDevice(device.id)">
              <span class="btn-text">踢出</span>
            </button>
          </div>
        </div>
        <div class="modal-actions">
          <button class="grid-btn confirm-btn" @click="showDeviceManager = false"><span class="btn-text">关闭</span></button>
        </div>
      </div>
    </div>
    
    <!-- 登录日志弹窗 -->
    <div v-if="showLoginLogs" class="modal-overlay" @click.self="showLoginLogs = false">
      <div class="line-modal log-modal">
        <div class="corner-decoration top-left"></div>
        <div class="corner-decoration top-right"></div>
        <div class="corner-decoration bottom-left"></div>
        <div class="corner-decoration bottom-right"></div>
        
        <h3>登录日志</h3>
        <div class="log-list">
          <div v-if="loginLogs.length === 0" class="empty-tip">暂无登录记录</div>
          <div v-for="log in loginLogs" :key="log.id" class="log-item">
            <div class="log-status" :class="{ success: log.loginStatus === 1, fail: log.loginStatus === 0 }">
              {{ log.loginStatus === 1 ? '✓' : '✗' }}
            </div>
            <div class="log-info">
              <h4>{{ log.loginStatus === 1 ? '登录成功' : '登录失败' }}</h4>
              <p>IP: {{ log.ipAddress || '-' }}</p>
              <p>{{ formatTime(log.loginTime) }}</p>
              <p v-if="log.errorMessage" class="error-msg">{{ log.errorMessage }}</p>
            </div>
          </div>
        </div>
        <div class="modal-actions">
          <button class="grid-btn confirm-btn" @click="showLoginLogs = false"><span class="btn-text">关闭</span></button>
        </div>
      </div>
    </div>
    
    <div v-if="toast.show" class="line-toast" :class="toast.type">
      <div class="toast-border"></div>
      <span class="toast-text">{{ toast.message }}</span>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useUserStore } from '../../stores/user'
import apiConfigService from '../../services/apiConfig.js'
import router from '../../router/index.js'

const userStore = useUserStore()

const showChangePasswordModal = ref(false)
const showBindPhoneModal = ref(false)
const showBindEmailModal = ref(false)
const showDeviceManager = ref(false)
const showLoginLogs = ref(false)
const isChangingPassword = ref(false)
const isBindingPhone = ref(false)
const isBindingEmail = ref(false)
const devices = ref([])
const loginLogs = ref([])
const phoneCountdown = ref(0)
const emailCountdown = ref(0)

const passwordForm = ref({ oldPassword: '', newPassword: '', confirmPassword: '' })
const phoneForm = ref({ phone: '', code: '' })
const emailForm = ref({ email: '', code: '' })

const toast = ref({ show: false, message: '', type: 'success' })

const showToast = (message, type = 'success') => {
  toast.value = { show: true, message, type }
  setTimeout(() => { toast.value.show = false }, 3000)
}

const getAuthHeaders = () => {
  const headers = { 'Content-Type': 'application/json' }
  if (userStore.token) headers['Authorization'] = `Bearer ${userStore.token}`
  return headers
}

const maskedPhone = computed(() => {
  const p = userStore.phone
  if (!p) return '未绑定'
  if (p.length >= 7) return p.substring(0, 3) + '****' + p.substring(p.length - 4)
  return p
})

const maskedEmail = computed(() => {
  const e = userStore.email
  if (!e) return '未绑定'
  const atIdx = e.indexOf('@')
  if (atIdx > 1) return e.substring(0, 2) + '***' + e.substring(atIdx)
  return e
})

const securityLevel = computed(() => {
  let score = 25
  if (userStore.phone) score += 25
  if (userStore.email) score += 25
  if (userStore.user?.mfaEnabled) score += 25
  if (score <= 25) return { percent: score, text: '低', color: '#e74c3c' }
  if (score <= 50) return { percent: score, text: '中低', color: '#e67e22' }
  if (score <= 75) return { percent: score, text: '中', color: '#f39c12' }
  return { percent: score, text: '高', color: '#27ae60' }
})

const passwordStrength = computed(() => {
  const p = passwordForm.value.newPassword
  if (!p) return { percent: 0, text: '', color: '#999' }
  let score = 0
  if (p.length >= 6) score += 1
  if (p.length >= 10) score += 1
  if (/[A-Z]/.test(p) && /[a-z]/.test(p)) score += 1
  if (/\d/.test(p)) score += 1
  if (/[^A-Za-z0-9]/.test(p)) score += 1
  if (score <= 2) return { percent: 33, text: '弱', color: '#e74c3c' }
  if (score <= 3) return { percent: 66, text: '中', color: '#f39c12' }
  return { percent: 100, text: '强', color: '#27ae60' }
})

const formatTime = (time) => {
  if (!time) return '-'
  const d = new Date(time)
  return d.toLocaleString('zh-CN')
}

const getDeviceIcon = (name) => {
  if (!name) return '💻'
  const n = name.toLowerCase()
  if (n.includes('iphone') || n.includes('android')) return '📱'
  if (n.includes('ipad') || n.includes('tablet')) return '📱'
  if (n.includes('mac') || n.includes('windows') || n.includes('linux')) return '💻'
  return '💻'
}

const changePassword = async () => {
  if (!passwordForm.value.oldPassword) { showToast('请输入原密码', 'error'); return }
  if (!passwordForm.value.newPassword) { showToast('请输入新密码', 'error'); return }
  if (passwordForm.value.newPassword.length < 6) { showToast('新密码至少6位', 'error'); return }
  if (passwordForm.value.newPassword !== passwordForm.value.confirmPassword) { showToast('两次输入的密码不一致', 'error'); return }
  
  isChangingPassword.value = true
  try {
    const success = await userStore.updatePassword(passwordForm.value.oldPassword, passwordForm.value.newPassword)
    if (success) {
      showToast('密码修改成功，请重新登录')
      showChangePasswordModal.value = false
      passwordForm.value = { oldPassword: '', newPassword: '', confirmPassword: '' }
      setTimeout(() => {
        userStore.logout()
        router.push('/login')
      }, 2000)
    } else {
      showToast(userStore.error || '修改失败', 'error')
    }
  } catch (error) {
    showToast('修改失败', 'error')
  } finally {
    isChangingPassword.value = false
  }
}

const openBindPhoneModal = () => {
  phoneForm.value = { phone: '', code: '' }
  showBindPhoneModal.value = true
}

const openBindEmailModal = () => {
  emailForm.value = { email: '', code: '' }
  showBindEmailModal.value = true
}

const startCountdown = (type) => {
  let seconds = 60
  if (type === 'phone') {
    phoneCountdown.value = seconds
    const timer = setInterval(() => {
      seconds--
      phoneCountdown.value = seconds
      if (seconds <= 0) clearInterval(timer)
    }, 1000)
  } else {
    emailCountdown.value = seconds
    const timer = setInterval(() => {
      seconds--
      emailCountdown.value = seconds
      if (seconds <= 0) clearInterval(timer)
    }, 1000)
  }
}

const sendPhoneCode = async () => {
  if (!phoneForm.value.phone || !/^1\d{10}$/.test(phoneForm.value.phone)) {
    showToast('请输入正确的手机号', 'error'); return
  }
  try {
    const res = await fetch(`${apiConfigService.getApiBaseUrl()}/auth/send-code`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ phone: phoneForm.value.phone, type: 'bind' })
    })
    const data = await res.json()
    if (data.success) {
      showToast('验证码已发送')
      startCountdown('phone')
    } else {
      showToast(data.message || '发送失败', 'error')
    }
  } catch (e) {
    showToast('发送验证码失败', 'error')
  }
}

const sendEmailCode = async () => {
  if (!emailForm.value.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailForm.value.email)) {
    showToast('请输入正确的邮箱地址', 'error'); return
  }
  try {
    const res = await fetch(`${apiConfigService.getApiBaseUrl()}/auth/send-code`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: emailForm.value.email, type: 'bind' })
    })
    const data = await res.json()
    if (data.success) {
      showToast('验证码已发送')
      startCountdown('email')
    } else {
      showToast(data.message || '发送失败', 'error')
    }
  } catch (e) {
    showToast('发送验证码失败', 'error')
  }
}

const bindPhone = async () => {
  if (!phoneForm.value.phone) { showToast('请输入手机号', 'error'); return }
  if (!phoneForm.value.code) { showToast('请输入验证码', 'error'); return }
  
  isBindingPhone.value = true
  try {
    const res = await fetch(`${apiConfigService.getApiBaseUrl()}/auth/bind-phone`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ phone: phoneForm.value.phone, code: phoneForm.value.code })
    })
    const data = await res.json()
    if (data.success) {
      showToast('手机绑定成功')
      if (userStore.user) {
        userStore.user.phone = phoneForm.value.phone
        localStorage.setItem('user', JSON.stringify(userStore.user))
      }
      showBindPhoneModal.value = false
    } else {
      showToast(data.message || '绑定失败', 'error')
    }
  } catch (e) {
    showToast('绑定失败', 'error')
  } finally {
    isBindingPhone.value = false
  }
}

const bindEmail = async () => {
  if (!emailForm.value.email) { showToast('请输入邮箱', 'error'); return }
  if (!emailForm.value.code) { showToast('请输入验证码', 'error'); return }
  
  isBindingEmail.value = true
  try {
    const res = await fetch(`${apiConfigService.getApiBaseUrl()}/auth/bind-email`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ email: emailForm.value.email, code: emailForm.value.code })
    })
    const data = await res.json()
    if (data.success) {
      showToast('邮箱绑定成功')
      if (userStore.user) {
        userStore.user.email = emailForm.value.email
        localStorage.setItem('user', JSON.stringify(userStore.user))
      }
      showBindEmailModal.value = false
    } else {
      showToast(data.message || '绑定失败', 'error')
    }
  } catch (e) {
    showToast('绑定失败', 'error')
  } finally {
    isBindingEmail.value = false
  }
}

const loadDevices = async () => {
  showDeviceManager.value = true
  try {
    const res = await fetch(`${apiConfigService.getApiBaseUrl()}/auth/devices`, {
      headers: getAuthHeaders()
    })
    const data = await res.json()
    if (data.success) {
      devices.value = data.data || []
    }
  } catch (e) {
    console.warn('获取设备列表失败:', e)
  }
}

const kickDevice = async (deviceId) => {
  try {
    const res = await fetch(`${apiConfigService.getApiBaseUrl()}/auth/devices/${deviceId}`, {
      method: 'DELETE',
      headers: getAuthHeaders()
    })
    const data = await res.json()
    if (data.success) {
      showToast('已踢出设备')
      devices.value = devices.value.filter(d => d.id !== deviceId)
    } else {
      showToast(data.message || '操作失败', 'error')
    }
  } catch (e) {
    showToast('操作失败', 'error')
  }
}

const loadLoginLogs = async () => {
  showLoginLogs.value = true
  try {
    const res = await fetch(`${apiConfigService.getApiBaseUrl()}/auth/login-logs`, {
      headers: getAuthHeaders()
    })
    const data = await res.json()
    if (data.success) {
      loginLogs.value = data.data || []
    }
  } catch (e) {
    console.warn('获取登录日志失败:', e)
  }
}

onMounted(async () => {
  if (userStore.user && userStore.user.id) {
    try {
      await userStore.fetchUserProfile()
    } catch (e) {
      console.warn('获取用户信息失败:', e)
    }
  }
})
</script>

<style scoped>
:root {
  --line-primary: #e67e22;
  --line-hover: #d35400;
  --line-light: #f39c12;
  --text-dark: #333;
  --text-mid: #666;
  --text-light: #999;
  --bg-body: #fef7e8;
}

.security-view { color: var(--text-dark); }

.line-card {
  position: relative;
  background: transparent;
  border: 1.5px solid var(--line-primary);
  border-radius: 16px;
  padding: 32px;
  margin-bottom: 32px;
}

.line-card::before {
  content: '';
  position: absolute;
  top: 6px; left: 6px; right: 6px; bottom: 6px;
  border: 1px dashed var(--line-light);
  border-radius: 12px;
  pointer-events: none;
}

.line-card::after {
  content: '';
  position: absolute;
  top: 10px; left: 10px; right: 10px; bottom: 10px;
  border: 1px dotted var(--line-primary);
  border-radius: 10px;
  pointer-events: none;
}

.corner-decoration {
  position: absolute;
  width: 20px; height: 20px;
  border-color: var(--line-primary);
  border-style: solid;
  border-width: 0;
  z-index: 1;
}

.corner-decoration.top-left { top: -1px; left: -1px; border-top-width: 2px; border-left-width: 2px; border-radius: 16px 0 0 0; }
.corner-decoration.top-right { top: -1px; right: -1px; border-top-width: 2px; border-right-width: 2px; border-radius: 0 16px 0 0; }
.corner-decoration.bottom-left { bottom: -1px; left: -1px; border-bottom-width: 2px; border-left-width: 2px; border-radius: 0 0 0 16px; }
.corner-decoration.bottom-right { bottom: -1px; right: -1px; border-bottom-width: 2px; border-right-width: 2px; border-radius: 0 0 16px 0; }

.section-title {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 16px;
  font-size: 24px;
  font-weight: 600;
  color: var(--text-dark);
  margin-bottom: 32px;
}

.title-line {
  flex: 1;
  height: 1px;
  background: repeating-linear-gradient(90deg, var(--line-primary), var(--line-primary) 8px, transparent 8px, transparent 16px);
  max-width: 100px;
}

.security-content { max-width: 800px; margin: 0 auto; }

.security-level { margin-bottom: 40px; }
.level-title { font-size: 18px; font-weight: 600; color: var(--text-dark); margin-bottom: 16px; }
.level-indicator { display: flex; align-items: center; gap: 16px; }
.level-bar { flex: 1; height: 8px; background: rgba(230, 126, 34, 0.2); border-radius: 4px; overflow: hidden; }
.level-progress { height: 100%; background: linear-gradient(90deg, var(--line-primary), var(--line-hover)); border-radius: 4px; transition: width 0.3s ease; }
.level-text { font-size: 16px; font-weight: 600; min-width: 40px; }

.security-items { display: flex; flex-direction: column; gap: 24px; }

.security-item {
  display: flex;
  align-items: center;
  gap: 20px;
  padding: 24px;
  background: transparent;
  border: 1px solid var(--line-primary);
  border-radius: 12px;
  transition: all 0.3s ease;
}

.security-item:hover {
  border-color: var(--line-hover);
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(230, 126, 34, 0.1);
}

.item-icon {
  font-size: 32px;
  width: 60px; height: 60px;
  display: flex; align-items: center; justify-content: center;
  background: rgba(230, 126, 34, 0.1);
  border-radius: 12px;
  flex-shrink: 0;
}

.item-info { flex: 1; }
.item-info h4 { font-size: 16px; font-weight: 600; color: var(--text-dark); margin-bottom: 8px; }
.item-info p { font-size: 14px; color: var(--text-mid); margin: 0; }

.grid-btn {
  position: relative;
  padding: 10px 24px;
  font-size: 14px;
  font-weight: 500;
  color: var(--line-primary);
  background:
    repeating-linear-gradient(45deg, transparent, transparent 4px, rgba(230, 126, 34, 0.1) 4px, rgba(230, 126, 34, 0.1) 8px),
    repeating-linear-gradient(-45deg, transparent, transparent 4px, rgba(230, 126, 34, 0.05) 4px, rgba(230, 126, 34, 0.05) 8px);
  border: 1.5px solid var(--line-primary);
  cursor: pointer;
  transition: all 0.3s ease;
  overflow: hidden;
  white-space: nowrap;
}

.grid-btn::before {
  content: '';
  position: absolute;
  top: 0; left: 0; right: 0; bottom: 0;
  border: 1px dashed var(--line-light);
  margin: 2px;
  pointer-events: none;
}

.grid-btn:hover {
  background:
    repeating-linear-gradient(45deg, transparent, transparent 3px, rgba(230, 126, 34, 0.2) 3px, rgba(230, 126, 34, 0.2) 6px),
    repeating-linear-gradient(-45deg, transparent, transparent 3px, rgba(230, 126, 34, 0.1) 3px, rgba(230, 126, 34, 0.1) 6px);
  transform: rotate(1deg);
}

.grid-btn:disabled { opacity: 0.6; cursor: not-allowed; }
.btn-text { position: relative; z-index: 1; }

.modal-overlay {
  position: fixed;
  top: 0; left: 0; right: 0; bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.line-modal {
  position: relative;
  background: var(--bg-body);
  border: 1.5px solid var(--line-primary);
  border-radius: 16px;
  padding: 32px;
  width: 90%;
  max-width: 400px;
  max-height: 80vh;
  overflow-y: auto;
}

.line-modal::before {
  content: '';
  position: absolute;
  top: 6px; left: 6px; right: 6px; bottom: 6px;
  border: 1px dashed var(--line-light);
  border-radius: 12px;
  pointer-events: none;
}

.line-modal h3 { text-align: center; font-size: 20px; color: var(--text-dark); margin-bottom: 24px; }
.modal-form { margin-bottom: 24px; }
.form-group { margin-bottom: 20px; }
.form-label { display: block; font-size: 14px; font-weight: 500; color: var(--text-dark); margin-bottom: 10px; }

.line-input-wrapper { position: relative; }
.line-input {
  width: 100%;
  padding: 12px 0;
  font-size: 15px;
  color: var(--text-dark);
  background: transparent;
  border: none;
  outline: none;
  box-sizing: border-box;
}

.line-input::placeholder { color: var(--text-light); }

.input-lines {
  position: absolute;
  bottom: 0; left: 0; right: 0;
  height: 3px;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.line-solid { height: 1px; background: var(--line-primary); transition: all 0.3s ease; }
.line-dashed { height: 1px; background: linear-gradient(90deg, var(--line-light) 50%, transparent 50%); background-size: 8px 1px; }
.line-dotted { height: 1px; background: linear-gradient(90deg, var(--line-primary) 30%, transparent 30%); background-size: 4px 1px; }
.line-input-wrapper:focus-within .line-solid { height: 2px; background: var(--line-hover); }

.password-strength { display: flex; align-items: center; gap: 8px; margin-top: 8px; }
.strength-bar { flex: 1; height: 4px; background: rgba(0,0,0,0.1); border-radius: 2px; overflow: hidden; }
.strength-fill { height: 100%; border-radius: 2px; transition: all 0.3s ease; }
.strength-text { font-size: 12px; font-weight: 500; }

.code-input-wrapper { display: flex; gap: 8px; align-items: flex-end; }
.code-input { flex: 1; }
.code-btn { flex-shrink: 0; padding: 8px 12px; font-size: 12px; }

.modal-actions { display: flex; gap: 12px; justify-content: flex-end; }

.confirm-btn {
  color: #fff;
  background:
    repeating-linear-gradient(45deg, var(--line-primary), var(--line-primary) 4px, var(--line-hover) 4px, var(--line-hover) 8px),
    repeating-linear-gradient(-45deg, transparent, transparent 4px, rgba(255, 255, 255, 0.1) 4px, rgba(255, 255, 255, 0.1) 8px);
}

.confirm-btn:hover {
  background:
    repeating-linear-gradient(45deg, var(--line-hover), var(--line-hover) 3px, var(--line-primary) 3px, var(--line-primary) 6px),
    repeating-linear-gradient(-45deg, transparent, transparent 3px, rgba(255, 255, 255, 0.15) 3px, rgba(255, 255, 255, 0.15) 6px);
}

.device-modal, .log-modal { max-width: 500px; }

.device-list, .log-list { margin-bottom: 16px; }

.empty-tip { text-align: center; color: var(--text-light); padding: 24px 0; }

.device-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px;
  border: 1px solid rgba(230, 126, 34, 0.3);
  border-radius: 8px;
  margin-bottom: 8px;
}

.device-icon { font-size: 24px; }
.device-info { flex: 1; }
.device-info h4 { font-size: 14px; font-weight: 600; margin-bottom: 4px; }
.device-info p { font-size: 12px; color: var(--text-mid); margin: 2px 0; }

.device-status {
  font-size: 12px;
  padding: 4px 8px;
  border-radius: 4px;
  background: rgba(230, 126, 34, 0.1);
  color: var(--line-primary);
}

.device-status.current { background: rgba(39, 174, 96, 0.1); color: #27ae60; }

.kick-btn { padding: 6px 12px; font-size: 12px; color: #e74c3c; border-color: #e74c3c; }

.log-item {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 16px;
  border: 1px solid rgba(230, 126, 34, 0.3);
  border-radius: 8px;
  margin-bottom: 8px;
}

.log-status {
  width: 28px; height: 28px;
  border-radius: 50%;
  display: flex; align-items: center; justify-content: center;
  font-size: 14px; font-weight: 600;
  flex-shrink: 0;
}

.log-status.success { background: rgba(39, 174, 96, 0.1); color: #27ae60; }
.log-status.fail { background: rgba(231, 76, 60, 0.1); color: #e74c3c; }

.log-info { flex: 1; }
.log-info h4 { font-size: 14px; font-weight: 600; margin-bottom: 4px; }
.log-info p { font-size: 12px; color: var(--text-mid); margin: 2px 0; }
.error-msg { color: #e74c3c !important; }

.line-toast {
  position: fixed;
  top: 80px;
  left: 50%;
  transform: translateX(-50%);
  padding: 16px 32px;
  background: var(--bg-body);
  border: 1.5px solid var(--line-primary);
  border-radius: 8px;
  z-index: 2000;
  animation: slideDown 0.3s ease;
  box-shadow: 0 4px 16px rgba(0,0,0,0.15);
}

.line-toast.error { border-color: #e74c3c; }

.toast-border {
  position: absolute;
  top: 3px; left: 3px; right: 3px; bottom: 3px;
  border: 1px dashed var(--line-light);
  border-radius: 5px;
  pointer-events: none;
}

.line-toast.error .toast-border { border-color: rgba(231, 76, 60, 0.5); }
.toast-text { font-size: 14px; color: var(--text-dark); }

@keyframes slideDown {
  from { opacity: 0; transform: translateX(-50%) translateY(-20px); }
  to { opacity: 1; transform: translateX(-50%) translateY(0); }
}

@media (max-width: 768px) {
  .line-card { padding: 20px; }
  .security-item { flex-direction: column; align-items: flex-start; gap: 16px; }
  .item-icon { align-self: center; }
  .action-btn { width: 100%; text-align: center; }
  .modal-actions { flex-direction: column; }
  .grid-btn { width: 100%; }
  .code-input-wrapper { flex-direction: column; }
  .code-btn { width: 100%; }
}
</style>
