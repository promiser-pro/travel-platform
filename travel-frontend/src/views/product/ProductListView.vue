<template>
  <div class="product-list">
    <FixedBackground />
    <div class="product-list-content">
      <header class="product-header">
        <h1>{{ pageTitle }}</h1>
        <p>{{ pageDescription }}</p>
      </header>
      
      <!-- 筛选栏 -->
      <div class="filter-section">
        <BaseCard padding="20px" class="filter-card">
          <!-- 筛选条件 -->
          <div class="filter-row">
            <!-- 城市 -->
            <div class="filter-group">
              <label>城市</label>
              <select v-model="filters.city" class="filter-select">
                <option value="">全部城市</option>
                <option value="beijing">北京</option>
                <option value="shanghai">上海</option>
                <option value="hangzhou">杭州</option>
                <option value="huangshan">黄山</option>
              </select>
            </div>
            
            <!-- 价格区间 -->
            <div class="filter-group">
              <label>价格：¥{{ priceRange.min }} - ¥{{ priceRange.max }}</label>
              <div class="price-slider-container">
                <input 
                  type="range" 
                  v-model="priceRange.min" 
                  min="0" 
                  max="5000" 
                  step="100" 
                  class="price-slider"
                >
                <input 
                  type="range" 
                  v-model="priceRange.max" 
                  min="0" 
                  max="5000" 
                  step="100" 
                  class="price-slider"
                >
              </div>
              <div class="price-quick-buttons">
                <button 
                  v-for="option in priceOptions" 
                  :key="option.label"
                  class="price-quick-btn"
                  @click="setPriceRange(option.min, option.max)"
                >
                  {{ option.label }}
                </button>
              </div>
            </div>
            
            <!-- 评分 -->
            <div class="filter-group">
              <label>评分</label>
              <select v-model="filters.rating" class="filter-select">
                <option value="">全部评分</option>
                <option value="4">4星以上</option>
                <option value="3">3星以上</option>
              </select>
            </div>
            
            <!-- 排序 -->
            <div class="filter-group">
              <label>排序</label>
              <select v-model="sortBy" class="filter-select">
                <option value="default">默认排序</option>
                <option value="price_asc">价格升序</option>
                <option value="price_desc">价格降序</option>
                <option value="rating_desc">评分降序</option>
              </select>
            </div>
            
            <!-- 地图视图切换 -->
            <div class="filter-group">
              <button 
                class="map-view-btn"
                @click="toggleMapView"
                :class="{ active: isMapView }"
              >
                <span class="map-icon">🗺️</span>
                {{ isMapView ? '网格视图' : '地图视图' }}
              </button>
            </div>
          </div>
          
          <!-- 类型标签（仅适用于景点/餐饮） -->
          <div v-if="showTypeTags" class="type-tags">
            <span 
              v-for="type in types" 
              :key="type.value"
              class="type-tag"
              :class="{ active: selectedTypes.includes(type.value) }"
              @click="toggleType(type.value)"
            >
              {{ type.label }}
            </span>
          </div>
          
          <!-- 筛选操作 -->
          <div class="filter-actions">
            <button class="filter-btn" @click="applyFilters">
              应用筛选
            </button>
            <button 
              v-if="hasActiveFilters" 
              class="clear-filter-btn"
              @click="clearFilters"
            >
              清除全部筛选
            </button>
          </div>
        </BaseCard>
      </div>
      
      <!-- 产品网格 -->
      <div v-if="!isMapView" class="product-grid" :class="{ loading: loading }">
        <BaseCard 
          v-for="(product, index) in products" 
          :key="product.id"
          hoverable 
          padding="0" 
          class="product-card"
          :style="{ animationDelay: `${index * 0.08}s` }"
        >
          <div class="product-image-container">
            <img :src="product.image" :alt="product.name" class="product-image" loading="lazy">
            <div class="price-tag">
              <span class="price">¥{{ product.price }}</span>
              <span class="unit">{{ product.unit }}</span>
            </div>
          </div>
          <div class="product-info">
            <div class="product-tags">
              <span v-for="tag in product.tags" :key="tag" class="product-tag">
                {{ tag }}
              </span>
            </div>
            <h3 class="product-name">{{ product.name }}</h3>
            <div class="product-location">
              <span class="location-icon">📍</span>
              {{ product.city }}
            </div>
            <div class="product-rating">
              <span class="rating">★ {{ product.rating }}</span>
              <span class="review-count">({{ product.reviewCount }}条评价)</span>
            </div>
            <div class="product-actions">
              <button class="favorite-btn" @click="toggleFavorite(product.id)">
                <span :class="['favorite-icon', { active: product.favorite }]">❤️</span>
              </button>
              <button class="detail-btn" @click="goToDetail(product.id)">
                查看详情
              </button>
            </div>
          </div>
        </BaseCard>
        
        <!-- 空状态 -->
        <div v-if="products.length === 0" class="empty-state">
          <div class="empty-icon">🔍</div>
          <h3>没有找到符合条件的产品</h3>
          <p>请尝试调整筛选条件</p>
          <button class="clear-filter-btn" @click="clearFilters">
            清除筛选
          </button>
        </div>
      </div>
      
      <!-- 地图视图 -->
      <div v-else class="map-view">
        <BaseCard padding="20px" class="map-card">
          <h3 class="map-title">当前显示 {{ currentCity }} 地图</h3>
          <div class="map-container">
            <img :src="mapImage" alt="地图" class="map-image">
            <div 
              v-for="(marker, index) in mapMarkers" 
              :key="index"
              class="map-marker"
              :style="{ top: marker.top, left: marker.left }"
            >
              <div class="marker-pulse"></div>
              <div class="marker-content">
                {{ marker.city }} ({{ marker.count }}个产品)
              </div>
            </div>
          </div>
        </BaseCard>
      </div>
      
      <!-- 翻页组件 -->
      <div v-if="!isMapView" class="pagination-section">
        <Pagination 
          :total="total"
          :current-page="currentPage"
          :page-size="pageSize"
          @page-change="handlePageChange"
        />
      </div>
    </div>
  </div>
