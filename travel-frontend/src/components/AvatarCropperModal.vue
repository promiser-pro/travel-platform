<template>
  <div class="cropper-modal-overlay" v-if="visible" @click.self="handleCancel">
    <div class="cropper-modal">
      <div class="modal-header">
        <h3>裁剪头像</h3>
        <button class="close-btn" @click="handleCancel">✕</button>
      </div>
      
      <div class="modal-body">
        <div class="cropper-container">
          <img ref="imageRef" :src="image" alt="待裁剪图片" />
        </div>
        
        <div class="cropper-tips">
          <p>💡 提示：拖动选框调整裁剪区域，滚轮缩放</p>
        </div>
      </div>
      
      <div class="modal-footer">
        <button class="btn btn-secondary" @click="handleCancel">取消</button>
        <button class="btn btn-primary" @click="handleConfirm" :disabled="loading">
          <span v-if="loading" class="loading-spinner"></span>
          {{ loading ? '上传中...' : '确认上传' }}
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, nextTick, watch } from 'vue'
import Cropper from 'cropperjs'

const props = defineProps({
  visible: {
    type: Boolean,
    default: false
  },
  image: {
    type: String,
    default: ''
  },
  loading: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['confirm', 'cancel'])

const imageRef = ref(null)
let cropper = null

// 初始化裁剪器
const initCropper = () => {
  if (!imageRef.value || !props.visible) return
  
  // 销毁之前的实例
  if (cropper) {
    cropper.destroy()
    cropper = null
  }
  
  nextTick(() => {
    cropper = new Cropper(imageRef.value, {
      aspectRatio: 1,
      viewMode: 1,
      autoCropArea: 0.8,
      responsive: true,
      restore: false,
      guides: true,
      center: true,
      highlight: false,
      cropBoxMovable: true,
      cropBoxResizable: true,
      toggleDragModeOnDblclick: false,
      minCropBoxWidth: 100,
      minCropBoxHeight: 100,
      ready() {
        console.log('Cropper is ready')
      }
    })
  })
}

// 监听 visible 变化
watch(() => props.visible, (val) => {
  if (val && props.image) {
    initCropper()
  } else if (!val && cropper) {
    cropper.destroy()
    cropper = null
  }
})

// 监听 image 变化
watch(() => props.image, () => {
  if (props.visible && props.image) {
    initCropper()
  }
})

// 确认裁剪
const handleConfirm = () => {
  if (!cropper) return
  
  // 获取裁剪后的画布，固定输出 200x200
  const canvas = cropper.getCroppedCanvas({
    width: 200,
    height: 200,
    fillColor: '#fff',
    imageSmoothingEnabled: true,
    imageSmoothingQuality: 'high'
  })
  
  if (!canvas) {
    console.error('Failed to get cropped canvas')
    return
  }
  
  // 转换为 Blob
  canvas.toBlob((blob) => {
    if (blob) {
      emit('confirm', blob)
    }
  }, 'image/jpeg', 0.9)
}

// 取消
const handleCancel = () => {
  emit('cancel')
}

onMounted(() => {
  if (props.visible && props.image) {
    initCropper()
  }
})
</script>

<style scoped>
.cropper-modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.7);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 2000;
  padding: 20px;
}

.cropper-modal {
  background: #fff;
  border: 3px solid #2c1810;
  border-radius: 16px;
  width: 100%;
  max-width: 600px;
  max-height: 90vh;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px 25px;
  border-bottom: 2px solid #eee;
}

.modal-header h3 {
  font-size: 20px;
  font-weight: 600;
  color: #2c1810;
  margin: 0;
}

.close-btn {
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: none;
  border: 2px solid #ddd;
  border-radius: 8px;
  cursor: pointer;
  font-size: 18px;
  color: #666;
  transition: all 0.2s ease;
}

.close-btn:hover {
  border-color: #e67e22;
  color: #e67e22;
}

.modal-body {
  flex: 1;
  padding: 25px;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.cropper-container {
  flex: 1;
  min-height: 300px;
  max-height: 400px;
  background: #f5f5f5;
  border-radius: 12px;
  overflow: hidden;
}

.cropper-container img {
  max-width: 100%;
  display: block;
}

/* 自定义裁剪器样式 */
:deep(.cropper-view-box) {
  border-radius: 50%;
  outline: 2px solid #e67e22;
}

:deep(.cropper-face) {
  background-color: transparent !important;
}

:deep(.cropper-line) {
  background-color: #e67e22;
}

:deep(.cropper-point) {
  background-color: #e67e22;
}

.cropper-tips {
  margin-top: 15px;
  text-align: center;
}

.cropper-tips p {
  font-size: 13px;
  color: #8b6f47;
  margin: 0;
}

.modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: 15px;
  padding: 20px 25px;
  border-top: 2px solid #eee;
}

.btn {
  padding: 12px 28px;
  font-size: 15px;
  font-weight: 600;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s ease;
  border: 2px solid;
  display: inline-flex;
  align-items: center;
  gap: 8px;
}

.btn-primary {
  background: #e67e22;
  color: #fff;
  border-color: #e67e22;
}

.btn-primary:hover:not(:disabled) {
  background: #d35400;
  border-color: #d35400;
}

.btn-primary:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.btn-secondary {
  background: #fff;
  color: #666;
  border-color: #ddd;
}

.btn-secondary:hover {
  border-color: #999;
  color: #333;
}

.loading-spinner {
  width: 16px;
  height: 16px;
  border: 2px solid #fff;
  border-top-color: transparent;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

/* 响应式 */
@media (max-width: 768px) {
  .cropper-modal {
    max-width: 100%;
    max-height: 95vh;
  }
  
  .cropper-container {
    min-height: 250px;
  }
  
  .modal-footer {
    flex-direction: column;
  }
  
  .btn {
    width: 100%;
    justify-content: center;
  }
}
</style>
