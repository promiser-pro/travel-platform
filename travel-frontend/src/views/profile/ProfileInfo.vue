<template>
  <div class="content-section">
    <div class="profile-card">
      <!-- 四角装饰线 -->
      <div class="corner top-left"></div>
      <div class="corner top-right"></div>
      <div class="corner bottom-left"></div>
      <div class="corner bottom-right"></div>

      <div class="card-header">
        <h2 class="card-title">个人资料</h2>
        <button 
          class="save-btn" 
          :disabled="isUpdatingProfile"
          @click="updateProfile"
        >
          {{ isUpdatingProfile ? '保存中...' : '保存修改' }}
        </button>
      </div>

      <div class="profile-form">
        <!-- 头像行 -->
        <div class="form-row avatar-row">
          <div class="avatar-wrapper">
            <div class="avatar-circle">
              <img 
                v-if="userStore.user?.avatar" 
                :src="userStore.user.avatar" 
                :alt="userStore.user.username || '用户头像'" 
                class="avatar-img"
                @error="handleAvatarError"
              >
              <div v-else class="avatar-placeholder">
                <span>{{ userInitials }}</span>
              </div>
              <div class="avatar-overlay" @click="triggerFileInput">更换</div>
            </div>
            <div class="avatar-hint">支持JPG/PNG，≤5MB</div>
            <input 
              type="file" 
              ref="fileInput" 
              class="file-input" 
              accept="image/jpeg, image/png" 
              @change="handleAvatarUpload"
            >
          </div>
        </div>

        <!-- 昵称 -->
        <div class="form-row">
          <label class="form-label">昵称</label>
          <div class="input-wrapper">
            <input 
              type="text" 
              v-model="profileForm.username" 
              class="line-input" 
              placeholder="请输入昵称"
              @input="debounceCheckUsername"
            >
            <div class="double-line"></div>
            <div v-if="profileErrors.username" class="error-message">{{ profileErrors.username }}</div>
            <div v-else-if="usernameCheckStatus === 'available'" class="form-success">用户名可用</div>
            <div v-else-if="usernameCheckStatus === 'taken'" class="error-message">用户名已被占用</div>
            <div v-else-if="usernameCheckStatus === 'checking'" class="form-message">检查中...</div>
          </div>
        </div>

        <!-- 性别 -->
        <div class="form-row">
          <label class="form-label">性别</label>
          <div class="gender-group">
            <button 
              class="gender-btn" 
              :class="{ active: profileForm.gender === 'male' }"
              @click="profileForm.gender = 'male'"
            >
              男
            </button>
            <button 
              class="gender-btn" 
              :class="{ active: profileForm.gender === 'female' }"
              @click="profileForm.gender = 'female'"
            >
              女
            </button>
            <button 
              class="gender-btn" 
              :class="{ active: profileForm.gender === 'other' }"
              @click="profileForm.gender = 'other'"
            >
              保密
            </button>
          </div>
        </div>

        <!-- 生日 -->
        <div class="form-row">
          <label class="form-label">生日</label>
          <div class="input-wrapper">
            <input 
              type="date" 
              v-model="profileForm.birthday" 
              class="line-input"
            >
            <div class="double-line"></div>
          </div>
        </div>

        <!-- 地区（省市区） -->
        <div class="form-row">
          <label class="form-label">地区</label>
          <div class="region-group">
            <select v-model="profileForm.province" class="region-select">
              <option value="">请选择省份</option>
              <option value="北京市">北京市</option>
              <option value="上海市">上海市</option>
              <option value="广东省">广东省</option>
            </select>
            <select v-model="profileForm.city" class="region-select">
              <option value="">请选择城市</option>
              <option v-if="profileForm.province === '北京市'" value="北京市">北京市</option>
              <option v-if="profileForm.province === '上海市'" value="上海市">上海市</option>
              <option v-if="profileForm.province === '广东省'" value="广州市">广州市</option>
              <option v-if="profileForm.province === '广东省'" value="深圳市">深圳市</option>
            </select>
            <select v-model="profileForm.district" class="region-select">
              <option value="">请选择区县</option>
              <option v-if="profileForm.city === '北京市'" value="东城区">东城区</option>
              <option v-if="profileForm.city === '北京市'" value="西城区">西城区</option>
              <option v-if="profileForm.city === '上海市'" value="黄浦区">黄浦区</option>
              <option v-if="profileForm.city === '上海市'" value="徐汇区">徐汇区</option>
            </select>
          </div>
        </div>

        <!-- 个人简介 -->
        <div class="form-row">
          <label class="form-label">简介</label>
          <div class="input-wrapper">
            <textarea 
              v-model="profileForm.bio" 
              class="line-textarea" 
              rows="4" 
              placeholder="介绍一下自己..."
              maxlength="100"
            ></textarea>
            <div class="textarea-border"></div>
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
import { ref, onMounted, computed } from 'vue'
import { useUserStore } from '../../stores/user'

