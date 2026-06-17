<template>
  <!-- 固定背景 -->
  <FixedBackground />
  
  <div class="home" :class="activeTheme">
    <!-- 主题切换器 -->
    <div class="theme-switcher">
      <button 
        v-for="theme in themes" 
        :key="theme.value"
        :class="['theme-btn', { active: activeTheme === theme.value }]"
        @click="switchTheme(theme.value)"
        :title="theme.name"
      >
        <div :class="['theme-preview', theme.value]"></div>
      </button>
    </div>

    <!-- 滚动进度条 -->
    <div ref="scrollProgress" class="scroll-progress"></div>

    <!-- 搜索和筛选 -->
    <div class="search-filter-section">
      <div class="container">
        <div class="search-box">
          <h2 class="search-title">探索美食</h2>
          <p class="search-subtitle">发现各地特色餐饮，享受美食之旅</p>
          <div class="search-form">
            <div class="search-input-wrapper">
              <input type="text" class="search-input" placeholder="输入餐厅名称、菜系或关键词" v-model="searchKeyword" @keyup.enter="handleSearch">
              <button class="search-btn" @click="handleSearch"><i class="el-icon-search"></i></button>
            </div>
          </div>
          <div class="filter-options">
            <select v-model="localFilters.city" class="filter-select">
              <option value="">全部地区</option>
              <option value="北京">北京</option>
              <option value="上海">上海</option>
              <option value="四川">四川</option>
              <option value="广东">广东</option>
            </select>
            <select v-model="localFilters.cuisine" class="filter-select">
              <option value="">全部类型</option>
              <option value="中餐">中餐</option>
              <option value="西餐">西餐</option>
              <option value="日韩料理">日韩料理</option>
              <option value="其他">其他</option>
            </select>
            <select v-model="localFilters.averagePrice" class="filter-select">
              <option value="">人均价格</option>
              <option value="0-50">0-50元</option>
              <option value="50-100">50-100元</option>
              <option value="100-200">100-200元</option>
              <option value="200+">200元以上</option>
            </select>
            <select v-model="localSort" class="filter-select">
              <option value="default">默认排序</option>
              <option value="price_asc">价格升序</option>
              <option value="rating_desc">评分降序</option>
            </select>
            <button class="filter-btn reset-btn" @click="resetFilters">重置</button>
            <button class="filter-btn apply-btn" @click="applyFilters">筛选</button>
          </div>
        </div>
      </div>
    </div>

    <!-- 热门推荐 -->
    <div class="popular-foods">
      <div class="container">
        <div class="section-header">
          <h2 class="section-title">热门推荐</h2>
          <p class="section-subtitle">最受欢迎的餐厅</p>
          <div class="popular-filter">
            <button 
              v-for="filter in popularFilters" 
              :key="filter.value"
              :class="['btn', { 'btn-primary': activePopularFilter === filter.value, 'btn-outline': activePopularFilter !== filter.value }]"
              @click="activePopularFilter = filter.value"
            >
              {{ filter.label }}
            </button>
          </div>
        </div>
        
        <!-- 加载状态 -->
        <div v-if="loadingPopular" class="loading-container">
          <div v-for="i in 6" :key="i" class="skeleton-card"></div>
        </div>
        
        <!-- 错误状态 -->
        <div v-else-if="errorPopular" class="error-container">
          <p class="error-message">{{ errorPopular }}</p>
          <button class="btn btn-primary retry-btn" @click="loadFoods">重试</button>
        </div>
        
        <!-- 热门餐饮列表 -->
        <div v-else class="food-grid">
          <div 
            class="food-card recommended slide-in" 
            v-for="(food, index) in filteredPopularFoods" 
            :key="food ? food.id : index"
            :style="{ animationDelay: (0.1 * index) + 's' }"
          >
            <div class="recommended-badge">
              <span class="rank">{{ index + 1 }}</span>
              <span class="label">推荐</span>
            </div>
            <div class="food-image">
              <img 
                :src="food ? food.getImageUrl() : ''" 
                :alt="food ? food.name : ''"
                @error="handleImageError($event, food)"
                @load="handleImageLoad($event, food)"
                class="food-img"
                loading="lazy"
              >
              <div class="image-overlay">
                <router-link v-if="food" :to="`/food/detail/${food.id}`" class="btn btn-light overlay-btn">查看详情</router-link>
              </div>
              <div class="image-loader" v-if="food && !food.imageLoaded">
                <div class="loader-spinner"></div>
              </div>
              <!-- 热门标签 -->
              <div class="popular-badge" v-if="index < 3">
                <span class="badge-text">{{ ['🔥 爆款', '🌟 精选', '💎 推荐'][index] }}</span>
              </div>
            </div>
            <div class="food-info">
              <h3 class="food-name">{{ food ? food.name : '' }}</h3>
              <p class="food-description" v-if="food && food.description">{{ food.description.substring(0, 80) }}...</p>
              <div class="food-meta">
                <span class="price">{{ food ? food.formatPrice() : '' }}</span>
                <span class="region">{{ food ? food.region : '' }}</span>
              </div>
              <div class="food-stats">
                <span class="view-count"><i class="el-icon-view"></i> {{ food ? food.viewCount : 0 }}</span>
                <span class="rating"><i class="el-icon-star-on"></i> {{ food ? food.formatRating() : '0.0' }}</span>
              </div>
              <div class="food-type">{{ food ? food.type : '' }}</div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 餐饮列表 -->
    <div class="food-list-section">
      <div class="container">
        <div class="section-header">
          <h2 class="section-title">餐厅列表</h2>
          <p class="section-subtitle">所有餐厅</p>
        </div>
        <!-- 加载状态 -->
        <div v-if="restaurantStore.loading" class="loading-container">
          <div v-for="i in 15" :key="i" class="skeleton-card"></div>
        </div>

        <!-- 错误状态 -->
        <div v-else-if="error" class="error-container">
          <p class="error-message">{{ error }}</p>
          <button class="btn btn-primary retry-btn" @click="loadFoods">重试</button>
        </div>

        <!-- 空数据状态 -->
        <div v-else-if="restaurantStore.list.length === 0" class="empty-state">
          <div class="empty-content">
            <div class="empty-icon">🍽️</div>
            <h3>没有找到符合条件的餐厅</h3>
            <p>试试调整筛选条件或看看其他热门地区</p>
            <button class="primary-btn" @click="resetFilters">清除筛选</button>
          </div>
        </div>

        <!-- 餐饮列表 -->
        <div v-else class="food-grid">
          <div class="food-card" v-for="(food, index) in restaurantStore.list" :key="food ? food.id : index" :style="{ animationDelay: (0.08 * index) + 's' }">
            <div class="food-image">
              <img 
                :src="food ? food.getImageUrl() : ''" 
                :alt="food ? food.name : ''"
                @error="handleImageError($event, food)"
                @load="handleImageLoad($event, food)"
                class="food-img"
                loading="lazy"
              >
              <div class="image-overlay">
                <router-link v-if="food" :to="`/food/detail/${food.id}`" class="btn btn-light overlay-btn">查看详情</router-link>
              </div>
              <div class="image-loader" v-if="food && !food.imageLoaded">
                <div class="loader-spinner"></div>
              </div>
            </div>
            <div class="food-info">
              <h3 class="food-name">{{ food ? food.name : '' }}</h3>
              <div class="food-meta">
                <span class="price">{{ food ? food.formatPrice() : '' }}</span>
                <span class="region">{{ food ? food.region : '' }}</span>
              </div>
              <div class="food-stats">
                <span class="view-count"><i class="el-icon-view"></i> {{ food ? food.viewCount : 0 }}</span>
                <span class="rating"><i class="el-icon-star-on"></i> {{ food ? food.formatRating() : '0.0' }}</span>
              </div>
              <div class="food-type">{{ food ? food.type : '' }}</div>
            </div>
          </div>
        </div>

        <!-- 翻页组件 -->
        <Pagination
          v-if="!restaurantStore.loading && !error && restaurantStore.total > 0"
          :total="restaurantStore.total"
          :current-page="restaurantStore.currentPage"
          :page-size="restaurantStore.pageSize"
          @page-change="onPageChange"
        />
      </div>
    </div>

    <!-- 底部 -->
    <footer class="footer">
      <div class="container">
        <div class="footer-content">
          <div class="footer-section">
            <h3 class="footer-section-title">关于我们</h3>
            <p class="footer-section-text">旅行家致力于为用户提供便捷、优质的旅游服务，让您的旅行更加轻松愉快。</p>
            <div class="footer-social">
              <a href="#" class="social-link"><i class="el-icon-chat-line-round"></i></a>
              <a href="#" class="social-link"><i class="el-icon-s-promotion"></i></a>
              <a href="#" class="social-link"><i class="el-icon-message"></i></a>
            </div>
          </div>
          <div class="footer-section">
            <h3 class="footer-section-title">快速链接</h3>
            <ul class="footer-links">
              <li><router-link to="/">首页</router-link></li>
              <li><router-link to="/scenic-spot/list">景点列表</router-link></li>
              <li><router-link to="/route/list">旅游线路</router-link></li>
              <li><router-link to="/hotel/list">酒店</router-link></li>
              <li><router-link to="/food/list">餐饮</router-link></li>
              <li><router-link to="/travel-note/list">旅游笔记</router-link></li>
              <li><router-link to="/qa/list">问答社区</router-link></li>
            </ul>
          </div>
          <div class="footer-section">
            <h3 class="footer-section-title">联系我们</h3>
            <p class="footer-contact"><i class="el-icon-phone"></i> 400-123-4567</p>
            <p class="footer-contact"><i class="el-icon-message"></i> service@travel.com</p>
            <p class="footer-contact"><i class="el-icon-position"></i> 北京市朝阳区建国路88号</p>
          </div>
          <div class="footer-section">
            <h3 class="footer-section-title">订阅我们</h3>
            <p class="footer-section-text">获取最新的旅游资讯和优惠信息</p>
            <div class="footer-subscribe">
              <input type="email" class="subscribe-input" placeholder="输入您的邮箱">
              <button class="subscribe-btn">订阅</button>
            </div>
          </div>
        </div>
        <div class="footer-bottom">
          <p class="footer-copyright">&copy; {{ new Date().getFullYear() }} 旅行家. 保留所有权利.</p>
          <div class="footer-terms">
            <a href="#">隐私政策</a>
            <a href="#">服务条款</a>
            <a href="#">关于我们</a>
          </div>
        </div>
      </div>
    </footer>
    
    <!-- 回到顶部按钮 -->
    <button ref="backToTop" class="back-to-top" @click="scrollToTop">
      <span class="back-to-top-icon">↑</span>
    </button>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { useRestaurantStore } from '../stores/restaurant'
