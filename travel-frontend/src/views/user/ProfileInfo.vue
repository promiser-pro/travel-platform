<template>
  <div class="profile-info">
    <!-- 个人资料卡片 -->
    <div class="line-card">
      <div class="corner-decoration top-left"></div>
      <div class="corner-decoration top-right"></div>
      <div class="corner-decoration bottom-left"></div>
      <div class="corner-decoration bottom-right"></div>
      
      <h2 class="section-title">
        <span class="title-line"></span>
        个人资料
        <span class="title-line"></span>
      </h2>
      
      <div class="profile-form">
        <!-- 头像区域 -->
        <div class="avatar-section">
          <div class="avatar-wrapper" @click="showAvatarUpload = true">
            <div class="avatar-ring ring-1"></div>
            <div class="avatar-ring ring-2"></div>
            <div class="avatar-ring ring-3"></div>
            <div class="avatar-ring ring-4"></div>
            <div class="avatar-ring ring-5"></div>
            <img v-if="userStore.avatarUrl" :src="userStore.avatarUrl" alt="头像" class="avatar-img" />
            <div v-else class="avatar-placeholder">
              <span>{{ userInitials }}</span>
            </div>
            <div class="upload-overlay">
              <span class="upload-icon">📷</span>
            </div>
          </div>
          <p class="avatar-tip">点击更换头像</p>
        </div>
        
        <!-- 表单区域 -->
        <div class="form-fields">
          <!-- 昵称 -->
          <div class="form-group">
            <label class="form-label">昵称</label>
            <div class="line-input-wrapper">
              <input 
                v-model="form.nickname" 
                type="text" 
                placeholder="请输入昵称"
                @blur="checkNickname"
                class="line-input"
              />
              <div class="input-lines">
                <span class="line-solid"></span>
                <span class="line-dashed"></span>
                <span class="line-dotted"></span>
              </div>
            </div>
            <span v-if="nicknameChecking" class="checking-hint">检查中...</span>
            <span v-if="nicknameError" class="error-hint">{{ nicknameError }}</span>
          </div>
          
          <!-- 性别 -->
          <div class="form-group">
            <label class="form-label">性别</label>
            <div class="gender-selector">
              <button 
                class="gender-btn" 
                :class="{ active: form.gender === 'male' }"
                @click="form.gender = 'male'"
              >
                <span class="btn-inner">男</span>
              </button>
              <button 
                class="gender-btn" 
                :class="{ active: form.gender === 'female' }"
                @click="form.gender = 'female'"
              >
                <span class="btn-inner">女</span>
              </button>
            </div>
          </div>
          
          <!-- 生日 -->
          <div class="form-group">
            <label class="form-label">生日</label>
            <div class="line-input-wrapper">
              <input 
                v-model="form.birthday" 
                type="date" 
                class="line-input"
              />
              <div class="input-lines">
                <span class="line-solid"></span>
                <span class="line-dashed"></span>
                <span class="line-dotted"></span>
              </div>
            </div>
          </div>
          
          <!-- 地区 -->
          <div class="form-group">
            <label class="form-label">地区</label>
            <div class="region-selectors">
              <div class="line-select-wrapper">
                <select v-model="form.province" class="line-select">
                  <option value="">省/直辖市</option>
                  <option v-for="p in provinces" :key="p" :value="p">{{ p }}</option>
                </select>
                <div class="input-lines">
                  <span class="line-solid"></span>
                  <span class="line-dashed"></span>
                  <span class="line-dotted"></span>
                </div>
              </div>
              <div class="line-select-wrapper">
                <select v-model="form.city" class="line-select">
                  <option value="">市</option>
                  <option v-for="c in cities" :key="c" :value="c">{{ c }}</option>
                </select>
                <div class="input-lines">
                  <span class="line-solid"></span>
                  <span class="line-dashed"></span>
                  <span class="line-dotted"></span>
                </div>
              </div>
              <div class="line-select-wrapper">
                <select v-model="form.district" class="line-select">
                  <option value="">区/县</option>
                  <option v-for="d in districts" :key="d" :value="d">{{ d }}</option>
                </select>
                <div class="input-lines">
                  <span class="line-solid"></span>
                  <span class="line-dashed"></span>
                  <span class="line-dotted"></span>
                </div>
              </div>
            </div>
          </div>
          
          <!-- 简介 -->
          <div class="form-group">
            <label class="form-label">个人简介</label>
            <div class="line-textarea-wrapper">
              <textarea 
                v-model="form.bio" 
                rows="4" 
                placeholder="介绍一下自己吧..."
                class="line-textarea"
              ></textarea>
              <div class="textarea-border outer"></div>
              <div class="textarea-border inner"></div>
            </div>
          </div>
          
          <!-- 保存按钮 -->
          <div class="form-actions">
            <button class="grid-btn save-btn" @click="saveProfile" :disabled="isSaving">
              <span class="btn-text">{{ isSaving ? '保存中...' : '保存修改' }}</span>
            </button>
            <button class="grid-btn reset-btn" @click="resetForm">
              <span class="btn-text">重置</span>
            </button>
          </div>
        </div>
      </div>
    </div>
    
    <!-- 头像上传弹窗 -->
    <div v-if="showAvatarUpload" class="modal-overlay" @click.self="closeAvatarUpload">
      <div class="line-modal">
        <div class="corner-decoration top-left"></div>
        <div class="corner-decoration top-right"></div>
        <div class="corner-decoration bottom-left"></div>
        <div class="corner-decoration bottom-right"></div>
        
        <h3>更换头像</h3>
        <div class="upload-area">
          <input 
            type="file" 
            ref="fileInput" 
            accept="image/*" 
            @change="handleFileChange"
            class="file-input"
          />
          <div v-if="!selectedFile" class="upload-placeholder" @click="$refs.fileInput.click()">
            <span class="upload-icon-large">📷</span>
            <p>点击选择图片</p>
            <p class="upload-hint">支持 JPG、PNG、WebP，最大 5MB</p>
          </div>
          <div v-else class="crop-area">
            <div class="crop-container">
              <img id="cropImage" ref="cropImage" :src="previewUrl" alt="裁剪预览" />
            </div>
            <div class="crop-actions">
              <button class="grid-btn cancel-btn" @click="resetCrop">重新选择</button>
              <button class="grid-btn confirm-btn" @click="confirmCrop">确认裁剪</button>
            </div>
          </div>
        </div>
        <div v-if="cropResult" class="upload-progress">
          <div class="progress-bar">
            <div class="progress-fill" :style="{ width: uploadProgress + '%' }"></div>
          </div>
          <div class="progress-text">{{ uploadProgress }}%</div>
        </div>
        <div class="modal-actions">
          <button class="grid-btn cancel-btn" @click="closeAvatarUpload" :disabled="isUploading">
            <span class="btn-text">取消</span>
          </button>
          <button class="grid-btn confirm-btn" @click="uploadAvatar" :disabled="!cropResult || isUploading">
            <span class="btn-text">{{ isUploading ? '上传中...' : '上传' }}</span>
          </button>
        </div>
      </div>
    </div>
    
    <!-- Toast提示 -->
    <div v-if="toast.show" class="line-toast" :class="toast.type">
      <div class="toast-border"></div>
      <span class="toast-text">{{ toast.message }}</span>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, watch, nextTick } from 'vue'