const userStore = useUserStore()

// 响应式数据
const fileInput = ref(null)
const isUploading = ref(false)
const message = ref(null)

// 用户姓名首字母（用于头像占位符）
const userInitials = computed(() => {
  const username = userStore.username
  return username ? username.charAt(0).toUpperCase() : 'U'
})

// 头像加载错误处理
const handleAvatarError = (e) => {
  console.error('头像加载失败:', e.target.src)
  e.target.style.display = 'none'
}

// 个人资料表单
const profileForm = ref({
  username: '',
  gender: '',
  birthday: '',
  province: '',
  city: '',
  district: '',
  bio: ''
})
const profileErrors = ref({})
const isUpdatingProfile = ref(false)
const usernameCheckStatus = ref('') // 'checking', 'available', 'taken'
const debounceTimer = ref(null)

// 方法
const showMessage = (text, type = 'success') => {
  message.value = { text, type }
  setTimeout(() => {
    message.value = null
  }, 3000)
}

const triggerFileInput = () => {
  fileInput.value.click()
}

const handleAvatarUpload = async (event) => {
  const file = event.target.files[0]
  if (!file) return
  
  // 验证文件类型和大小
  if (!file.type.match('image/jpeg') && !file.type.match('image/png')) {
    showMessage('只支持JPG和PNG格式的图片', 'error')
    return
  }
  
  if (file.size > 5 * 1024 * 1024) {
    showMessage('图片大小不能超过5MB', 'error')
    return
  }
  
  isUploading.value = true
  
  try {
    // 使用 userStore 上传头像
    const success = await userStore.uploadAvatar(file)
    if (success) {
      showMessage('头像上传成功', 'success')
    } else {
      showMessage('上传失败，请稍后重试', 'error')
    }
  } catch (error) {
    console.error('上传头像失败:', error)
    showMessage('上传失败，请稍后重试', 'error')
  } finally {
    isUploading.value = false
  }
}

const debounceCheckUsername = () => {
  clearTimeout(debounceTimer.value)
  debounceTimer.value = setTimeout(() => {
    checkUsername()
  }, 500)
}

const checkUsername = async () => {
  const newUsername = profileForm.value.username.trim()
  if (!newUsername) {
    usernameCheckStatus.value = ''
    return
  }
  
  // 验证用户名格式
  if (!/^[a-zA-Z0-9_]{4,20}$/.test(newUsername)) {
    profileErrors.value.username = '用户名长度4-20位，只能包含字母、数字和下划线'
    usernameCheckStatus.value = ''
    return
  }
  
  profileErrors.value.username = ''
  usernameCheckStatus.value = 'checking'
  
  try {
    // 模拟后端检查
    await new Promise(resolve => setTimeout(resolve, 500))
    
    // 模拟检查结果（实际项目中应该调用后端API）
    const isTaken = newUsername === '旅行者123'
    if (isTaken) {
      usernameCheckStatus.value = 'taken'
    } else {
      usernameCheckStatus.value = 'available'
    }
  } catch (error) {
    console.error('检查用户名失败:', error)
    usernameCheckStatus.value = ''
  }
}

const updateProfile = async () => {
  // 验证表单
  const errors = {}
  const username = profileForm.value.username.trim()
  
  if (!username) {
    errors.username = '请输入用户名'
  } else if (!/^[a-zA-Z0-9_]{4,20}$/.test(username)) {
    errors.username = '用户名长度4-20位，只能包含字母、数字和下划线'
  } else if (usernameCheckStatus.value !== 'available' && usernameCheckStatus.value !== '') {
    errors.username = '请检查用户名是否可用'
  }
  
  profileErrors.value = errors
  if (Object.keys(errors).length > 0) {
    return
  }
  
  isUpdatingProfile.value = true
  try {
    // 使用 userStore 更新用户名
    const success = await userStore.updateUsername(username)
    if (success) {
      showMessage('个人资料更新成功', 'success')
    } else {
      showMessage('更新失败，请稍后重试', 'error')
    }
  } catch (error) {
    console.error('更新个人资料失败:', error)
    showMessage('更新失败，请稍后重试', 'error')
  } finally {
    isUpdatingProfile.value = false
  }
}

