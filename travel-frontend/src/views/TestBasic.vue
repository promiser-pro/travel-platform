<template>
  <div class="test-page">
    <h1>测试页面</h1>
    <p>这是一个简单的测试页面，用于验证应用的基本渲染功能。</p>
    <el-button type="primary" @click="testClick">点击测试</el-button>
  </div>
</template>

<script setup>
import { ref } from 'vue'

const testClick = () => {
  alert('测试点击成功！');
}
</script>

<style scoped>
.test-page {
  padding: 20px;
  text-align: center;
}

h1 {
  color: #4CAF50;
  margin-bottom: 20px;
}

p {
  margin-bottom: 30px;
  font-size: 16px;
}
</style>