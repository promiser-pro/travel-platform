<template>
  <div class="simple-test">
    <h1>测试页面</h1>
    <p>这是一个简单的测试页面</p>
    <button @click="showMessage">点击我</button>
  </div>
</template>

<script setup>
import { ref } from 'vue'

const showMessage = () => {
  alert('测试成功！')
}
</script>

<style scoped>
.simple-test {
  padding: 20px;
  text-align: center;
}

h1 {
  color: #333;
}

button {
  padding: 10px 20px;
  background-color: #4CAF50;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
}

button:hover {
  background-color: #45a049;
}
</style>