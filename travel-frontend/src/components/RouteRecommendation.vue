<template>
  <section id="route-recommendations" class="route-recommendations-section">
    <div class="container">
      <h2 class="section-title">
        <span class="title-icon">🗺️</span>
        相关路线推荐
      </h2>
      <p class="section-subtitle">为您精选包含此景点的优质旅行路线</p>
      
      <div v-if="loading" class="loading-container">
        <div class="loading-spinner"></div>
        <p>正在加载推荐路线...</p>
      </div>
      
      <div v-else-if="routes.length === 0" class="empty-state">
        <div class="empty-icon">🧭</div>
        <p>暂无相关路线推荐</p>
      </div>
      
      <div v-else class="routes-grid">
        <div 
          v-for="route in routes" 
          :key="route.id"
          class="route-card"
          @click="goToRouteDetail(route)"
        >
          <div class="route-image-container">
            <img 
              :src="getRouteImage(route)" 
              :alt="route.name"
              class="route-image"
              @error="handleImageError"
            >
            <div class="route-badge">
              <span class="match-score">{{ route.matchScore }}%</span>
              <span class="match-label">匹配度</span>
            </div>
            <div class="route-overlay">
              <span class="view-route-btn">查看详情</span>
            </div>
          </div>
          
          <div class="route-content">
            <div class="route-header">
              <h3 class="route-name">{{ route.name }}</h3>
              <div class="route-rating">
                <span class="rating-star">⭐</span>
                <span class="rating-value">{{ route.rating || '4.8' }}</span>
              </div>
            </div>
            
            <p class="route-description">{{ truncateText(route.description, 80) }}</p>
            
            <div class="route-reason">
              <span class="reason-icon">💡</span>
              <span class="reason-text">{{ route.recommendationReason }}</span>
            </div>
            
            <div class="route-highlights">
              <span 
                v-for="(highlight, index) in route.highlights" 
                :key="index"
                class="highlight-tag"
              >
                {{ highlight }}
              </span>
            </div>
            
            <div class="route-info">
              <div class="info-item">
                <span class="info-icon">📅</span>
                <span class="info-value">{{ route.days }}天</span>
              </div>
              <div class="info-item">
                <span class="info-icon">📍</span>
                <span class="info-value">{{ route.region }}</span>
              </div>
              <div class="info-item">
                <span class="info-icon">👁️</span>
                <span class="info-value">{{ formatViewCount(route.viewCount) }}</span>
              </div>
            </div>
            
            <div class="route-footer">
              <div class="route-price">
                <span class="price-label">起价</span>
                <span class="price-value">¥{{ route.price }}</span>
                <span class="price-unit">/人起</span>
              </div>
              <button class="book-route-btn" @click.stop="bookRoute(route)">
                立即预订
              </button>
            </div>
            
            <div v-if="route.scenicSpots && route.scenicSpots.length > 0" class="included-spots">
              <div class="spots-header">
                <span class="spots-icon">🏞️</span>
                <span class="spots-title">包含景点</span>
                <span class="spots-count">{{ route.scenicSpots.length }}个</span>
              </div>
              <div class="spots-list">
                <span 
                  v-for="spot in route.scenicSpots.slice(0, 4)" 
                  :key="spot.id"
                  class="spot-item"
                  :class="{ 'current-spot': spot.id === currentScenicSpotId }"
                >
                  {{ spot.name }}
                </span>
                <span v-if="route.scenicSpots.length > 4" class="spot-more">
                  +{{ route.scenicSpots.length - 4 }}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <div v-if="routes.length > 0 && hasMore" class="load-more-container">
        <button class="load-more-btn" @click="loadMore" :disabled="loadingMore">
          <span v-if="loadingMore">加载中...</span>
          <span v-else>加载更多路线</span>
        </button>
      </div>
    </div>
  </section>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import axios from 'axios'

const props = defineProps({
  scenicSpotId: {
    type: [Number, String],
    required: true
  },
  limit: {
    type: Number,
    default: 5
  }
})

const router = useRouter()

const routes = ref([])
const loading = ref(true)
const loadingMore = ref(false)
const hasMore = ref(false)
const currentLimit = ref(props.limit)

const currentScenicSpotId = computed(() => {
  return Number(props.scenicSpotId)
})

