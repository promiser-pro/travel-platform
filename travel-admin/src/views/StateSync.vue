<template>
  <div class="state-sync">
    <h1>状态同步管理</h1>
    <el-divider />
    
    <StateSyncMonitor />
  </div>
</template>

<script setup>
import StateSyncMonitor from '../components/StateSyncMonitor.vue';
</script>

<style scoped>
.state-sync {
  padding: 20px;
}

h1 {
  font-size: 24px;
  font-weight: bold;
  margin-bottom: 20px;
  color: #303133;
}
</style>