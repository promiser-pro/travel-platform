<template>
  <div class="test-profile">
    <h1>测试页面</h1>
    <p>这是一个测试页面，用于检查路由是否正常工作。</p>
    <router-link to="/profile">前往个人中心</router-link>
  </div>
</template>

<script setup>
// 测试页面
</script>

<style scoped>
.test-profile {
  padding: 20px;
  text-align: center;
}

h1 {
  font-size: 24px;
  margin-bottom: 20px;
}

p {
  margin-bottom: 20px;
}

router-link {
  display: inline-block;
  padding: 10px 20px;
  background: #1890ff;
  color: white;
  text-decoration: none;
  border-radius: 4px;
}

router-link:hover {
  background: #40a9ff;
}
</style>