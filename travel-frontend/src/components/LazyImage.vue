<template>
  <div class="lazy-image-container" :style="{ width: width, height: height }">
    <!-- 加载中占位符 -->
    <div v-if="loading" class="image-placeholder loading">
      <div class="loading-spinner"></div>
      <span class="loading-text">加载中...</span>
    </div>
    
    <!-- 加载失败显示 -->
    <div v-else-if="error" class="image-placeholder error">
      <svg class="error-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
        <line x1="12" y1="8" x2="12" y2="12"></line>
        <line x1="12" y1="16" x2="12.01" y2="16"></line>
      </svg>
      <span class="error-text">图片加载失败</span>
      <button v-if="retryCount < maxRetries" @click="retryLoad" class="retry-btn">
        重试 ({{ retryCount }}/{{ maxRetries }})
      </button>
      <button v-else @click="useDefaultImage" class="default-btn">
        使用默认图片
      </button>
    </div>
    
    <!-- 实际图片 -->
    <img
      v-else
      :src="currentSrc"
      :alt="alt"
      :class="['lazy-image', { 'loaded': loaded }]"
      @load="handleLoad"
      @error="handleError"
    />
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'

const props = defineProps({
  src: {
    type: String,
    required: true
  },
  alt: {
    type: String,
    default: '图片'
  },
  width: {
    type: String,
    default: '100%'
  },
  height: {
    type: String,
    default: 'auto'
  },
  placeholder: {
    type: String,
    default: ''
  },
  lazy: {
    type: Boolean,
    default: true
  },
  threshold: {
    type: Number,
    default: 0.1
  },
  rootMargin: {
    type: String,
    default: '50px'
  }
})

const emit = defineEmits(['load', 'error', 'retry'])

// 状态管理
const loading = ref(true)
const error = ref(false)
const loaded = ref(false)
const retryCount = ref(0)
const currentSrc = ref('')
const observer = ref(null)
const maxRetries = 3

// 默认占位图
const defaultPlaceholder = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="200" height="150" viewBox="0 0 200 150"%3E%3Crect width="200" height="150" fill="%23f0f0f0"/%3E%3Ctext x="100" y="75" font-family="Arial" font-size="12" text-anchor="middle" fill="%23999"%3E加载中...%3C/text%3E%3C/svg%3E'

// 计算当前使用的占位图
const placeholderSrc = computed(() => {
  return props.placeholder || defaultPlaceholder
})

// 初始化图片加载
const initImageLoad = () => {
  if (props.lazy && 'IntersectionObserver' in window) {
    // 使用懒加载
    setupIntersectionObserver()
  } else {
    // 直接加载
    loadImage()
  }
}

// 设置交叉观察器
const setupIntersectionObserver = () => {
  observer.value = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        loadImage()
        observer.value.unobserve(entry.target)
      }
    })
  }, {
    threshold: props.threshold,
    rootMargin: props.rootMargin
  })
  
  // 观察容器元素
  const container = document.querySelector('.lazy-image-container')
  if (container) {
    observer.value.observe(container)
  }
}

// 加载图片
const loadImage = () => {
  loading.value = true
  error.value = false
  loaded.value = false
  
  // 创建图片对象进行预加载
  const img = new Image()
  
  img.onload = () => {
    currentSrc.value = props.src
    loading.value = false
    loaded.value = true
    emit('load')
  }
  
  img.onerror = () => {
    handleError()
  }
  
  // 开始加载
  img.src = props.src
}

// 处理加载成功
const handleLoad = () => {
  loaded.value = true
  emit('load')
}

// 处理加载失败
const handleError = () => {
  loading.value = false
  error.value = true
  loaded.value = false
  emit('error')
}

// 重试加载
const retryLoad = () => {
  if (retryCount.value < maxRetries) {
    retryCount.value++
    emit('retry', retryCount.value)
    
    // 延迟重试，时间随重试次数增加
    setTimeout(() => {
      loadImage()
    }, 1000 * retryCount.value)
  }
}

// 使用默认图片
const useDefaultImage = () => {
  currentSrc.value = placeholderSrc.value
  loading.value = false
  error.value = false
  loaded.value = true
}

// 监听src变化
watch(() => props.src, (newSrc) => {
  if (newSrc) {
    retryCount.value = 0
    initImageLoad()
  }
})

onMounted(() => {
  initImageLoad()
})

onUnmounted(() => {
  if (observer.value) {
    observer.value.disconnect()
  }
})
</script>

<style scoped>
.lazy-image-container {
  position: relative;
  overflow: hidden;
  background-color: #f0f0f0;
  border-radius: 8px;
}

.image-placeholder {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background-color: #f0f0f0;
  border-radius: 8px;
}

.image-placeholder.loading {
  background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%);
  background-size: 200% 100%;
  animation: loading 1.5s infinite;
}

@keyframes loading {
  0% {
    background-position: 200% 0;
  }
  100% {
    background-position: -200% 0;
  }
}

.loading-spinner {
  width: 40px;
  height: 40px;
  border: 4px solid #f3f3f3;
  border-top: 4px solid #4CAF50;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin-bottom: 12px;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.loading-text {
  color: #666;
  font-size: 14px;
}

.error-icon {
  width: 48px;
  height: 48px;
  color: #f44336;
  margin-bottom: 12px;
}

.error-text {
  color: #666;
  font-size: 14px;
  margin-bottom: 12px;
}

.retry-btn, .default-btn {
  padding: 8px 16px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
  transition: all 0.3s ease;
}

.retry-btn {
  background-color: #4CAF50;
  color: white;
}

.retry-btn:hover {
  background-color: #45a049;
}

.default-btn {
  background-color: #2196F3;
  color: white;
}

.default-btn:hover {
  background-color: #1976D2;
}

.lazy-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
  opacity: 0;
  transition: opacity 0.3s ease;
  border-radius: 8px;
}

.lazy-image.loaded {
  opacity: 1;
}
</style>