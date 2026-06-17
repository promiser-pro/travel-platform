<template>
  <div class="search-container">
    <!-- 搜索头部 -->
    <div class="search-header">
      <div class="search-box">
        <div class="search-input-wrapper">
          <input 
            type="text" 
            class="search-input" 
            placeholder="请输入景点、酒店、餐饮、线路名称或城市" 
            v-model="searchKeyword" 
            @keyup.enter="handleSearch"
            @input="handleInput"
          >
          <button class="search-btn" @click="handleSearch">🔍 搜索</button>
        </div>
        <div v-if="suggestions.length > 0" class="search-suggestions">
          <div
            v-for="(suggestion, index) in suggestions"
            :key="index"
            class="suggestion-item"
            @click="selectSuggestion(suggestion)"
          >
            <span class="suggestion-icon">{{ getSuggestionIcon(suggestion.type) }}</span>
            <span v-html="highlightKeyword(suggestion.name)"></span>
            <span v-if="suggestion.city" class="suggestion-city">{{ suggestion.city }}</span>
          </div>
        </div>
      </div>
    </div>

    <!-- 热门搜索 -->
    <div class="hot-search" v-if="!hasSearched">
      <h3>热门搜索</h3>
      <div class="hot-tags">
        <span
          v-for="(hotWord, index) in hotWords"
          :key="index"
          class="hot-tag"
          @click="searchHotWord(hotWord)"
        >
          {{ hotWord }}
        </span>
      </div>
    </div>

    <!-- 搜索结果 -->
    <div class="search-results" v-if="hasSearched">
      <div class="results-header">
        <h3>搜索「{{ searchKeyword }}」的结果共 {{ totalResults }} 条</h3>
        <div class="filter-options">
          <select v-model="filterType" @change="handleFilter">
            <option value="all">全部</option>
            <option value="attraction">景点</option>
            <option value="hotel">酒店</option>
            <option value="restaurant">餐饮</option>
            <option value="tour">线路</option>
          </select>
          <select v-model="sortBy" @change="handleSort">
            <option value="default">默认</option>
            <option value="price_asc">价格从低到高</option>
            <option value="price_desc">价格从高到低</option>
            <option value="rating_desc">评分从高到低</option>
          </select>
        </div>
      </div>

      <div class="results-content">
        <!-- 景点结果 -->
        <div class="result-section" v-if="filteredResults.attraction.length > 0">
          <h4>景点</h4>
          <div class="result-list">
            <div
              v-for="item in filteredResults.attraction"
              :key="item.id"
              class="attraction-card"
              @click="goToDetail('attraction', item.id, item.slug)"
            >
              <div class="card-image">
                <img :src="item.images[0]" :alt="item.name" />
                <div class="image-overlay">
                  <h3 class="attraction-name" v-html="highlightKeyword(item.name)"></h3>
                  <div class="attraction-price">¥{{ item.priceStart }}起</div>
                </div>
              </div>
              <div class="card-content">
                <div class="card-header">
                  <h4 v-html="highlightKeyword(item.name)"></h4>
                  <div class="rating">
                    <div class="stars">
                      <span v-for="i in 5" :key="i" class="star">
                        {{ i <= Math.floor(item.rating) ? '★' : (i <= item.rating ? '½' : '☆') }}
                      </span>
                    </div>
                    <span class="rating-score">{{ item.rating.toFixed(1) }}</span>
                    <span class="review-count">({{ item.reviewCount }})</span>
                  </div>
                </div>
                <div class="tags">
                  <span v-for="tag in item.tags" :key="tag" class="tag">{{ tag }}</span>
                </div>
                <p class="description">{{ item.description }}</p>
                <div class="card-footer">
                  <button 
                    class="favorite-btn"
                    :class="{ active: isFavorite(item.id) }"
                    @click.stop="toggleFavorite(item.id)"
                  >
                    ❤️
                  </button>
                  <router-link :to="`/attraction/${item.slug}`" class="detail-btn">
                    查看详情
                  </router-link>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- 酒店结果 -->
        <div class="result-section" v-if="filteredResults.hotel.length > 0">
          <h4>酒店</h4>
          <div class="result-list">
            <div
              v-for="item in filteredResults.hotel"
              :key="item.id"
              class="attraction-card"
              @click="goToDetail('hotel', item.id, item.slug)"
            >
              <div class="card-image">
                <img :src="item.images[0]" :alt="item.name" />
                <div class="image-overlay">
                  <h3 class="attraction-name" v-html="highlightKeyword(item.name)"></h3>
                  <div class="attraction-price">¥{{ item.priceStart }}起</div>
                </div>
              </div>
              <div class="card-content">
                <div class="card-header">
                  <h4 v-html="highlightKeyword(item.name)"></h4>
                  <div class="rating">
                    <div class="stars">
                      <span v-for="i in 5" :key="i" class="star">
                        {{ i <= Math.floor(item.rating) ? '★' : (i <= item.rating ? '½' : '☆') }}
                      </span>
                    </div>
                    <span class="rating-score">{{ item.rating.toFixed(1) }}</span>
                    <span class="review-count">({{ item.reviewCount }})</span>
                  </div>
                </div>
                <div class="tags">
                  <span v-for="tag in item.tags" :key="tag" class="tag">{{ tag }}</span>
                </div>
                <p class="description">{{ item.description }}</p>
                <div class="card-footer">
                  <button 
                    class="favorite-btn"
                    :class="{ active: isFavorite(item.id) }"
                    @click.stop="toggleFavorite(item.id)"
                  >
                    ❤️
                  </button>
                  <router-link :to="`/hotel/${item.slug}`" class="detail-btn">
                    查看详情
                  </router-link>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- 餐饮结果 -->
        <div class="result-section" v-if="filteredResults.restaurant.length > 0">
          <h4>餐饮</h4>
          <div class="result-list">
            <div
              v-for="item in filteredResults.restaurant"
              :key="item.id"
              class="attraction-card"
              @click="goToDetail('restaurant', item.id, item.slug)"
            >
              <div class="card-image">
                <img :src="item.images[0]" :alt="item.name" />
                <div class="image-overlay">
                  <h3 class="attraction-name" v-html="highlightKeyword(item.name)"></h3>
                  <div class="attraction-price">¥{{ item.priceStart }}起</div>
                </div>
              </div>
              <div class="card-content">
                <div class="card-header">
                  <h4 v-html="highlightKeyword(item.name)"></h4>
                  <div class="rating">
                    <div class="stars">
                      <span v-for="i in 5" :key="i" class="star">
                        {{ i <= Math.floor(item.rating) ? '★' : (i <= item.rating ? '½' : '☆') }}
                      </span>
                    </div>
                    <span class="rating-score">{{ item.rating.toFixed(1) }}</span>
                    <span class="review-count">({{ item.reviewCount }})</span>
                  </div>
                </div>
                <div class="tags">
                  <span v-for="tag in item.tags" :key="tag" class="tag">{{ tag }}</span>
                </div>
                <p class="description">{{ item.description }}</p>
                <div class="card-footer">
                  <button 
                    class="favorite-btn"
                    :class="{ active: isFavorite(item.id) }"
                    @click.stop="toggleFavorite(item.id)"
                  >
                    ❤️
                  </button>
                  <router-link :to="`/restaurant/${item.slug}`" class="detail-btn">
                    查看详情
                  </router-link>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- 线路结果 -->
        <div class="result-section" v-if="filteredResults.tour.length > 0">
          <h4>线路</h4>
          <div class="result-list">
            <div
              v-for="item in filteredResults.tour"
              :key="item.id"
              class="attraction-card"
              @click="goToDetail('tour', item.id, item.slug)"
            >
              <div class="card-image">
                <img :src="item.images[0]" :alt="item.name" />
                <div class="image-overlay">
                  <h3 class="attraction-name" v-html="highlightKeyword(item.name)"></h3>
                  <div class="attraction-price">¥{{ item.priceStart }}起</div>
                </div>
              </div>
              <div class="card-content">
                <div class="card-header">
                  <h4 v-html="highlightKeyword(item.name)"></h4>
                  <div class="rating">
                    <div class="stars">
                      <span v-for="i in 5" :key="i" class="star">
                        {{ i <= Math.floor(item.rating) ? '★' : (i <= item.rating ? '½' : '☆') }}
                      </span>
                    </div>
                    <span class="rating-score">{{ item.rating.toFixed(1) }}</span>
                    <span class="review-count">({{ item.reviewCount }})</span>
                  </div>
                </div>
                <div class="tags">
                  <span v-for="tag in item.tags" :key="tag" class="tag">{{ tag }}</span>
                </div>
                <p class="description">{{ item.description }}</p>
                <div class="card-footer">
                  <button 
                    class="favorite-btn"
                    :class="{ active: isFavorite(item.id) }"
                    @click.stop="toggleFavorite(item.id)"
                  >
                    ❤️
                  </button>
                  <router-link :to="`/tour/${item.slug}`" class="detail-btn">
                    查看详情
                  </router-link>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- 无结果 -->
        <div class="empty-state" v-if="Object.values(filteredResults).every(list => list.length === 0)">
          <div class="empty-content">
            <div class="empty-icon">🔍</div>
            <h3>没有找到符合条件的结果</h3>
            <p>试试调整搜索关键词或看看其他热门目的地</p>
            <div class="empty-recommendations">
              <h4>热门推荐</h4>
              <div class="recommendation-tags">
                <span
                  v-for="(recommendation, index) in hotWords.slice(0, 6)"
                  :key="index"
                  class="recommendation-tag"
                  @click="searchHotWord(recommendation)"
                >
                  {{ recommendation }}
                </span>
              </div>
            </div>
            <button class="primary-btn" @click="resetSearch">清除搜索</button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import DOMPurify from 'dompurify'

