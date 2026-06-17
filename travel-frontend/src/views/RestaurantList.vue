<template>
  <div class="restaurant-list">
    <div class="container">
      <h1 class="page-title">餐饮列表</h1>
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
          v-for="product in products"
          :key="product.id"
          :product="product"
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
        type: 'restaurant',
        page: page.value,
        limit: limit.value
      }
    })
    products.value = response.data.data.list
    total.value = response.data.data.total
  } catch (error) {
    console.error('获取餐饮列表失败:', error)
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
.restaurant-list {
  padding: 20px 0;
  background: #f5f5f5;
  min-height: 100vh;
}

.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 20px;
}

.page-title {
  font-size: 24px;
  font-weight: 600;
  margin-bottom: 24px;
  color: #333;
}

.filters {
  display: flex;
  gap: 20px;
  margin-bottom: 24px;
  background: #fff;
  padding: 16px;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.filter-item {
  display: flex;
  align-items: center;
  gap: 8px;
}

.filter-item label {
  font-size: 14px;
  color: #666;
}

.filter-item select {
  padding: 8px 12px;
  border: 1px solid #d9d9d9;
  border-radius: 4px;
  font-size: 14px;
}

.product-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 20px;
  margin-bottom: 24px;
}

.pagination {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 16px;
  background: #fff;
  padding: 16px;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.pagination button {
  padding: 8px 16px;
  border: 1px solid #d9d9d9;
  border-radius: 4px;
  background: #fff;
  cursor: pointer;
  transition: all 0.3s;
}

.pagination button:hover:not(:disabled) {
  border-color: #1890ff;
  color: #1890ff;
}

.pagination button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.pagination span {
  font-size: 14px;
  color: #666;
}
</style>