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
  
  // 直接测试控制台输出
  console.log('用户名:', username.value);
  console.log('密码:', password.value);
  
  // 模拟登录成功
  setTimeout(() => {
    console.log('登录成功');
    message.value = '登录成功！';
    alert('登录成功！');
  }, 1000);
}
</script>