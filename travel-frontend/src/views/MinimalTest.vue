<template>
  <div>
    <h1>最小测试</h1>
    <button @click="testMethod">测试方法</button>
  </div>
</template>

<script setup>
import { ref } from 'vue'

const testMethod = () => {
  alert('测试方法被调用')
  console.log('测试方法被调用')
}
</script>