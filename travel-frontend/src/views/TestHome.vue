<template>
  <div class="test-home">
    <h1>测试首页</h1>
    <p>这是一个测试页面，用于验证路由是否正常工作。</p>
  </div>
</template>

<script setup>
// 测试页面脚本
</script>

<style scoped>
.test-home {
  min-height: 100vh;
  background-color: #0a141e;
  color: #ffffff;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 2rem;
  text-align: center;
}

h1 {
  font-size: 2.5rem;
  margin-bottom: 1rem;
  background: linear-gradient(135deg, #4f46e5, #ec4899, #06b6d4);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

p {
  font-size: 1.1rem;
  color: rgba(255, 255, 255, 0.8);
  max-width: 600px;
  line-height: 1.6;
}
</style>