</template>

<script>
import FixedBackground from '../../components/FixedBackground.vue'
import BaseCard from '../../components/common/BaseCard.vue'
import Pagination from '../../components/common/Pagination.vue'
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useProductStore } from '../../stores/productStore'

export default {
  name: 'ProductListView',
  components: {
    FixedBackground,
    BaseCard,
    Pagination
  },
  setup() {
    const route = useRoute()
    const router = useRouter()
    const productStore = useProductStore()
    const currentPage = ref(1)
    const pageSize = ref(12)
    const loading = ref(false)
    
    // 筛选和排序
    const filters = ref({
      city: '',
      rating: ''
    })
    const sortBy = ref('default')
    
    // 价格范围
    const priceRange = ref({
      min: 0,
      max: 5000
    })
    
    // 价格快捷选项
    const priceOptions = [
      { label: '¥500以下', min: 0, max: 500 },
      { label: '¥500-¥2000', min: 500, max: 2000 },
      { label: '¥2000以上', min: 2000, max: 5000 }
    ]
    
    // 类型标签
    const types = [
      { value: 'nature', label: '自然风光' },
      { value: 'culture', label: '历史文化' },
      { value: 'theme', label: '主题乐园' },
      { value: 'beach', label: '海滩' },
      { value: 'mountain', label: '山岳' },
      { value: 'city', label: '城市' }
    ]
    const selectedTypes = ref([])
    
    // 地图视图
    const isMapView = ref(false)
    const currentCity = ref('北京')
    const mapImage = ref('https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=china%20beijing%20map%20illustration&image_size=landscape_16_9')
    const mapMarkers = ref([
      { city: '北京', count: 15, top: '30%', left: '40%' },
      { city: '上海', count: 12, top: '45%', left: '60%' },
      { city: '杭州', count: 8, top: '40%', left: '55%' },
      { city: '黄山', count: 5, top: '45%', left: '45%' }
    ])
    
    // 根据路由参数确定页面标题和描述
    const pageTitle = computed(() => {
      const type = route.name
      switch (type) {
        case 'Attractions': return '热门景点'
        case 'Hotels': return '精选酒店'
        case 'Restaurants': return '特色餐饮'
        case 'Tours': return '旅游线路'
        default: return '产品列表'
      }
    })
    
    const pageDescription = computed(() => {
      const type = route.name
      switch (type) {
        case 'Attractions': return '探索世界各地的著名景点'
        case 'Hotels': return '预订舒适的住宿体验'
        case 'Restaurants': return '品尝当地美食'
        case 'Tours': return '选择精心设计的旅游线路'
        default: return '发现更多精彩'
      }
    })
    
    // 是否显示类型标签
    const showTypeTags = computed(() => {
      const type = route.name
      return type === 'Attractions' || type === 'Restaurants'
    })
    
    // 是否有活跃的筛选条件
    const hasActiveFilters = computed(() => {
      return filters.value.city || 
             filters.value.rating || 
             priceRange.value.min > 0 || 
             priceRange.value.max < 5000 || 
             selectedTypes.value.length > 0
    })
    
    // 从store中获取产品数据（应用分页：每页12个）
    const products = computed(() => {
      const type = route.name
      let allProducts = []
      switch (type) {
        case 'Attractions': allProducts = productStore.getProductsByType('attraction'); break
        case 'Hotels': allProducts = productStore.getProductsByType('hotel'); break
        case 'Restaurants': 
          allProducts = productStore.getProductsByType('restaurant')
          console.log('[ProductListView] Restaurant products:', allProducts)
          break
        case 'Tours': allProducts = productStore.getProductsByType('tour'); break
        default: allProducts = productStore.getProductsByType('attraction')
      }
      
      console.log('[ProductListView] Type:', type, 'Products count:', allProducts.length)
      
      // 应用分页：每页只显示12个
      const start = (currentPage.value - 1) * pageSize.value
      const end = start + pageSize.value
      return allProducts.slice(start, end)
    })
    
    // 设置价格范围
    const setPriceRange = (min, max) => {
      priceRange.value.min = min
      priceRange.value.max = max
    }
    
    // 切换类型标签
    const toggleType = (type) => {
      const index = selectedTypes.value.indexOf(type)
      if (index > -1) {
        selectedTypes.value.splice(index, 1)
      } else {
        selectedTypes.value.push(type)
      }
    }
    
    // 应用筛选
    const applyFilters = () => {
      loading.value = true
      // 模拟API请求
      setTimeout(() => {
        loading.value = false
        // 滚动到顶部
        window.scrollTo({ top: 0, behavior: 'smooth' })
      }, 500)
    }
    
    // 清除筛选
    const clearFilters = () => {
      filters.value.city = ''
      filters.value.rating = ''
      priceRange.value.min = 0
      priceRange.value.max = 5000
      selectedTypes.value = []
      sortBy.value = 'default'
      applyFilters()
    }
    
    // 切换地图视图
    const toggleMapView = () => {
      isMapView.value = !isMapView.value
    }
    
    // 切换收藏
    const toggleFavorite = (id) => {
      const product = products.value.find(p => p.id === id)
      if (product) {
        product.favorite = !product.favorite
      }
    }
    
    // 跳转到详情页
    const goToDetail = (productId) => {
      const product = products.value.find(p => p.id === productId)
      if (!product) return
      
      const type = route.name
      let path = ''
      switch (type) {
        case 'Attractions': path = `/attraction/${product.slug || product.id}`; break
        case 'Hotels': path = `/hotel/${product.slug || product.id}`; break
        case 'Restaurants': path = `/restaurant/${product.slug || product.id}`; break
        case 'Tours': path = `/tour/${product.slug || product.id}`; break
        default: path = `/attraction/${product.slug || product.id}`
      }
      router.push(path)
    }
    
    // 处理分页
    const handlePageChange = async (page) => {
      currentPage.value = page
      const type = route.name
      let productType = 'attraction'
      
      switch (type) {
        case 'Attractions': productType = 'attraction'; break
        case 'Hotels': productType = 'hotel'; break
        case 'Restaurants': productType = 'restaurant'; break
        case 'Tours': productType = 'tour'; break
      }
      
      await productStore.fetchProducts(productType, page, pageSize.value)
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
    
    // 从store获取总数
    const total = computed(() => productStore.total)
    
    // 页面挂载时获取数据
    onMounted(async () => {
      const type = route.name
      let productType = 'attraction'
      
      console.log('[ProductListView] onMounted - route.name:', type)
      
      switch (type) {
        case 'Attractions': productType = 'attraction'; break
        case 'Hotels': productType = 'hotel'; break
        case 'Restaurants': productType = 'restaurant'; break
        case 'Tours': productType = 'tour'; break
      }
      
      console.log('[ProductListView] Fetching products for type:', productType)
      try {
        const result = await productStore.fetchProducts(productType, 1, pageSize.value)
        console.log('[ProductListView] Fetch result:', result)
      } catch (e) {
        console.error('[ProductListView] Fetch error:', e)
      }
      console.log('[ProductListView] Fetch complete. productsMap count:', Object.keys(productStore.productsMap).length)
      console.log('[ProductListView] Total from store:', productStore.total)
    })
    
    return {
      pageTitle,
      pageDescription,
      products,
      currentPage,
      pageSize,
      total,
      loading,
      filters,
      sortBy,
      priceRange,
      priceOptions,
      types,
      selectedTypes,
      isMapView,
      currentCity,
      mapImage,
      mapMarkers,
      showTypeTags,
      hasActiveFilters,
      setPriceRange,
      toggleType,
      applyFilters,
      clearFilters,
      toggleMapView,
      toggleFavorite,
      goToDetail,
      handlePageChange,
      productStore
    }
  }
}
</script>

<style scoped>
.product-list {
  min-height: 100vh;
  position: relative;
  overflow-x: hidden;
}

.product-list-content {
  position: relative;
  z-index: 1;
  padding: 40px 20px;
  max-width: 1400px;
  margin: 0 auto;
}

.product-header {
  text-align: center;
  margin-bottom: 40px;
}

.product-header h1 {
  font-size: 3rem;
  color: white;
  margin-bottom: 10px;
  text-shadow: 0 4px 8px rgba(0, 0, 0, 0.5);
}

.product-header p {
  font-size: 1.2rem;
  color: rgba(255, 255, 255, 0.9);
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.5);
}

