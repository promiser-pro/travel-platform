<template>
  <div class="test-container">
    <h1>测试个人中心页面</h1>
    <button @click="simulateLogin">模拟登录</button>
    <button @click="goToProfile">访问个人中心</button>
    <button @click="clearStorage">清除存储</button>
    <div class="status">
      <p>登录状态: {{ isLoggedIn ? '已登录' : '未登录' }}</p>
      <p>用户信息: {{ userInfo ? JSON.stringify(userInfo) : '无' }}</p>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()
const isLoggedIn = ref(false)
const userInfo = ref(null)

const simulateLogin = () => {
  // 模拟登录，存储用户信息和token
  const mockUser = {
    id: 1,
    username: 'testuser',
    email: 'test@example.com',
    phone: '13800138000'
  }
  
  localStorage.setItem('accessToken', 'mock-token')
  localStorage.setItem('refreshToken', 'mock-refresh-token')
  localStorage.setItem('user', JSON.stringify(mockUser))
  
  isLoggedIn.value = true
  userInfo.value = mockUser
  console.log('模拟登录成功，用户信息已存储')
}

const goToProfile = () => {
  router.push('/user/profile')
}

const clearStorage = () => {
  localStorage.removeItem('accessToken')
  localStorage.removeItem('refreshToken')
  localStorage.removeItem('user')
  
  isLoggedIn.value = false
  userInfo.value = null
  console.log('存储已清除')
}
</script>

<style scoped>
.test-container {
  max-width: 800px;
  margin: 0 auto;
  padding: 40px;
  text-align: center;
}

h1 {
  margin-bottom: 40px;
  color: #333;
}

button {
  margin: 10px;
  padding: 10px 20px;
  background-color: #4CAF50;
  color: white;
  border: none;
  border-radius: 5px;
  cursor: pointer;
  font-size: 16px;
}

button:hover {
  background-color: #45a049;
}

.status {
  margin-top: 40px;
  padding: 20px;
  background-color: #f5f5f5;
  border-radius: 5px;
  text-align: left;
}

p {
  margin: 10px 0;
  color: #666;
}
</style>