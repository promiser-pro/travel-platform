<template>
  <div class="simplified-profile">
    <h1>简化用户中心</h1>
    <form>
      <div class="form-group">
        <label for="username">用户名</label>
        <input type="text" id="username" v-model="form.username">
      </div>
      <div class="form-group">
        <label for="email">邮箱</label>
        <input type="email" id="email" v-model="form.email">
      </div>
      <button type="button" @click="handleUpdate">更新信息</button>
      <div v-if="message" class="message">
        {{ message }}
      </div>
    </form>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import apiConfig from '../utils/apiConfig'

const form = ref({
  username: 'user1',
  email: 'user1@example.com'
})

const message = ref('')

const handleUpdate = async () => {
  alert('handleUpdate方法被调用')
  console.log('handleUpdate方法被调用')
  message.value = '开始更新...'
  
  try {
    const requestData = {
      id: 1,
      username: form.value.username,
      email: form.value.email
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
    } else {
      throw new Error(result.message || '更新失败')
    }
  } catch (error) {
    console.error('更新失败:', error)
    message.value = `更新失败: ${error.message}`
  }
}

onMounted(() => {
  console.log('简化用户中心组件挂载成功')
})
</script>

<style scoped>
.simplified-profile {
  padding: 20px;
  max-width: 400px;
  margin: 0 auto;
}

.form-group {
  margin-bottom: 15px;
}

label {
  display: block;
  margin-bottom: 5px;
}

input {
  width: 100%;
  padding: 8px;
  border: 1px solid #ddd;
  border-radius: 4px;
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

.message.success {
  background-color: #e8f5e8;
  color: #2e7d32;
}

.message.error {
  background-color: #ffebee;
  color: #c62828;
}
</style>