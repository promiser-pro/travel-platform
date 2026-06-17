<template>
  <div class="personalized-recommendation">
    <div class="recommendation-header">
      <h3>为你推荐</h3>
      <button class="refresh-btn" @click="refreshRecommendations">
        换一批
      </button>
    </div>
    <div class="recommendation-grid">
      <div
        v-for="(product, index) in recommendations"
        :key="product.id"
        class="recommendation-card"
        :class="{ 'international': product.region === 'international' }"
        @click="goToDetail(product.type, product.id, product.slug)"
        :style="{ animationDelay: `${index * 100}ms` }"
      >
        <div class="card-image">
          <img :src="product.images[0]" :alt="product.name" />
          <span v-if="product.region === 'international'" class="international-badge">🌍 国际</span>
          <div class="image-overlay">
            <h3 class="product-name">{{ product.name }}</h3>
            <div class="product-price">¥{{ product.priceStart }}起</div>
          </div>
        </div>
        <div class="card-content">
          <div class="card-header">
            <div class="title-row">
              <h4>{{ product.name }}</h4>
              <span class="location" v-if="product.country && product.region === 'international'">
                {{ product.country }}
              </span>
            </div>
            <div class="rating">
              <div class="stars">
                <span v-for="i in 5" :key="i" class="star">
                  {{ i <= Math.floor(product.rating) ? '★' : (i <= product.rating ? '½' : '☆') }}
                </span>
              </div>
              <span class="rating-score">{{ product.rating.toFixed(1) }}</span>
              <span class="review-count">({{ product.reviewCount }})</span>
            </div>
          </div>
          <div class="tags">
            <span v-for="tag in product.tags" :key="tag" class="tag">{{ tag }}</span>
          </div>
          <p class="description">{{ product.description }}</p>
          <div class="card-footer">
            <button 
              class="favorite-btn"
              :class="{ active: isFavorite(product.id) }"
              @click.stop="toggleFavorite(product.id)"
            >
              ❤️
            </button>
            <router-link :to="`/${product.type}/${product.slug}`" class="detail-btn">
              查看详情
            </router-link>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()
const recommendations = ref([])
const favorites = ref(new Set(JSON.parse(localStorage.getItem('favorites') || '[]')))