.filter-section {
  margin-bottom: 40px;
}

.filter-card {
  margin-bottom: 20px;
  background: linear-gradient(135deg, #ff9900 0%, #ff6600 100%);
  border: 3px solid #ff3300;
  box-shadow: 0 20px 35px -10px rgba(255, 51, 0, 0.5);
  position: relative;
  overflow: hidden;
  transition: all 0.3s ease;
}

.filter-card::before {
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

.filter-card::after {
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

.filter-card:hover {
  background: linear-gradient(135deg, #ff6600 0%, #ff3300 100%);
  box-shadow: 0 30px 45px -12px rgba(255, 51, 0, 0.6);
  border-color: #ff0000;
  transform: translateY(-2px);
}

.filter-card:hover::before {
  transform: scale(1.1);
  transition: transform 0.3s ease;
}

.filter-card:hover::after {
  animation: wave 3s ease-in-out infinite;
}

@keyframes wave {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-5px); }
}

.filter-row,
.type-tags,
.filter-actions {
  position: relative;
  z-index: 2;
}

.filter-row {
  display: flex;
  gap: 20px;
  flex-wrap: wrap;
  align-items: end;
  margin-bottom: 20px;
}

.filter-group {
  flex: 1;
  min-width: 150px;
}

.filter-group label {
  display: block;
  color: #ffffff;
  margin-bottom: 8px;
  font-size: 16px;
  font-weight: 600;
  text-shadow: 0 0 10px rgba(0, 0, 0, 0.5);
}

.filter-select {
  width: 100%;
  padding: 12px 16px;
  border: 2px solid #ffffff;
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.25);
  color: #333333;
  font-size: 16px;
  font-weight: 500;
  backdrop-filter: blur(10px);
  transition: all 0.3s ease;
}

.filter-select:hover {
  background: rgba(255, 255, 255, 0.35);
  border-color: #ffcc00;
  box-shadow: 0 0 10px rgba(255, 204, 0, 0.5);
}

.filter-select:focus {
  outline: none;
  border-color: #ffcc00;
  box-shadow: 0 0 15px rgba(255, 204, 0, 0.7);
  background: rgba(255, 255, 255, 0.4);
}

/* 价格滑块 */
.price-slider-container {
  margin: 10px 0;
}

.price-slider {
  width: 100%;
  height: 6px;
  background: rgba(255, 255, 255, 0.3);
  border-radius: 3px;
  outline: none;
  -webkit-appearance: none;
  margin-bottom: 10px;
}

.price-slider::-webkit-slider-thumb {
  -webkit-appearance: none;
  appearance: none;
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background: #ffffff;
  cursor: pointer;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
  transition: all 0.3s ease;
}

.price-slider::-webkit-slider-thumb:hover {
  transform: scale(1.1);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.4);
}

