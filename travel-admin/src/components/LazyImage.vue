<template>
  <div class="lazy-image-container" :style="containerStyle">
    <img
      v-if="loaded"
      :src="src"
      :alt="alt"
      :class="['lazy-image', { 'fade-in': true }]"
      @load="handleLoad"
    />
    <div v-else class="lazy-image-placeholder" :style="placeholderStyle">
      <el-icon class="loading-icon"><Loading /></el-icon>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { Loading } from '@element-plus/icons-vue'

const props = defineProps({
  src: {
    type: String,
    required: true
  },
  alt: {
    type: String,
    default: ''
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
  }
})

const loaded = ref(false)
const containerStyle = computed(() => {
  return {
    width: props.width,
    height: props.height,
    position: 'relative',
    overflow: 'hidden'
  }
})

const placeholderStyle = computed(() => {
  return {
    width: '100%',
    height: '100%',
    backgroundColor: '#f0f0f0',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'absolute',
    top: 0,
    left: 0
  }
})

const handleLoad = () => {
  loaded.value = true
}

const loadImage = () => {
  if (!loaded.value) {
    const img = new Image()
    img.onload = () => {
      loaded.value = true
    }
    img.src = props.src
  }
}

onMounted(() => {
  // 检查是否在视口中
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        loadImage()
        observer.unobserve(entry.target)
      }
    })
  })
  
  const container = document.querySelector('.lazy-image-container')
  if (container) {
    observer.observe(container)
  }
})

watch(() => props.src, (newSrc) => {
  if (newSrc) {
    loaded.value = false
    loadImage()
  }
})
</script>

<style scoped>
.lazy-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: opacity 0.3s ease-in-out;
}

.fade-in {
  opacity: 0;
  animation: fadeIn 0.5s ease-in-out forwards;
}

@keyframes fadeIn {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

.loading-icon {
  font-size: 24px;
  color: #999;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}
</style>