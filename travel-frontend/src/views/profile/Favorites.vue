<template>
  <div class="content-section">
    <div class="content-card">
      <h2 class="page-title">收藏夹</h2>
      <div class="favorites-grid">
        <div 
          v-for="favorite in favorites" 
          :key="favorite.id"
          class="favorite-card"
        >
          <img :src="favorite.image" :alt="favorite.title" class="favorite-image">
          <div class="favorite-content">
            <h3 class="favorite-title">{{ favorite.title }}</h3>
            <div class="favorite-tags">
              <span 
                v-for="(tag, index) in favorite.tags" 
                :key="index"
                class="favorite-tag"
              >
                {{ tag }}
              </span>
            </div>
            <div class="favorite-footer">
              <div class="favorite-rating">⭐ {{ favorite.rating }}</div>
              <div class="favorite-price">¥{{ favorite.price }}</div>
            </div>
          </div>
          <div 
            class="favorite-heart" 
            @click="toggleFavorite(favorite.id)"
          >
            ❤️
          </div>
        </div>
        <div v-if="favorites.length === 0" style="grid-column: 1 / -1; text-align: center; padding: 40px 0; color: #d4a373;">
          暂无收藏，去首页探索吧
        </div>
      </div>
    </div>
    
    <!-- 消息提示 -->
    <div v-if="message" :class="['message', message.type]" @click="message = null">
      {{ message.text }}
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()

// 响应式数据
const message = ref(null)
const favorites = ref([])

// 模拟景点数据，用于显示收藏的景点详情
const mockAttractions = {
  'a101': {
    id: 'a101',
    name: '八达岭长城',
    images: ['https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Great%20Wall%20of%20China%20Badaling%20section%2C%20majestic%20landscape%2C%20warm%20lighting&image_size=landscape_16_9'],
    rating: 4.95,
    reviewCount: 0,
    priceStart: 299,
    tags: ['世界遗产', '雄伟'],
    description: '不到长城非好汉，八达岭长城是明长城中保存最好的一段，也是最具代表性的一段。'
  },
  'a102': {
    id: 'a102',
    name: '西湖',
    images: ['https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=West%20Lake%20Hangzhou%2C%20scenic%20view%20with%20pagoda%2C%20warm%20sunset&image_size=landscape_16_9'],
    rating: 4.85,
    reviewCount: 0,
    priceStart: 150,
    tags: ['自然景观', '文化遗产'],
    description: '西湖是中国古典园林代表作，有"人间天堂"的美誉。'
  },
  'a103': {
    id: 'a103',
    name: '故宫',
    images: ['https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Forbidden%20City%20Beijing%2C%20ancient%20palace%20complex%2C%20warm%20lighting&image_size=landscape_16_9'],
    rating: 4.9,
    reviewCount: 0,
    priceStart: 399,
    tags: ['世界遗产', '历史建筑'],
    description: '故宫是中国明清两代的皇家宫殿，世界上现存规模最大、保存最为完整的木质结构古建筑之一。'
  },
  'a104': {
    id: 'a104',
    name: '九寨沟',
    images: ['https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Jiuzhaigou%20Valley%2C%20colorful%20lakes%2C%20waterfalls%2C%20warm%20autumn%20colors&image_size=landscape_16_9'],
    rating: 4.95,
    reviewCount: 0,
    priceStart: 599,
    tags: ['自然景观', '国家公园'],
    description: '九寨沟以翠海、叠瀑、彩林、雪峰、藏情、蓝冰"六绝"著称于世。'
  },
  'a105': {
    id: 'a105',
    name: '黄山',
    images: ['https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=detailed%20line%20drawing%20of%20Huangshan%20Mountain%20with%20pine%20tree%2C%20clouds%20and%20peaks%2C%20traditional%20Chinese%20ink%20style%2C%20white%20background%2C%20highly%20detailed%20line%20art&image_size=landscape_16_9'],
    rating: 4.8,
    reviewCount: 0,
    priceStart: 499,
    tags: ['山地', '自然景观'],
    description: '黄山以奇松、怪石、云海、温泉"四绝"闻名于世。'
  },
  'a106': {
    id: 'a106',
    name: '三亚湾',
    images: ['https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Sanya%20Bay%20beach%2C%20tropical%20paradise%2C%20warm%20sunshine%2C%20clear%20blue%20water&image_size=landscape_16_9'],
    rating: 4.7,
    reviewCount: 0,
    priceStart: 699,
    tags: ['海岛', '海滩'],
    description: '三亚湾是三亚市区的主要海湾之一，全长约22公里，椰梦长廊是其著名景观。'
  }
}

// 方法
const showMessage = (text, type = 'success') => {
  message.value = { text, type }
  setTimeout(() => {
    message.value = null
  }, 3000)
}

