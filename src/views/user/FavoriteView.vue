<template>
  <div class="favorite-view">
    <BaseCard class="favorite-card">
      <h2 class="card-title">我的收藏</h2>
      <div v-if="favorites.length === 0" class="empty-state">
        <div class="empty-icon">❤️</div>
        <h3 class="empty-title">还没有收藏</h3>
        <p class="empty-text">浏览景点、酒店、餐饮和线路，点击收藏按钮添加到收藏夹</p>
        <router-link to="/attractions" class="browse-btn">开始浏览</router-link>
      </div>
      <div v-else class="favorite-grid">
        <ProductCard 
          v-for="item in favorites" 
          :key="item.id"
          :product="item"
          :type="item.type"
          @toggle-favorite="toggleFavorite"
        />
      </div>
    </BaseCard>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useAuth } from '@/composables/useAuth';
import BaseCard from '@/components/common/BaseCard.vue';
import ProductCard from '@/components/product/ProductCard.vue';

const { userInfo, toggleFavorite } = useAuth();
const favorites = ref([]);

onMounted(() => {
  if (userInfo.value?.favorites) {
    favorites.value = userInfo.value.favorites;
  }
});
</script>

<style scoped>
.favorite-view {
  display: flex;
  flex-direction: column;
  gap: 2rem;
}

.favorite-card {
  padding: 2rem;
}

.card-title {
  font-size: 1.5rem;
  font-weight: bold;
  color: #fff;
  margin-bottom: 2rem;
}

.empty-state {
  text-align: center;
  padding: 4rem 2rem;
}

.empty-icon {
  font-size: 4rem;
  margin-bottom: 1rem;
  opacity: 0.5;
}

.empty-title {
  font-size: 1.2rem;
  font-weight: bold;
  color: rgba(255, 255, 255, 0.8);
  margin-bottom: 0.5rem;
}

.empty-text {
  font-size: 1rem;
  color: rgba(255, 255, 255, 0.6);
  margin-bottom: 2rem;
  max-width: 400px;
  margin-left: auto;
  margin-right: auto;
}

.browse-btn {
  display: inline-block;
  padding: 0.75rem 1.5rem;
  background: linear-gradient(45deg, #ff7e5f, #feb47b);
  border: none;
  border-radius: 8px;
  color: #fff;
  font-size: 0.9rem;
  font-weight: 500;
  text-decoration: none;
  transition: all 0.3s ease;
}

.browse-btn:hover {
  background: linear-gradient(45deg, #feb47b, #ff7e5f);
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(255, 126, 95, 0.3);
}

.favorite-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 1.5rem;
}

@media (max-width: 768px) {
  .favorite-card {
    padding: 1.5rem;
  }
  
  .favorite-grid {
    grid-template-columns: 1fr;
  }
}
</style>