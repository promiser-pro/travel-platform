<template>
  <div class="login-container">
    <h2>简单登录 - 传统Vue语法</h2>
    <div class="form-group">
      <label>用户名:</label>
      <input type="text" v-model="username" value="user1">
    </div>
    <div class="form-group">
      <label>密码:</label>
      <input type="password" v-model="password" value="Admin123!">
    </div>
    <button @click="handleLogin">登录</button>
    <div class="message">{{ message }}</div>
  </div>
</template>

<script>
export default {
  name: 'SimpleTraditionalLogin',
  data() {
    return {
      username: 'testuser',
      password: '123456',
      message: ''
    }
  },
  methods: {
    handleLogin() {
      console.log('登录方法被调用')
      console.log('用户名:', this.username)
      console.log('密码:', this.password)
      
      this.message = '正在登录...'
      
      fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          username: this.username,
          password: this.password
        })
      })
      .then(response => {
        console.log('响应状态:', response.status)
        return response.json()
      })
      .then(data => {
        console.log('响应数据:', data)
        if (data.success) {
          this.message = '登录成功！'
          localStorage.setItem('token', data.token.replace('Bearer ', ''))
          localStorage.setItem('user', JSON.stringify({ username: this.username }))
          setTimeout(() => {
            window.location.href = '/'
          }, 1000)
        } else {
          this.message = '登录失败: ' + data.message
        }
      })
      .catch(error => {
        console.error('登录错误:', error)
        this.message = '登录失败: ' + (error.message || '网络错误')
      })
    }
  }
}
</script>

<style scoped>
.login-container {
  max-width: 400px;
  margin: 100px auto;
  padding: 20px;
  border: 1px solid #ddd;
  border-radius: 8px;
  box-shadow: 0 2px 10px rgba(0,0,0,0.1);
}

.form-group {
  margin-bottom: 15px;
}

label {
  display: block;
  margin-bottom: 5px;
  font-weight: bold;
}

input {
  width: 100%;
  padding: 8px;
  border: 1px solid #ddd;
  border-radius: 4px;
}

button {
  width: 100%;
  padding: 10px;
  background-color: #4CAF50;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 16px;
}

button:hover {
  background-color: #45a049;
}

.message {
  margin-top: 15px;
  padding: 10px;
  border-radius: 4px;
  text-align: center;
}
</style>