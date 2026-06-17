<template>
  <!-- 固定背景 -->
  <FixedBackground />
  
  <div class="attractions-list">
    <div class="container">
      <h1 class="page-title">热门景点</h1>
      
      <!-- 筛选栏 -->
      <div class="filter-bar">
        <div class="filter-content">
          <div class="filter-group">
            <label>目的地</label>
            <select v-model="localFilters.city">
              <option value="">全部</option>
              <option value="北京">北京</option>
              <option value="上海">上海</option>
              <option value="杭州">杭州</option>
              <option value="成都">成都</option>
              <option value="西安">西安</option>
            </select>
          </div>
          
          <div class="filter-group">
            <label>价格区间</label>
            <div class="price-range">
              <input type="number" v-model="localFilters.priceMin" placeholder="最低" />
              <span>-</span>
              <input type="number" v-model="localFilters.priceMax" placeholder="最高" />
            </div>
          </div>
          
          <div class="filter-group">
            <label>评分</label>
            <select v-model="localFilters.rating">
              <option value="">全部</option>
              <option value="4">≥4星</option>
              <option value="3">≥3星</option>
            </select>
          </div>
          
          <div class="filter-group">
            <label>景点类型</label>
            <select v-model="localFilters.type">
              <option value="">全部</option>
              <option value="自然">自然景观</option>
              <option value="人文">人文景观</option>
            </select>
          </div>
          
          <div class="filter-group">
            <label>排序</label>
            <select v-model="localSort">
              <option value="default">默认排序</option>
              <option value="price_asc">价格升序</option>
              <option value="rating_desc">评分降序</option>
            </select>
          </div>
          
          <button class="reset-btn" @click="resetFilters">重置筛选</button>
          <button class="apply-btn" @click="applyFilters">应用筛选</button>
        </div>
      </div>
      
      <!-- 搜索结果信息 -->
      <div v-if="searchQuery" class="search-info">
        <h2>搜索结果: {{ searchQuery }}</h2>
        <p>找到 {{ attractionStore.total }} 个景点</p>
      </div>
      
      <!-- 加载状态 -->
      <div v-if="attractionStore.loading" class="loading-container">
        <div v-for="i in 15" :key="i" class="skeleton-card"></div>
      </div>
      
      <!-- 空状态 -->
      <div v-else-if="attractionStore.list.length === 0" class="empty-state">
        <div class="empty-content">
          <div class="empty-icon">🔍</div>
          <h3>没有找到符合条件的景点</h3>
          <p>试试调整筛选条件或看看其他热门目的地</p>
          <button class="primary-btn" @click="resetFilters">清除筛选</button>
        </div>
      </div>
      
      <!-- 景点列表 -->
      <div v-else class="attractions-grid">
        <ProductCard
          v-for="(attraction, index) in attractionStore.list"
          :key="attraction.id"
          :product="{
            id: attraction.id,
            type: 'attraction',
            name: attraction.name,
            cover_image: attraction.images[0],
            coverImage: attraction.images[0],
            city: attraction.city,
            rating: attraction.rating,
            review_count: attraction.reviewCount,
            price_start: attraction.priceStart,
            priceStart: attraction.priceStart,
            tags: attraction.tags,
            slug: attraction.name.toLowerCase().replace(/\s+/g, '-')
          }"
          class="product-card"
          :style="{ animationDelay: `${index * 0.08}s` }"
        />
      </div>
      
      <!-- 翻页组件 -->
      <Pagination
        v-if="!attractionStore.loading && attractionStore.total > 0"
        :total="attractionStore.total"
        :current-page="attractionStore.currentPage"
        :page-size="attractionStore.pageSize"
        @page-change="onPageChange"
        class="custom-pagination"
      />
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch, onUnmounted } from 'vue'
import { useRoute } from 'vue-router'
import FixedBackground from '../components/FixedBackground.vue'
import Pagination from '../components/Pagination.vue'
import { useAttractionStore } from '../stores/attraction'

const route = useRoute()
const attractionStore = useAttractionStore()

// 本地筛选条件
const localFilters = ref({
  city: '',
  priceMin: null,
  priceMax: null,
  rating: null,
  type: null
})

// 本地排序
const localSort = ref('default')

// 搜索查询
const searchQuery = ref('')

// 收藏状态
const favorites = ref(new Set(JSON.parse(localStorage.getItem('favorites') || '[]')))

// Intersection Observer 实例
const observer = ref(null)