const loadUserProfile = () => {
  try {
    // 从 userStore 加载用户信息
    if (userStore.token && !userStore.user) {
      userStore.fetchUserProfile()
    }
    
    // 初始化表单数据
    if (userStore.user) {
      profileForm.value = {
        username: userStore.user.username || '',
        gender: userStore.user.gender || '',
        birthday: userStore.user.birthday || '',
        region: userStore.user.region || '',
        bio: userStore.user.bio || ''
      }
    }
  } catch (error) {
    console.error('加载用户信息失败:', error)
  }
}

// 生命周期
onMounted(() => {
  loadUserProfile()
})
</script>

<style scoped>
/* 全局线条变量 */
:root {
  --line-primary: #e67e22;
  --line-hover: #d35400;
  --line-light: #f39c12;
  --bg-body: #fef7e8;
  --text-dark: #333;
  --text-light: #666;
  --error: #d9534f;
  --success: #10b981;
}

/* 内容区域 */
.content-section {
  margin-bottom: 40px;
}

/* 卡片容器 */
.profile-card {
  position: relative;
  max-width: 800px;
  margin: 40px auto;
  border: 1px solid var(--line-primary);
  background: transparent;
  padding: 32px;
}

/* 四角装饰线 */
.corner {
  position: absolute;
  width: 20px;
  height: 20px;
  border-color: var(--line-primary);
  border-style: solid;
  border-width: 0;
}
.top-left {
  top: 0;
  left: 0;
  border-top-width: 1px;
  border-left-width: 1px;
}
.top-right {
  top: 0;
  right: 0;
  border-top-width: 1px;
  border-right-width: 1px;
}
.bottom-left {
  bottom: 0;
  left: 0;
  border-bottom-width: 1px;
  border-left-width: 1px;
}
.bottom-right {
  bottom: 0;
  right: 0;
  border-bottom-width: 1px;
  border-right-width: 1px;
}

/* 头部 */
.card-header {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  margin-bottom: 32px;
  padding-bottom: 16px;
  border-bottom: 1px dashed var(--line-primary);
}
.card-title {
  font-size: 28px;
  font-weight: 400;
  color: var(--text-dark);
  margin: 0;
  letter-spacing: 2px;
}
.save-btn {
  background: transparent;
  border: 1px solid var(--line-primary);
  color: var(--line-primary);
  padding: 6px 20px;
  cursor: pointer;
  transition: all 0.2s;
}
.save-btn:hover {
  border-width: 2px;
  border-color: var(--line-hover);
  color: var(--line-hover);
  background-image: repeating-linear-gradient(45deg, rgba(230,126,34,0.08) 0px, rgba(230,126,34,0.08) 3px, transparent 3px, transparent 8px);
}
.save-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
  border-color: var(--line-primary);
  color: var(--line-primary);
  background-image: none;
}

/* 表单行 */
.form-row {
  display: flex;
  margin-bottom: 28px;
  align-items: flex-start;
}
.form-label {
  width: 100px;
  flex-shrink: 0;
  font-size: 14px;
  color: var(--text-light);
  line-height: 40px;
  text-align: right;
  padding-right: 20px;
}
.input-wrapper {
  flex: 1;
  position: relative;
}

/* 头像区域 */
.avatar-row {
  justify-content: center;
  margin-bottom: 32px;
  padding-bottom: 24px;
  border-bottom: 1px dashed var(--line-primary);
}
.avatar-wrapper {
  text-align: center;
}
.avatar-circle {
  position: relative;
  display: inline-block;
  width: 120px;
  height: 120px;
  border: 2px solid var(--line-primary);
  border-radius: 50%;
  margin-bottom: 12px;
  overflow: hidden;
}
.avatar-circle::before {
  content: '';
  position: absolute;
  top: -2px;
  left: -2px;
  right: -2px;
  bottom: -2px;
  border: 1px dashed var(--line-light);
  border-radius: 50%;
  pointer-events: none;
}
.avatar-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.avatar-placeholder {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 48px;
  font-weight: 600;
  color: var(--line-primary);
  background: transparent;
}
.avatar-overlay {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  background: rgba(0, 0, 0, 0.6);
  color: white;
  font-size: 12px;
  padding: 8px;
  text-align: center;
  cursor: pointer;
  opacity: 0;
  transition: opacity 0.2s;
}
.avatar-circle:hover .avatar-overlay {
  opacity: 1;
}
.avatar-hint {
  font-size: 12px;
  color: var(--text-light);
  margin-bottom: 16px;
}
.file-input {
  display: none;
}