.price-slider::-moz-range-thumb {
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background: #ffffff;
  cursor: pointer;
  border: none;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
  transition: all 0.3s ease;
}

.price-slider::-moz-range-thumb:hover {
  transform: scale(1.1);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.4);
}

.price-quick-buttons {
  display: flex;
  gap: 8px;
  margin-top: 10px;
  flex-wrap: wrap;
}

.price-quick-btn {
  padding: 8px 14px;
  border: 2px solid #ffffff;
  border-radius: 16px;
  background: rgba(255, 255, 255, 0.25);
  color: #333333;
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
}

.price-quick-btn:hover {
  background: rgba(255, 255, 255, 0.4);
  border-color: #ffcc00;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(255, 204, 0, 0.3);
}

/* 类型标签 */
.type-tags {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
  margin: 20px 0;
  padding: 15px 0;
  border-top: 1px solid rgba(255, 255, 255, 0.3);
  border-bottom: 1px solid rgba(255, 255, 255, 0.3);
}

.type-tag {
  padding: 10px 18px;
  border: 2px solid #ffffff;
  border-radius: 20px;
  background: rgba(255, 255, 255, 0.25);
  color: #333333;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
}

.type-tag:hover {
  background: rgba(255, 255, 255, 0.4);
  border-color: #ffcc00;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(255, 204, 0, 0.3);
}

