<template>
  <section class="recommend-section">
    <div class="container">
      <div class="section-header">
        <h2 class="section-title">
          {{ title }}
          <span v-if="recommendSource" class="recommend-badge">{{ getSourceLabel(recommendSource) }}</span>
        </h2>
        <p class="section-subtitle">{{ subtitle }}</p>
      </div>
      
      <div class="recommend-grid" v-if="recommendations.length > 0">
        <div 
          v-for="item in recommendations" 
          :key="item.itemId"
          class="recommend-card"
          @click="navigateToDetail(item)"
        >
          <div class="card-image">
            <img :src="getItemImage(item)" :alt="getItemName(item)" loading="lazy">
          </div>
          <div class="card-content">
            <h3>{{ getItemName(item) }}</h3>
            <p class="region">{{ getItemRegion(item) }}</p>
            <div class="card-meta">
              <span class="rating">
                <span class="stars">{{ '★'.repeat(Math.floor(getItemRating(item))) }}</span>
                {{ getItemRating(item) }}
              </span>
              <span class="type-tag">{{ getItemType(item) }}</span>
            </div>
          </div>
        </div>
      </div>
      
      <div class="recommend-loading" v-else-if="loading">
        <div class="loading-spinner"></div>
        <p>正在为您智能推荐...</p>
      </div>
      
      <div class="recommend-empty" v-else>
        <p>暂无推荐数据</p>
      </div>
    </div>
  </section>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import axios from '@/utils/axiosInstance'

const props = defineProps({
  title: { type: String, default: '为你推荐' },
  subtitle: { type: String, default: '根据您的偏好智能推荐' },
  count: { type: Number, default: 8 }
})

const router = useRouter()
const recommendations = ref([])
const recommendSource = ref('')
const loading = ref(true)

const getSourceLabel = (source) => {
  const labels = {
    'USER_CF': '个性化推荐',
    'ITEM_CF': '猜你喜欢',
    'HOT_RULE': '热门推荐',
    'REGION_RULE': '同地区推荐',
    'TYPE_RULE': '相似类型',
    'FIXED_FALLBACK': '精选推荐'
  }
  return labels[source] || '智能推荐'
}

const getItemImage = (item) => {
  if (item.fallbackItem?.imageUrl) return item.fallbackItem.imageUrl
  if (item.item?.imageUrl) return item.item.imageUrl
  return 'https://picsum.photos/400/300?random=' + item.itemId
}

const getItemName = (item) => {
  if (item.fallbackItem?.name) return item.fallbackItem.name
  return item.item?.name || '未知景点'
}

const getItemRegion = (item) => {
  if (item.fallbackItem?.region) return item.fallbackItem.region
  return item.item?.region || ''
}

const getItemRating = (item) => {
  if (item.fallbackItem?.rating) return item.fallbackItem.rating
  return item.item?.rating || 4.5
}

const getItemType = (item) => {
  if (item.fallbackItem?.type) return item.fallbackItem.type
  return item.item?.type || ''
}

const navigateToDetail = (item) => {
  router.push(`/scenic/${item.itemId}`)
}

const fetchRecommendations = async () => {
  loading.value = true
  try {
    const token = localStorage.getItem('token')
    const response = await axios.get('/api/recommendations', {
      params: { count: props.count },
      headers: token ? { Authorization: `Bearer ${token}` } : {}
    })
    
    if (response.data?.data) {
      recommendations.value = response.data.data
      if (recommendations.value.length > 0) {
        recommendSource.value = recommendations.value[0].source
      }
    }
  } catch (error) {
    console.error('Failed to fetch recommendations:', error)
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  fetchRecommendations()
})

defineExpose({ fetchRecommendations })
</script>

<style scoped>
.recommend-section {
  padding: 60px 0;
  background: #f8f9fa;
}

.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 20px;
}

.section-header {
  text-align: center;
  margin-bottom: 40px;
}

.section-title {
  font-size: 28px;
  font-weight: 600;
  color: #333;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
}

.recommend-badge {
  font-size: 12px;
  padding: 4px 12px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border-radius: 20px;
  font-weight: 400;
}

.section-subtitle {
  color: #666;
  margin-top: 8px;
}

.recommend-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 24px;
}

.recommend-card {
  background: white;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
  transition: transform 0.3s, box-shadow 0.3s;
  cursor: pointer;
}

.recommend-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.12);
}

.card-image {
  position: relative;
  height: 180px;
  overflow: hidden;
}

.card-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.3s;
}

.recommend-card:hover .card-image img {
  transform: scale(1.05);
}

.card-content {
  padding: 16px;
}

.card-content h3 {
  font-size: 18px;
  font-weight: 600;
  color: #333;
  margin: 0 0 8px 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.region {
  color: #666;
  font-size: 14px;
  margin: 0 0 12px 0;
}

.card-meta {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.rating {
  display: flex;
  align-items: center;
  gap: 4px;
  color: #ff6b6b;
  font-size: 14px;
}

.stars {
  color: #ffc107;
}

.type-tag {
  font-size: 12px;
  padding: 4px 8px;
  background: #f0f0f0;
  border-radius: 4px;
  color: #666;
}

.recommend-loading {
  text-align: center;
  padding: 60px 0;
}

.loading-spinner {
  width: 40px;
  height: 40px;
  border: 3px solid #f3f3f3;
  border-top: 3px solid #667eea;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin: 0 auto 16px;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.recommend-empty {
  text-align: center;
  padding: 60px 0;
  color: #999;
}

@media (max-width: 768px) {
  .section-title {
    font-size: 24px;
    flex-direction: column;
    gap: 8px;
  }
  
  .recommend-grid {
    grid-template-columns: 1fr;
  }
}
</style>
