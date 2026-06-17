<template>
  <div class="login">
    <h2>登录</h2>
    <div class="form">
      <div class="form-group">
        <label>用户名</label>
        <input type="text" v-model="username">
      </div>
      <div class="form-group">
        <label>密码</label>
        <input type="password" v-model="password">
      </div>
      <button @click="login">登录</button>
      <div style="color: red; margin-top: 10px; padding: 10px; border: 1px solid red; border-radius: 3px;">登录失败：账户已被锁定，请1小时后再试</div>
    </div>
  </div>
</template>

<script>
export default {
  data() {
    return {
      username: '',
      password: ''
    }
  },
  methods: {
    login() {
      // 登录逻辑
    }
  }
}
</script>

<style>
.login {
  width: 100%;
  height: 100vh;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  background-color: #f5f5f5;
}

.form {
  width: 300px;
  padding: 20px;
  background-color: white;
  border-radius: 5px;
  box-shadow: 0 0 10px rgba(0, 0, 0, 0.1);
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

.error {
  margin-top: 15px;
  padding: 10px;
  background-color: #fef0f0;
  color: #f56c6c;
  border: 1px solid #fbc4c4;
  border-radius: 3px;
  text-align: center;
}
</style>