<template>
  <div class="test-container">
    <h1>测试Fetch请求</h1>
    <button class="test-btn" @click="testLogin">测试登录API</button>
    <div class="result" v-if="result">
      <pre>{{ result }}</pre>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'

const result = ref('')

const testLogin = async () => {
  result.value = '正在测试...'
  
  try {
    console.log('开始发送登录请求')
    const response = await fetch('/api/auth/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        username: 'testuser',
        password: '123456'
      })
    })
    
    console.log('响应状态:', response.status)
    const data = await response.json()
    console.log('登录请求响应:', data)
    
    result.value = JSON.stringify(data, null, 2)
  } catch (error) {
    console.error('登录请求错误:', error)
    result.value = '错误: ' + error.message
  }
}
</script>

<style scoped>
.test-container {
  padding: 20px;
  max-width: 800px;
  margin: 0 auto;
}

.test-btn {
  padding: 10px 20px;
  background-color: #4CAF50;
  color: white;
  border: none;
  border-radius: 5px;
  font-size: 16px;
  cursor: pointer;
}

.test-btn:hover {
  background-color: #45a049;
}

.result {
  margin-top: 20px;
  padding: 10px;
  border: 1px solid #ddd;
  border-radius: 5px;
  background-color: #f9f9f9;
}

pre {
  white-space: pre-wrap;
  font-family: monospace;
}
</style>