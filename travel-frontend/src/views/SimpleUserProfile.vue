<template>
  <div class="user-profile">
    <div class="container">
      <h1>个人中心</h1>
      <form class="profile-form">
        <div class="form-group">
          <label for="username">用户名</label>
          <input type="text" id="username" v-model="username" required>
        </div>
        <div class="form-group">
          <label for="email">邮箱</label>
          <input type="email" id="email" v-model="email" required>
        </div>
        <button type="button" class="update-btn" @click="handleClick">
          更新信息
        </button>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'

const username = ref('testuser')
const email = ref('testuser@example.com')

const handleClick = () => {
  alert('按钮被点击')
  console.log('按钮被点击')
  console.log('用户名:', username.value)
  console.log('邮箱:', email.value)
}
</script>

<style scoped>
.user-profile {
  padding: 20px;
}

.container {
  max-width: 600px;
  margin: 0 auto;
}

h1 {
  color: #333;
  margin-bottom: 20px;
}

.form-group {
  margin-bottom: 15px;
}

.form-group label {
  display: block;
  margin-bottom: 5px;
  font-weight: 500;
}

.form-group input {
  width: 100%;
  padding: 10px;
  border: 1px solid #e0e0e0;
  border-radius: 4px;
  font-size: 16px;
}

.update-btn {
  padding: 10px 20px;
  background-color: #4CAF50;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 16px;
}

.update-btn:disabled {
  background-color: #a5d6a7;
  cursor: not-allowed;
}

.form-message {
  padding: 10px;
  margin-top: 15px;
  border-radius: 4px;
}

.form-message.success {
  background-color: #e8f5e8;
  color: #2e7d32;
  border: 1px solid #c8e6c9;
}

.form-message.error {
  background-color: #ffebee;
  color: #c62828;
  border: 1px solid #ffcdd2;
}
</style>