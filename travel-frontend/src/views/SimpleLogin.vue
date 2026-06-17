<template>
  <div class="simple-login">
    <h1>简单登录</h1>
    <div class="form-group">
      <input type="text" v-model="username" placeholder="用户名">
      <div v-if="errors.username" class="error">{{ errors.username }}</div>
    </div>
    <div class="form-group">
      <input type="password" v-model="password" placeholder="密码">
      <div v-if="errors.password" class="error">{{ errors.password }}</div>
    </div>
    <button @click="handleLogin" :disabled="isLoading">
      {{ isLoading ? '登录中...' : '登录' }}
    </button>
    <div v-if="message" :class="['message', messageType]">{{ message }}</div>
  </div>
</template>

<script>
export default {
  data() {
    return {
      username: '',
      password: '',
      isLoading: false,
      message: '',
      messageType: '',
      errors: {
        username: '',
        password: ''
      }
    }
  },
  methods: {
    validateForm() {
      this.errors.username = this.username ? '' : '请输入用户名';
      this.errors.password = this.password ? '' : '请输入密码';
      return this.errors.username === '' && this.errors.password === '';
    },
    handleLogin() {
      if (!this.validateForm()) {
        return;
      }
      
      this.isLoading = true;
      this.message = '';
      
      console.log('开始登录');
      console.log('用户名:', this.username);
      console.log('密码:', this.password);
      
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
        this.isLoading = false;
        if (data.success) {
          this.message = '登录成功！';
          this.messageType = 'success';
        } else {
          this.message = data.message || '登录失败';
          this.messageType = 'error';
        }
      })
      .catch(error => {
        console.error('错误:', error);
        this.isLoading = false;
        this.message = '网络连接失败';
        this.messageType = 'error';
      });
    }
  }
}
</script>

<style>
.simple-login {
  max-width: 400px;
  margin: 0 auto;
  padding: 20px;
  border: 1px solid #ddd;
  border-radius: 8px;
  background-color: #f9f9f9;
}

.form-group {
  margin-bottom: 15px;
}

input {
  width: 100%;
  padding: 10px;
  border: 1px solid #ddd;
  border-radius: 4px;
  box-sizing: border-box;
}

.error {
  color: red;
  font-size: 12px;
  margin-top: 5px;
}

button {
  width: 100%;
  padding: 10px;
  background-color: #4CAF50;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
}

button:disabled {
  background-color: #ccc;
  cursor: not-allowed;
}

.message {
  margin-top: 15px;
  padding: 10px;
  border-radius: 4px;
  text-align: center;
}

.message.success {
  background-color: #d4edda;
  color: #155724;
  border: 1px solid #c3e6cb;
}

.message.error {
  background-color: #f8d7da;
  color: #721c24;
  border: 1px solid #f5c6cb;
}
</style>