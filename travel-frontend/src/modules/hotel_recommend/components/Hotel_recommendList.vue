
<template>
  <div class="hotel_recommend-list">
    <div v-if="loading" class="loading-state">
      <div v-for="i in 3" :key="i" class="skeleton-card"></div>
    </div>
    <div v-else class="card-grid">
      <div v-for="item in data" :key="item.id" class="card">
        <img :src="item.image" :alt="item.name" class="card-image">
        <div class="card-content">
          <h3 class="card-title">{{ item.name }}</h3>
          <div class="card-price">¥{{ item.price }}</div>
          <div class="card-rating">⭐ {{ item.rating }}</div>
          <div class="card-tags"><span v-for="tag in item.tags" :key="tag" class="tag">{{ tag }}</span></div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { useHotel_recommendStore } from './../stores/hotelRecommendStore'

const store = useHotel_recommendStore()
const loading = ref(false)
const data = ref([])

onMounted(async () => {
  await store.initialize()
  data.value = store.data
  loading.value = store.loading
})

onUnmounted(() => {
  store.stopPolling()
})
</script>

<style scoped>
.hotel_recommend-list {
  padding: 20px;
}

.loading-state {
  display: flex;
  gap: 20px;
  flex-wrap: wrap;
}

.skeleton-card {
  width: 300px;
  height: 200px;
  background: rgba(30, 20, 15, 0.75);
  backdrop-filter: blur(16px);
  border: 1px solid rgba(255, 200, 150, 0.25);
  border-radius: 24px;
  animation: pulse 1.5s ease-in-out infinite;
}

@keyframes pulse {
  0%, 100% {
    opacity: 1;
  }
  50% {
    opacity: 0.6;
  }
}

.card-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 20px;
}

.card {
  background: rgba(30, 20, 15, 0.75);
  backdrop-filter: blur(16px);
  border: 1px solid rgba(255, 200, 150, 0.25);
  border-radius: 24px;
  overflow: hidden;
  transition: all 0.3s ease;
  cursor: pointer;
}

.card:hover {
  transform: translateY(-8px);
  box-shadow: 0 12px 24px rgba(249, 115, 22, 0.3);
}

.card-image {
  width: 100%;
  height: 200px;
  object-fit: cover;
}

.card-content {
  padding: 16px;
}

.card-title {
  font-size: 18px;
  font-weight: 600;
  color: white;
  margin-bottom: 8px;
}

.card-price {
  font-size: 16px;
  font-weight: 600;
  color: #f97316;
  margin-bottom: 8px;
}

.card-rating {
  font-size: 14px;
  color: #fbbf24;
  margin-bottom: 8px;
}

.card-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.tag {
  background: rgba(255, 200, 150, 0.2);
  color: #ffedd5;
  border-radius: 20px;
  padding: 4px 12px;
  font-size: 12px;
}
</style>
