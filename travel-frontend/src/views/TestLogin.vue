<template>
  <div class="test-login">
    <h1>测试登录</h1>
    <input type="text" v-model="username" placeholder="用户名">
    <input type="password" v-model="password" placeholder="密码">
    <button @click="testLogin">登录</button>
    <div v-if="message">{{ message }}</div>
  </div>
</template>

<script>
export default {
  data() {
    return {
      username: '',
      password: '',
      message: ''
    }
  },
  methods: {
    testLogin() {
      console.log('开始登录');
      fetch('http://localhost:8084/api/auth/login', {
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
        console.log('响应状态:', response.status);
        return response.json();
      })
      .then(data => {
        console.log('响应数据:', data);
        this.message = data.message;
      })
      .catch(error => {
        console.error('错误:', error);
        this.message = '网络错误';
      });
    }
  }
}
</script>

<style>
.test-login {
  padding: 20px;
}

input {
  display: block;
  margin: 10px 0;
  padding: 10px;
  width: 300px;
}

button {
  padding: 10px 20px;
  background-color: #4CAF50;
  color: white;
  border: none;
  cursor: pointer;
}

button:hover {
  background-color: #45a049;
}

.message {
  margin-top: 20px;
  padding: 10px;
  background-color: #f0f0f0;
}
</style>