<template>
  <div class="test-navbar-page">
    <Navbar />
    <div class="content">
      <h1>测试页面 - 包含导航栏</h1>
      <p>这是一个测试页面，用于检查导航栏是否正常显示。</p>
      <button @click="testClick">点击测试</button>
    </div>
  </div>
</template>

<script setup>
import Navbar from '../components/Navbar.vue';

const testClick = () => {
  console.log('测试点击成功！');
  alert('测试点击成功！');
};
</script>

<style scoped>
.test-navbar-page {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.content {
  flex: 1;
  padding: 2rem;
  text-align: center;
}

h1 {
  color: #4CAF50;
  margin-bottom: 1rem;
}

button {
  padding: 0.8rem 1.5rem;
  background-color: #4CAF50;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 1rem;
  transition: background-color 0.3s ease;
}

button:hover {
  background-color: #45a049;
}
</style>