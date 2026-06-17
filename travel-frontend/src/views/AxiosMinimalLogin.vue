<template>
  <div>
    <h1>Axios登录测试</h1>
    <input type="text" v-model="username" placeholder="用户名" value="user1">
    <input type="password" v-model="password" placeholder="密码" value="Admin123!">
    <button @click="login">登录</button>
    <div>{{ message }}</div>
  </div>
</template>

<script>
import axios from 'axios'

export default {
  data() {
    return {
      username: 'testuser',
      password: '123456',
      message: ''
    }
  },
  methods: {
    login() {
      console.log('登录方法被调用');
      this.message = '正在登录...';
      
      axios.post('http://localhost:8081/api/auth/login', {
        username: this.username,
        password: this.password
      })
      .then(response => {
        console.log('登录响应:', response.data);
        if (response.data.success) {
          this.message = '登录成功！';
          localStorage.setItem('token', response.data.token);
          this.$router.push('/');
        } else {
          this.message = '登录失败：' + response.data.message;
        }
      })
      .catch(error => {
        console.error('登录错误:', error);
        this.message = '登录失败，请检查网络连接';
      });
    }
  }
}
</script>