import foodService from '../services/foodService'

const router = useRouter()
const restaurantStore = useRestaurantStore()
const popularFoods = ref([])
const searchKeyword = ref('')
const localFilters = ref({
  city: '',
  cuisine: '',
  averagePrice: ''
})
const localSort = ref('default')

// 热门推荐相关状态
const loadingPopular = ref(false)
const errorPopular = ref(null)
const activePopularFilter = ref('all')
const popularFilters = ref([
  { label: '全部', value: 'all' },
  { label: '中餐', value: '中餐' },
  { label: '西餐', value: '西餐' },
  { label: '日韩料理', value: '日韩料理' }
])

// 主题相关状态
const activeTheme = ref('theme-dark')
const themes = ref([
  { name: '深色科技风', value: 'theme-dark' },
  { name: '明亮自然风', value: 'theme-light' },
  { name: '复古旅行风', value: 'theme-vintage' }
])

// 滚动进度条
const scrollProgress = ref(null)

// 回到顶部按钮
const backToTop = ref(null)

// 切换主题
const switchTheme = (theme) => {
  activeTheme.value = theme
  localStorage.setItem('travel-theme', theme)
}

// 加载主题
const loadTheme = () => {
  const savedTheme = localStorage.getItem('travel-theme')
  if (savedTheme) {
    activeTheme.value = savedTheme
  }
}