// 加载收藏数据
const loadFavorites = () => {
  try {
    const favoriteIds = new Set(JSON.parse(localStorage.getItem('favorites') || '[]'))
    const favoriteList = []
    favoriteIds.forEach(id => {
      const attraction = mockAttractions[id]
      if (attraction) {
        favoriteList.push({
          id: attraction.id,
          title: attraction.name,
          image: attraction.images[0],
          tags: attraction.tags,
          rating: attraction.rating.toFixed(1),
          price: attraction.priceStart.toString()
        })
      }
    })
    favorites.value = favoriteList
  } catch (error) {
    console.error('加载收藏数据失败:', error)
    favorites.value = []
  }
}

// 切换收藏状态
const toggleFavorite = (id) => {
  if (confirm('确定要取消收藏这个景点吗？')) {
    try {
      const favoriteIds = new Set(JSON.parse(localStorage.getItem('favorites') || '[]'))
      favoriteIds.delete(id)
      localStorage.setItem('favorites', JSON.stringify([...favoriteIds]))
      loadFavorites()
      showMessage('取消收藏成功', 'success')
    } catch (error) {
      console.error('取消收藏失败:', error)
      showMessage('取消收藏失败，请稍后重试', 'error')
    }
  }
}

// 生命周期
onMounted(() => {
  loadFavorites()
})
</script>

<style scoped>
:root {
  --bg-body: #fef7e8;
  --card-border: #ddd;
  --text-dark: #333;
  --text-light: #666;
  --line-accent: #000;
  --error: #d9534f;
  --success: #10b981;
}

/* 内容区域 */
.content-section {
  margin-bottom: 40px;
}

.content-card {
  background: white;
  border: 1px solid var(--card-border);
  border-radius: 0;
  padding: 32px;
  animation: slideInRight 0.8s ease-out;
  position: relative;
}

.page-title {
  font-size: 24px;
  font-weight: 500;
  color: var(--text-dark);
  margin-bottom: 32px;
  position: relative;
}

.page-title::after {
  content: '';
  position: absolute;
  bottom: -8px;
  left: 0;
  width: 60px;
  height: 2px;
  background: var(--line-accent);
}

/* 收藏夹网格 */
.favorites-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 20px;
}

/* 收藏卡片 */
.favorite-card {
  background: white;
  border: 1px solid var(--card-border);
  border-radius: 0;
  overflow: hidden;
  transition: all 0.2s ease;
  position: relative;
}

.favorite-card:hover {
  border-color: var(--line-accent);
  background-image: repeating-linear-gradient(
    45deg,
    rgba(0,0,0,0.02) 0px,
    rgba(0,0,0,0.02) 2px,
    transparent 2px,
    transparent 6px
  );
}

.favorite-image {
  width: 100%;
  height: 180px;
  object-fit: cover;
  border-bottom: 1px solid var(--card-border);
}

.favorite-content {
  padding: 16px;
}

.favorite-title {
  font-size: 16px;
  font-weight: 500;
  color: var(--text-dark);
  margin-bottom: 8px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.favorite-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-bottom: 12px;
}

.favorite-tag {
  padding: 4px 8px;
  border: 1px solid var(--card-border);
  color: var(--text-dark);
  font-size: 12px;
  border-radius: 0;
}

.favorite-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 12px;
  border-top: 1px solid var(--card-border);
}

.favorite-rating {
  font-size: 14px;
  color: var(--text-light);
}

.favorite-price {
  font-size: 16px;
  font-weight: 500;
  color: var(--text-dark);
}

.favorite-heart {
  position: absolute;
  top: 12px;
  right: 12px;
  font-size: 20px;
  cursor: pointer;
  transition: all 0.2s ease;
  z-index: 2;
  color: var(--text-light);
}

.favorite-heart:hover {
  transform: scale(1.1);
  color: var(--error);
}

/* 空状态 */
.favorites-grid > div[style*="grid-column"] {
  color: var(--text-light);
  border: 1px solid var(--card-border);
  border-radius: 0;
  padding: 40px 0;
}

/* 消息提示 */
.message {
  position: fixed;
  top: 20px;
  right: 20px;
  padding: 12px 24px;
  border: 1px solid var(--card-border);
  background: white;
  color: var(--text-dark);
  font-size: 14px;
  font-weight: 500;
  z-index: 1000;
  cursor: pointer;
  animation: slideInRight 0.3s ease;
  border-radius: 0;
}

.message.success {
  border-color: var(--success);
  color: var(--success);
}

.message.error {
  border-color: var(--error);
  color: var(--error);
}

.message.info {
  border-color: var(--text-light);
  color: var(--text-light);
}

/* 动画 */
@keyframes slideInRight {
  from {
    opacity: 0;
    transform: translateX(50px);
  }
  to {
    opacity: 1;
    transform: translateX(0);
  }
}

/* 响应式设计 */
@media (max-width: 768px) {
  .content-card {
    padding: 20px;
  }
  
  .page-title {
    font-size: 20px;
    margin-bottom: 24px;
  }
  
  .favorites-grid {
    grid-template-columns: 1fr;
    gap: 16px;
  }
  
  .favorite-card {
    border-radius: 0;
  }
  
  .favorite-image {
    height: 150px;
  }
  
  .favorite-content {
    padding: 12px;
  }
  
  .favorite-title {
    font-size: 14px;
  }
  
  .favorite-price {
    font-size: 14px;
  }
}
</style>