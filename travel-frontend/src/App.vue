<template>
  <div class="app">
    <!-- 线条风格导航栏 -->
    <LineStyleNavbar />
    
    <!-- 页面内容 -->
    <main class="main-content">
      <router-view />
    </main>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import LineStyleNavbar from './components/LineStyleNavbar.vue';

// 侧边栏状态管理
const sidebarVisible = ref(false);
const openSidebar = () => {
  sidebarVisible.value = true;
};
</script>

<style>
/* 引入线条风格变量 */
@import './assets/styles/line-style-variables.css';

.app {
  height: auto;
  min-height: auto;
  background-color: var(--bg-body);
}

.main-content {
  position: relative;
  z-index: 1;
  width: 100%;
  min-height: calc(100vh - 80px);
  margin-top: 0;
  padding-top: 0;
}

/* 全局过渡效果 */
* {
  transition: background-color 0.3s ease, border-color 0.3s ease, color 0.3s ease;
}

/* 页面切换动画 */
.page-enter-active,
.page-leave-active {
  transition: opacity 0.3s ease, transform 0.3s ease;
}

.page-enter-from {
  opacity: 0;
  transform: translateX(20px);
}

.page-leave-to {
  opacity: 0;
  transform: translateX(-20px);
}
</style>