// 滚动进度条
const updateScrollProgress = () => {
  const scrollTop = window.pageYOffset
  const docHeight = document.documentElement.scrollHeight - window.innerHeight
  const scrollPercent = (scrollTop / docHeight) * 100
  
  if (scrollProgress.value) {
    scrollProgress.value.style.width = scrollPercent + '%'
  }
  
  // 回到顶部按钮显示/隐藏
  if (backToTop.value) {
    if (scrollTop > 500) {
      backToTop.value.style.opacity = '1'
      backToTop.value.style.pointerEvents = 'auto'
    } else {
      backToTop.value.style.opacity = '0'
      backToTop.value.style.pointerEvents = 'none'
    }
  }
  
  // 视差滚动效果 - 统一阻尼感
  const scrollFactor = 0.15; // 统一的滚动因子，确保阻尼感一致
  
  // 热门推荐区域视差
  const popularSection = document.querySelector('.popular-foods')
  if (popularSection) {
    popularSection.style.transform = `translateY(${scrollTop * scrollFactor}px)`
  }
  
  // 餐饮列表区域视差
  const foodListSection = document.querySelector('.food-list-section')
  if (foodListSection) {
    foodListSection.style.transform = `translateY(${scrollTop * scrollFactor}px)`
  }
}

// 回到顶部
const scrollToTop = () => {
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

// 计算过滤后的热门餐饮
const filteredPopularFoods = computed(() => {
  let filtered = activePopularFilter.value === 'all' 
    ? popularFoods.value 
    : popularFoods.value.filter(food => food.type === activePopularFilter.value)
  // 限制热门推荐数量为6个
  return filtered.slice(0, 6)
})

// 处理搜索
const handleSearch = async () => {
  const filters = {
    ...localFilters.value,
    keyword: searchKeyword.value
  }
  restaurantStore.setFilters(filters)
  await loadPopularFoods()
}

// 应用筛选
const applyFilters = async () => {
  const filters = {
    ...localFilters.value,
    keyword: searchKeyword.value
  }
  restaurantStore.setFilters(filters)
  restaurantStore.setSort(localSort.value)
  await loadPopularFoods()
}

// 重置筛选
const resetFilters = () => {
  searchKeyword.value = ''
  localFilters.value = {
    city: '',
    cuisine: '',
    averagePrice: ''
  }
  localSort.value = 'default'
  restaurantStore.setFilters({})
  restaurantStore.setSort('default')
  loadPopularFoods()
}

// 处理图片加载错误
const handleImageError = (event, food) => {
  if (event && event.target) {
    event.target.src = 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=chinese%20restaurant%20interior%2C%20traditional%20cuisine%2C%20elegant%20dining&image_size=landscape_16_9'
    if (food) {
      food.imageUrl = event.target.src
      food.imageLoaded = true
    }
  }
}

// 处理图片加载完成
const handleImageLoad = (event, food) => {
  if (event && event.target && food) {
    food.imageLoaded = true
    // 缓存图片
    if ('caches' in window) {
      caches.open('food-images').then(cache => {
        cache.add(event.target.src)
      })
    }
  }
}

// 加载热门餐饮数据
const loadPopularFoods = async () => {
  loadingPopular.value = true
  errorPopular.value = null
  try {
    const popular = await foodService.getPopularFoods(6)
    
    if (!Array.isArray(popular)) {
      throw new Error('热门餐饮数据格式错误')
    }
    
    popularFoods.value = popular.map(food => {
      if (!food) return null
      const foodInstance = new foodService.Food(food)
      foodInstance.imageLoaded = false
      return foodInstance
    }).filter(Boolean)
    
    // 预加载热门餐饮图片
    popularFoods.value.forEach(food => {
      try {
        const img = new Image()
        img.src = food.getImageUrl()
      } catch (imgError) {
        console.error('预加载图片失败:', imgError)
      }
    })
  } catch (err) {
    console.error('加载热门餐饮数据失败:', err)
    errorPopular.value = '加载热门餐饮失败，请稍后重试'
    popularFoods.value = []
  } finally {
    loadingPopular.value = false
  }
}

// 处理页码变化
const onPageChange = (page) => {
  restaurantStore.setPage(page)
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

onMounted(async () => {
  // 加载主题
  loadTheme()
  
  // 清除缓存，确保使用新的命名约定
  if (localStorage) {
    // 清除所有餐饮相关缓存
    const keysToRemove = []
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i)
      if (key && key.startsWith('food_')) {
        keysToRemove.push(key)
      }
    }
    keysToRemove.forEach(key => {
      localStorage.removeItem(key)
    })
  }
  
  // 初始化加载数据
  await restaurantStore.fetchList()
  await loadPopularFoods()
  
  // 添加滚动事件监听
  window.addEventListener('scroll', updateScrollProgress)
  
  // 初始化滚动进度
  updateScrollProgress()
})