import { useUserStore } from '../../stores/user'
import Cropper from 'cropperjs/dist/cropper.esm.js'
import 'cropperjs/dist/cropper.css'

const userStore = useUserStore()

// 表单数据
const form = ref({
  nickname: '',
  gender: 'male',
  birthday: '',
  province: '',
  city: '',
  district: '',
  bio: '',
  avatar: ''
})

// 原始数据备份
const originalForm = ref({})

// 状态
const isSaving = ref(false)
const showAvatarUpload = ref(false)
const selectedFile = ref(null)
const previewUrl = ref('')
const cropResult = ref(null)
const isUploading = ref(false)
const uploadProgress = ref(0)
const nicknameChecking = ref(false)
const nicknameError = ref('')

// Toast
const toast = ref({
  show: false,
  message: '',
  type: 'success'
})

// 用户首字母
const userInitials = computed(() => {
  const name = form.value.nickname || userStore.username || 'U'
  return name.charAt(0).toUpperCase()
})

// 地区数据（简化版）
const provinces = ['北京市', '上海市', '广东省', '浙江省', '江苏省']
const cities = ['市辖区', '杭州市', '广州市', '南京市']
const districts = ['朝阳区', '海淀区', '东城区', '西城区']

// Cropper 实例
let cropper = null

// 显示Toast
const showToast = (message, type = 'success') => {
  toast.value = { show: true, message, type }
  setTimeout(() => {
    toast.value.show = false
  }, 3000)
}

