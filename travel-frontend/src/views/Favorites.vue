<template>
  <div class="favorites-page">
    <div class="container">
      <div class="page-header">
        <h1>我的收藏</h1>
        <p>管理您的收藏内容</p>
      </div>
      
      <!-- 分类标签 -->
      <div class="category-tabs">
        <button class="tab-btn" :class="{ active: activeCategory === 'all' }" @click="activeCategory = 'all'">全部</button>
        <button class="tab-btn" :class="{ active: activeCategory === 'hotels' }" @click="activeCategory = 'hotels'">酒店</button>
        <button class="tab-btn" :class="{ active: activeCategory === 'attractions' }" @click="activeCategory = 'attractions'">景点</button>
        <button class="tab-btn" :class="{ active: activeCategory === 'food' }" @click="activeCategory = 'food'">美食</button>
      </div>
      
      <!-- 收藏列表 -->
      <div class="favorites-list">
        <div class="favorite-item" v-for="item in filteredFavorites" :key="item.id">
          <div class="favorite-item-image">
            <img :src="item.image" alt="收藏项目图片">
          </div>
          <div class="favorite-item-info">
            <div class="favorite-item-header">
              <h3>{{ item.title }}</h3>
              <span class="favorite-item-category">{{ getCategoryName(item.category) }}</span>
            </div>
            <p class="favorite-item-description">{{ item.description }}</p>
            <div class="favorite-item-meta">
              <span class="favorite-item-price" v-if="item.price">¥{{ item.price }}</span>
              <span class="favorite-item-rating" v-if="item.rating">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="star-icon">
                  <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon>
                </svg>
                {{ item.rating }}
              </span>
            </div>
            <div class="favorite-item-actions">
              <button class="view-btn" @click="viewItem(item.id, item.category)">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M21 12a9 9 0 1 1-9-9 9.75 9.75 0 0 1 9 9z"></path>
                  <path d="m21 12-3.75 3.75L12 21"></path>
                </svg>
                查看详情
              </button>
              <button class="remove-btn" @click="removeFavorite(item.id)">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <polyline points="3 6 5 6 21 6"></polyline>
                  <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                  <line x1="10" y1="11" x2="10" y2="17"></line>
                  <line x1="14" y1="11" x2="14" y2="17"></line>
                </svg>
                取消收藏
              </button>
            </div>
          </div>
        </div>
      </div>
      
      <!-- 空状态 -->
      <div class="empty-favorites" v-if="filteredFavorites.length === 0">
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="empty-icon">
          <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
        </svg>
        <p>暂无收藏内容</p>
        <button class="browse-btn" @click="browseContent">去浏览内容</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()

// 收藏数据
const favorites = ref([])

// 当前激活的分类
const activeCategory = ref('all')

// 从localStorage加载收藏数据
const loadFavorites = () => {
  try {
    // 获取当前用户ID
    const userStr = localStorage.getItem('user')
    const user = userStr ? JSON.parse(userStr) : { id: 1 } // 默认用户ID为1
    const userId = user.id
    
    // 为每个用户存储独立的收藏数据
    const key = `favorites_${userId}`
    const storedFavorites = localStorage.getItem(key)
    
    if (storedFavorites) {
      favorites.value = JSON.parse(storedFavorites)
    } else {
      // 初始化默认数据
      const defaultFavorites = [
        {
          id: 1,
          title: '三亚海景度假酒店',
          category: 'hotels',
          image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=tropical%20beach%20hotel%20with%20ocean%20view&image_size=landscape_16_9',
          description: '位于三亚湾的豪华海景酒店，拥有私人沙滩和无边泳池',
          price: 888,
          rating: 4.8
        },
        {
          id: 2,
          title: '丽江古城一日游',
          category: 'attractions',
          image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=ancient%20chinese%20town%20with%20traditional%20architecture&image_size=landscape_16_9',
          description: '漫步在丽江古城的石板路上，感受纳西族文化的独特魅力',
          rating: 4.7
        },
        {
          id: 3,
          title: '北京烤鸭美食之旅',
          category: 'food',
          image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=beijing%20roast%20duck%20traditional%20chinese%20food&image_size=landscape_16_9',
          description: '品尝正宗的北京烤鸭，体验传统的烤鸭制作工艺',
          price: 298,
          rating: 4.9
        },
        {
          id: 4,
          title: '杭州西湖游船',
          category: 'attractions',
          image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=west%20lake%20hangzhou%20traditional%20chinese%20garden&image_size=landscape_16_9',
          description: '乘坐游船游览西湖，欣赏断桥、三潭印月等著名景点',
          rating: 4.6
        }
      ]
      favorites.value = defaultFavorites
      saveFavorites()
    }
  } catch (error) {
    console.error('加载收藏数据失败:', error)
    favorites.value = []
  }
}

// 保存收藏数据到localStorage
const saveFavorites = () => {
  try {
    // 获取当前用户ID
    const userStr = localStorage.getItem('user')
    const user = userStr ? JSON.parse(userStr) : { id: 1 } // 默认用户ID为1
    const userId = user.id
    
    // 为每个用户存储独立的收藏数据
    const key = `favorites_${userId}`
    localStorage.setItem(key, JSON.stringify(favorites.value))
  } catch (error) {
    console.error('保存收藏数据失败:', error)
  }
}

// 过滤后的收藏列表
const filteredFavorites = computed(() => {
  if (activeCategory.value === 'all') {
    return favorites.value
  }
  return favorites.value.filter(item => item.category === activeCategory.value)
})