onUnmounted(() => {
  // 移除滚动事件监听
  window.removeEventListener('scroll', updateScrollProgress)
})
</script>

<style scoped>
/* 全局样式变量 */
:root {
  --border-radius-lg: 28px;
  --border-radius-md: 16px;
  --border-radius-sm: 8px;
  --spacing-xs: 0.25rem;
  --spacing-sm: 0.5rem;
  --spacing-md: 1rem;
  --spacing-lg: 1.5rem;
  --spacing-xl: 2rem;
  --spacing-2xl: 3rem;
  --transition-normal: all 0.3s cubic-bezier(0.2, 0.9, 0.4, 1.1);
}

/* 主题切换动画 */
.theme-transition {
  transition: background-color 0.5s ease, color 0.5s ease, border-color 0.5s ease;
}

/* 深色科技风主题 */
.home.theme-dark {
  --primary-gradient: linear-gradient(135deg, #4f46e5, #ec4899, #06b6d4);
  --primary-color: #4f46e5;
  --secondary-color: #ec4899;
  --accent-color: #06b6d4;
  --text-primary: #ffffff;
  --text-secondary: rgba(255, 255, 255, 0.8);
  --bg-dark: #0a141e;
  --bg-card: rgba(10, 20, 30, 0.55);
  --shadow-md: 0 10px 20px rgba(0, 0, 0, 0.2);
  --shadow-lg: 0 20px 35px -10px rgba(0, 0, 0, 0.4);
  background-color: var(--bg-dark);
  color: var(--text-primary);
}

/* 明亮自然风主题 */
.home.theme-light {
  --primary-gradient: linear-gradient(135deg, #4ade80, #2dd4bf, #60a5fa);
  --primary-color: #4ade80;
  --secondary-color: #2dd4bf;
  --accent-color: #60a5fa;
  --text-primary: #1e293b;
  --text-secondary: rgba(30, 41, 59, 0.8);
  --bg-dark: #f8fafc;
  --bg-card: rgba(255, 255, 255, 0.8);
  --shadow-md: 0 10px 20px rgba(0, 0, 0, 0.1);
  --shadow-lg: 0 20px 35px -10px rgba(0, 0, 0, 0.2);
  background-color: var(--bg-dark);
  color: var(--text-primary);
}

/* 复古旅行风主题 */
.home.theme-vintage {
  --primary-gradient: linear-gradient(135deg, #d97706, #b45309, #92400e);
  --primary-color: #d97706;
  --secondary-color: #b45309;
  --accent-color: #92400e;
  --text-primary: #1f2937;
  --text-secondary: rgba(31, 41, 55, 0.8);
  --bg-dark: #fef3c7;
  --bg-card: rgba(255, 252, 231, 0.8);
  --shadow-md: 0 10px 20px rgba(0, 0, 0, 0.1);
  --shadow-lg: 0 20px 35px -10px rgba(0, 0, 0, 0.2);
  background-color: var(--bg-dark);
  color: var(--text-primary);
}

/* 重置样式 */
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

.home {
  min-height: 100vh;
  overflow-x: hidden;
  position: relative;
  transition: background-color 0.5s ease, color 0.5s ease;
}

/* 主题切换器样式 */
.theme-switcher {
  position: fixed;
  top: var(--spacing-xl);
  right: var(--spacing-xl);
  display: flex;
  gap: var(--spacing-sm);
  z-index: 9999;
  background: var(--bg-card);
  backdrop-filter: blur(16px) saturate(180%);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: var(--border-radius-md);
  padding: var(--spacing-sm);
  box-shadow: var(--shadow-md);
  transition: all var(--transition-normal);
}

.theme-btn {
  width: 40px;
  height: 40px;
  border: none;
  border-radius: var(--border-radius-sm);
  cursor: pointer;
  transition: all var(--transition-normal);
  position: relative;
  overflow: hidden;
  background: transparent;
}

.theme-btn:hover {
  transform: scale(1.1);
  box-shadow: var(--shadow-md);
}

.theme-btn.active {
  box-shadow: 0 0 0 3px var(--primary-color);
}

.theme-preview {
  width: 100%;
  height: 100%;
  border-radius: var(--border-radius-sm);
  transition: all var(--transition-normal);
}

.theme-preview.theme-dark {
  background: linear-gradient(135deg, #4f46e5, #ec4899, #06b6d4);
}

.theme-preview.theme-light {
  background: linear-gradient(135deg, #4ade80, #2dd4bf, #60a5fa);
}

.theme-preview.theme-vintage {
  background: linear-gradient(135deg, #d97706, #b45309, #92400e);
}

/* 滚动进度条 */
.scroll-progress {
  position: fixed;
  top: 0;
  left: 0;
  width: 0;
  height: 3px;
  background: var(--primary-gradient);
  z-index: 9999;
  transition: width 0.1s ease;
}

/* 容器 */
.container {
  max-width: 1140px;
  margin: 0 auto;
  padding: 0 var(--spacing-md);
}

/* 通用区块样式 */
section {
  padding: var(--spacing-xl) 0;
  position: relative;
  z-index: 1;
  background-color: var(--bg-dark);
}

.section-header {
  text-align: center;
  margin-bottom: var(--spacing-xl);
}

.section-title {
  font-size: 2.2rem;
  font-weight: 700;
  margin-bottom: var(--spacing-md);
  background: var(--primary-gradient);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  display: inline-block;
}

.section-subtitle {
  font-size: 1rem;
  color: var(--text-secondary);
  max-width: 600px;
  margin: 0 auto;
  line-height: 1.6;
}

/* 搜索和筛选样式 */
.search-filter-section {
  background: var(--primary-gradient);
  padding: var(--spacing-2xl) 0;
  margin-bottom: var(--spacing-xl);
  border-radius: 0 0 30px 30px;
  box-shadow: var(--shadow-lg);
  position: relative;
  z-index: 1;
}

.search-box {
  max-width: 800px;
  margin: 0 auto;
  text-align: center;
  color: var(--text-primary);
}

.search-title {
  font-size: 2.5rem;
  font-weight: 700;
  margin-bottom: var(--spacing-lg);
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.3);
  background: var(--primary-gradient);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  display: inline-block;
}

.search-subtitle {
  font-size: 1.2rem;
  margin-bottom: var(--spacing-2xl);
  opacity: 0.9;
  color: var(--text-primary);
}

.search-form {
  margin-bottom: var(--spacing-xl);
}

.search-input-wrapper {
  position: relative;
  max-width: 600px;
  margin: 0 auto;
}

.search-input {
  width: 100%;
  padding: var(--spacing-sm) var(--spacing-xl) var(--spacing-sm) var(--spacing-lg);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 60px;
  font-size: 1rem;
  background: rgba(255, 255, 255, 0.1);
  color: var(--text-primary);
  box-shadow: var(--shadow-md);
  transition: var(--transition-normal);
}

.search-input:focus {
  outline: none;
  border-color: var(--primary-color);
  box-shadow: 0 0 0 3px rgba(79, 70, 229, 0.3);
  transform: translateY(-2px);
}

.search-btn {
  position: absolute;
  right: 5px;
  top: 50%;
  transform: translateY(-50%);
  background: var(--primary-gradient);
  color: var(--text-primary);
  border: none;
  border-radius: 50%;
  width: 45px;
  height: 45px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: var(--transition-normal);
  font-size: 1.1rem;
  box-shadow: var(--shadow-md);
}

.search-btn:hover {
  transform: translateY(-50%) scale(1.1);
  box-shadow: 0 10px 20px rgba(79, 70, 229, 0.4);
}

.filter-options {
  display: flex;
  justify-content: center;
  gap: var(--spacing-md);
  flex-wrap: wrap;
  margin-top: var(--spacing-lg);
}

.filter-select {
  padding: var(--spacing-sm) var(--spacing-lg);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: var(--border-radius-full);
  font-size: 0.9rem;
  background: rgba(255, 255, 255, 0.1);
  color: var(--text-primary);
  cursor: pointer;
  transition: var(--transition-normal);
  box-shadow: var(--shadow-sm);
}

.filter-select:focus {
  outline: none;
  border-color: var(--primary-color);
  box-shadow: 0 0 0 3px rgba(79, 70, 229, 0.3);
}

.filter-btn {
  padding: var(--spacing-sm) var(--spacing-lg);
  background: var(--primary-gradient);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: var(--border-radius-full);
  color: var(--text-primary);
  font-size: 0.9rem;
  font-weight: 600;
  cursor: pointer;
  transition: var(--transition-normal);
  box-shadow: var(--shadow-sm);
}

.filter-btn:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: var(--shadow-md);
}

.filter-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

/* 热门推荐样式 */
.popular-foods {
  padding: var(--spacing-2xl) 0;
  margin-bottom: var(--spacing-2xl);
  position: relative;
  transition: transform 0.1s ease-out;
  will-change: transform;
}

/* 热门推荐筛选 */
.popular-filter {
  display: flex;
  justify-content: center;
  gap: var(--spacing-md);
  margin-top: var(--spacing-lg);
  flex-wrap: wrap;
}

/* 餐饮列表样式 */
.food-list-section {
  padding: var(--spacing-2xl) 0;
  margin-bottom: var(--spacing-2xl);
  position: relative;
  transition: transform 0.1s ease-out;
  will-change: transform;
}

.food-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
  gap: var(--spacing-xl);
  margin-top: var(--spacing-xl);
}

/* 热门推荐区域特殊布局 */
.popular-foods .food-grid {
  grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
  gap: var(--spacing-xl);
}

/* 热门标签 */
.popular-badge {
  position: absolute;
  top: var(--spacing-md);
  right: var(--spacing-md);
  background: var(--primary-gradient);
  color: var(--text-primary);
  padding: var(--spacing-xs) var(--spacing-md);
  border-radius: var(--border-radius-md);
  font-size: 0.8rem;
  font-weight: 600;
  z-index: 10;
  box-shadow: var(--shadow-md);
  animation: pulse 2s infinite;
}

/* 滑动动画 */
.slide-in {
  animation: fadeInUp 0.6s ease forwards;
  opacity: 0;
  transform: translateY(20px);
}

@keyframes fadeInUp {
  0% {
    opacity: 0;
    transform: translateY(30px);
  }
  100% {
    opacity: 1;
    transform: translateY(0);
  }
}

.food-card {
  background: var(--bg-card);
  backdrop-filter: blur(16px) saturate(180%);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: var(--border-radius-lg);
  overflow: hidden;
  transition: var(--transition-normal);
  cursor: pointer;
  box-shadow: var(--shadow-lg);
  animation: fadeInUp 0.6s ease forwards;
  opacity: 0;
  position: relative;
}

.food-card.featured {
  border: 2px solid var(--primary-color);
  box-shadow: 0 0 20px rgba(79, 70, 229, 0.3);
}

.food-card:nth-child(1) { animation-delay: 0.1s; }
.food-card:nth-child(2) { animation-delay: 0.2s; }
.food-card:nth-child(3) { animation-delay: 0.3s; }
.food-card:nth-child(4) { animation-delay: 0.4s; }
.food-card:nth-child(5) { animation-delay: 0.5s; }
.food-card:nth-child(6) { animation-delay: 0.6s; }

.food-card:hover {
  transform: translateY(-8px) scale(1.02);
  box-shadow: 0 20px 35px -10px rgba(79, 70, 229, 0.4);
  border-color: var(--primary-color);
}

.recommended-badge {
  position: absolute;
  top: var(--spacing-md);
  left: var(--spacing-md);
  background: var(--primary-gradient);
  color: var(--text-primary);
  padding: var(--spacing-xs) var(--spacing-md);
  border-radius: var(--border-radius-md);
  font-size: 0.8rem;
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: var(--spacing-xs);
  z-index: 10;
  box-shadow: var(--shadow-md);
}

.rank {
  background: rgba(255, 255, 255, 0.2);
  padding: var(--spacing-xs) var(--spacing-sm);
  border-radius: var(--border-radius-sm);
}

.food-image {
  position: relative;
  height: 200px;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--bg-card);
}

.food-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: var(--transition-normal);
  min-width: 100%;
  min-height: 100%;
}

.food-card:hover .food-image img {
  transform: scale(1.1) rotate(1deg);
  filter: brightness(1.1) contrast(1.05);
}

.food-card:hover .food-content {
  transform: translateY(-5px);
  transition: transform 0.3s ease;
}

.food-card:hover .food-name {
  color: var(--primary-color);
  transition: color 0.3s ease;
}

.image-loader {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--bg-card);
}