/* 输入框样式 */
.line-input {
  width: 100%;
  border: none;
  border-bottom: 1px solid var(--line-primary);
  background: transparent;
  padding: 10px 0;
  font-size: 16px;
  color: var(--text-dark);
  outline: none;
}
.line-input:focus {
  border-bottom-width: 2px;
  border-bottom-color: var(--line-hover);
}
.double-line {
  position: absolute;
  bottom: -4px;
  left: 0;
  width: 100%;
  height: 1px;
  background: repeating-linear-gradient(90deg, var(--line-light), var(--line-light) 4px, transparent 4px, transparent 8px);
  pointer-events: none;
}
.line-input:focus + .double-line {
  display: none;
}

/* 性别胶囊 */
.gender-group {
  display: flex;
  gap: 16px;
  align-items: center;
}
.gender-btn {
  background: transparent;
  border: 1px solid var(--line-primary);
  color: var(--text-light);
  padding: 6px 24px;
  border-radius: 40px;
  cursor: pointer;
  transition: all 0.2s;
}
.gender-btn.active {
  border-width: 2px;
  color: var(--line-hover);
  background-image: repeating-linear-gradient(45deg, rgba(230,126,34,0.08) 0px, rgba(230,126,34,0.08) 3px, transparent 3px, transparent 8px);
}
.gender-btn:hover {
  border-color: var(--line-hover);
  color: var(--line-hover);
}

/* 地区选择 */
.region-group {
  display: flex;
  gap: 16px;
  flex: 1;
}
.region-select {
  flex: 1;
  border: none;
  border-bottom: 1px solid var(--line-primary);
  background: transparent;
  padding: 10px 0;
  font-size: 16px;
  color: var(--text-dark);
  outline: none;
  position: relative;
}
.region-select:focus {
  border-bottom-width: 2px;
  border-bottom-color: var(--line-hover);
}
.region-select::after {
  content: '▼';
  position: absolute;
  right: 0;
  top: 50%;
  transform: translateY(-50%);
  color: var(--line-primary);
  font-size: 12px;
  pointer-events: none;
}

/* 文本域 */
.line-textarea {
  width: 100%;
  border: 1px solid var(--line-primary);
  background: transparent;
  padding: 12px;
  font-size: 16px;
  color: var(--text-dark);
  resize: vertical;
  min-height: 120px;
  outline: none;
  transition: all 0.2s;
}
.line-textarea:focus {
  border-width: 2px;
  border-color: var(--line-hover);
}
.textarea-border {
  position: absolute;
  top: -2px;
  left: -2px;
  right: -2px;
  bottom: -2px;
  border: 1px dashed var(--line-light);
  pointer-events: none;
}

/* 错误和成功消息 */
.error-message {
  font-size: 12px;
  color: var(--error);
  margin-top: 4px;
}

.form-success {
  font-size: 12px;
  color: var(--success);
  margin-top: 4px;
}

.form-message {
  font-size: 12px;
  color: var(--text-light);
  margin-top: 4px;
}

/* 消息提示 */
.message {
  position: fixed;
  top: 20px;
  right: 20px;
  padding: 12px 24px;
  border: 1px solid var(--line-primary);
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
  .profile-card {
    padding: 20px;
    margin: 20px auto;
  }
  
  .card-title {
    font-size: 24px;
  }
  
  .form-row {
    flex-direction: column;
    margin-bottom: 24px;
  }
  
  .form-label {
    width: 100%;
    text-align: left;
    padding-right: 0;
    line-height: 24px;
    margin-bottom: 8px;
  }
  
  .avatar-circle {
    width: 100px;
    height: 100px;
  }
  
  .avatar-placeholder {
    font-size: 40px;
  }
  
  .gender-group {
    flex-wrap: wrap;
  }
  
  .region-group {
    flex-direction: column;
    gap: 12px;
  }
  
  .region-select {
    width: 100%;
  }
}
</style>