// 检查昵称唯一性（防抖）
let checkTimer = null
const checkNickname = () => {
  if (!form.value.nickname) return
  
  nicknameChecking.value = true
  nicknameError.value = ''
  
  clearTimeout(checkTimer)
  checkTimer = setTimeout(() => {
    // 模拟检查
    if (form.value.nickname === 'admin') {
      nicknameError.value = '该昵称已被使用'
    }
    nicknameChecking.value = false
  }, 500)
}

// 处理文件选择
const handleFileChange = (e) => {
  const file = e.target.files[0]
  if (file) {
    // 验证文件类型
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp']
    if (!allowedTypes.includes(file.type)) {
      showToast('只支持 JPG、PNG、WebP 格式', 'error')
      return
    }
    
    // 验证文件大小
    if (file.size > 5 * 1024 * 1024) {
      showToast('文件大小不能超过5MB', 'error')
      return
    }
    
    selectedFile.value = file
    
    // 预览
    const reader = new FileReader()
    reader.onload = async (e) => {
      previewUrl.value = e.target.result
      await nextTick()
      await nextTick()
      initCropper()
    }
    reader.readAsDataURL(file)
  }
}

// 初始化 Cropper
const initCropper = () => {
  if (cropper) {
    cropper.destroy()
    cropper = null
  }
  
  const image = document.getElementById('cropImage')
  if (!image) return
  
  const doInit = () => {
    cropper = new Cropper(image, {
      aspectRatio: 1,
      viewMode: 1,
      autoCropArea: 0.8,
      cropBoxMovable: true,
      cropBoxResizable: true,
      ready: () => {
        console.log('Cropper initialized, getCroppedCanvas:', typeof cropper?.getCroppedCanvas)
      }
    })
  }
  
  if (image.complete) {
    doInit()
  } else {
    image.onload = doInit
  }
}

// 确认裁剪
const confirmCrop = () => {
  if (!cropper) {
    showToast('请先选择图片', 'error')
    return
  }
  
  if (typeof cropper.getCroppedCanvas !== 'function') {
    showToast('裁剪组件未就绪，请稍后重试', 'error')
    console.error('Cropper instance missing getCroppedCanvas. Type:', typeof cropper, 'Keys:', Object.keys(cropper))
    return
  }
  
  try {
    const canvas = cropper.getCroppedCanvas({
      width: 400,
      height: 400,
      fillColor: '#fff',
      imageSmoothingEnabled: true,
      imageSmoothingQuality: 'high'
    })
    
    if (!canvas) {
      showToast('裁剪失败，请重新选择图片', 'error')
      return
    }
    
    canvas.toBlob((blob) => {
      if (blob) {
        cropResult.value = blob
        showToast('裁剪完成，请点击上传')
      } else {
        showToast('生成图片失败', 'error')
      }
    }, 'image/jpeg', 0.9)
  } catch (err) {
    console.error('裁剪出错:', err)
    showToast('裁剪失败: ' + err.message, 'error')
  }
}

// 重置裁剪
const resetCrop = () => {
  if (cropper) {
    cropper.destroy()
  }
  selectedFile.value = null
  previewUrl.value = ''
  cropResult.value = null
}

