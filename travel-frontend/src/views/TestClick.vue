<template>
  <div class="test-click">
    <h1>测试点击事件</h1>
    <button @click="testClick">测试点击</button>
    <button @click="testHandleUpdate">测试handleUpdate</button>
    <div class="message" v-if="message">{{ message }}</div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import axios from 'axios'

const message = ref('')

const testClick = () => {
  console.log('测试点击事件')
  message.value = '测试点击事件被触发'
  alert('测试点击事件被触发')
}

const testHandleUpdate = () => {
  console.log('测试handleUpdate函数')
  message.value = '测试handleUpdate函数被触发'
  
  // 模拟API请求
  axios.get('http://localhost:8082/api/port/info')
    .then(response => {
      console.log('API响应:', response.data)
      message.value = 'API请求成功: ' + JSON.stringify(response.data)
    })
    .catch(error => {
      console.error('API请求失败:', error)
      message.value = 'API请求失败: ' + error.message
    })
}
</script>

<style scoped>
.test-click {
  padding: 20px;
  text-align: center;
}

button {
  margin: 10px;
  padding: 10px 20px;
  font-size: 16px;
  cursor: pointer;
}

.message {
  margin-top: 20px;
  padding: 10px;
  background-color: #f0f0f0;
  border-radius: 5px;
}
</style>