const route = useRoute()
const router = useRouter()

// 状态管理
const searchKeyword = ref('')
const suggestions = ref([])
const hotWords = ref([])
const hasSearched = ref(false)
const filterType = ref('all')
const sortBy = ref('default')
const debounceTimer = ref(null)

// 搜索结果
const results = ref({
  attraction: [],
  hotel: [],
  restaurant: [],
  tour: []
})

// 收藏状态
const favorites = ref(new Set(JSON.parse(localStorage.getItem('favorites') || '[]')))

// 模拟数据
const mockData = {
  attraction: [
    {
      id: 1,
      slug: 'forbidden-city',
      name: '故宫博物院',
      city: '北京',
      images: ['https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=detailed%20line%20drawing%20of%20Forbidden%20City%20太和殿%20with%20traditional%20Chinese%20architecture%2C%20ink%20style%2C%20white%20background%2C%20highly%20detailed%20line%20art&image_size=landscape_4_3'],
      rating: 4.9,
      reviewCount: 0,
      priceStart: 399,
      tags: ['世界遗产', '历史建筑'],
      description: '故宫是中国明清两代的皇家宫殿，世界上现存规模最大、保存最为完整的木质结构古建筑之一。'
    },
    {
      id: 2,
      slug: 'great-wall',
      name: '八达岭长城',
      city: '北京',
      images: ['/src/assets/images/scenic/historical/scenic_list_great-wall_400x300.webp'],
      rating: 4.95,
      reviewCount: 0,
      priceStart: 299,
      tags: ['世界遗产', '雄伟'],
      description: '不到长城非好汉，八达岭长城是明长城中保存最好的一段，也是最具代表性的一段。'
    },
    {
      id: 3,
      slug: 'west-lake',
      name: '西湖',
      city: '杭州',
      images: ['/src/assets/images/scenic/natural/scenic_list_west-lake_400x300.webp'],
      rating: 4.85,
      reviewCount: 0,
      priceStart: 150,
      tags: ['自然景观', '文化遗产'],
      description: '西湖是中国古典园林代表作，有"人间天堂"的美誉。'
    },
    {
      id: 4,
      slug: 'huangshan',
      name: '黄山',
      city: '安徽',
      images: ['https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=detailed%20line%20drawing%20of%20Huangshan%20Mountain%20with%20pine%20tree%2C%20clouds%20and%20peaks%2C%20traditional%20Chinese%20ink%20style%2C%20white%20background%2C%20highly%20detailed%20line%20art&image_size=landscape_4_3'],
      rating: 4.8,
      reviewCount: 0,
      priceStart: 499,
      tags: ['山地', '自然景观'],
      description: '黄山以奇松、怪石、云海、温泉"四绝"闻名于世。'
    }
  ],
  hotel: [
    {
      id: 1,
      slug: 'hilton-beijing',
      name: '北京王府井希尔顿酒店',
      city: '北京',
      images: ['/src/assets/images/scenic/modern/scenic_list_shanghai_400x300.webp'],
      rating: 4.7,
      reviewCount: 0,
      priceStart: 888,
      tags: ['豪华', '商务'],
      description: '位于北京王府井商圈，交通便利，设施豪华。'
    }
  ],
  restaurant: [
    {
      id: 1,
      slug: 'quanjude',
      name: '全聚德烤鸭店',
      city: '北京',
      images: ['/src/assets/images/scenic/modern/scenic_list_shanghai_400x300.webp'],
      rating: 4.6,
      reviewCount: 0,
      priceStart: 298,
      tags: ['烤鸭', '老字号'],
      description: '百年老字号，以北京烤鸭闻名。'
    }
  ],
  tour: [
    {
      id: 1,
      slug: 'beijing-day-tour',
      name: '北京一日游',
      city: '北京',
      images: ['/src/assets/images/scenic/historical/scenic_list_great-wall_400x300.webp'],
      rating: 4.8,
      reviewCount: 0,
      priceStart: 599,
      tags: ['一日游', '经典'],
      description: '故宫+长城一日游，经典线路。'
    }
  ]
}