const fetchRoutes = async () => {
  try {
    loading.value = true
    const response = await axios.get(`/api/route-recommendation/scenic-spot/${props.scenicSpotId}/routes`, {
      params: { limit: currentLimit.value }
    })
    
    if (response.data && response.data.data) {
      routes.value = response.data.data.routes || []
      hasMore.value = routes.value.length >= currentLimit.value
    }
  } catch (error) {
    console.error('获取路线推荐失败:', error)
    routes.value = []
  } finally {
    loading.value = false
  }
}

const loadMore = async () => {
  loadingMore.value = true
  currentLimit.value += 5
  await fetchRoutes()
  loadingMore.value = false
}

const getRouteImage = (route) => {
  if (route.images) {
    const images = route.images.split(',')
    return images[0]
  }
  return 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=travel%20route%20scenic%20view&image_size=landscape_16_9'
}

const handleImageError = (e) => {
  e.target.src = 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=travel%20route%20scenic%20view&image_size=landscape_16_9'
}

const truncateText = (text, maxLength) => {
  if (!text) return ''
  if (text.length <= maxLength) return text
  return text.substring(0, maxLength) + '...'
}

const formatViewCount = (count) => {
  if (!count) return '0'
  if (count >= 10000) {
    return (count / 10000).toFixed(1) + '万'
  }
  return count.toString()
}

const goToRouteDetail = (route) => {
  router.push(`/route/${route.id}`)
}

const bookRoute = (route) => {
  router.push(`/route/${route.id}?action=book`)
}

onMounted(() => {
  fetchRoutes()
})
</script>

<style scoped>
.route-recommendations-section {
  padding: 60px 0;
  background: linear-gradient(180deg, rgba(15, 25, 35, 0.95) 0%, rgba(10, 20, 30, 0.98) 100%);
}

.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 20px;
}

.section-title {
  font-size: 2rem;
  font-weight: 700;
  color: #ffffff;
  text-align: center;
  margin-bottom: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
}

.title-icon {
  font-size: 2rem;
}

.section-subtitle {
  text-align: center;
  color: rgba(255, 255, 255, 0.7);
  margin-bottom: 40px;
  font-size: 1rem;
}

.loading-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 60px 0;
}

.loading-spinner {
  width: 50px;
  height: 50px;
  border: 3px solid rgba(139, 92, 246, 0.3);
  border-top-color: #8b5cf6;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.empty-state {
  text-align: center;
  padding: 60px 0;
}

.empty-icon {
  font-size: 4rem;
  margin-bottom: 20px;
}

.empty-state p {
  color: rgba(255, 255, 255, 0.6);
  font-size: 1.1rem;
}

.routes-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
  gap: 24px;
}

.route-card {
  background: rgba(255, 255, 255, 0.05);
  border-radius: 20px;
  overflow: hidden;
  border: 1px solid rgba(255, 255, 255, 0.1);
  transition: all 0.3s ease;
  cursor: pointer;
}

.route-card:hover {
  transform: translateY(-8px);
  box-shadow: 0 20px 40px rgba(139, 92, 246, 0.2);
  border-color: rgba(139, 92, 246, 0.3);
}

.route-image-container {
  position: relative;
  height: 200px;
  overflow: hidden;
}

.route-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.5s ease;
}

.route-card:hover .route-image {
  transform: scale(1.1);
}