.loader-spinner {
  width: 40px;
  height: 40px;
  border: 4px solid rgba(79, 70, 229, 0.3);
  border-radius: 50%;
  border-top: 4px solid var(--primary-color);
  animation: spin 1s linear infinite;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.image-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: linear-gradient(to top, rgba(0, 0, 0, 0.8), transparent);
  display: flex;
  align-items: flex-end;
  justify-content: center;
  padding: var(--spacing-xl);
  opacity: 0;
  transition: var(--transition-normal);
  z-index: 5;
}

.food-card:hover .image-overlay {
  opacity: 1;
}

.overlay-btn {
  z-index: 10;
  position: relative;
  background: var(--primary-gradient);
  color: var(--text-primary);
  padding: var(--spacing-sm) var(--spacing-lg);
  border-radius: var(--border-radius-md);
  text-decoration: none;
  font-weight: 600;
  font-size: 0.9rem;
  transition: var(--transition-normal);
  display: inline-block;
  box-shadow: var(--shadow-md);
}

.overlay-btn:hover {
  transform: translateY(-2px) scale(1.05);
  box-shadow: 0 10px 20px rgba(79, 70, 229, 0.4);
}

.food-info {
  padding: var(--spacing-xl);
}

.food-name {
  font-size: 1.2rem;
  font-weight: 600;
  color: var(--text-primary);
  margin-bottom: var(--spacing-sm);
  line-height: 1.4;
}

