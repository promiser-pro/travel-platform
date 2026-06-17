<template>
  <div class="minimal-login">
    <h1>最小登录</h1>
    <input type="text" v-model="username" placeholder="用户名">
    <input type="password" v-model="password" placeholder="密码">
    <button @click="login">登录</button>
    <p>{{ message }}</p>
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
    login() {
      this.message = '登录中...';
      const data = {
        username: this.username,
        password: this.password
      };
      
      const xhr = new XMLHttpRequest();
      xhr.open('POST', 'http://localhost:8084/api/auth/login', true);
      xhr.setRequestHeader('Content-Type', 'application/json');
      
      xhr.onload = function() {
        if (xhr.status === 200) {
          const response = JSON.parse(xhr.responseText);
          this.message = response.message;
        } else {
          this.message = '登录失败';
        }
      }.bind(this);
      
      xhr.onerror = function() {
        this.message = '网络错误';
      }.bind(this);
      
      xhr.send(JSON.stringify(data));
    }
  }
}
</script>

<style>
.minimal-login {
  max-width: 300px;
  margin: 0 auto;
  padding: 20px;
  border: 1px solid #ccc;
}

input {
  display: block;
  width: 100%;
  margin: 10px 0;
  padding: 10px;
  box-sizing: border-box;
}

button {
  width: 100%;
  padding: 10px;
  background-color: #4CAF50;
  color: white;
  border: none;
  cursor: pointer;
}

p {
  margin-top: 10px;
  text-align: center;
  color: red;
}
</style>