// 计算属性
const filteredResults = computed(() => {
  if (filterType.value === 'all') {
    return results.value
  } else {
    return {
      attraction: filterType.value === 'attraction' ? results.value.attraction : [],
      hotel: filterType.value === 'hotel' ? results.value.hotel : [],
      restaurant: filterType.value === 'restaurant' ? results.value.restaurant : [],
      tour: filterType.value === 'tour' ? results.value.tour : []
    }
  }
})

const totalResults = computed(() => {
  return Object.values(results.value).reduce((total, list) => total + list.length, 0)
})

// 生命周期
onMounted(() => {
  getHotSearch()
  // 从URL参数中获取搜索关键词
  const keyword = route.query.q
  if (keyword) {
    searchKeyword.value = keyword
    handleSearch()
  }
})

// 方法
const getHotSearch = () => {
  // 模拟获取热门搜索词
  hotWords.value = [
    '故宫博物院', '八达岭长城', '颐和园', '黄山', '西湖',
    '上海迪士尼', '秦始皇兵马俑', '三亚亚龙湾', '成都大熊猫基地', '苏州园林'
  ]
}

const handleInput = () => {
  // 防抖处理
  if (debounceTimer.value) {
    clearTimeout(debounceTimer.value)
  }
  debounceTimer.value = setTimeout(() => {
    if (searchKeyword.value) {
      getSearchSuggestions()
    } else {
      suggestions.value = []
    }
  }, 300)
}

