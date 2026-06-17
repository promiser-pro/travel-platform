<template>
  <div class="test-update">
    <h1>测试更新功能</h1>
    <button @click="updateProfile">更新信息</button>
    <div v-if="message" class="message" :class="{ success: isSuccess, error: !isSuccess }">
      {{ message }}
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import apiConfig from '../utils/apiConfig'

const message = ref('')
const isSuccess = ref(false)

const updateProfile = async () => {
  alert('updateProfile方法被调用')
  console.log('updateProfile方法被调用')
  message.value = '提交中...'
  
  try {
    const requestData = {
      id: 1,
      username: 'user2',
      email: 'user1@example.com',
      phone: '13800138001'
    }
    
    console.log('准备发送API请求:', requestData)
    
    const response = await fetch(apiConfig.getUrl('/user/update'), {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(requestData)
    })
    
    console.log('API请求返回状态:', response.status)
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }
    
    const result = await response.json()
    console.log('API响应结果:', result)
    
    if (result.success) {
      message.value = '更新成功！'
      isSuccess.value = true
    } else {
      throw new Error(result.message || '更新失败')
    }
  } catch (error) {
    console.error('更新失败:', error)
    message.value = `更新失败: ${error.message}`
    isSuccess.value = false
  }
}
</script>

<style scoped>
.test-update {
  max-width: 600px;
  margin: 0 auto;
  padding: 20px;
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

.message {
  margin-top: 15px;
  padding: 10px;
  border-radius: 4px;
}

.success {
  background-color: #d4edda;
  color: #155724;
  border: 1px solid #c3e6cb;
}

.error {
  background-color: #f8d7da;
  color: #721c24;
  border: 1px solid #f5c6cb;
}
</style>