// 初始化数据
onMounted(() => {
  attractionStore.fetchList()
  // 检查是否是搜索结果页
  if (route.query.q) {
    searchQuery.value = route.query.q
  }
  
  // 初始化 Intersection Observer
  initObserver()
})

// 初始化 Intersection Observer
const initObserver = () => {
  observer.value = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible')
        // 一旦可见，就停止观察
        observer.value.unobserve(entry.target)
      }
    })
  }, {
    threshold: 0.1
  })
  
  // 观察所有卡片
  setTimeout(() => {
    const cards = document.querySelectorAll('.attraction-card')
    cards.forEach((card) => {
      observer.value.observe(card)
    })
  }, 100)
}

// 应用筛选
const applyFilters = () => {
  // 转换筛选条件
  const filters = {
    city: localFilters.value.city || null,
    priceMin: localFilters.value.priceMin || null,
    priceMax: localFilters.value.priceMax || null,
    rating: localFilters.value.rating || null,
    type: localFilters.value.type || null
  }
  
  // 应用筛选
  attractionStore.setFilters(filters)
  // 应用排序
  attractionStore.setSort(localSort.value)
  
  // 重新观察卡片
  setTimeout(() => {
    initObserver()
  }, 100)
}

// 重置筛选
const resetFilters = () => {
  localFilters.value = {
    city: '',
    priceMin: null,
    priceMax: null,
    rating: null,
    type: null
  }
  localSort.value = 'default'
  attractionStore.resetFilters()
  
  // 重新观察卡片
  setTimeout(() => {
    initObserver()
  }, 100)
}

// 页码变化
const onPageChange = (page) => {
  attractionStore.setPage(page)
  // 翻页后自动滚动到顶部
  window.scrollTo({ top: 0, behavior: 'smooth' })
  
  // 重新观察卡片
  setTimeout(() => {
    initObserver()
  }, 300)
}

// 收藏相关
const isFavorite = (id) => {
  return favorites.value.has(id)
}

const toggleFavorite = (id) => {
  if (favorites.value.has(id)) {
    favorites.value.delete(id)
  } else {
    favorites.value.add(id)
  }
  localStorage.setItem('favorites', JSON.stringify([...favorites.value]))
}

// 清理
onUnmounted(() => {
  if (observer.value) {
    observer.value.disconnect()
  }
})
</script>