const handleSearch = () => {
  if (searchKeyword.value) {
    hasSearched.value = true
    getSearchResults()
    // 清空建议
    suggestions.value = []
  }
}

const searchHotWord = (hotWord) => {
  searchKeyword.value = hotWord
  handleSearch()
}

const selectSuggestion = (suggestion) => {
  searchKeyword.value = suggestion.name
  suggestions.value = []
  handleSearch()
}

const getSearchSuggestions = () => {
  // 模拟搜索建议
  const keyword = searchKeyword.value.toLowerCase()
  const allProducts = [
    ...mockData.attraction.map(item => ({ ...item, type: 'attraction' })),
    ...mockData.hotel.map(item => ({ ...item, type: 'hotel' })),
    ...mockData.restaurant.map(item => ({ ...item, type: 'restaurant' })),
    ...mockData.tour.map(item => ({ ...item, type: 'tour' }))
  ]
  
  const filtered = allProducts.filter(item => 
    item.name.toLowerCase().includes(keyword)
  ).slice(0, 5)
  
  suggestions.value = filtered
}

const getSearchResults = () => {
  // 模拟搜索结果
  const keyword = searchKeyword.value.toLowerCase()
  
  const attractionResults = mockData.attraction.filter(item => 
    item.name.toLowerCase().includes(keyword) ||
    item.city.toLowerCase().includes(keyword) ||
    item.tags.some(tag => tag.toLowerCase().includes(keyword))
  )
  
  const hotelResults = mockData.hotel.filter(item => 
    item.name.toLowerCase().includes(keyword) ||
    item.city.toLowerCase().includes(keyword) ||
    item.tags.some(tag => tag.toLowerCase().includes(keyword))
  )
  
  const restaurantResults = mockData.restaurant.filter(item => 
    item.name.toLowerCase().includes(keyword) ||
    item.city.toLowerCase().includes(keyword) ||
    item.tags.some(tag => tag.toLowerCase().includes(keyword))
  )
  
  const tourResults = mockData.tour.filter(item => 
    item.name.toLowerCase().includes(keyword) ||
    item.city.toLowerCase().includes(keyword) ||
    item.tags.some(tag => tag.toLowerCase().includes(keyword))
  )
  
  results.value = {
    attraction: attractionResults,
    hotel: hotelResults,
    restaurant: restaurantResults,
    tour: tourResults
  }
}

const handleFilter = () => {
  // 处理筛选
  getSearchResults()
}

