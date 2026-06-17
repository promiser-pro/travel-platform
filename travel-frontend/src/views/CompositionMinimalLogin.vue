<template>
  <div>
    <h1>登录</h1>
    <input v-model="username" placeholder="用户名">
    <input v-model="password" type="password" placeholder="密码">
    <button @click="login">登录</button>
    <p>{{ message }}</p>
  </div>
</template>

<script setup>
import { ref } from 'vue';

const username = ref('user1');
const password = ref('Admin123!');
const message = ref('');

function login() {
  console.log('登录按钮被点击');
  message.value = '登录中...';
  
  fetch('http://localhost:8082/api/auth/login', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      username: username.value,
      password: password.value
    })
  })
  .then(res => res.json())
  .then(data => {
    console.log('响应数据:', data);
    if (data.success) {
      message.value = '登录成功！';
      alert('登录成功！');
      window.location.href = '/' ;
    } else {
      message.value = '登录失败: ' + data.message;
      alert('登录失败: ' + data.message);
    }
  })
  .catch(err => {
    console.error('错误:', err);
    message.value = '网络错误';
    alert('网络错误');
  });
}
</script>