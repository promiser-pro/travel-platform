<template>
  <!-- 固定背景 -->
  <FixedBackground />
  
  <div class="attraction-list">
    <div class="container">
      <h1 class="page-title">景点列表</h1>
      <div class="filters">
        <div class="filter-item">
          <label>城市</label>
          <select v-model="filters.city">
            <option value="">全部城市</option>
            <option value="北京">北京</option>
            <option value="上海">上海</option>
            <option value="广州">广州</option>
            <option value="深圳">深圳</option>
            <option value="杭州">杭州</option>
          </select>
        </div>
        <div class="filter-item">
          <label>排序</label>
          <select v-model="filters.sort">
            <option value="rating">评分最高</option>
            <option value="price_asc">价格从低到高</option>
            <option value="price_desc">价格从高到低</option>
          </select>
        </div>
      </div>
      <div class="product-grid">
        <ProductCard
          v-for="(product, index) in products"
          :key="product.id"
          :product="product"
          class="product-card"
          :style="{ animationDelay: `${index * 0.08}s` }"
        />
      </div>
      <div class="pagination">
        <button @click="prevPage" :disabled="page === 1">上一页</button>
        <span>{{ page }} / {{ totalPages }}</span>
        <button @click="nextPage" :disabled="page >= totalPages">下一页</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import FixedBackground from '../components/FixedBackground.vue'
import { api } from '../services/api'

const page = ref(1)
const limit = ref(10)
const total = ref(0)
const products = ref([])
const filters = ref({
  city: '',
  sort: 'rating'
})

const totalPages = computed(() => {
  return Math.ceil(total.value / limit.value)
})

const fetchProducts = async () => {
  try {
    const response = await api.get('/api/products', {
      params: {
        type: 'attraction',
        page: page.value,
        limit: limit.value
      }
    })
    products.value = response.data.data.list
    total.value = response.data.data.total
  } catch (error) {
    console.error('获取景点列表失败:', error)
  }
}

const prevPage = () => {
  if (page.value > 1) {
    page.value--
    fetchProducts()
  }
}

const nextPage = () => {
  if (page.value < totalPages.value) {
    page.value++
    fetchProducts()
  }
}

onMounted(() => {
  fetchProducts()
})
</script>

