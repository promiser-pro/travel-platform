<template>
  <div class="test">
    <h1>测试页面</h1>
    <button @click="testClick">点击测试</button>
  </div>
</template>

<script setup>
const testClick = () => {
  alert('测试点击事件')
  console.log('测试点击事件')
}
</script>

<style scoped>
.test {
  padding: 20px;
  text-align: center;
}

h1 {
  color: #333;
  margin-bottom: 20px;
}

button {
  padding: 10px 20px;
  background-color: #4CAF50;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 16px;
}

button:hover {
  background-color: #45a049;
}
</style>