const handleSort = () => {
  // 处理排序
  Object.keys(results.value).forEach(type => {
    let sortedResults = [...results.value[type]]
    
    switch (sortBy.value) {
      case 'price_asc':
        sortedResults.sort((a, b) => a.priceStart - b.priceStart)
        break
      case 'price_desc':
        sortedResults.sort((a, b) => b.priceStart - a.priceStart)
        break
      case 'rating_desc':
        sortedResults.sort((a, b) => b.rating - a.rating)
        break
    }
    
    results.value[type] = sortedResults
  })
}

const goToDetail = (type, id, slug) => {
  router.push(`/${type}/${slug}`)
}

const resetSearch = () => {
  searchKeyword.value = ''
  hasSearched.value = false
  filterType.value = 'all'
  sortBy.value = 'default'
  results.value = {
    attraction: [],
    hotel: [],
    restaurant: [],
    tour: []
  }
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

// 辅助方法
const getSuggestionIcon = (type) => {
  const icons = {
    attraction: '🏞️',
    hotel: '🏨',
    restaurant: '🍽️',
    tour: '🚌'
  }
  return icons[type] || '📦'
}

const highlightKeyword = (text) => {
  if (!searchKeyword.value) return text
  const regex = new RegExp(`(${searchKeyword.value})`, 'gi')
  const highlighted = text.replace(regex, '<span class="highlight">$1</span>')
  return DOMPurify.sanitize(highlighted)
}
</script>

<style scoped>
.search-container {
  min-height: 100vh;
  background: #1a120b;
  color: white;
  padding: 20px;
}

/* 搜索头部 */
.search-header {
  background: rgba(30, 20, 15, 0.75);
  backdrop-filter: blur(16px);
  border: 1px solid rgba(255, 200, 150, 0.25);
  padding: 40px 0;
  margin-bottom: 30px;
  border-radius: 24px;
  box-shadow: 0 20px 35px -10px rgba(0, 0, 0, 0.4);
}

.search-box {
  max-width: 800px;
  margin: 0 auto;
  position: relative;
}

.search-input-wrapper {
  position: relative;
  width: 100%;
  border-radius: 30px;
  overflow: hidden;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.search-input {
  width: 100%;
  padding: 16px 24px 16px 24px;
  border: 1px solid rgba(255, 200, 150, 0.25);
  font-size: 16px;
  outline: none;
  padding-right: 120px;
  background: rgba(255, 200, 150, 0.1);
  color: white;
}

.search-input::placeholder {
  color: #d4a373;
}

.search-btn {
  position: absolute;
  right: 0;
  top: 0;
  height: 100%;
  padding: 0 32px;
  background: linear-gradient(135deg, #f59e0b, #f97316);
  color: #fff;
  border: none;
  font-size: 16px;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
}

.search-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 8px rgba(249, 115, 22, 0.4);
}

.search-suggestions {
  position: absolute;
  top: 100%;
  left: 0;
  right: 0;
  background: rgba(30, 20, 15, 0.9);
  backdrop-filter: blur(16px);
  border: 1px solid rgba(255, 200, 150, 0.25);
  border-radius: 0 0 12px 12px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
  z-index: 1000;
  margin-top: 10px;
}

.suggestion-item {
  padding: 12px 16px;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 12px;
  transition: all 0.3s ease;
  border-radius: 8px;
  margin: 4px 8px;
}

.suggestion-item:hover {
  background: rgba(255, 200, 150, 0.1);
  transform: translateX(4px);
}

.suggestion-icon {
  color: #f97316;
  font-size: 16px;
  min-width: 20px;
}

.suggestion-city {
  margin-left: auto;
  font-size: 14px;
  color: #d4a373;
  background: rgba(255, 200, 150, 0.1);
  padding: 4px 8px;
  border-radius: 12px;
}

.highlight {
  background: linear-gradient(90deg, rgba(249, 115, 22, 0.3), rgba(249, 115, 22, 0.5));
  padding: 2px 4px;
  border-radius: 4px;
  color: #f97316;
  font-weight: bold;
}

/* 热门搜索 */
.hot-search {
  margin-bottom: 30px;
}

.hot-search h3 {
  font-size: 18px;
  margin-bottom: 15px;
  color: white;
}

.hot-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.hot-tag {
  background: rgba(255, 200, 150, 0.2);
  color: #ffedd5;
  border-radius: 20px;
  padding: 6px 16px;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.hot-tag:hover {
  background: linear-gradient(135deg, #f59e0b, #f97316);
  color: white;
  transform: translateY(-2px);
}

/* 搜索结果 */
.search-results {
  margin-top: 30px;
}

.results-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  padding-bottom: 16px;
  border-bottom: 1px solid rgba(255, 200, 150, 0.25);
}

.results-header h3 {
  font-size: 20px;
  color: white;
}

.filter-options {
  display: flex;
  gap: 16px;
}

.filter-options select {
  background: rgba(255, 200, 150, 0.1);
  border: 1px solid rgba(255, 200, 150, 0.25);
  border-radius: 8px;
  padding: 8px 12px;
  color: white;
  font-size: 14px;
  cursor: pointer;
}

/* 结果区域 */
.result-section {
  margin-bottom: 30px;
}

.result-section h4 {
  font-size: 18px;
  margin-bottom: 16px;
  color: white;
  border-left: 4px solid #f97316;
  padding-left: 12px;
}

.result-list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 20px;
}

/* 景点卡片 */
.attraction-card {
  background: rgba(30, 20, 15, 0.75);
  backdrop-filter: blur(16px);
  border: 1px solid rgba(255, 200, 150, 0.25);
  border-radius: 24px;
  overflow: hidden;
  transition: all 0.3s ease;
  cursor: pointer;
}

.attraction-card:hover {
  transform: translateY(-8px);
  box-shadow: 0 12px 24px rgba(249, 115, 22, 0.3);
}

.card-image {
  position: relative;
  height: 200px;
  overflow: hidden;
}

.card-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.3s ease;
}

.attraction-card:hover .card-image img {
  transform: scale(1.05);
}

.image-overlay {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  background: linear-gradient(transparent, rgba(0, 0, 0, 0.8));
  padding: 20px;
  color: white;
}

.attraction-name {
  font-size: 18px;
  font-weight: bold;
  margin-bottom: 8px;
}

.attraction-price {
  font-size: 16px;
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

.card-header h4 {
  font-size: 16px;
  font-weight: bold;
  color: white;
  flex: 1;
  margin-right: 12px;
  border: none;
  padding: 0;
}

.rating {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
}

.stars {
  color: #fbbf24;
  font-size: 14px;
  margin-bottom: 4px;
}

.rating-score {
  font-size: 14px;
  color: #fed7aa;
  font-weight: bold;
}

.review-count {
  font-size: 12px;
  color: #d4a373;
}

.tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin: 12px 0;
}

.tag {
  background: rgba(255, 200, 150, 0.2);
  color: #ffedd5;
  border-radius: 20px;
  padding: 4px 12px;
  font-size: 12px;
}

.description {
  font-size: 14px;
  color: #fed7aa;
  margin: 12px 0;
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
  margin-top: 16px;
}

.favorite-btn {
  background: transparent;
  border: none;
  font-size: 20px;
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
  border-radius: 8px;
  padding: 8px 16px;
  font-size: 14px;
  text-decoration: none;
  transition: all 0.3s ease;
}

.detail-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 8px rgba(249, 115, 22, 0.4);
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
}