.food-description {
  font-size: 0.9rem;
  color: var(--text-secondary);
  margin-bottom: var(--spacing-md);
  line-height: 1.4;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  text-overflow: ellipsis;
}

.food-meta {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: var(--spacing-md);
  font-size: 0.8rem;
  color: var(--text-secondary);
  align-items: center;
  flex-wrap: wrap;
}

.price {
  color: var(--primary-color);
  font-weight: 600;
  font-size: 1.1rem;
}

.region {
  color: var(--text-secondary);
  font-size: 0.9rem;
}

.food-stats {
  display: flex;
  gap: var(--spacing-md);
  margin-bottom: var(--spacing-md);
  font-size: 0.85rem;
  color: var(--text-secondary);
}

.food-type {
  background: rgba(79, 70, 229, 0.2);
  padding: var(--spacing-xs) var(--spacing-sm);
  border-radius: var(--border-radius-sm);
  font-size: 0.7rem;
  color: var(--accent-color);
  border: 1px solid rgba(6, 182, 212, 0.3);
  display: inline-block;
}

/* 加载状态 */
.loading-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 4rem 0;
}

.loading-spinner {
  width: 50px;
  height: 50px;
  border: 3px solid rgba(255, 255, 255, 0.2);
  border-top: 3px solid var(--primary-color);
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin-bottom: var(--spacing-lg);
}

