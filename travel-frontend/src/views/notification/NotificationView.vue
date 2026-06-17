<template>
  <div class="notification-view">
    <NotificationList />
  </div>
</template>

<script setup>
import NotificationList from '../../components/notification/NotificationList.vue'
</script>

<style scoped>
.notification-view {
  min-height: 100vh;
  background: #f8f9fa;
  padding-top: 80px;
}
</style>
