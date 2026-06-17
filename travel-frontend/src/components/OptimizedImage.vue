<template>
  <div ref="imageContainer" class="optimized-image" :style="containerStyle">
    <img
      v-if="imageLoaded"
      :src="imageUrl"
      :alt="alt"
      :title="alt"
      class="image"
      @load="handleLoad"
      @error="handleError"
    />
    <div v-else class="image-placeholder">
      <div class="placeholder-content">
        <div class="loader-spinner"></div>
        <span v-if="loadingText">{{ loadingText }}</span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue';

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
    type: [String, Number],
    default: '100%'
  },
  height: {
    type: [String, Number],
    default: 'auto'
  },
  lazy: {
    type: Boolean,
    default: true
  },
  loadingText: {
    type: String,
    default: '加载中...'
  },
  quality: {
    type: Number,
    default: 80
  }
});

const imageLoaded = ref(false);
const imageUrl = ref('');
const observer = ref(null);
const imageContainer = ref(null);

const containerStyle = computed(() => ({
  width: props.width,
  height: props.height,
  position: 'relative',
  overflow: 'hidden'
}));

// 生成响应式图片URL
const generateResponsiveUrl = (src) => {
  // 检查是否支持WebP
  const supportsWebP = () => {
    const elem = document.createElement('canvas');
    return !!(elem.getContext && elem.getContext('2d')) && elem.toDataURL('image/webp').indexOf('data:image/webp') === 0;
  };

  // 获取设备像素比
  const dpr = window.devicePixelRatio || 1;
  
  // 根据DPR选择合适的图片尺寸
  let size = '400';
  if (dpr > 1.5) {
    size = '800';
  } else if (dpr > 1) {
    size = '600';
  }

  // 生成WebP URL或使用原图
  if (supportsWebP() && !src.includes('trae-api-cn.mchost.guru')) {
    // 这里可以根据实际情况生成WebP URL
    // 例如：src.replace('.jpg', '.webp')
    return src;
  }

  return src;
};

// 处理图片加载
const handleLoad = () => {
  imageLoaded.value = true;
};

// 处理图片加载错误
const handleError = (event) => {
  // 使用默认图片作为 fallback
  event.target.src = 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=travel%20scenery&image_size=landscape_16_9';
  imageLoaded.value = true;
};

// 加载图片
const loadImage = () => {
  imageUrl.value = generateResponsiveUrl(props.src);
};

// 初始化懒加载
const initLazyLoading = () => {
  if (props.lazy && 'IntersectionObserver' in window && imageContainer.value) {
    observer.value = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          loadImage();
          if (observer.value) {
            observer.value.unobserve(entry.target);
          }
        }
      });
    }, {
      root: null,
      rootMargin: '200px', // 提前200px开始加载
      threshold: 0.1
    });

    // 观察当前元素
    observer.value.observe(imageContainer.value);
  } else {
    // 不支持懒加载，直接加载图片
    loadImage();
  }
};

onMounted(() => {
  initLazyLoading();
});

onUnmounted(() => {
  if (observer.value) {
    observer.value.disconnect();
  }
});
</script>

<style scoped>
.optimized-image {
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #f0f0f0;
  border-radius: 8px;
  transition: all 0.3s ease;
}

.image {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: all 0.5s ease;
  opacity: 0;
  animation: fadeIn 0.5s ease-in-out forwards;
}

.image-placeholder {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #f0f0f0;
}

.placeholder-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
}

.loader-spinner {
  width: 30px;
  height: 30px;
  border: 3px solid rgba(156, 39, 176, 0.3);
  border-radius: 50%;
  border-top: 3px solid #9C27B0;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}
</style>