/* 错误状态 */
.error-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 4rem 0;
  text-align: center;
}

.error-message {
  color: var(--text-secondary);
  margin-bottom: var(--spacing-lg);
}

.retry-btn {
  padding: var(--spacing-sm) var(--spacing-lg);
  background: var(--primary-gradient);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: var(--border-radius-md);
  color: var(--text-primary);
  font-size: 0.9rem;
  font-weight: 600;
  cursor: pointer;
  transition: var(--transition-normal);
  box-shadow: var(--shadow-sm);
}

.retry-btn:hover {
  transform: translateY(-2px);
  box-shadow: var(--shadow-md);
}

/* 空状态 */
.empty-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 4rem 0;
  text-align: center;
  color: var(--text-secondary);
}

/* 分页样式 */
.pagination {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: var(--spacing-md);
  margin-top: var(--spacing-2xl);
  margin-bottom: var(--spacing-xl);
  flex-wrap: wrap;
}

/* 页面直达样式 */
.page-jump {
  display: flex;
  gap: var(--spacing-sm);
  align-items: center;
}

.page-input {
  padding: var(--spacing-sm) var(--spacing-md);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: var(--border-radius-md);
  font-size: 1rem;
  width: 80px;
  text-align: center;
  transition: var(--transition-normal);
  box-shadow: var(--shadow-sm);
  background: rgba(255, 255, 255, 0.1);
  color: var(--text-primary);
}

.page-input:focus {
  outline: none;
  border-color: var(--primary-color);
  box-shadow: 0 0 0 3px rgba(79, 70, 229, 0.3);
  transform: translateY(-2px);
}

.pagination-info {
  font-size: 1rem;
  color: var(--text-secondary);
  padding: 0 var(--spacing-md);
}

.pagination-btn {
  padding: var(--spacing-sm) var(--spacing-md);
  background: var(--bg-card);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: var(--border-radius-md);
  color: var(--text-secondary);
  font-size: 0.9rem;
  font-weight: 600;
  cursor: pointer;
  transition: var(--transition-normal);
  box-shadow: var(--shadow-sm);
}

.pagination-btn:hover:not(:disabled) {
  background: var(--primary-gradient);
  color: var(--text-primary);
  transform: translateY(-2px);
  box-shadow: var(--shadow-md);
}

.pagination-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.jump-btn {
  padding: var(--spacing-sm) var(--spacing-md);
  background: var(--primary-gradient);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: var(--border-radius-md);
  color: var(--text-primary);
  font-size: 0.9rem;
  font-weight: 600;
  cursor: pointer;
  transition: var(--transition-normal);
  box-shadow: var(--shadow-sm);
}

.jump-btn:hover {
  transform: translateY(-2px);
  box-shadow: var(--shadow-md);
}

/* 底部样式 */
.footer {
  background: var(--bg-dark);
  border-top: 1px solid rgba(255, 255, 255, 0.2);
  padding: var(--spacing-xl) 0;
  position: relative;
  z-index: 2;
}

.footer-content {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: var(--spacing-2xl);
  margin-bottom: var(--spacing-2xl);
  animation: fadeInUp 0.6s ease forwards;
  opacity: 0;
  animation-delay: 0.4s;
}

.footer-section {
  animation: fadeInUp 0.6s ease forwards;
  opacity: 0;
}

.footer-section:nth-child(1) { animation-delay: 0.5s; }
.footer-section:nth-child(2) { animation-delay: 0.6s; }
.footer-section:nth-child(3) { animation-delay: 0.7s; }

.footer-section-title {
  font-size: 1.2rem;
  font-weight: 600;
  margin-bottom: var(--spacing-lg);
  color: var(--text-primary);
  background: var(--primary-gradient);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  display: inline-block;
}

.footer-section-text {
  font-size: 0.9rem;
  color: var(--text-secondary);
  line-height: 1.6;
  margin-bottom: var(--spacing-lg);
}

.footer-social {
  display: flex;
  gap: var(--spacing-md);
}

.social-link {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 50%;
  color: var(--text-primary);
  text-decoration: none;
  transition: var(--transition-normal);
  font-size: 1.1rem;
}

.social-link:hover {
  background: var(--primary-gradient);
  transform: translateY(-2px);
  box-shadow: var(--shadow-md);
}

.footer-links {
  list-style: none;
}

