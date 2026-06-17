<template>
  <div class="login-container">
    <h1>内联事件登录测试</h1>
    <input type="text" v-model="username" placeholder="用户名" value="user1">
    <input type="password" v-model="password" placeholder="密码" value="Admin123!">
    <button onclick="console.log('内联事件被触发'); this.$options.methods.handleLogin.call(this)">登录</button>
    <div id="login-status">{{ loginStatus }}</div>
  </div>
</template>

<script>
export default {
  data() {
    return {
      username: 'testuser',
      password: '123456',
      loginStatus: ''
    }
  },
  mounted() {
    console.log('InlineLogin组件挂载完成');
  },
  methods: {
    handleLogin() {
      console.log('登录方法被调用');
      console.log('用户名:', this.username);
      console.log('密码:', this.password);
      this.loginStatus = '正在登录...';
      
      // 直接使用XMLHttpRequest
      const xhr = new XMLHttpRequest();
      xhr.open('POST', '/api/auth/login', true);
      xhr.setRequestHeader('Content-Type', 'application/json');
      
      xhr.onreadystatechange = () => {
        console.log('XMLHttpRequest状态变化:', xhr.readyState, xhr.status);
        if (xhr.readyState === 4) {
          console.log('响应状态:', xhr.status);
          console.log('响应文本:', xhr.responseText);
          
          if (xhr.status === 200) {
            try {
              const data = JSON.parse(xhr.responseText);
              console.log('登录请求响应:', data);
              if (data.success) {
                this.loginStatus = '登录成功！';
                alert('登录成功！');
                // 处理token，去除Bearer前缀
                let token = data.token;
                if (token && token.startsWith('Bearer ')) {
                  token = token.substring(7);
                }
                localStorage.setItem('token', token);
                localStorage.setItem('user', JSON.stringify({ username: this.username }));
                console.log('登录成功，准备跳转到首页');
                window.location.href = '/';
              } else {
                this.loginStatus = '登录失败：' + (data.message || '请检查用户名和密码');
                alert('登录失败：' + (data.message || '请检查用户名和密码'));
              }
            } catch (e) {
              console.error('解析响应失败:', e);
              this.loginStatus = '登录失败，响应格式错误';
              alert('登录失败，响应格式错误');
            }
          } else {
            this.loginStatus = '登录失败，服务器错误';
            alert('登录失败，服务器错误');
          }
        }
      };
      
      xhr.onerror = () => {
        console.error('网络错误');
        this.loginStatus = '登录失败，请检查网络连接';
        alert('登录失败，请检查网络连接');
      };
      
      xhr.send(JSON.stringify({
        username: this.username,
        password: this.password
      }));
      console.log('登录请求已发送');
    }
  }
}
</script>

<style scoped>
.login-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100vh;
  background: #f5f5f5;
}

input {
  margin: 10px 0;
  padding: 10px;
  width: 300px;
  border: 1px solid #ddd;
  border-radius: 4px;
}

button {
  margin: 10px 0;
  padding: 10px 20px;
  background: #4CAF50;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
}

button:hover {
  background: #45a049;
}

#login-status {
  margin-top: 10px;
  padding: 10px;
  border-radius: 4px;
  width: 300px;
  text-align: center;
}
</style>