// 模拟数据
const mockData = {
  attraction: [
    {
      id: 1,
      type: 'attraction',
      slug: 'forbidden-city',
      name: '故宫博物院',
      city: '北京',
      country: '中国',
      region: 'domestic',
      images: ['https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=detailed%20line%20drawing%20of%20Forbidden%20City%20太和殿%20with%20traditional%20Chinese%20architecture%2C%20ink%20style%2C%20white%20background%2C%20highly%20detailed%20line%20art&image_size=landscape_4_3'],
      rating: 4.9,
      reviewCount: 0,
      priceStart: 399,
      tags: ['世界遗产', '历史建筑'],
      description: '故宫是中国明清两代的皇家宫殿，世界上现存规模最大、保存最为完整的木质结构古建筑之一。'
    },
    {
      id: 2,
      type: 'attraction',
      slug: 'great-wall',
      name: '八达岭长城',
      city: '北京',
      country: '中国',
      region: 'domestic',
      images: ['/src/assets/images/scenic/historical/scenic_list_great-wall_400x300.webp'],
      rating: 4.95,
      reviewCount: 0,
      priceStart: 299,
      tags: ['世界遗产', '雄伟'],
      description: '不到长城非好汉，八达岭长城是明长城中保存最好的一段，也是最具代表性的一段。'
    },
    {
      id: 3,
      type: 'attraction',
      slug: 'west-lake',
      name: '西湖',
      city: '杭州',
      country: '中国',
      region: 'domestic',
      images: ['/src/assets/images/scenic/natural/scenic_list_west-lake_400x300.webp'],
      rating: 4.85,
      reviewCount: 0,
      priceStart: 150,
      tags: ['自然景观', '文化遗产'],
      description: '西湖是中国古典园林代表作，有"人间天堂"的美誉。'
    },
    {
      id: 4,
      type: 'attraction',
      slug: 'huangshan',
      name: '黄山',
      city: '安徽',
      country: '中国',
      region: 'domestic',
      images: ['https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=detailed%20line%20drawing%20of%20Huangshan%20Mountain%20with%20pine%20tree%2C%20clouds%20and%20peaks%2C%20traditional%20Chinese%20ink%20style%2C%20white%20background%2C%20highly%20detailed%20line%20art&image_size=landscape_4_3'],
      rating: 4.8,
      reviewCount: 0,
      priceStart: 499,
      tags: ['山地', '自然景观'],
      description: '黄山以奇松、怪石、云海、温泉"四绝"闻名于世。'
    },
    {
      id: 101,
      type: 'attraction',
      slug: 'tokyo-cherry-blossom',
      name: '日本东京浪漫樱花季',
      city: '东京',
      country: '日本',
      region: 'international',
      images: ['https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=tokyo%20cherry%20blossom%20ueno%20park%20pink%20sakura%20spring%20japan&image_size=landscape_4_3'],
      rating: 4.9,
      reviewCount: 0,
      priceStart: 4999,
      tags: ['樱花季', '浪漫之旅', '购物天堂'],
      description: '春季限定！漫步东京街头，感受粉色樱花雨的浪漫，体验日本传统文化与现代都市的完美融合。'
    },
    {
      id: 102,
      type: 'attraction',
      slug: 'phuket-beach-resort',
      name: '泰国普吉岛阳光海滩',
      city: '普吉岛',
      country: '泰国',
      region: 'international',
      images: ['https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=phuket%20thailand%20beach%20turquoise%20water%20white%20sand%20palm%20trees%20tropical%20paradise&image_size=landscape_4_3'],
      rating: 4.8,
      reviewCount: 0,
      priceStart: 2999,
      tags: ['海岛度假', '阳光沙滩', '免签'],
      description: '东南亚最受欢迎的海岛度假胜地，碧海蓝天、细软沙滩、丰富水上活动，是放松身心的绝佳选择。'
    },
    {
      id: 103,
      type: 'attraction',
      slug: 'maldives-honeymoon',
      name: '马尔代夫蜜月天堂',
      city: '马累',
      country: '马尔代夫',
      region: 'international',
      images: ['https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=maldives%20overwater%20villa%20crystal%20clear%20turquoise%20water%20private%20pool%20luxury%20resort&image_size=landscape_4_3'],
      rating: 4.95,
      reviewCount: 0,
      priceStart: 12999,
      tags: ['蜜月首选', '私人岛屿', '水上别墅'],
      description: '全球顶级海岛度假胜地，一岛一酒店的独特体验，水晶般清澈的海水，洁白细腻的沙滩。'
    },
    {
      id: 104,
      type: 'attraction',
      slug: 'swiss-alps-adventure',
      name: '瑞士阿尔卑斯雪山之旅',
      city: '因特拉肯',
      country: '瑞士',
      region: 'international',
      images: ['https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=swiss%20alps%20matterhorn%20snow%20capped%20mountains%20train%20scenic%20railway%20winter%20wonderland&image_size=landscape_4_3'],
      rating: 4.9,
      reviewCount: 0,
      priceStart: 15999,
      tags: ['雪山奇景', '滑雪胜地', '火车旅行'],
      description: '欧洲屋脊阿尔卑斯山脉的壮美风光，少女峰、马特洪峰，乘坐全景列车穿越童话世界。'
    },
    {
      id: 105,
      type: 'attraction',
      slug: 'iceland-aurora-adventure',
      name: '冰岛极光探险之旅',
      city: '雷克雅未克',
      country: '冰岛',
      region: 'international',
      images: ['https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=iceland%20northern%20lights%20aurora%20borealis%20green%20purple%20sky%20snow%20landscape%20night&image_size=landscape_4_3'],
      rating: 4.85,
      reviewCount: 0,
      priceStart: 18999,
      tags: ['极光观测', '冰川探险', '自然奇观'],
      description: '世界最北端的国家，追逐北极光、探索冰川蓝冰洞、泡地热温泉，感受地球最原始的自然力量。'
    }
  ],
  hotel: [
    {
      id: 1,
      type: 'hotel',
      slug: 'hilton-beijing',
      name: '北京王府井希尔顿酒店',
      city: '北京',
      country: '中国',
      region: 'domestic',
      images: ['/src/assets/images/scenic/modern/scenic_list_shanghai_400x300.webp'],
      rating: 4.7,
      reviewCount: 0,
      priceStart: 888,
      tags: ['豪华', '商务'],
      description: '位于北京王府井商圈，交通便利，设施豪华。'
    },
    {
      id: 101,
      type: 'hotel',
      slug: 'tokyo-park-hyatt',
      name: '东京柏悦酒店',
      city: '东京',
      country: '日本',
      region: 'international',
      images: ['https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=tokyo%20park%20hyatt%20hotel%20night%20view%20modern%20architecture%20city%20lights&image_size=landscape_4_3'],
      rating: 4.8,
      reviewCount: 0,
      priceStart: 2800,
      tags: ['豪华', '夜景'],
      description: '《迷失东京》取景地，俯瞰东京绝美夜景。'
    },
    {
      id: 102,
      type: 'hotel',
      slug: 'maldives-water-villa',
      name: '马尔代夫水上别墅',
      city: '马累',
      country: '马尔代夫',
      region: 'international',
      images: ['https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=maldives%20overwater%20bungalow%20crystal%20clear%20water%20private%20pool%20luxury&image_size=landscape_4_3'],
      rating: 4.95,
      reviewCount: 0,
      priceStart: 5000,
      tags: ['蜜月', '私人泳池'],
      description: '一岛一酒店，推门即是碧蓝海水。'
    }
  ],
  restaurant: [
    {
      id: 1,
      type: 'restaurant',
      slug: 'quanjude',
      name: '全聚德烤鸭店',
      city: '北京',
      country: '中国',
      region: 'domestic',
      images: ['/src/assets/images/scenic/modern/scenic_list_shanghai_400x300.webp'],
      rating: 4.6,
      reviewCount: 0,
      priceStart: 298,
      tags: ['烤鸭', '老字号'],
      description: '百年老字号，以北京烤鸭闻名。'
    },
    {
      id: 101,
      type: 'restaurant',
      slug: 'tokyo-sushi-saito',
      name: '东京寿司之神',
      city: '东京',
      country: '日本',
      region: 'international',
      images: ['https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=japanese%20sushi%20omakase%20chef%20preparing%20fresh%20fish%20traditional%20restaurant&image_size=landscape_4_3'],
      rating: 4.9,
      reviewCount: 0,
      priceStart: 3500,
      tags: ['米其林', '寿司'],
      description: '米其林三星寿司店，极致日式料理体验。'
    }
  ],
  tour: [
    {
      id: 1,
      type: 'tour',
      slug: 'beijing-day-tour',
      name: '北京一日游',
      city: '北京',
      country: '中国',
      region: 'domestic',
      images: ['/src/assets/images/scenic/historical/scenic_list_great-wall_400x300.webp'],
      rating: 4.8,
      reviewCount: 0,
      priceStart: 599,
      tags: ['一日游', '经典'],
      description: '故宫+长城一日游，经典线路。'
    },
    {
      id: 101,
      type: 'tour',
      slug: 'tokyo-mt-fuji-day-tour',
      name: '富士山一日游',
      city: '东京',
      country: '日本',
      region: 'international',
      images: ['https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=mount%20fuji%20japan%20snow%20capped%20cherry%20blossom%20lake%20kawaguchiko%20reflection&image_size=landscape_4_3'],
      rating: 4.85,
      reviewCount: 0,
      priceStart: 899,
      tags: ['富士山', '一日游'],
      description: '近距离欣赏日本象征富士山的壮美。'
    },
    {
      id: 102,
      type: 'tour',
      slug: 'phuket-island-hopping',
      name: '普吉岛跳岛游',
      city: '普吉岛',
      country: '泰国',
      region: 'international',
      images: ['https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=phi%20phi%20island%20thailand%20turquoise%20water%20longtail%20boat%20limestone%20cliffs&image_size=landscape_4_3'],
      rating: 4.75,
      reviewCount: 0,
      priceStart: 599,
      tags: ['跳岛游', '浮潜'],
      description: '皮皮岛、皇帝岛一日游，浮潜天堂。'
    }
  ]
}