// 获取分类名称
const getCategoryName = (category) => {
  const categoryMap = {
    hotels: '酒店',
    attractions: '景点',
    food: '美食'
  }
  return categoryMap[category] || category
}

// 查看详情
const viewItem = (id, category) => {
  console.log('查看收藏项:', id, category)
  // 这里可以根据分类跳转到相应的详情页
}

// 取消收藏
const removeFavorite = (id) => {
  const index = favorites.value.findIndex(item => item.id === id)
  if (index !== -1) {
    favorites.value.splice(index, 1)
    saveFavorites() // 保存到localStorage
    console.log('取消收藏成功')
  }
}

// 去浏览内容
const browseContent = () => {
  router.push('/')
}

// 组件挂载时加载收藏数据
onMounted(() => {
  loadFavorites()
})
</script>

<style scoped>
.favorites-page {
  min-height: 100vh;
  background-color: #f5f5f5;
  padding: 40px 0;
}

.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 20px;
}

.page-header {
  text-align: center;
  margin-bottom: 40px;
}

.page-header h1 {
  font-size: 32px;
  color: #333;
  margin-bottom: 10px;
  font-weight: 600;
}

.page-header p {
  font-size: 16px;
  color: #666;
}

/* 分类标签 */
.category-tabs {
  display: flex;
  justify-content: center;
  gap: 16px;
  margin-bottom: 40px;
  flex-wrap: wrap;
}

.tab-btn {
  padding: 8px 20px;
  background-color: white;
  border: 1px solid #e0e0e0;
  border-radius: 20px;
  font-size: 14px;
  font-weight: 500;
  color: #666;
  cursor: pointer;
  transition: all 0.3s ease;
}

.tab-btn:hover {
  color: #4CAF50;
  border-color: #4CAF50;
}

.tab-btn.active {
  background-color: #4CAF50;
  color: white;
  border-color: #4CAF50;
}

/* 收藏列表 */
.favorites-list {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.favorite-item {
  display: flex;
  background-color: white;
  border-radius: 12px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
  overflow: hidden;
  transition: all 0.3s ease;
}

.favorite-item:hover {
  transform: translateY(-5px);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15);
}

.favorite-item-image {
  width: 200px;
  height: 150px;
  flex-shrink: 0;
}

.favorite-item-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.favorite-item-info {
  flex: 1;
  padding: 20px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

.favorite-item-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 12px;
}

.favorite-item-header h3 {
  font-size: 18px;
  color: #333;
  font-weight: 600;
  margin: 0;
}

.favorite-item-category {
  padding: 4px 12px;
  background-color: #f0f0f0;
  border-radius: 12px;
  font-size: 12px;
  color: #666;
}

.favorite-item-description {
  font-size: 14px;
  color: #666;
  line-height: 1.5;
  margin: 0 0 12px 0;
}

.favorite-item-meta {
  display: flex;
  gap: 20px;
  margin-bottom: 16px;
}

.favorite-item-price {
  font-size: 16px;
  font-weight: 600;
  color: #f44336;
}

.favorite-item-rating {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 14px;
  color: #ff9800;
}

.star-icon {
  width: 16px;
  height: 16px;
  fill: #ff9800;
}

.favorite-item-actions {
  display: flex;
  gap: 12px;
}

.view-btn, .remove-btn {
  padding: 8px 16px;
  border: 1px solid #e0e0e0;
  border-radius: 6px;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  gap: 6px;
}

.view-btn {
  background-color: #4CAF50;
  color: white;
  border-color: #4CAF50;
}

.view-btn:hover {
  background-color: #45a049;
  transform: translateY(-2px);
  box-shadow: 0 2px 8px rgba(76, 175, 80, 0.3);
}

.remove-btn {
  background-color: white;
  color: #666;
}

.remove-btn:hover {
  background-color: #f5f5f5;
  color: #f44336;
  border-color: #f44336;
  transform: translateY(-2px);
  box-shadow: 0 2px 8px rgba(244, 67, 54, 0.2);
}

/* 空状态 */
.empty-favorites {
  text-align: center;
  padding: 80px 20px;
  background-color: white;
  border-radius: 12px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
}

.empty-icon {
  width: 80px;
  height: 80px;
  margin: 0 auto 20px;
  opacity: 0.5;
  color: #999;
}

.empty-favorites p {
  font-size: 16px;
  color: #999;
  margin-bottom: 24px;
}

.browse-btn {
  padding: 12px 24px;
  background-color: #4CAF50;
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 16px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
}

.browse-btn:hover {
  background-color: #45a049;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(76, 175, 80, 0.3);
}

/* 响应式设计 */
@media (max-width: 768px) {
  .favorite-item {
    flex-direction: column;
  }
  
  .favorite-item-image {
    width: 100%;
    height: 200px;
  }
  
  .favorite-item-info {
    padding: 16px;
  }
  
  .favorite-item-actions {
    justify-content: center;
  }
  
  .category-tabs {
    gap: 12px;
  }
  
  .tab-btn {
    padding: 6px 16px;
    font-size: 13px;
  }
}

@media (max-width: 480px) {
  .page-header h1 {
    font-size: 24px;
  }
  
  .favorite-item-image {
    height: 150px;
  }
  
  .favorite-item-header h3 {
    font-size: 16px;
  }
  
  .favorite-item-meta {
    flex-direction: column;
    gap: 8px;
  }
}
</style>