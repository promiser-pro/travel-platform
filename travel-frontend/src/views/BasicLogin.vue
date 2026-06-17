<template>
  <div class="basic-login">
    <h2>登录</h2>
    <div class="form-group">
      <input type="text" v-model="username" placeholder="用户名">
    </div>
    <div class="form-group">
      <input type="password" v-model="password" placeholder="密码">
    </div>
    <button @click="handleLogin">登录</button>
    <div class="message" v-if="message">{{ message }}</div>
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
    handleLogin() {
      this.message = '登录失败：账户已被锁定，请1小时后再试';
    }
  }
}
</script>

<style scoped>
.basic-login {
  width: 300px;
  margin: 100px auto;
  padding: 20px;
  border: 1px solid #ddd;
  border-radius: 5px;
}

.form-group {
  margin-bottom: 15px;
}

input {
  width: 100%;
  padding: 10px;
  border: 1px solid #ddd;
  border-radius: 3px;
}

button {
  width: 100%;
  padding: 10px;
  background-color: #4CAF50;
  color: white;
  border: none;
  border-radius: 3px;
  cursor: pointer;
}

.message {
  margin-top: 15px;
  padding: 10px;
  border-radius: 3px;
  text-align: center;
  background-color: #fef0f0;
  color: #f56c6c;
  border: 1px solid #fbc4c4;
}
</style>