// 关闭上传弹窗
const closeAvatarUpload = () => {
  if (isUploading.value) return
  resetCrop()
  showAvatarUpload.value = false
}

const uploadAvatar = async () => {
  if (!cropResult.value) return
  
  isUploading.value = true
  uploadProgress.value = 0
  
  try {
    const result = await userStore.uploadAvatar(cropResult.value, (progress) => {
      uploadProgress.value = progress
    })
    if (result.success) {
      showToast('头像上传成功')
      closeAvatarUpload()
    } else {
      showToast(result.message || '上传失败', 'error')
    }
  } catch (error) {
    showToast(error.message || '上传失败', 'error')
  } finally {
    isUploading.value = false
  }
}

// 保存资料
const saveProfile = async () => {
  isSaving.value = true
  try {
    // 确保表单中的头像与userStore同步
    form.value.avatar = userStore.avatarUrl
    
    await userStore.updateUserInfo(form.value)
    originalForm.value = { ...form.value }
    showToast('个人资料保存成功')
  } catch (error) {
    showToast('保存失败', 'error')
  } finally {
    isSaving.value = false
  }
}

// 重置表单
const resetForm = () => {
  form.value = { ...originalForm.value }
  showToast('已重置')
}

// 监听弹窗关闭
watch(showAvatarUpload, (newVal) => {
  if (!newVal && cropper) {
    cropper.destroy()
    cropper = null
  }
})

// 清理
onUnmounted(() => {
  if (cropper) {
    cropper.destroy()
  }
  clearTimeout(checkTimer)
})

// 初始化
onMounted(async () => {
  if (userStore.user && userStore.user.id) {
    try {
      await userStore.fetchUserProfile()
    } catch (e) {
      console.warn('获取最新用户信息失败:', e)
    }
  }
  const user = userStore.user
  if (user) {
    form.value = {
      nickname: user.nickname || user.username || '',
      gender: user.gender || 'male',
      birthday: user.birthday || '',
      province: user.province || '',
      city: user.city || '',
      district: user.district || '',
      bio: user.bio || '',
      avatar: userStore.avatarUrl || ''
    }
    originalForm.value = { ...form.value }
  }
})
</script>

<style scoped>
/* 基础变量 */
:root {
  --line-primary: #e67e22;
  --line-hover: #d35400;
  --line-light: #f39c12;
  --text-dark: #333;
  --text-mid: #666;
  --text-light: #999;
  --bg-body: #fef7e8;
}

.profile-info {
  color: var(--text-dark);
}

/* 线条卡片 - 三重边框 */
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
  top: 6px;
  left: 6px;
  right: 6px;
  bottom: 6px;
  border: 1px dashed var(--line-light);
  border-radius: 12px;
  pointer-events: none;
}

.line-card::after {
  content: '';
  position: absolute;
  top: 10px;
  left: 10px;
  right: 10px;
  bottom: 10px;
  border: 1px dotted var(--line-primary);
  border-radius: 10px;
  pointer-events: none;
}

/* 四角装饰 */
.corner-decoration {
  position: absolute;
  width: 20px;
  height: 20px;
  border-color: var(--line-primary);
  border-style: solid;
  border-width: 0;
  z-index: 1;
}

.corner-decoration.top-left {
  top: -1px;
  left: -1px;
  border-top-width: 2px;
  border-left-width: 2px;
  border-radius: 16px 0 0 0;
}

.corner-decoration.top-right {
  top: -1px;
  right: -1px;
  border-top-width: 2px;
  border-right-width: 2px;
  border-radius: 0 16px 0 0;
}

.corner-decoration.bottom-left {
  bottom: -1px;
  left: -1px;
  border-bottom-width: 2px;
  border-left-width: 2px;
  border-radius: 0 0 0 16px;
}

.corner-decoration.bottom-right {
  bottom: -1px;
  right: -1px;
  border-bottom-width: 2px;
  border-right-width: 2px;
  border-radius: 0 0 16px 0;
}

