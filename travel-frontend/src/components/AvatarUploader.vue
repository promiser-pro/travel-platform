<template>
  <div class="avatar-uploader">
    <input
      ref="fileInput"
      type="file"
      accept="image/jpeg,image/png,image/gif,image/webp"
      style="display: none"
      @change="handleFileChange"
    />
    
    <div class="avatar-preview" @click="triggerUpload">
      <img
        :src="displayAvatar"
        class="avatar-img"
        alt="用户头像"
        @error="handleImageError"
      />
      <div class="upload-overlay">
        <span class="overlay-icon">📷</span>
        <span class="overlay-text">更换头像</span>
      </div>
    </div>
    
    <p class="upload-hint">点击上传头像，支持 JPG、PNG 格式</p>
    
    <!-- 裁剪弹窗 -->
    <AvatarCropperModal
      v-model:visible="showCropper"
      :image="tempImage"
      :loading="uploading"
      @confirm="handleCropConfirm"
      @cancel="handleCropCancel"
    />
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useUserStore } from '../stores/user'
import AvatarCropperModal from './AvatarCropperModal.vue'
import { ElMessage } from 'element-plus'
import axios from 'axios'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || ''

const props = defineProps({
  size: {
    type: Number,
    default: 120
  }
})

const userStore = useUserStore()
const fileInput = ref(null)
const showCropper = ref(false)
const tempImage = ref('')
const uploading = ref(false)

// 计算显示的头像URL
const displayAvatar = computed(() => {
  const avatar = userStore.user?.avatar || userStore.user?.avatarUrl
  if (!avatar) {
    return '/default-avatar.png'
  }
  // 如果是完整URL，直接返回
  if (avatar.startsWith('http')) {
    return avatar
  }
  // 如果是相对路径，拼接基础URL
  return `${API_BASE_URL}${avatar}`
})

// 触发文件选择
const triggerUpload = () => {
  fileInput.value?.click()
}

// 处理文件选择
const handleFileChange = (e) => {
  const file = e.target.files[0]
  if (!file) return
  
  // 校验文件大小（5MB）
  const maxSize = 5 * 1024 * 1024
  if (file.size > maxSize) {
    ElMessage.warning('文件大小不能超过5MB')
    resetFileInput()
    return
  }
  
  // 校验文件类型
  const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp']
  if (!allowedTypes.includes(file.type)) {
    ElMessage.warning('只支持 JPG、PNG、GIF、WebP 格式的图片')
    resetFileInput()
    return
  }
  
  // 读取文件为 DataURL
  const reader = new FileReader()
  reader.onload = (event) => {
    tempImage.value = event.target.result
    showCropper.value = true
  }
  reader.readAsDataURL(file)
}

// 处理裁剪确认
const handleCropConfirm = async (blob) => {
  uploading.value = true
  
  try {
    // 创建 FormData
    const formData = new FormData()
    formData.append('file', blob, 'avatar.jpg')
    
    // 发送上传请求
    const response = await axios.post(`/api/upload/avatar`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
        'Authorization': `Bearer ${localStorage.getItem('accessToken')}`
      }
    })
    
    if (response.data.code === 200) {
      const { avatarUrl, fullUrl } = response.data.data
      
      // 更新 store 中的用户信息
      if (userStore.user) {
        userStore.user.avatar = avatarUrl
        userStore.user.avatarUrl = avatarUrl
        localStorage.setItem('user', JSON.stringify(userStore.user))
      }
      
      ElMessage.success('头像上传成功')
      
      // 关闭裁剪弹窗
      showCropper.value = false
      tempImage.value = ''
    } else {
      ElMessage.error(response.data.message || '上传失败')
    }
  } catch (error) {
    console.error('头像上传失败:', error)
    ElMessage.error(error.response?.data?.message || '上传失败，请重试')
  } finally {
    uploading.value = false
    resetFileInput()
  }
}

// 处理裁剪取消
const handleCropCancel = () => {
  showCropper.value = false
  tempImage.value = ''
  resetFileInput()
}

// 重置文件输入
const resetFileInput = () => {
  if (fileInput.value) {
    fileInput.value.value = ''
  }
}

// 处理图片加载错误
const handleImageError = () => {
  console.error('头像加载失败')
}
</script>

<style scoped>
.avatar-uploader {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
}

.avatar-preview {
  width: v-bind('props.size + "px"');
  height: v-bind('props.size + "px"');
  border-radius: 50%;
  border: 3px solid #e67e22;
  overflow: hidden;
  cursor: pointer;
  position: relative;
  background: #f5f5f5;
  transition: all 0.3s ease;
}

.avatar-preview:hover {
  border-color: #d35400;
  transform: scale(1.02);
  box-shadow: 0 4px 15px rgba(230, 126, 34, 0.3);
}

.avatar-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.upload-overlay {
  position: absolute;
  inset: 0;
  background: rgba(0, 0, 0, 0.6);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  opacity: 0;
  transition: opacity 0.3s ease;
}

.avatar-preview:hover .upload-overlay {
  opacity: 1;
}

.overlay-icon {
  font-size: 28px;
  margin-bottom: 4px;
}

.overlay-text {
  color: #fff;
  font-size: 14px;
  font-weight: 500;
}

.upload-hint {
  font-size: 13px;
  color: #8b6f47;
  margin: 0;
  text-align: center;
}

/* 线条风格变体 */
.avatar-uploader.line-style .avatar-preview {
  border: 3px solid #2c1810;
  box-shadow: 4px 4px 0 rgba(230, 126, 34, 0.2);
}

.avatar-uploader.line-style .avatar-preview:hover {
  box-shadow: 6px 6px 0 rgba(230, 126, 34, 0.3);
}
</style>