.footer-links li {
  margin-bottom: var(--spacing-sm);
}

.footer-links a {
  color: var(--text-secondary);
  text-decoration: none;
  transition: var(--transition-normal);
  font-size: 0.9rem;
  position: relative;
}

.footer-links a:hover {
  color: var(--primary-color);
  padding-left: var(--spacing-xs);
}

.footer-links a::after {
  content: '';
  position: absolute;
  bottom: -2px;
  left: 0;
  width: 0;
  height: 2px;
  background: var(--primary-gradient);
  transition: var(--transition-normal);
}

.footer-links a:hover::after {
  width: 100%;
}

.footer-contact {
  display: flex;
  align-items: center;
  gap: var(--spacing-sm);
  margin-bottom: var(--spacing-sm);
  font-size: 0.9rem;
  color: var(--text-secondary);
}

.footer-subscribe {
  display: flex;
  gap: var(--spacing-sm);
}

.subscribe-input {
  flex: 1;
  padding: var(--spacing-sm) var(--spacing-md);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: var(--border-radius-md);
  font-size: 0.9rem;
  outline: none;
  background: rgba(255, 255, 255, 0.1);
  color: var(--text-primary);
  transition: var(--transition-normal);
}

.subscribe-input:focus {
  outline: none;
  border-color: var(--primary-color);
  box-shadow: 0 0 0 3px rgba(79, 70, 229, 0.3);
  transform: translateY(-2px);
}

.subscribe-btn {
  background: var(--primary-gradient);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: var(--border-radius-md);
  padding: var(--spacing-sm) var(--spacing-lg);
  color: var(--text-primary);
  font-size: 0.9rem;
  font-weight: 600;
  cursor: pointer;
  transition: var(--transition-normal);
  box-shadow: var(--shadow-md);
}

.subscribe-btn:hover {
  transform: scale(1.05);
  box-shadow: 0 10px 20px rgba(79, 70, 229, 0.4);
}

.footer-bottom {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: var(--spacing-xl);
  border-top: 1px solid rgba(255, 255, 255, 0.1);
  flex-wrap: wrap;
  gap: var(--spacing-lg);
  animation: fadeInUp 0.6s ease forwards;
  opacity: 0;
  animation-delay: 0.8s;
}

.footer-copyright {
  font-size: 0.9rem;
  color: var(--text-secondary);
}

.footer-terms {
  display: flex;
  gap: var(--spacing-lg);
  flex-wrap: wrap;
}

.footer-terms a {
  color: var(--text-secondary);
  text-decoration: none;
  transition: var(--transition-normal);
  font-size: 0.9rem;
  position: relative;
}

.footer-terms a:hover {
  color: var(--primary-color);
}

.footer-terms a::after {
  content: '';
  position: absolute;
  bottom: -2px;
  left: 0;
  width: 0;
  height: 2px;
  background: var(--primary-gradient);
  transition: var(--transition-normal);
}

.footer-terms a:hover::after {
  width: 100%;
}

/* 回到顶部按钮 */
.back-to-top {
  position: fixed;
  bottom: var(--spacing-xl);
  right: var(--spacing-xl);
  width: 50px;
  height: 50px;
  border-radius: 50%;
  background: var(--primary-gradient);
  border: none;
  color: var(--text-primary);
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: var(--transition-normal);
  z-index: 999;
  box-shadow: var(--shadow-lg);
  opacity: 0;
  pointer-events: none;
  animation: fadeInUp 0.6s ease forwards;
}

.back-to-top:hover {
  transform: scale(1.1) rotate(10deg);
  box-shadow: 0 10px 20px rgba(79, 70, 229, 0.4);
}

.back-to-top-icon {
  font-size: 1.5rem;
  font-weight: bold;
  transition: var(--transition-normal);
}

.back-to-top:hover .back-to-top-icon {
  transform: translateY(-2px);
}

/* 动画 */
@keyframes pulse {
  0% {
    transform: scale(1);
  }
  50% {
    transform: scale(1.05);
  }
  100% {
    transform: scale(1);
  }
}

/* 响应式设计 */
@media (max-width: 768px) {
  .search-title {
    font-size: 2rem;
  }
  
  .search-subtitle {
    font-size: 1rem;
  }
  
  .filter-options {
    flex-direction: column;
    align-items: center;
  }
  
  .filter-select {
    width: 200px;
  }
  
  .food-grid {
    grid-template-columns: 1fr;
  }
  
  .footer-content {
    grid-template-columns: 1fr;
  }
  
  .footer-bottom {
    flex-direction: column;
    align-items: flex-start;
  }
  
  .footer-terms {
    flex-wrap: wrap;
  }
  
  /* 响应式控制容器 */
  .popular-filter {
    justify-content: center;
  }
  
  .pagination {
    flex-wrap: wrap;
  }
}

@media (max-width: 480px) {
  .search-input-wrapper {
    padding: 0 var(--spacing-md);
  }
  
  .section-title {
    font-size: 1.8rem;
  }
  
  .container {
    padding: 0 var(--spacing-md);
  }
  
  .theme-switcher {
    top: var(--spacing-lg);
    right: var(--spacing-lg);
  }
  
  .back-to-top {
    bottom: var(--spacing-lg);
    right: var(--spacing-lg);
  }
}
</style>