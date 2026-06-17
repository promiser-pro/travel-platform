<template>
  <div class="alert-login">
    <h1>Alert登录</h1>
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
      alert('登录方法被调用');
      alert('用户名: ' + this.username);
      alert('密码: ' + this.password);
      
      this.message = '登录中...';
      alert('消息已设置: ' + this.message);
      
      // 模拟登录请求
      setTimeout(() => {
        alert('模拟登录请求完成');
        this.message = '登录失败：账户已被锁定';
        alert('消息已更新: ' + this.message);
      }, 1000);
    }
  }
}
</script>

<style>
.alert-login {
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