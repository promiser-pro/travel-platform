<template>
  <div id="app">
    <router-view v-if="isAuthenticated" />
    <router-view v-else />
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()
const isAuthenticated = ref(true) // 暂时设置为true，跳过登录验证

onMounted(() => {
  // const token = localStorage.getItem('token')
  // isAuthenticated.value = !!token
  // if (!token && window.location.pathname !== '/login') {
  //   router.push('/login')
  // }
})
</script>

<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: Arial, sans-serif;
  background-color: #f5f7fa;
}
</style>