.route-badge {
  position: absolute;
  top: 15px;
  right: 15px;
  background: linear-gradient(135deg, #8b5cf6, #ec4899);
  padding: 8px 12px;
  border-radius: 12px;
  display: flex;
  flex-direction: column;
  align-items: center;
  box-shadow: 0 4px 12px rgba(139, 92, 246, 0.4);
}

.match-score {
  font-size: 1.2rem;
  font-weight: 700;
  color: #ffffff;
}

.match-label {
  font-size: 0.7rem;
  color: rgba(255, 255, 255, 0.8);
}

.route-overlay {
  position: absolute;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: 0;
  transition: opacity 0.3s ease;
}

.route-card:hover .route-overlay {
  opacity: 1;
}

.view-route-btn {
  background: linear-gradient(135deg, #8b5cf6, #ec4899);
  color: #ffffff;
  padding: 12px 24px;
  border-radius: 30px;
  font-weight: 600;
  font-size: 0.9rem;
}

.route-content {
  padding: 20px;
}

.route-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 12px;
}

.route-name {
  font-size: 1.2rem;
  font-weight: 600;
  color: #ffffff;
  margin: 0;
  flex: 1;
}

.route-rating {
  display: flex;
  align-items: center;
  gap: 4px;
}

.rating-star {
  font-size: 0.9rem;
}

.rating-value {
  color: #fbbf24;
  font-weight: 600;
  font-size: 0.9rem;
}

.route-description {
  color: rgba(255, 255, 255, 0.7);
  font-size: 0.9rem;
  line-height: 1.5;
  margin-bottom: 12px;
}

.route-reason {
  display: flex;
  align-items: center;
  gap: 8px;
  background: rgba(139, 92, 246, 0.1);
  padding: 8px 12px;
  border-radius: 8px;
  margin-bottom: 12px;
}

.reason-icon {
  font-size: 1rem;
}

.reason-text {
  color: #a78bfa;
  font-size: 0.85rem;
  font-weight: 500;
}

.route-highlights {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 16px;
}

.highlight-tag {
  background: rgba(255, 255, 255, 0.1);
  color: rgba(255, 255, 255, 0.8);
  padding: 4px 10px;
  border-radius: 20px;
  font-size: 0.75rem;
}

.route-info {
  display: flex;
  gap: 16px;
  margin-bottom: 16px;
  padding-bottom: 16px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.info-item {
  display: flex;
  align-items: center;
  gap: 6px;
}

.info-icon {
  font-size: 0.9rem;
}

.info-value {
  color: rgba(255, 255, 255, 0.8);
  font-size: 0.85rem;
}

.route-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.route-price {
  display: flex;
  align-items: baseline;
  gap: 4px;
}

.price-label {
  color: rgba(255, 255, 255, 0.6);
  font-size: 0.8rem;
}

.price-value {
  color: #f97316;
  font-size: 1.4rem;
  font-weight: 700;
}

.price-unit {
  color: rgba(255, 255, 255, 0.6);
  font-size: 0.8rem;
}

.book-route-btn {
  background: linear-gradient(135deg, #8b5cf6, #ec4899);
  color: #ffffff;
  border: none;
  padding: 10px 20px;
  border-radius: 25px;
  font-weight: 600;
  font-size: 0.9rem;
  cursor: pointer;
  transition: all 0.3s ease;
}

.book-route-btn:hover {
  transform: scale(1.05);
  box-shadow: 0 4px 15px rgba(139, 92, 246, 0.4);
}

.included-spots {
  margin-top: 16px;
  padding-top: 16px;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
}

.spots-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 10px;
}

.spots-icon {
  font-size: 1rem;
}

.spots-title {
  color: rgba(255, 255, 255, 0.8);
  font-size: 0.85rem;
  font-weight: 500;
}

.spots-count {
  background: rgba(139, 92, 246, 0.2);
  color: #a78bfa;
  padding: 2px 8px;
  border-radius: 10px;
  font-size: 0.75rem;
}

.spots-list {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.spot-item {
  background: rgba(255, 255, 255, 0.05);
  color: rgba(255, 255, 255, 0.7);
  padding: 4px 10px;
  border-radius: 6px;
  font-size: 0.75rem;
}

.spot-item.current-spot {
  background: rgba(139, 92, 246, 0.3);
  color: #a78bfa;
  font-weight: 500;
}

.spot-more {
  background: rgba(255, 255, 255, 0.1);
  color: rgba(255, 255, 255, 0.6);
  padding: 4px 10px;
  border-radius: 6px;
  font-size: 0.75rem;
}

.load-more-container {
  display: flex;
  justify-content: center;
  margin-top: 40px;
}

.load-more-btn {
  background: rgba(255, 255, 255, 0.1);
  color: #ffffff;
  border: 1px solid rgba(255, 255, 255, 0.2);
  padding: 12px 32px;
  border-radius: 30px;
  font-size: 0.95rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
}

.load-more-btn:hover:not(:disabled) {
  background: linear-gradient(135deg, #8b5cf6, #ec4899);
  border-color: transparent;
}

.load-more-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

@media (max-width: 768px) {
  .routes-grid {
    grid-template-columns: 1fr;
  }
  
  .section-title {
    font-size: 1.5rem;
  }
  
  .route-card {
    margin: 0 10px;
  }
  
  .route-info {
    flex-wrap: wrap;
  }
}

@media (max-width: 480px) {
  .route-recommendations-section {
    padding: 40px 0;
  }
  
  .section-title {
    font-size: 1.3rem;
  }
  
  .route-content {
    padding: 15px;
  }
  
  .route-name {
    font-size: 1rem;
  }
  
  .price-value {
    font-size: 1.2rem;
  }
}
</style>
