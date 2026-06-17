<template>
  <div class="carousel-wrapper">
    <!-- 左按钮 -->
    <button class="carousel-btn prev-btn" @click="prevImage">
      <svg viewBox="0 0 60 60" fill="none" xmlns="http://www.w3.org/2000/svg">
        <!-- 外圈黑色实线 -->
        <circle cx="30" cy="30" r="26" stroke="#000" stroke-width="1.5" />
        <!-- 中圈灰色虚线 -->
        <circle cx="30" cy="30" r="20" stroke="#888" stroke-width="1" stroke-dasharray="6 4" />
        <!-- 内圈白色点线 -->
        <circle cx="30" cy="30" r="14" stroke="#fff" stroke-width="1" stroke-dasharray="2 4" />
        <!-- 放射线（黑色） -->
        <g stroke="#000" stroke-width="0.8">
          <line x1="30" y1="8" x2="30" y2="16" />
          <line x1="30" y1="44" x2="30" y2="52" />
          <line x1="8" y1="30" x2="16" y2="30" />
          <line x1="44" y1="30" x2="52" y2="30" />
          <line x1="14" y1="14" x2="20" y2="20" />
          <line x1="46" y1="46" x2="40" y2="40" />
          <line x1="14" y1="46" x2="20" y2="40" />
          <line x1="46" y1="14" x2="40" y2="20" />
        </g>
        <!-- 主力左箭头（黑色） -->
        <path d="M22 30 L14 30 L18 25 M14 30 L18 35" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
        <!-- 辅助左箭头（灰色虚线） -->
        <path d="M24 26 L16 26 L19 22 M16 26 L19 29" stroke="#888" stroke-width="1" stroke-dasharray="3 3" />
        <path d="M24 34 L16 34 L19 30 M16 34 L19 37" stroke="#888" stroke-width="1" stroke-dasharray="3 3" />
      </svg>
    </button>

    <!-- 图片展示区 -->
    <div class="carousel-image">
      <img :src="currentImage" :alt="product.name" />
    </div>

    <!-- 右按钮（镜像） -->
    <button class="carousel-btn next-btn" @click="nextImage">
      <svg viewBox="0 0 60 60" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="30" cy="30" r="26" stroke="#000" stroke-width="1.5" />
        <circle cx="30" cy="30" r="20" stroke="#888" stroke-width="1" stroke-dasharray="6 4" />
        <circle cx="30" cy="30" r="14" stroke="#fff" stroke-width="1" stroke-dasharray="2 4" />
        <g stroke="#000" stroke-width="0.8">
          <line x1="30" y1="8" x2="30" y2="16" />
          <line x1="30" y1="44" x2="30" y2="52" />
          <line x1="8" y1="30" x2="16" y2="30" />
          <line x1="44" y1="30" x2="52" y2="30" />
          <line x1="14" y1="14" x2="20" y2="20" />
          <line x1="46" y1="46" x2="40" y2="40" />
          <line x1="14" y1="46" x2="20" y2="40" />
          <line x1="46" y1="14" x2="40" y2="20" />
        </g>
        <path d="M38 30 L46 30 L42 25 M46 30 L42 35" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
        <path d="M36 26 L44 26 L41 22 M44 26 L41 29" stroke="#888" stroke-width="1" stroke-dasharray="3 3" />
        <path d="M36 34 L44 34 L41 30 M44 34 L41 37" stroke="#888" stroke-width="1" stroke-dasharray="3 3" />
      </svg>
    </button>

    <!-- 底部指示点（可选） -->
    <div class="carousel-dots" v-if="product.images && product.images.length > 1">
      <span v-for="(_, idx) in product.images" :key="idx"
            :class="{ active: idx === currentIndex }"
            @click="currentIndex = idx"></span>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue';

const props = defineProps({
  product: {
    type: Object,
    required: true
  }
});

const currentIndex = ref(0);

const currentImage = computed(() => {
  if (!props.product.images || props.product.images.length === 0) {
    return '/placeholder-image.jpg';
  }
  return props.product.images[currentIndex.value];
});

const prevImage = () => {
  if (!props.product.images) return;
  const len = props.product.images.length;
  currentIndex.value = (currentIndex.value - 1 + len) % len;
};

const nextImage = () => {
  if (!props.product.images) return;
  const len = props.product.images.length;
  currentIndex.value = (currentIndex.value + 1) % len;
};
</script>

<style scoped>
.carousel-wrapper {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 24px;
  position: relative;
  width: 100%;
  max-width: 1000px;
  margin: 0 auto;
}

.carousel-image {
  flex: 1;
  height: 400px;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  border: 1.5px solid #000;
  border-radius: 12px;
  background: rgba(0,0,0,0.2);
}

.carousel-image img {
  max-width: 100%;
  max-height: 100%;
  object-fit: contain;
}

.carousel-btn {
  width: 60px;
  height: 60px;
  background: transparent;
  border: none;
  cursor: pointer;
  padding: 0;
  transition: transform 0.2s, filter 0.2s;
}

.carousel-btn svg {
  width: 100%;
  height: 100%;
  transition: all 0.2s;
}

/* 悬停效果：放大、线条加粗/变色 */
.carousel-btn:hover {
  transform: scale(1.05);
}
.carousel-btn:hover svg circle:first-child {
  stroke-width: 2;
  stroke: #333;
}
.carousel-btn:hover svg circle:nth-child(2) {
  stroke-dasharray: 3 3;
}
.carousel-btn:hover svg circle:nth-child(3) {
  stroke-dasharray: none;
  stroke: #ccc;
}
.carousel-btn:hover svg path:first-of-type {
  transform: translateX(2px);
  transition: transform 0.2s;
}
.carousel-btn:active {
  transform: scale(0.96);
}

/* 底部指示点（线条风格） */
.carousel-dots {
  position: absolute;
  bottom: -30px;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  gap: 12px;
}

.carousel-dots span {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  border: 1px solid #000;
  background: transparent;
  cursor: pointer;
  transition: all 0.2s;
}

.carousel-dots span.active {
  background: #000;
  transform: scale(1.2);
}
</style>