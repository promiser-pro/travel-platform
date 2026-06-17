<template>
  <div>
    <h1>简单按钮测试</h1>
    <button @click="handleClick">点击测试</button>
    <div v-if="message">{{ message }}</div>
  </div>
</template>

<script setup>
import { ref } from 'vue'

const message = ref('')

const handleClick = () => {
  message.value = '按钮被点击了！'
  console.log('按钮被点击了！')
}
</script>