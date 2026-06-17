<template>
  <div class="test-container">
    <h1>测试handleUpdate方法</h1>
    <button @click="handleUpdate">点击测试</button>
    <div v-if="message" class="message">
      {{ message }}
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'

const message = ref('')

const handleUpdate = () => {
  alert('handleUpdate方法被调用')
  console.log('handleUpdate方法被调用')
  message.value = '方法调用成功！'
}
</script>

<style scoped>
.test-container {
  padding: 20px;
  text-align: center;
}

button {
  padding: 10px 20px;
  font-size: 16px;
  background-color: #4CAF50;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
}

button:hover {
  background-color: #45a049;
}

.message {
  margin-top: 20px;
  padding: 10px;
  background-color: #e8f5e8;
  color: #2e7d32;
  border-radius: 4px;
}
</style>