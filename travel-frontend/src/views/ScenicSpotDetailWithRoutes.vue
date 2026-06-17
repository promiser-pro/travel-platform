<template>
  <div class="scenic-spot-detail-page">
    <div class="page-header">
      <div class="header-bg" :style="{ backgroundImage: `url(${scenicSpot.imageUrl})` }"></div>
      <div class="header-content">
        <h1 class="scenic-name">{{ scenicSpot.name }}</h1>
        <div class="scenic-meta">
          <span class="meta-item">
            <span class="meta-icon">📍</span>
            {{ scenicSpot.address }}
          </span>
          <span class="meta-item">
            <span class="meta-icon">⭐</span>
            {{ scenicSpot.rating || '4.8' }}分
          </span>
          <span class="meta-item">
            <span class="meta-icon">👁️</span>
            {{ formatViewCount(scenicSpot.viewCount) }}人浏览
          </span>
        </div>
        <div class="scenic-tags">
          <span class="tag">{{ scenicSpot.region }}</span>
          <span class="tag">{{ scenicSpot.type }}</span>
          <span class="tag price">¥{{ scenicSpot.price }}起</span>
        </div>
      </div>
    </div>

    <div class="page-content">
      <section class="info-section">
        <h2 class="section-title">景点介绍</h2>
        <p class="description">{{ scenicSpot.description }}</p>
        
        <div class="market-info" v-if="marketInfo">
          <div class="info-card">
            <div class="info-icon">🎯</div>
            <div class="info-content">
              <h3>市场定位</h3>
              <p>{{ marketInfo.positioning }}</p>
            </div>
          </div>
          <div class="info-card">
            <div class="info-icon">👥</div>
            <div class="info-content">
              <h3>目标客群</h3>
              <p>{{ marketInfo.demographics }}</p>
            </div>
          </div>
          <div class="info-card">
            <div class="info-icon">💎</div>
            <div class="info-content">
              <h3>价值主张</h3>
              <p>{{ marketInfo.valueProposition }}</p>
            </div>
          </div>
        </div>
      </section>

      <RouteRecommendation 
        :scenic-spot-id="scenicSpotId" 
        :limit="5"
      />
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { useRoute } from 'vue-router'
import RouteRecommendation from '@/components/RouteRecommendation.vue'
import routeRecommendationService from '@/services/routeRecommendationService'

const route = useRoute()

const scenicSpotId = computed(() => {
  return route.params.id || 1
})

const scenicSpot = ref({
  id: 1,
  name: '故宫博物院',
  description: '中国明清两代的皇家宫殿，世界上现存规模最大、保存最为完整的木质结构古建筑之一。',
  price: 60,
  address: '北京市东城区景山前街4号',
  region: '北京',
  type: '文化古迹',
  imageUrl: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Forbidden%20City%20Beijing%20China%20scenic%20view&image_size=landscape_16_9',
  rating: 4.9,
  viewCount: 12500
})

const marketInfo = ref({
  positioning: '高端精品',
  demographics: '文化爱好者、历史研究者',
  valueProposition: '高评分口碑景点，热门打卡地'
})

const loading = ref(true)

const formatViewCount = (count) => {
  if (!count) return '0'
  if (count >= 10000) {
    return (count / 10000).toFixed(1) + '万'
  }
  return count.toString()
}

const fetchScenicSpotDetail = async () => {
  try {
    loading.value = true
    const response = await routeRecommendationService.getScenicSpotDetailWithRoutes(scenicSpotId.value)
    
    if (response && response.data) {
      const data = response.data
      scenicSpot.value = {
        id: data.id,
        name: data.name,
        description: data.description,
        price: data.price,
        address: data.address,
        region: data.region,
        type: data.type,
        imageUrl: data.imageUrl,
        rating: data.rating,
        viewCount: data.viewCount
      }
      
      marketInfo.value = {
        positioning: data.marketPositioning || '大众亲民',
        demographics: data.targetDemographics || '全年龄段游客',
        valueProposition: data.valueProposition || '值得一游的精彩景点'
      }
    }
  } catch (error) {
    console.error('获取景点详情失败:', error)
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  fetchScenicSpotDetail()
})
</script>

<style scoped>
.scenic-spot-detail-page {
  min-height: 100vh;
  background: #0a141e;
}

.page-header {
  position: relative;
  height: 400px;
  overflow: hidden;
}

.header-bg {
  position: absolute;
  inset: 0;
  background-size: cover;
  background-position: center;
  filter: brightness(0.5);
}

.header-content {
  position: relative;
  z-index: 1;
  height: 100%;
  display: flex;
  flex-direction: column;
  justify-content: center;
  padding: 0 40px;
  max-width: 1200px;
  margin: 0 auto;
}

.scenic-name {
  font-size: 3rem;
  font-weight: 700;
  color: #ffffff;
  margin-bottom: 16px;
  text-shadow: 0 2px 10px rgba(0, 0, 0, 0.3);
}

.scenic-meta {
  display: flex;
  gap: 24px;
  margin-bottom: 20px;
}

.meta-item {
  display: flex;
  align-items: center;
  gap: 8px;
  color: rgba(255, 255, 255, 0.9);
  font-size: 1rem;
}

.meta-icon {
  font-size: 1.1rem;
}

.scenic-tags {
  display: flex;
  gap: 12px;
}

.tag {
  background: rgba(255, 255, 255, 0.2);
  backdrop-filter: blur(10px);
  padding: 8px 16px;
  border-radius: 20px;
  color: #ffffff;
  font-size: 0.9rem;
}

.tag.price {
  background: linear-gradient(135deg, #f97316, #ea580c);
  font-weight: 600;
}

.page-content {
  max-width: 1200px;
  margin: 0 auto;
  padding: 40px 20px;
}

.info-section {
  margin-bottom: 60px;
}

.section-title {
  font-size: 1.8rem;
  font-weight: 600;
  color: #ffffff;
  margin-bottom: 20px;
  display: flex;
  align-items: center;
  gap: 12px;
}

.description {
  color: rgba(255, 255, 255, 0.8);
  font-size: 1.1rem;
  line-height: 1.8;
  margin-bottom: 30px;
}

.market-info {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 20px;
}

.info-card {
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 16px;
  padding: 24px;
  display: flex;
  gap: 16px;
  transition: all 0.3s ease;
}

.info-card:hover {
  background: rgba(255, 255, 255, 0.08);
  border-color: rgba(139, 92, 246, 0.3);
}

.info-icon {
  font-size: 2rem;
}

.info-content h3 {
  color: #ffffff;
  font-size: 1rem;
  font-weight: 600;
  margin-bottom: 8px;
}

.info-content p {
  color: rgba(255, 255, 255, 0.7);
  font-size: 0.9rem;
}

@media (max-width: 768px) {
  .page-header {
    height: 300px;
  }
  
  .header-content {
    padding: 0 20px;
  }
  
  .scenic-name {
    font-size: 2rem;
  }
  
  .scenic-meta {
    flex-wrap: wrap;
    gap: 12px;
  }
  
  .scenic-tags {
    flex-wrap: wrap;
  }
}
</style>