.empty-icon {
  font-size: 48px;
  margin-bottom: 20px;
}

.empty-content h3 {
  font-size: 20px;
  color: white;
  margin-bottom: 12px;
}

.empty-content p {
  font-size: 16px;
  color: #fed7aa;
  margin-bottom: 24px;
}

.empty-recommendations {
  margin: 24px 0;
}

.empty-recommendations h4 {
  font-size: 16px;
  color: white;
  margin-bottom: 16px;
  border: none;
  padding: 0;
}

.recommendation-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  justify-content: center;
}

.recommendation-tag {
  background: rgba(255, 200, 150, 0.2);
  color: #ffedd5;
  border-radius: 20px;
  padding: 6px 16px;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.recommendation-tag:hover {
  background: linear-gradient(135deg, #f59e0b, #f97316);
  color: white;
  transform: translateY(-2px);
}

.primary-btn {
  background: linear-gradient(135deg, #f59e0b, #f97316);
  color: white;
  border: none;
  border-radius: 8px;
  padding: 12px 24px;
  font-size: 16px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.primary-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 8px rgba(249, 115, 22, 0.4);
}

/* 响应式设计 */
@media (max-width: 768px) {
  .search-container {
    padding: 16px;
  }
  
  .results-header {
    flex-direction: column;
    align-items: stretch;
    gap: 12px;
  }
  
  .filter-options {
    justify-content: space-between;
  }
  
  .result-list {
    grid-template-columns: 1fr;
  }
}
</style>