.type-tag.active {
  background: rgba(255, 255, 255, 0.4);
  color: #333333;
  border-color: #ffcc00;
  box-shadow: 0 4px 12px rgba(255, 204, 0, 0.3);
}

/* 筛选操作 */
.filter-actions {
  display: flex;
  gap: 15px;
  align-items: center;
  margin-top: 20px;
}

.filter-btn {
  padding: 12px 24px;
  background: rgba(255, 255, 255, 0.3);
  border: 2px solid #ffffff;
  border-radius: 12px;
  color: #333333;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  height: 48px;
}

.filter-btn:hover {
  background: rgba(255, 255, 255, 0.4);
  border-color: #ffcc00;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(255, 204, 0, 0.3);
}

.clear-filter-btn {
  padding: 12px 24px;
  background: transparent;
  border: 2px solid #ffffff;
  border-radius: 12px;
  color: #ffffff;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  height: 48px;
}

.clear-filter-btn:hover {
  background: rgba(255, 255, 255, 0.2);
  border-color: #ffcc00;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(255, 204, 0, 0.3);
}

/* 地图视图切换按钮 */
.map-view-btn {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 20px;
  background: rgba(255, 255, 255, 0.25);
  border: 2px solid #ffffff;
  border-radius: 12px;
  color: #333333;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  height: 48px;
}

.map-view-btn:hover {
  background: rgba(255, 255, 255, 0.4);
  border-color: #ffcc00;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(255, 204, 0, 0.3);
}

.map-view-btn.active {
  background: rgba(255, 255, 255, 0.4);
  color: #333333;
  border-color: #ffcc00;
  box-shadow: 0 4px 12px rgba(255, 204, 0, 0.3);
}

.map-icon {
  font-size: 18px;
}

/* 产品网格 */
.product-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 30px;
  margin-bottom: 40px;
  transition: all 0.3s ease;
}

.product-grid.loading {
  opacity: 0.7;
}

/* 产品卡片 */
.product-card {
  position: relative;
  overflow: hidden;
  transition: all 0.3s ease;
  animation: fadeInUp 0.6s ease-out;
}

.product-card:hover {
  transform: translateY(-6px);
  box-shadow: 0 20px 40px rgba(245, 158, 11, 0.2);
}

.product-image-container {
  position: relative;
  height: 180px;
  overflow: hidden;
  border-radius: 24px 24px 0 0;
}

.product-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: all 0.5s ease;
}

.product-card:hover .product-image {
  transform: scale(1.05);
}