<style scoped>
.attractions-list {
  min-height: 100vh;
  background: transparent;
  position: relative;
  padding: 60px 0;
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

/* 筛选栏 */
.filter-bar {
  background: rgba(30, 20, 15, 0.75);
  backdrop-filter: blur(16px);
  border: 1px solid rgba(255, 200, 150, 0.25);
  border-radius: 24px;
  padding: 24px;
  margin-bottom: 32px;
  box-shadow: 0 20px 35px -10px rgba(0, 0, 0, 0.4);
  transition: all 0.3s ease;
}

.filter-bar:hover {
  background: rgba(45, 30, 20, 0.85);
  backdrop-filter: blur(20px);
  box-shadow: 0 30px 45px -12px rgba(0, 0, 0, 0.5);
}

.filter-content {
  display: flex;
  flex-wrap: wrap;
  gap: 20px;
  align-items: center;
}

.filter-group {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.filter-group label {
  font-size: 14px;
  color: #d4a373;
  font-weight: 500;
}

.filter-group select,
.filter-group input {
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 200, 150, 0.3);
  border-radius: 8px;
  padding: 10px 16px;
  color: #ffffff;
  font-size: 14px;
  transition: all 0.3s ease;
}

.filter-group select:focus,
.filter-group input:focus {
  outline: none;
  border-color: #f59e0b;
  box-shadow: 0 0 0 2px rgba(245, 158, 11, 0.2);
}

.price-range {
  display: flex;
  align-items: center;
  gap: 12px;
}

.price-range input {
  width: 100px;
}

.reset-btn, .apply-btn {
  padding: 10px 20px;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.3s ease;
  font-weight: 500;
  border-radius: 8px;
}

.reset-btn {
  background: rgba(255, 200, 150, 0.1);
  border: 1px solid rgba(255, 200, 150, 0.3);
  color: #d4a373;
}

.apply-btn {
  background: linear-gradient(135deg, #f59e0b, #f97316);
  border: none;
  color: white;
  box-shadow: 0 4px 8px rgba(245, 158, 11, 0.3);
}

.reset-btn:hover {
  background: linear-gradient(135deg, #f59e0b, #f97316);
  border-color: #f59e0b;
  color: white;
  transform: translateY(-2px);
  box-shadow: 0 4px 8px rgba(245, 158, 11, 0.3);
}

.apply-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 16px rgba(245, 158, 11, 0.4);
}

/* 搜索信息 */
.search-info {
  margin-bottom: 24px;
  background: rgba(30, 20, 15, 0.75);
  backdrop-filter: blur(16px);
  border: 1px solid rgba(255, 200, 150, 0.25);
  border-radius: 16px;
  padding: 20px;
  box-shadow: 0 10px 20px rgba(0, 0, 0, 0.3);
}

.search-info h2 {
  font-size: 24px;
  color: #ffffff;
  margin-bottom: 8px;
  background: linear-gradient(135deg, #f59e0b, #f97316);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.search-info p {
  font-size: 16px;
  color: #d4a373;
}

/* 加载状态 */
.loading-container {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 24px;
}

.skeleton-card {
  background: rgba(30, 20, 15, 0.75);
  backdrop-filter: blur(16px);
  border: 1px solid rgba(255, 200, 150, 0.25);
  border-radius: 24px;
  height: 400px;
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

/* 空状态 */
.empty-state {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 50vh;
}

.empty-content {
  text-align: center;
  max-width: 400px;
  padding: 40px;
  background: rgba(30, 20, 15, 0.75);
  backdrop-filter: blur(16px);
  border: 1px solid rgba(255, 200, 150, 0.25);
  border-radius: 24px;
  box-shadow: 0 20px 35px -10px rgba(0, 0, 0, 0.4);
  animation: slideUp 0.8s ease-out;
}

.empty-icon {
  font-size: 48px;
  margin-bottom: 20px;
  color: #f59e0b;
}

.empty-content h3 {
  font-size: 20px;
  color: #ffffff;
  margin-bottom: 12px;
}

.empty-content p {
  font-size: 16px;
  color: #d4a373;
  margin-bottom: 24px;
}

/* 景点网格 */
.attractions-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 24px;
  margin-bottom: 32px;
}

/* 响应式设计 */
@media (max-width: 992px) {
  .attractions-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

.product-card {
  animation: slideUp 0.6s ease-out forwards;
  opacity: 0;
  transform: translateY(30px);
}

/* 加载更多 */
.load-more {
  display: flex;
  justify-content: center;
  margin-top: 32px;
}

.primary-btn {
  background: linear-gradient(135deg, #f59e0b, #f97316);
  color: white;
  border: none;
  border-radius: 12px;
  padding: 14px 28px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 4px 12px rgba(245, 158, 11, 0.3);
}

.primary-btn:hover {
  transform: translateY(-3px);
  box-shadow: 0 8px 16px rgba(245, 158, 11, 0.4);
}

/* 动画 */
@keyframes slideUp {
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* 自定义翻页组件样式 */
.custom-pagination {
  margin-top: 40px;
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 12px;
  padding: 16px 24px;
  background: rgba(30, 20, 15, 0.75);
  backdrop-filter: blur(16px);
  border-radius: 60px;
  border: 1px solid rgba(255, 200, 150, 0.25);
  flex-wrap: wrap;
  box-shadow: 0 20px 35px -10px rgba(0, 0, 0, 0.4);
  transition: all 0.3s ease;
}

.custom-pagination:hover {
  background: rgba(45, 30, 20, 0.85);
  backdrop-filter: blur(20px);
  box-shadow: 0 30px 45px -12px rgba(0, 0, 0, 0.5);
}

/* 响应式设计 */
@media (max-width: 768px) {
  .attractions-list {
    padding: 40px 0;
  }
  
  .container {
    padding: 0 16px;
  }
  
  .page-title {
    font-size: 28px;
    margin-bottom: 24px;
  }
  
  .filter-bar {
    padding: 16px;
  }
  
  .filter-content {
    flex-direction: column;
    align-items: stretch;
    gap: 16px;
  }
  
  .filter-group {
    flex-direction: row;
    justify-content: space-between;
    align-items: center;
  }
  
  .filter-group label {
    width: 80px;
  }
  
  .filter-group select,
  .filter-group input {
    flex: 1;
  }
  
  .price-range {
    flex: 1;
  }
  
  .attractions-grid {
    grid-template-columns: 1fr;
    gap: 16px;
  }
  
  .primary-btn {
    padding: 12px 24px;
    font-size: 14px;
  }
  
  .custom-pagination {
    padding: 12px 16px;
    border-radius: 40px;
    gap: 8px;
  }
}
</style>