/* 标题 */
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

/* 表单布局 */
.profile-form {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 40px;
}

/* 头像区域 - 5层同心圆 */
.avatar-section {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.avatar-wrapper {
  position: relative;
  width: 120px;
  height: 120px;
  cursor: pointer;
}

.avatar-ring {
  position: absolute;
  border-radius: 50%;
  border: 1px solid var(--line-primary);
}

.avatar-ring.ring-1 {
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
}

.avatar-ring.ring-2 {
  top: -4px;
  left: -4px;
  right: -4px;
  bottom: -4px;
  border-style: dashed;
  border-color: var(--line-light);
}

.avatar-ring.ring-3 {
  top: -8px;
  left: -8px;
  right: -8px;
  bottom: -8px;
  border-style: dotted;
}

.avatar-ring.ring-4 {
  top: -12px;
  left: -12px;
  right: -12px;
  bottom: -12px;
  border-width: 2px;
}

.avatar-ring.ring-5 {
  top: -16px;
  left: -16px;
  right: -16px;
  bottom: -16px;
  border-style: double;
}

.avatar-img,
.avatar-placeholder {
  position: absolute;
  top: 4px;
  left: 4px;
  right: 4px;
  bottom: 4px;
  border-radius: 50%;
  object-fit: cover;
  overflow: hidden;
  z-index: 1;
  max-width: 112px;
  max-height: 112px;
}

.avatar-placeholder {
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(230, 126, 34, 0.1);
  font-size: 48px;
  font-weight: 600;
  color: var(--line-primary);
}

.upload-overlay {
  position: absolute;
  top: 4px;
  left: 4px;
  right: 4px;
  bottom: 4px;
  border-radius: 50%;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: 0;
  transition: opacity 0.3s ease;
}

.avatar-wrapper:hover .upload-overlay {
  opacity: 1;
}

.upload-icon {
  font-size: 32px;
}

.avatar-tip {
  margin-top: 24px;
  font-size: 14px;
  color: var(--text-mid);
}

/* 表单字段 */
.form-fields {
  width: 100%;
  max-width: 600px;
}

.form-group {
  margin-bottom: 28px;
}

.form-label {
  display: block;
  font-size: 14px;
  font-weight: 500;
  color: var(--text-dark);
  margin-bottom: 10px;
}

/* 线条输入框 - 三重线 */
.line-input-wrapper {
  position: relative;
}

.line-input,
.line-select {
  width: 100%;
  padding: 12px 0;
  font-size: 15px;
  color: var(--text-dark);
  background: transparent;
  border: none;
  outline: none;
}

.line-input::placeholder {
  color: var(--text-light);
}

.input-lines {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  height: 3px;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.line-solid {
  height: 1px;
  background: var(--line-primary);
  transition: all 0.3s ease;
}

.line-dashed {
  height: 1px;
  background: linear-gradient(90deg, var(--line-light) 50%, transparent 50%);
  background-size: 8px 1px;
}

.line-dotted {
  height: 1px;
  background: linear-gradient(90deg, var(--line-primary) 30%, transparent 30%);
  background-size: 4px 1px;
}

.line-input-wrapper:focus-within .line-solid {
  height: 2px;
  background: var(--line-hover);
}

/* 检查提示 */
.checking-hint,
.error-hint {
  font-size: 12px;
  margin-top: 6px;
}

.checking-hint {
  color: var(--text-light);
}

.error-hint {
  color: #e74c3c;
}

/* 性别选择器 - 双层圆角矩形 */
.gender-selector {
  display: flex;
  gap: 16px;
}

.gender-btn {
  position: relative;
  padding: 2px;
  background: transparent;
  border: 1.5px solid var(--line-primary);
  border-radius: 24px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.gender-btn .btn-inner {
  display: block;
  padding: 10px 32px;
  font-size: 14px;
  color: var(--text-mid);
  border: 1px dashed var(--line-light);
  border-radius: 22px;
  transition: all 0.3s ease;
}

.gender-btn:hover {
  border-color: var(--line-hover);
}

.gender-btn.active {
  border-color: var(--line-hover);
  border-width: 2px;
}

.gender-btn.active .btn-inner {
  color: var(--line-hover);
  border-style: solid;
  border-color: var(--line-hover);
  font-weight: 600;
}

/* 地区选择器 */
.region-selectors {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 12px;
}

.line-select-wrapper {
  position: relative;
}

.line-select {
  width: 100%;
  padding: 12px 8px;
  font-size: 14px;
  color: var(--text-dark);
  background: transparent;
  border: none;
  outline: none;
  cursor: pointer;
  appearance: none;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 12 12'%3E%3Cpath fill='%23e67e22' d='M6 8L1 3h10z'/%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: right 8px center;
}

/* 文本域 - 双实线 */
.line-textarea-wrapper {
  position: relative;
}

.line-textarea {
  width: 100%;
  padding: 16px;
  font-size: 15px;
  color: var(--text-dark);
  background: transparent;
  border: 1.5px solid var(--line-primary);
  border-radius: 8px;
  outline: none;
  resize: vertical;
  line-height: 1.8;
}

.line-textarea::placeholder {
  color: var(--text-light);
}

.textarea-border {
  position: absolute;
  pointer-events: none;
  border-radius: 8px;
}

.textarea-border.outer {
  top: 4px;
  left: 4px;
  right: 4px;
  bottom: 4px;
  border: 1px solid var(--line-primary);
}

.textarea-border.inner {
  top: 8px;
  left: 8px;
  right: 8px;
  bottom: 8px;
  border: 1px dashed var(--line-light);
}

/* 行间点线 */
.line-textarea {
  background-image: repeating-linear-gradient(
    transparent,
    transparent 28px,
    rgba(230, 126, 34, 0.2) 28px,
    rgba(230, 126, 34, 0.2) 29px
  );
  background-attachment: local;
  line-height: 29px;
}

/* 网格按钮 - 交叉斜线 */
.grid-btn {
  position: relative;
  padding: 12px 32px;
  font-size: 15px;
  font-weight: 500;
  color: var(--line-primary);
  background: 
    repeating-linear-gradient(45deg, transparent, transparent 4px, rgba(230, 126, 34, 0.1) 4px, rgba(230, 126, 34, 0.1) 8px),
    repeating-linear-gradient(-45deg, transparent, transparent 4px, rgba(230, 126, 34, 0.05) 4px, rgba(230, 126, 34, 0.05) 8px);
  border: 1.5px solid var(--line-primary);
  cursor: pointer;
  transition: all 0.3s ease;
  overflow: hidden;
}

.grid-btn::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  border: 1px dashed var(--line-light);
  margin: 3px;
  pointer-events: none;
}

.grid-btn:hover {
  background: 
    repeating-linear-gradient(45deg, transparent, transparent 3px, rgba(230, 126, 34, 0.2) 3px, rgba(230, 126, 34, 0.2) 6px),
    repeating-linear-gradient(-45deg, transparent, transparent 3px, rgba(230, 126, 34, 0.1) 3px, rgba(230, 126, 34, 0.1) 6px);
  transform: rotate(1deg);
}

.grid-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.btn-text {
  position: relative;
  z-index: 1;
}

.form-actions {
  display: flex;
  gap: 16px;
  justify-content: center;
  margin-top: 40px;
}

.save-btn {
  color: #fff;
  background: 
    repeating-linear-gradient(45deg, var(--line-primary), var(--line-primary) 4px, var(--line-hover) 4px, var(--line-hover) 8px),
    repeating-linear-gradient(-45deg, transparent, transparent 4px, rgba(255, 255, 255, 0.1) 4px, rgba(255, 255, 255, 0.1) 8px);
}

.save-btn:hover {
  background: 
    repeating-linear-gradient(45deg, var(--line-hover), var(--line-hover) 3px, var(--line-primary) 3px, var(--line-primary) 6px),
    repeating-linear-gradient(-45deg, transparent, transparent 3px, rgba(255, 255, 255, 0.15) 3px, rgba(255, 255, 255, 0.15) 6px);
}

.reset-btn {
  color: var(--text-mid);
  border-color: var(--text-light);
  background: 
    repeating-linear-gradient(45deg, transparent, transparent 4px, rgba(153, 153, 153, 0.05) 4px, rgba(153, 153, 153, 0.05) 8px),
    repeating-linear-gradient(-45deg, transparent, transparent 4px, rgba(153, 153, 153, 0.03) 4px, rgba(153, 153, 153, 0.03) 8px);
}

.reset-btn:hover {
  border-color: var(--text-mid);
  color: var(--text-dark);
}

/* 弹窗 */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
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
}

.line-modal::before {
  content: '';
  position: absolute;
  top: 6px;
  left: 6px;
  right: 6px;
  bottom: 6px;
  border: 1px dashed var(--line-light);
  border-radius: 12px;
  pointer-events: none;
}

.line-modal h3 {
  text-align: center;
  font-size: 20px;
  color: var(--text-dark);
  margin-bottom: 24px;
}

.upload-area {
  margin-bottom: 24px;
}

.file-input {
  display: none;
}

.upload-placeholder {
  border: 2px dashed var(--line-primary);
  border-radius: 12px;
  padding: 40px;
  text-align: center;
  cursor: pointer;
  transition: all 0.3s ease;
}

.upload-placeholder:hover {
  border-color: var(--line-hover);
  background: rgba(230, 126, 34, 0.05);
}

.upload-icon-large {
  font-size: 48px;
  display: block;
  margin-bottom: 12px;
}

.upload-placeholder p {
  color: var(--text-mid);
  font-size: 14px;
}

.upload-hint {
  font-size: 12px;
  color: var(--text-light);
  margin-top: 8px;
}

.crop-area {
  margin-bottom: 20px;
}

.crop-container {
  width: 300px;
  height: 300px;
  margin: 0 auto;
  border: 2px dashed var(--line-primary);
  border-radius: 8px;
  overflow: hidden;
}

.crop-container img {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.crop-actions {
  display: flex;
  gap: 12px;
  justify-content: center;
  margin-top: 16px;
}

.upload-progress {
  margin: 16px 0;
  text-align: center;
}

.progress-bar {
  width: 100%;
  height: 8px;
  background: var(--text-light);
  border-radius: 4px;
  overflow: hidden;
  margin-bottom: 8px;
}

.progress-fill {
  height: 100%;
  background: var(--line-primary);
  transition: width 0.3s ease;
}

.progress-text {
  font-size: 12px;
  color: var(--text-mid);
}

.modal-actions {
  display: flex;
  gap: 12px;
  justify-content: flex-end;
}

.cancel-btn {
  padding: 10px 24px;
  font-size: 14px;
}

.confirm-btn {
  padding: 10px 24px;
  font-size: 14px;
  color: #fff;
  background: var(--line-primary);
}

/* Toast */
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

.line-toast.error {
  border-color: #e74c3c;
}

.toast-border {
  position: absolute;
  top: 3px;
  left: 3px;
  right: 3px;
  bottom: 3px;
  border: 1px dashed var(--line-light);
  border-radius: 5px;
  pointer-events: none;
}

.line-toast.error .toast-border {
  border-color: rgba(231, 76, 60, 0.5);
}

.toast-text {
  font-size: 14px;
  color: var(--text-dark);
}

@keyframes slideDown {
  from {
    opacity: 0;
    transform: translateX(-50%) translateY(-20px);
  }
  to {
    opacity: 1;
    transform: translateX(-50%) translateY(0);
  }
}

/* 响应式 */
@media (max-width: 768px) {
  .line-card {
    padding: 20px;
  }
  
  .region-selectors {
    grid-template-columns: 1fr;
  }
  
  .gender-selector {
    justify-content: center;
  }
  
  .form-actions {
    flex-direction: column;
  }
  
  .grid-btn {
    width: 100%;
  }
}
</style>