.price-tag {
  position: absolute;
  bottom: 0;
  right: 0;
  padding: 8px 16px;
  background: linear-gradient(135deg, #f59e0b, #f97316);
  border-radius: 16px 0 0 0;
  color: white;
  font-size: 14px;
  font-weight: 600;
  display: flex;
  align-items: baseline;
  gap: 4px;
}

.price-tag .price {
  font-size: 18px;
}

.price-tag .unit {
  font-size: 12px;
  opacity: 0.9;
}

.product-info {
  padding: 16px;
  position: relative;
}

.product-tags {
  display: flex;
  gap: 8px;
  margin-bottom: 10px;
  flex-wrap: wrap;
}

.product-tag {
  padding: 4px 12px;
  background: rgba(255, 200, 150, 0.2);
  border-radius: 12px;
  color: #ff9a9e;
  font-size: 12px;
}

.product-name {
  font-size: 18px;
  color: white;
  margin-bottom: 8px;
  font-weight: 600;
}

.product-location {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-bottom: 8px;
  font-size: 14px;
  color: rgba(255, 255, 255, 0.7);
}

.location-icon {
  font-size: 14px;
}

.product-rating {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 12px;
  font-size: 14px;
}

.rating {
  color: #f59e0b;
  font-weight: 600;
}

.review-count {
  color: rgba(255, 255, 255, 0.7);
  font-size: 12px;
}

.product-actions {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 12px;
}

.favorite-btn {
  background: transparent;
  border: none;
  cursor: pointer;
  font-size: 20px;
  transition: all 0.3s ease;
  padding: 4px;
}

.favorite-icon {
  transition: all 0.3s ease;
}

.favorite-icon.active {
  color: #ef4444;
  transform: scale(1.2);
}

.detail-btn {
  padding: 8px 16px;
  background: linear-gradient(135deg, #f59e0b, #f97316);
  border: none;
  border-radius: 8px;
  color: white;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  transform: translateY(0);
  opacity: 1;
}

.product-card:hover .detail-btn {
  transform: translateY(0);
  opacity: 1;
}

.detail-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(245, 158, 11, 0.3);
}

/* 空状态 */
.empty-state {
  grid-column: 1 / -1;
  text-align: center;
  padding: 60px 20px;
  background: rgba(30, 20, 15, 0.75);
  backdrop-filter: blur(16px);
  border: 1px solid rgba(255, 200, 150, 0.25);
  border-radius: 24px;
}

.empty-icon {
  font-size: 48px;
  margin-bottom: 20px;
}

.empty-state h3 {
  font-size: 20px;
  color: white;
  margin-bottom: 10px;
}

.empty-state p {
  color: rgba(255, 255, 255, 0.7);
  margin-bottom: 20px;
}

/* 地图视图 */
.map-view {
  margin-bottom: 40px;
}

.map-card {
  text-align: center;
}

.map-title {
  font-size: 20px;
  color: white;
  margin-bottom: 20px;
}

.map-container {
  position: relative;
  width: 100%;
  height: 500px;
  border-radius: 24px;
  overflow: hidden;
}

.map-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.map-marker {
  position: absolute;
  transform: translate(-50%, -50%);
  cursor: pointer;
}

.marker-pulse {
  position: absolute;
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background: #f59e0b;
  opacity: 0.7;
  animation: pulse 2s infinite;
}

.marker-content {
  position: absolute;
  top: 25px;
  left: 50%;
  transform: translateX(-50%);
  background: rgba(30, 20, 15, 0.8);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 200, 150, 0.25);
  border-radius: 8px;
  padding: 8px 12px;
  color: white;
  font-size: 14px;
  white-space: nowrap;
  opacity: 0;
  transition: opacity 0.3s ease;
}

.map-marker:hover .marker-content {
  opacity: 1;
}

/* 翻页组件 */
.pagination-section {
  display: flex;
  justify-content: center;
  margin-top: 40px;
}

/* 动画 */
@keyframes fadeInUp {
  from {
    opacity: 0;
    transform: translateY(30px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes pulse {
  0% {
    transform: scale(0.8);
    opacity: 0.7;
  }
  50% {
    transform: scale(1.2);
    opacity: 0.4;
  }
  100% {
    transform: scale(1.6);
    opacity: 0;
  }
}

/* 响应式设计 */
@media (max-width: 1200px) {
  .filter-row {
    flex-direction: column;
    align-items: stretch;
  }
  
  .filter-group {
    min-width: 100%;
  }
  
  .filter-actions {
    justify-content: center;
  }
}

@media (max-width: 768px) {
  .product-header h1 {
    font-size: 2rem;
  }
  
  .product-grid {
    grid-template-columns: 1fr;
  }
  
  .map-container {
    height: 300px;
  }
  
  .type-tags {
    justify-content: center;
  }
}
</style>