<template>
  <div class="login-container">
    <h1>登录测试</h1>
    <input type="text" v-model="username" placeholder="用户名">
    <input type="password" v-model="password" placeholder="密码">
    <button @click="handleLogin">登录</button>
    <div v-if="message" :class="['message', messageType]">{{ message }}</div>
  </div>
</template>

<script setup>
import { ref } from 'vue'

const username = ref('')
const password = ref('')
const message = ref('')
const messageType = ref('')

const handleLogin = () => {
  console.log('登录按钮点击')
  message.value = '登录中...'
  messageType.value = 'error'
  
  setTimeout(() => {
    console.log('显示错误消息')
    message.value = '登录失败：账户已被锁定，请1小时后再试'
    messageType.value = 'error'
  }, 1000)
}
</script>

<style scoped>
.login-container {
  max-width: 400px;
  margin: 0 auto;
  padding: 20px;
  border: 1px solid #ddd;
  border-radius: 5px;
}

input {
  display: block;
  width: 100%;
  padding: 10px;
  margin: 10px 0;
  border: 1px solid #ddd;
  border-radius: 3px;
}

button {
  display: block;
  width: 100%;
  padding: 10px;
  background-color: #4CAF50;
  color: white;
  border: none;
  border-radius: 3px;
  cursor: pointer;
}

.message {
  margin-top: 10px;
  padding: 10px;
  border-radius: 3px;
}

.message.error {
  background-color: #f8d7da;
  color: #721c24;
  border: 1px solid #f5c6cb;
}
</style>