onMounted(() => {
  getPersonalizedRecommendations()
})

const getPersonalizedRecommendations = (excludeIds = []) => {
  const allProducts = [
    ...mockData.attraction,
    ...mockData.hotel,
    ...mockData.restaurant,
    ...mockData.tour
  ]
  
  const filteredProducts = allProducts.filter(product => 
    !favorites.value.has(product.id) && !excludeIds.includes(product.id)
  )
  
  const domesticProducts = filteredProducts.filter(p => p.region === 'domestic' || !p.region)
  const internationalProducts = filteredProducts.filter(p => p.region === 'international')
  
  const shuffleArray = (array) => {
    const shuffled = [...array]
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]
    }
    return shuffled
  }
  
  const shuffledDomestic = shuffleArray(domesticProducts)
  const shuffledInternational = shuffleArray(internationalProducts)
  
  const result = []
  const targetCount = 4
  const minInternational = Math.min(2, shuffledInternational.length)
  
  for (let i = 0; i < minInternational && i < shuffledInternational.length; i++) {
    result.push(shuffledInternational[i])
  }
  
  const remainingSlots = targetCount - result.length
  for (let i = 0; i < remainingSlots && i < shuffledDomestic.length; i++) {
    result.push(shuffledDomestic[i])
  }
  
  if (result.length < targetCount) {
    const remaining = shuffledInternational.slice(minInternational)
    for (let i = 0; i < remaining.length && result.length < targetCount; i++) {
      result.push(remaining[i])
    }
  }
  
  const finalResult = shuffleArray(result)
  recommendations.value = finalResult
}

