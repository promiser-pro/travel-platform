<template>
  <div class="test-container">
    <h1>错误消息显示测试</h1>
    <div class="error-message">登录失败：账户已被锁定，请1小时后再试</div>
  </div>
</template>

<script setup>
// 简单的测试组件
</script>

<style scoped>
.test-container {
  max-width: 400px;
  margin: 0 auto;
  padding: 20px;
  border: 1px solid #ddd;
  border-radius: 5px;
}

.error-message {
  color: red;
  margin-top: 15px;
  padding: 12px;
  border-radius: 8px;
  text-align: center;
  font-size: 14px;
  background-color: #fef0f0;
  border: 1px solid #fbc4c4;
}
</style>