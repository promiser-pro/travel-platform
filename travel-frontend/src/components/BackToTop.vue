<template>
  <transition name="fade">
    <button 
      v-if="isVisible" 
      class="back-to-top"
      @click="scrollToTop"
      aria-label="返回顶部"
    >
      <el-icon class="icon"><ArrowUp /></el-icon>
    </button>
  </transition>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { ArrowUp } from '@element-plus/icons-vue'

const isVisible = ref(false)

// 检查滚动位置
const checkScroll = () => {
  // 当滚动超过一屏时显示按钮
  isVisible.value = window.scrollY > window.innerHeight * 0.5
}

// 平滑滚动到顶部
const scrollToTop = () => {
  window.scrollTo({
    top: 0,
    behavior: 'smooth'
  })
}

// 生命周期
onMounted(() => {
  window.addEventListener('scroll', checkScroll)
  checkScroll() // 初始检查
})

onUnmounted(() => {
  window.removeEventListener('scroll', checkScroll)
})
</script>

<style scoped>
.back-to-top {
  position: fixed;
  bottom: 100px;
  right: 30px;
  width: 50px;
  height: 50px;
  border-radius: 50%;
  background: rgba(20, 15, 10, 0.9);
  backdrop-filter: blur(20px);
  border: 1px solid rgba(255, 165, 0, 0.3);
  color: #ff8c00;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 999;
  transition: all 0.3s ease;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
}

.back-to-top:hover {
  background: rgba(255, 165, 0, 0.2);
  border-color: rgba(255, 165, 0, 0.6);
  transform: translateY(-4px) scale(1.05);
  box-shadow: 0 8px 30px rgba(255, 165, 0, 0.3);
}

.back-to-top:active {
  transform: translateY(-2px) scale(0.95);
}

.icon {
  font-size: 24px;
  transition: all 0.3s ease;
}

.back-to-top:hover .icon {
  transform: translateY(-2px);
  filter: drop-shadow(0 0 8px rgba(255, 165, 0, 0.8));
}

/* 淡入淡出动画 */
.fade-enter-active,
.fade-leave-active {
  transition: all 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
  transform: translateY(20px);
}

/* 移动端适配 */
@media (max-width: 767px) {
  .back-to-top {
    bottom: 80px;
    right: 16px;
    width: 44px;
    height: 44px;
  }
  
  .icon {
    font-size: 20px;
  }
}
</style>