const refreshRecommendations = () => {
  const currentIds = recommendations.value.map(item => item.id)
  getPersonalizedRecommendations(currentIds)
}

const goToDetail = (type, id, slug) => {
  router.push(`/${type}/${slug}`)
}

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
</script>

<style scoped>
.personalized-recommendation {
  margin: 40px 0;
}

.recommendation-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
  padding-bottom: 16px;
  border-bottom: 1px solid rgba(255, 200, 150, 0.25);
}

.recommendation-header h3 {
  font-size: 20px;
  color: white;
  margin: 0;
}

.refresh-btn {
  background: rgba(255, 200, 150, 0.2);
  color: #ffedd5;
  border: 1px solid rgba(255, 200, 150, 0.25);
  border-radius: 8px;
  padding: 8px 16px;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.refresh-btn:hover {
  background: linear-gradient(135deg, #f59e0b, #f97316);
  color: white;
  transform: translateY(-2px);
  box-shadow: 0 4px 8px rgba(249, 115, 22, 0.4);
}

.recommendation-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 20px;
}

.recommendation-card {
  background: rgba(30, 20, 15, 0.75);
  backdrop-filter: blur(16px);
  border: 1px solid rgba(255, 200, 150, 0.25);
  border-radius: 24px;
  overflow: hidden;
  transition: all 0.3s ease;
  cursor: pointer;
  animation: fadeIn 0.5s ease forwards;
  opacity: 0;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.recommendation-card.international {
  border-color: rgba(59, 130, 246, 0.4);
}

.recommendation-card.international:hover {
  box-shadow: 0 12px 24px rgba(59, 130, 246, 0.3);
}

.international-badge {
  position: absolute;
  top: 12px;
  left: 12px;
  background: linear-gradient(135deg, #3b82f6, #8b5cf6);
  color: white;
  padding: 4px 10px;
  border-radius: 12px;
  font-size: 11px;
  font-weight: 600;
  z-index: 2;
  box-shadow: 0 2px 8px rgba(59, 130, 246, 0.4);
}

.recommendation-card:hover {
  transform: translateY(-8px);
  box-shadow: 0 12px 24px rgba(249, 115, 22, 0.3);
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
  transition: transform 0.3s ease;
}

.recommendation-card:hover .card-image img {
  transform: scale(1.05);
}

.image-overlay {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  background: linear-gradient(transparent, rgba(0, 0, 0, 0.8));
  padding: 16px;
  color: white;
}

.product-name {
  font-size: 16px;
  font-weight: bold;
  margin-bottom: 4px;
}

.product-price {
  font-size: 14px;
  color: #f97316;
  font-weight: bold;
}

.card-content {
  padding: 16px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 12px;
}

.title-row {
  display: flex;
  flex-direction: column;
  flex: 1;
  margin-right: 12px;
}

.card-header h4 {
  font-size: 14px;
  font-weight: bold;
  color: white;
  border: none;
  padding: 0;
  margin: 0;
}

.location {
  font-size: 11px;
  color: #3b82f6;
  margin-top: 2px;
}

.rating {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
}

.stars {
  color: #fbbf24;
  font-size: 12px;
  margin-bottom: 4px;
}

.rating-score {
  font-size: 12px;
  color: #fed7aa;
  font-weight: bold;
}

.review-count {
  font-size: 10px;
  color: #d4a373;
}

.tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin: 10px 0;
}

.tag {
  background: rgba(255, 200, 150, 0.2);
  color: #ffedd5;
  border-radius: 16px;
  padding: 2px 8px;
  font-size: 10px;
}

.description {
  font-size: 12px;
  color: #fed7aa;
  margin: 10px 0;
  line-height: 1.4;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.card-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 12px;
}

.favorite-btn {
  background: transparent;
  border: none;
  font-size: 16px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.favorite-btn.active {
  color: #f97316;
  transform: scale(1.2);
}

.detail-btn {
  background: linear-gradient(135deg, #f59e0b, #f97316);
  color: white;
  border: none;
  border-radius: 6px;
  padding: 6px 12px;
  font-size: 12px;
  text-decoration: none;
  transition: all 0.3s ease;
}

.detail-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 8px rgba(249, 115, 22, 0.4);
}

@media (max-width: 768px) {
  .recommendation-grid {
    grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
    gap: 16px;
  }
  
  .card-image {
    height: 140px;
  }
  
  .product-name {
    font-size: 14px;
  }
  
  .product-price {
    font-size: 12px;
  }
  
  .card-content {
    padding: 12px;
  }
  
  .card-header h4 {
    font-size: 12px;
  }
}
</style>