<style scoped>
:root {
  --box-border: #ff3300;
  --box-border-focus: #ff0000;
  --box-shadow-glow: 0 0 0 3px rgba(255,51,0,0.3);
  --btn-bg: linear-gradient(135deg, #ff6600, #ff3300);
  --btn-hover-bg: linear-gradient(135deg, #ff3300, #cc0000);
  --tag-border: #ff6600;
  --tag-bg: rgba(255,102,0,0.1);
}

.attraction-list {
  padding: 60px 0;
  background: transparent;
  min-height: 100vh;
  position: relative;
}

.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 24px;
  position: relative;
  z-index: 1;
}

.page-title {
  font-size: 36px;
  font-weight: 700;
  margin-bottom: 40px;
  color: #ffffff;
  background: linear-gradient(135deg, #f59e0b, #f97316);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  text-align: center;
}

.filters {
  display: flex;
  gap: 20px;
  margin-bottom: 32px;
  background: linear-gradient(135deg, #ff9900 0%, #ff6600 100%);
  border: 3px solid #ff3300;
  border-radius: 24px;
  padding: 28px;
  box-shadow: 0 20px 35px -10px rgba(255, 51, 0, 0.5);
  transition: all 0.3s ease;
  position: relative;
  overflow: hidden;
}

.filters::before {
  content: '';
  position: absolute;
  top: -50%;
  right: -20%;
  width: 300px;
  height: 300px;
  background: radial-gradient(circle, rgba(255, 255, 0, 0.8) 0%, rgba(255, 255, 0, 0) 70%);
  border-radius: 50%;
  z-index: 1;
}

.filters::after {
  content: '';
  position: absolute;
  bottom: -10%;
  left: 0;
  width: 100%;
  height: 80px;
  background: repeating-linear-gradient(
    0deg,
    rgba(255, 102, 0, 0.3) 0px,
    rgba(255, 153, 0, 0.2) 10px,
    rgba(255, 102, 0, 0.3) 20px
  );
  clip-path: polygon(0% 100%, 5% 80%, 10% 90%, 15% 70%, 20% 85%, 25% 60%, 30% 75%, 35% 50%, 40% 65%, 45% 40%, 50% 55%, 55% 30%, 60% 45%, 65% 25%, 70% 40%, 75% 20%, 80% 35%, 85% 15%, 90% 30%, 95% 10%, 100% 25%, 100% 100%);
  z-index: 1;
}

.filters:hover {
  background: linear-gradient(135deg, #ff6600 0%, #ff3300 100%);
  box-shadow: 0 30px 45px -12px rgba(255, 51, 0, 0.6);
  border-color: #ff0000;
  transform: translateY(-2px);
}

.filters:hover::before {
  transform: scale(1.1);
  transition: transform 0.3s ease;
}

.filters:hover::after {
  animation: wave 3s ease-in-out infinite;
}

@keyframes wave {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-5px); }
}

.filter-item {
  display: flex;
  align-items: center;
  gap: 12px;
  position: relative;
  z-index: 2;
}

.filter-item label {
  font-size: 16px;
  color: #ffffff;
  font-weight: 600;
  text-shadow: 0 0 10px rgba(0, 0, 0, 0.5);
}

.filter-item select {
  padding: 12px 20px;
  background: rgba(255, 255, 255, 0.25);
  border: 2px solid #ffffff;
  border-radius: 8px;
  font-size: 16px;
  color: #333333;
  font-weight: 500;
  transition: all 0.3s ease;
  min-width: 180px;
}

.filter-item select:hover {
  background: rgba(255, 255, 255, 0.35);
  border-color: #ffcc00;
  box-shadow: 0 0 10px rgba(255, 204, 0, 0.5);
}

.filter-item select:focus {
  outline: none;
  border-color: #ffcc00;
  border-width: 2px;
  box-shadow: 0 0 15px rgba(255, 204, 0, 0.7);
  background: rgba(255, 255, 255, 0.4);
}

.product-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 24px;
  margin-bottom: 32px;
}

.product-card {
  animation: slideUp 0.6s ease-out forwards;
  opacity: 0;
  transform: translateY(30px);
}

@keyframes slideUp {
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.pagination {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 16px;
  background: rgba(30, 20, 15, 0.75);
  backdrop-filter: blur(16px);
  border: 1px solid rgba(255, 200, 150, 0.25);
  border-radius: 24px;
  padding: 16px 24px;
  box-shadow: 0 20px 35px -10px rgba(0, 0, 0, 0.4);
  transition: all 0.3s ease;
}

.pagination:hover {
  background: rgba(45, 30, 20, 0.85);
  backdrop-filter: blur(20px);
  box-shadow: 0 30px 45px -12px rgba(0, 0, 0, 0.5);
}

.pagination button {
  padding: 10px 20px;
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 200, 150, 0.3);
  border-radius: 8px;
  color: #d4a373;
  cursor: pointer;
  transition: all 0.3s ease;
  font-size: 14px;
  font-weight: 500;
}

.pagination button:hover:not(:disabled) {
  background: linear-gradient(135deg, #f59e0b, #f97316);
  border-color: #f59e0b;
  color: white;
  transform: translateY(-2px);
  box-shadow: 0 4px 8px rgba(245, 158, 11, 0.3);
}

.pagination button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.pagination span {
  font-size: 14px;
  color: #d4a373;
  font-weight: 500;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .attraction-list {
    padding: 40px 0;
  }
  
  .container {
    padding: 0 16px;
  }
  
  .page-title {
    font-size: 28px;
    margin-bottom: 24px;
  }
  
  .filters {
    flex-direction: column;
    gap: 16px;
    padding: 16px;
  }
  
  .filter-item {
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
  }
  
  .filter-item select {
    width: 100%;
  }
  
  .product-grid {
    grid-template-columns: 1fr;
    gap: 16px;
  }
  
  .pagination {
    padding: 12px 16px;
  }
  
  .pagination button {
    padding: 8px 16px;
  }
}
</style>