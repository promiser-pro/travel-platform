<template>
  <div class="test-page">
    <h1>测试页面</h1>
    <p>这是一个测试页面，用于检查Vue应用是否能正常渲染。</p>
    <button @click="testButton">点击测试</button>
    <p>{{ testMessage }}</p>
  </div>
</template>

<script setup>
import { ref } from 'vue'

const testMessage = ref('Hello, Vue!')

const testButton = () => {
  alert('测试按钮被点击')
  console.log('测试按钮被点击')
  testMessage.value = '按钮被点击了！'
}
</script>

<style scoped>
.test-page {
  padding: 2rem;
  text-align: center;
}

h1 {
  color: #4CAF50;
}

button {
  padding: 0.5rem 1rem;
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