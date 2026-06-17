<template>
  <div class="scenic-spot-list">
    <!-- 顶部广告横幅 -->
    <div class="top-banner">
      <div class="container">
        <div class="banner-content">
          <h1>探索中国最美景点</h1>
          <p>限时优惠：预订任意景点门票享受8折优惠</p>
          <button class="btn btn-primary banner-btn">立即预订</button>
        </div>
      </div>
    </div>

    <!-- 搜索和筛选 -->
    <div class="search-filter-section">
      <div class="container">
        <div class="search-box">
          <h2 class="search-title">发现各地特色景点，开启精彩旅程</h2>
          <div class="search-form">
            <div class="search-input-wrapper">
              <input type="text" class="search-input" placeholder="输入景点名称、地区或关键词" v-model="searchKeyword" @keyup.enter="handleSearch">
              <button class="search-btn" @click="handleSearch"><i class="el-icon-search"></i></button>
            </div>
          </div>
          <div class="filter-options">
            <select v-model="selectedRegion" class="filter-select">
              <option value="">全部地区</option>
              <option value="北京">北京</option>
              <option value="上海">上海</option>
              <option value="浙江">浙江</option>
              <option value="四川">四川</option>
              <option value="海南">海南</option>
              <option value="陕西">陕西</option>
              <option value="安徽">安徽</option>
              <option value="广西">广西</option>
              <option value="湖南">湖南</option>
              <option value="福建">福建</option>
              <option value="江西">江西</option>
              <option value="河北">河北</option>
              <option value="甘肃">甘肃</option>
              <option value="吉林">吉林</option>
              <option value="云南">云南</option>
            </select>
            <select v-model="selectedType" class="filter-select">
              <option value="">全部类型</option>
              <option value="文化古迹">文化古迹</option>
              <option value="自然风光">自然风光</option>
              <option value="主题公园">主题公园</option>
              <option value="园林">园林</option>
              <option value="动物园">动物园</option>
              <option value="现代建筑">现代建筑</option>
            </select>
            <select v-model="sortBy" class="filter-select">
              <option value="">默认排序</option>
              <option value="price_asc">价格从低到高</option>
              <option value="price_desc">价格从高到低</option>
              <option value="rating_desc">评分从高到低</option>
              <option value="view_count_desc">人气从高到低</option>
            </select>
            <button class="btn btn-primary filter-btn" @click="applyFilters">筛选</button>
            <button class="btn btn-secondary reset-btn" @click="resetFilters">重置</button>
          </div>
        </div>
      </div>
    </div>

    <!-- 热门推荐 -->
    <div class="popular-spots">
      <div class="container">
        <div class="section-header">
          <h2 class="section-title">热门推荐</h2>
          <p class="section-subtitle">最受欢迎的景点</p>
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
          <div class="loading-spinner"></div>
          <p>加载热门景点中...</p>
        </div>
        
        <!-- 错误状态 -->
        <div v-else-if="errorPopular" class="error-container">
          <p class="error-message">{{ errorPopular }}</p>
          <button class="btn btn-primary retry-btn" @click="loadScenicSpots">重试</button>
        </div>
        
        <!-- 热门景点列表 -->
        <div v-else class="spot-grid">
          <div 
            class="spot-card recommended slide-in" 
            v-for="(spot, index) in filteredPopularSpots" 
            :key="spot ? spot.id : index"
            :style="{ animationDelay: (0.1 * index) + 's' }"
          >
            <div class="recommended-badge">
              <span class="rank">{{ index + 1 }}</span>
              <span class="label">推荐</span>
            </div>
            <div class="spot-image">
              <img 
                :data-src="spot ? spot.getImageUrl() : ''" 
                :alt="spot ? spot.name : ''"
                @error="handleImageError($event, spot)"
                @load="handleImageLoad($event, spot)"
                class="spot-img"
                src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='280' height='200' viewBox='0 0 280 200'%3E%3Crect width='280' height='200' fill='%23f0f0f0'/%3E%3Ctext x='140' y='100' font-family='Arial' font-size='14' text-anchor='middle' fill='%23999'%3E加载中...%3C/text%3E%3C/svg%3E"
              >
              <div class="image-overlay">
                <router-link v-if="spot" :to="`/scenic-spot/detail/${spot.id}`" class="btn btn-light overlay-btn">查看详情</router-link>
                <button v-if="spot" @click="quickBook(spot)" class="btn btn-warning overlay-btn book-btn">快速预订</button>
              </div>
              <div class="image-loader" v-if="spot && !spot.imageLoaded">
                <div class="loader-spinner"></div>
              </div>
              <div class="status-badge" v-if="spot && spot.status === '开放'">
                开放
              </div>
              <div class="status-badge closed" v-else-if="spot && spot.status === '关闭'">
                关闭
              </div>
              <div class="discount-badge" v-if="spot && spot.discount">
                {{ spot.discount }}折
              </div>
              <!-- 热门标签 -->
              <div class="popular-badge" v-if="index < 3">
                <span class="badge-text">{{ ['🔥 爆款', '🌟 精选', '💎 推荐'][index] }}</span>
              </div>
            </div>
            <div class="spot-info">
              <div class="spot-header">
                <h3 class="spot-name">{{ spot ? spot.name : '' }}</h3>
                <button class="favorite-btn" @click="toggleFavorite(spot)" :class="{ active: isFavorite(spot) }">
                  <i class="el-icon-star"></i>
                </button>
              </div>
              <p class="spot-description" v-if="spot && spot.description">{{ spot.description.substring(0, 80) }}...</p>
              <div class="spot-meta">
                <span class="price">{{ spot ? spot.formatPrice() : '' }}</span>
                <span class="region">{{ spot ? spot.region : '' }}</span>
              </div>
              <div class="spot-stats">
                <span class="view-count"><i class="el-icon-view"></i> {{ spot ? spot.viewCount : 0 }}</span>
                <span class="rating"><i class="el-icon-star-on"></i> {{ spot ? spot.formatRating() : '0.0' }}</span>
                <span class="review-count"><i class="el-icon-message"></i> {{ spot ? spot.reviewCount || 0 : 0 }}</span>
              </div>
              <div class="spot-features" v-if="spot && spot.features && spot.features.length > 0">
                <span v-for="(feature, fIndex) in spot.features.slice(0, 3)" :key="fIndex" class="feature-tag">{{ feature }}</span>
              </div>
              <div class="spot-actions">
                <router-link v-if="spot" :to="`/scenic-spot/detail/${spot.id}`" class="btn btn-outline action-btn">详情</router-link>
                <button v-if="spot" @click="quickBook(spot)" class="btn btn-warning action-btn book-btn">预订</button>
              </div>
              <div class="spot-type">{{ spot ? spot.type : '' }}</div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 景点列表 -->
    <div class="spot-list-section">
      <div class="container">
        <div class="section-header">
          <h2 class="section-title">景点列表</h2>
          <p class="section-subtitle">所有景点</p>
        </div>
        <!-- 加载状态 -->
        <div v-if="loading" class="loading-container">
          <div class="loading-spinner"></div>
          <p>加载中...</p>
        </div>

        <!-- 错误状态 -->
        <div v-else-if="error" class="error-container">
          <div class="error-icon">
            <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" class="warning-svg">
              <circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="2"/>
              <path d="M12 7V13" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
              <circle cx="12" cy="17" r="1" fill="currentColor"/>
            </svg>
          </div>
          <p class="error-message">{{ error }}</p>
          <button class="btn btn-primary retry-btn" @click="loadScenicSpots">重试</button>
        </div>

        <!-- 空数据状态 -->
        <div v-else-if="filteredSpots.length === 0" class="empty-container">
          <p>暂无景点数据</p>
        </div>

        <!-- 景点列表 -->
        <div v-else class="spot-grid">
          <div class="spot-card" v-for="(spot, index) in filteredSpots" :key="spot ? spot.id : index">
            <div class="spot-image">
              <img 
                :data-src="spot ? spot.getImageUrl() : ''" 
                :alt="spot ? spot.name : ''"
                @error="handleImageError($event, spot)"
                @load="handleImageLoad($event, spot)"
                class="spot-img"
                src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='280' height='200' viewBox='0 0 280 200'%3E%3Crect width='280' height='200' fill='%23f0f0f0'/%3E%3Ctext x='140' y='100' font-family='Arial' font-size='14' text-anchor='middle' fill='%23999'%3E加载中...%3C/text%3E%3C/svg%3E"
              >
              <div class="image-overlay">
                <router-link v-if="spot" :to="`/scenic-spot/detail/${spot.id}`" class="btn btn-light overlay-btn">查看详情</router-link>
                <button v-if="spot" @click="quickBook(spot)" class="btn btn-warning overlay-btn book-btn">快速预订</button>
              </div>
              <div class="image-loader" v-if="spot && !spot.imageLoaded">
                <div class="loader-spinner"></div>
              </div>
              <div class="status-badge" v-if="spot && spot.status === '开放'">
                开放
              </div>
              <div class="status-badge closed" v-else-if="spot && spot.status === '关闭'">
                关闭
              </div>
              <div class="discount-badge" v-if="spot && spot.discount">
                {{ spot.discount }}折
              </div>
            </div>
            <div class="spot-info">
              <div class="spot-header">
                <h3 class="spot-name">{{ spot ? spot.name : '' }}</h3>
                <button class="favorite-btn" @click="toggleFavorite(spot)" :class="{ active: isFavorite(spot) }">
                  <i class="el-icon-star"></i>
                </button>
              </div>
              <p class="spot-description" v-if="spot && spot.description">{{ spot.description.substring(0, 60) }}...</p>
              <div class="spot-meta">
                <span class="price">{{ spot ? spot.formatPrice() : '' }}</span>
                <span class="region">{{ spot ? spot.region : '' }}</span>
              </div>
              <div class="spot-stats">
                <span class="view-count"><i class="el-icon-view"></i> {{ spot ? spot.viewCount : 0 }}</span>
                <span class="rating"><i class="el-icon-star-on"></i> {{ spot ? spot.formatRating() : '0.0' }}</span>
                <span class="review-count"><i class="el-icon-message"></i> {{ spot ? spot.reviewCount || 0 : 0 }}</span>
              </div>
              <div class="spot-features" v-if="spot && spot.features && spot.features.length > 0">
                <span v-for="(feature, fIndex) in spot.features.slice(0, 3)" :key="fIndex" class="feature-tag">{{ feature }}</span>
              </div>
              <div class="spot-actions">
                <router-link v-if="spot" :to="`/scenic-spot/detail/${spot.id}`" class="btn btn-outline action-btn">详情</router-link>
                <button v-if="spot" @click="quickBook(spot)" class="btn btn-warning action-btn book-btn">预订</button>
              </div>
              <div class="spot-type">{{ spot ? spot.type : '' }}</div>
            </div>
          </div>
        </div>

        <!-- 分页 -->
        <div v-if="!loading && !error && total > 0" class="pagination">
          <button @click="handlePageChange(1)" :disabled="currentPage === 1" class="btn btn-outline pagination-btn">
            首页
          </button>
          <button @click="handlePageChange(currentPage - 1)" :disabled="currentPage === 1" class="btn btn-outline pagination-btn">
            ← 上一页
          </button>
          <div class="page-numbers">
            <button 
              v-for="page in Math.ceil(total / pageSize)" 
              :key="page"
              @click="handlePageChange(page)"
              :class="['btn', { 'btn-primary': currentPage === page, 'btn-outline': currentPage !== page }]"
            >
              {{ page }}
            </button>
          </div>
          <div class="pagination-info">
            第 {{ currentPage }} 页，共 {{ Math.ceil(total / pageSize) }} 页
          </div>
          <div class="page-jump">
            <input type="number" v-model="jumpPage" class="page-input" placeholder="页码" min="1" :max="Math.ceil(total / pageSize)">
            <button @click="jumpToPage" class="btn btn-primary jump-btn">跳转</button>
          </div>
          <button @click="handlePageChange(currentPage + 1)" :disabled="currentPage >= Math.ceil(total / pageSize)" class="btn btn-outline pagination-btn">
            下一页 →
          </button>
          <button @click="handlePageChange(Math.ceil(total / pageSize))" :disabled="currentPage >= Math.ceil(total / pageSize)" class="btn btn-outline pagination-btn">
            末页
          </button>
        </div>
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
              <button class="btn btn-primary subscribe-btn">订阅</button>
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
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import scenicSpotService, { generateMockScenicSpots } from '../services/scenicSpotService'
import serviceManager from '../services/serviceManager'

// 延迟获取依赖服务
let cacheService;

const router = useRouter()
const allSpots = ref([])
const popularSpots = ref([])
const searchKeyword = ref('')
const selectedRegion = ref('')
const selectedType = ref('')
const sortBy = ref('')
const favorites = ref(JSON.parse(localStorage.getItem('scenicSpotFavorites') || '[]'))

// 热门推荐相关状态
const loadingPopular = ref(false)
const errorPopular = ref(null)
const activePopularFilter = ref('all')
const popularFilters = ref([
  { label: '全部', value: 'all' },
  { label: '文化古迹', value: '文化古迹' },
  { label: '自然风光', value: '自然风光' },
  { label: '主题公园', value: '主题公园' }
])

// 分页相关状态
const currentPage = ref(1)
const pageSize = ref(12)
const total = ref(0)
const loading = ref(false)
const error = ref(null)
const jumpPage = ref('')

// 计算过滤后的热门景点
const filteredPopularSpots = computed(() => {
  let filtered = activePopularFilter.value === 'all' 
    ? popularSpots.value 
    : popularSpots.value.filter(spot => spot.type === activePopularFilter.value)
  // 限制热门推荐数量为6个
  return filtered.slice(0, 6)
})

// 计算过滤后的景点列表
const filteredSpots = computed(() => {
  let result = allSpots.value
  
  // 搜索过滤
  if (searchKeyword.value) {
    const keyword = searchKeyword.value.toLowerCase()
    result = result.filter(spot => 
      spot.name.toLowerCase().includes(keyword)
    )
  }
  
  // 排序
  if (sortBy.value) {
    result = [...result].sort((a, b) => {
      switch (sortBy.value) {
        case 'price_asc':
          return a.price - b.price
        case 'price_desc':
          return b.price - a.price
        case 'rating_desc':
          return b.rating - a.rating
        case 'view_count_desc':
          return b.viewCount - a.viewCount
        default:
          return 0
      }
    })
  }
  
  // 分页处理
  const startIndex = (currentPage.value - 1) * pageSize.value
  const endIndex = startIndex + pageSize.value
  return result.slice(startIndex, endIndex)
})

// 处理搜索
const handleSearch = async () => {
  currentPage.value = 1
  await loadScenicSpots()
}

// 应用筛选
const applyFilters = async () => {
  currentPage.value = 1
  await loadScenicSpots()
}

// 重置筛选
const resetFilters = () => {
  searchKeyword.value = ''
  selectedRegion.value = ''
  selectedType.value = ''
  sortBy.value = ''
  currentPage.value = 1
  loadScenicSpots()
}

// 快速预订
const quickBook = (spot) => {
  // 检查用户是否登录
  const token = localStorage.getItem('accessToken')
  if (!token) {
    // 跳转到登录页面
    router.push('/login')
    return
  }
  
  // 跳转到详情页面并自动打开预订模态框
  router.push(`/scenic-spot/detail/${spot.id}?book=true`)
}

// 切换收藏状态
const toggleFavorite = (spot) => {
  const index = favorites.value.indexOf(spot.id)
  if (index > -1) {
    // 移除收藏
    favorites.value.splice(index, 1)
  } else {
    // 添加收藏
    favorites.value.push(spot.id)
  }
  
  // 保存到本地存储
  localStorage.setItem('scenicSpotFavorites', JSON.stringify(favorites.value))
}

// 检查是否已收藏
const isFavorite = (spot) => {
  return favorites.value.includes(spot.id)
}

// 处理图片加载错误
const handleImageError = (event, spot) => {
  if (event && event.target) {
    const fallbackImage = 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=scenic%20spot%20landscape%20beautiful%20view&image_size=landscape_16_9'
    event.target.src = fallbackImage
    if (spot) {
      spot.imageUrl = fallbackImage
      spot.imageLoaded = true
      spot.imageError = true
    }
  }
}

// 处理图片加载完成
const handleImageLoad = (event, spot) => {
  if (event && event.target && spot) {
    spot.imageLoaded = true
    spot.imageError = false
  }
}

// 预加载图片
const preloadImage = (url) => {
  if (!url) return
  
  try {
    const img = new Image()
    img.src = url
    img.onload = () => {
      console.log('图片预加载成功:', url)
    }
    img.onerror = () => {
      console.log('图片预加载失败:', url)
    }
  } catch (error) {
    console.error('预加载图片出错:', error)
  }
}

// 批量预加载图片
const preloadImages = (urls) => {
  urls.forEach(url => preloadImage(url))
}

// 处理景点数据
const processSpotData = (spot) => {
  if (!spot) return null
  
  const spotInstance = new scenicSpotService.ScenicSpot(spot)
  spotInstance.imageLoaded = false
  // 添加折扣信息（模拟）
  spotInstance.discount = Math.floor(Math.random() * 3) + 8 // 8-10折
  // 添加评价数量（模拟）
  spotInstance.reviewCount = Math.floor(Math.random() * 1000) + 100
  // 添加状态信息
  spotInstance.status = '开放'
  // 添加特色标签
  spotInstance.features = ['免费WiFi', '停车场', '导游服务', '餐饮服务', '购物设施'].slice(0, Math.floor(Math.random() * 3) + 1)
  
  // 验证数据
  const validation = spotInstance.validate()
  if (!validation.isValid) {
    console.warn('景点数据验证失败:', validation.errors, spot)
    return null
  }
  
  return spotInstance
}

// 批量处理景点数据
const processSpotDataList = (spots) => {
  return spots.map(spot => processSpotData(spot)).filter(Boolean)
}

// 预加载景点图片
const preloadSpotImages = (spots) => {
  spots.forEach(spot => {
    try {
      spot.preloadImage()
    } catch (imgError) {
      console.error('预加载图片失败:', imgError)
    }
  })
}

// 观察图片元素，实现懒加载
const observeImages = () => {
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const img = entry.target
          const src = img.dataset.src
          if (src) {
            img.src = src
            img.removeAttribute('data-src')
          }
          observer.unobserve(img)
        }
      })
    }, {
      rootMargin: '500px', // 提前500px开始加载，增加预加载距离
      threshold: 0.01 // 降低阈值，更早开始加载
    })
    
    // 观察所有带data-src的图片
    const imgElements = document.querySelectorAll('img[data-src]')
    imgElements.forEach(img => {
      observer.observe(img)
    })
  } else {
    // 不支持IntersectionObserver，直接加载所有图片
    document.querySelectorAll('img[data-src]').forEach(img => {
      const src = img.dataset.src
      if (src) {
        img.src = src
        img.removeAttribute('data-src')
      }
    })
  }
}

// 预加载关键资源
const preloadCriticalResources = () => {
  // 预加载字体资源
  const fonts = [
    {
      rel: 'preload',
      href: 'https://fonts.googleapis.com/css2?family=Roboto:wght@400;500;700&display=swap',
      as: 'style'
    }
  ]
  
  fonts.forEach(font => {
    const link = document.createElement('link')
    link.rel = font.rel
    link.href = font.href
    link.as = font.as
    link.crossOrigin = 'anonymous'
    document.head.appendChild(link)
  })
  
  // 预加载常用图片
  const criticalImages = [
    'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=scenic%20spot%20landscape%20beautiful%20view&image_size=landscape_16_9'
  ]
  
  criticalImages.forEach(url => {
    preloadImage(url)
  })
}

// 实现资源按需加载
const loadResourceOnDemand = (resourceUrl, type = 'script') => {
  return new Promise((resolve, reject) => {
    if (type === 'script') {
      const script = document.createElement('script')
      script.src = resourceUrl
      script.async = true
      script.onload = resolve
      script.onerror = reject
      document.head.appendChild(script)
    } else if (type === 'style') {
      const link = document.createElement('link')
      link.rel = 'stylesheet'
      link.href = resourceUrl
      link.onload = resolve
      link.onerror = reject
      document.head.appendChild(link)
    }
  })
}

// 加载景点数据
const loadScenicSpots = async () => {
  // 检查缓存 - 缓存所有景点数据，不按页码缓存
  const cacheKey = `scenic_spots_all_${selectedRegion.value || ''}_${selectedType.value || ''}`
  let cachedData = null
  if (cacheService) {
    cachedData = cacheService.get(cacheKey)
  }
  
  if (cachedData) {
    try {
      const { allSpots: cachedAllSpots, popularSpots: cachedPopularSpots } = cachedData
      if (cachedAllSpots) {
        allSpots.value = cachedAllSpots.map(spot => {
          const spotInstance = new scenicSpotService.ScenicSpot(spot)
          spotInstance.imageLoaded = false
          return spotInstance
        })
      }
      if (cachedPopularSpots) {
        popularSpots.value = cachedPopularSpots.map(spot => {
          const spotInstance = new scenicSpotService.ScenicSpot(spot)
          spotInstance.imageLoaded = false
          return spotInstance
        })
      } else {
        // 如果缓存中没有热门景点数据，使用模拟数据
        const mockPopularSpots = generateMockScenicSpots(6)
        popularSpots.value = processSpotDataList(mockPopularSpots)
      }
      // 强制设置total为30，确保分页正确显示
      total.value = 30
      loading.value = false
      loadingPopular.value = false
      return
    } catch (cacheError) {
      console.error('缓存解析失败:', cacheError)
      // 缓存解析失败时，继续执行后续逻辑获取新数据
    }
  }
  
  loading.value = true
  loadingPopular.value = true
  error.value = null
  errorPopular.value = null
  try {
    // 并行请求数据，提高加载速度
    const [spotsResult, popular] = await Promise.all([
      scenicSpotService.getAllScenicSpots({
        page: currentPage.value,
        size: pageSize.value,
        region: selectedRegion.value || undefined,
        type: selectedType.value || undefined
      }),
      scenicSpotService.getPopularScenicSpots(6) // 增加到6个，显示两行
    ])
    
    // 验证返回的数据格式
    if (!spotsResult || !Array.isArray(spotsResult.data)) {
      throw new Error('景点数据格式错误')
    }
    
    if (!Array.isArray(popular)) {
      throw new Error('热门景点数据格式错误')
    }
    
    // 生成完整的30个景点数据
    const mockSpots = generateMockScenicSpots(30)
    allSpots.value = processSpotDataList(mockSpots)
    // 强制设置total为30，确保分页正确显示
    total.value = 30
    
    // 获取热门景点（限制6个，显示两排）
    if (popular.length > 0) {
      popularSpots.value = processSpotDataList(popular)
    } else {
      // 如果热门景点数据为空，使用模拟数据
      const mockPopularSpots = generateMockScenicSpots(6)
      popularSpots.value = processSpotDataList(mockPopularSpots)
    }
    
    // 缓存数据
    const cacheData = {
      allSpots: allSpots.value.map(spot => ({
        id: spot.id,
        name: spot.name,
        description: spot.description,
        price: spot.price,
        region: spot.region,
        type: spot.type,
        imageUrl: spot.imageUrl,
        viewCount: spot.viewCount,
        rating: spot.rating,
        discount: spot.discount,
        reviewCount: spot.reviewCount,
        status: spot.status,
        features: spot.features
      })),
      popularSpots: popularSpots.value.map(spot => ({
        id: spot.id,
        name: spot.name,
        description: spot.description,
        price: spot.price,
        region: spot.region,
        type: spot.type,
        imageUrl: spot.imageUrl,
        viewCount: spot.viewCount,
        rating: spot.rating,
        discount: spot.discount,
        reviewCount: spot.reviewCount,
        status: spot.status,
        features: spot.features
      })),
      total: total.value,
      timestamp: Date.now()
    }
    
    // 根据数据类型设置不同的过期时间
    let expiryTime = 10 * 60 * 1000; // 默认10分钟
    if (cacheKey.includes('popular')) {
      expiryTime = 30 * 60 * 1000; // 热门景点数据30分钟
    } else if (cacheKey.includes('region')) {
      expiryTime = 15 * 60 * 1000; // 地区景点数据15分钟
    }
    
    // 使用cacheService缓存数据
    if (cacheService) {
      cacheService.set(cacheKey, cacheData, expiryTime)
    }
    
    // 预加载热门景点图片
    preloadSpotImages(popularSpots.value)
    
    // 预加载当前页景点图片
    const startIndex = (currentPage.value - 1) * pageSize.value
    const endIndex = startIndex + pageSize.value
    preloadSpotImages(allSpots.value.slice(startIndex, endIndex))
  } catch (err) {
    console.error('加载景点数据失败:', err)
    // 根据错误类型设置不同的错误提示
    if (err.message.includes('网络连接')) {
      error.value = '网络连接失败，请检查网络设置后重试'
      errorPopular.value = '网络连接失败，请检查网络设置后重试'
    } else if (err.message.includes('未授权')) {
      error.value = '您需要登录才能访问此功能'
      errorPopular.value = '您需要登录才能访问此功能'
    } else if (err.message.includes('API服务')) {
      error.value = '服务暂时不可用，请稍后重试'
      errorPopular.value = '服务暂时不可用，请稍后重试'
    } else {
      error.value = '加载景点数据失败，请稍后重试'
      errorPopular.value = '加载热门景点失败，请稍后重试'
    }
    // 加载失败时使用模拟数据，确保分页正常显示
    const mockSpots = generateMockScenicSpots(30)
    allSpots.value = processSpotDataList(mockSpots)
    // 加载失败时也需要设置热门景点数据
    const mockPopularSpots = generateMockScenicSpots(6)
    popularSpots.value = processSpotDataList(mockPopularSpots)
    // 强制设置total为30，确保分页正确显示
    total.value = 30
  } finally {
    loading.value = false
    loadingPopular.value = false
  }
}

// 处理页码变化
const handlePageChange = async (page) => {
  if (currentPage.value === page) return // 避免重复加载
  currentPage.value = page
  await loadScenicSpots()
  // 滚动到页面顶部，使用requestAnimationFrame优化
  requestAnimationFrame(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  })
}

// 处理页码跳转
const jumpToPage = async () => {
  const pageNum = parseInt(jumpPage.value)
  if (isNaN(pageNum) || pageNum < 1 || pageNum > Math.ceil(total.value / pageSize.value)) {
    return
  }
  if (currentPage.value === pageNum) return // 避免重复加载
  currentPage.value = pageNum
  await loadScenicSpots()
  jumpPage.value = ''
  // 滚动到页面顶部，使用requestAnimationFrame优化
  requestAnimationFrame(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  })
}

onMounted(async () => {
  // 初始化依赖服务
  cacheService = serviceManager.get('storage')
  
  // 清除缓存，确保使用新的命名约定
  if (cacheService) {
    // 清除所有景点相关缓存
    const keysToRemove = []
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i)
      if (key && key.startsWith('scenic_')) {
        keysToRemove.push(key)
      }
    }
    keysToRemove.forEach(key => {
      cacheService.remove(key)
    })
  }
  
  // 预加载关键资源
  preloadCriticalResources()
  
  await loadScenicSpots()
  
  // 延迟执行图片观察，确保DOM已更新
  setTimeout(observeImages, 100)
  
  // 按需加载非关键资源
  // 这里可以根据需要加载额外的资源
  // 例如：loadResourceOnDemand('https://example.com/optional-script.js')
})
</script>

<style scoped>
@import '../assets/styles/variables.css';

.scenic-spot-list {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  cursor: none;
  background-color: #0a141e;
  color: #ffffff;
}

/* 顶部广告横幅 */
.top-banner {
  background: var(--gradient-primary);
  padding: 2rem 0;
  color: white;
  text-align: center;
  border-bottom: 5px solid var(--color-primary-dark);
}

.banner-content h1 {
  font-size: 2.5rem;
  font-weight: 700;
  margin-bottom: 0.5rem;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.3);
}

.banner-content p {
  font-size: 1.2rem;
  margin-bottom: 1.5rem;
  opacity: 0.9;
}

/* 搜索和筛选样式 */
.search-filter-section {
  background: var(--gradient-secondary);
  padding: 3rem 0;
  margin-bottom: 2rem;
  border-radius: 0 0 30px 30px;
  box-shadow: var(--shadow-lg);
  border-bottom: 5px solid var(--color-secondary-dark);
  position: relative;
  z-index: 1;
}

.search-box {
  max-width: 800px;
  margin: 0 auto;
  text-align: center;
  color: white;
}

.search-title {
  font-size: 2.5rem;
  font-weight: 700;
  margin-bottom: 1rem;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.3);
}

.search-subtitle {
  font-size: 1.2rem;
  margin-bottom: 2rem;
  opacity: 0.9;
}

.search-form {
  margin-bottom: 1.5rem;
}

.search-input-wrapper {
  position: relative;
  max-width: 600px;
  margin: 0 auto;
}

.search-input {
  width: 100%;
  padding: 1rem 4rem 1rem 1.5rem;
  border: none;
  border-radius: 30px;
  font-size: 1rem;
  box-shadow: 0 5px 15px rgba(0, 0, 0, 0.2);
  transition: all 0.3s ease;
}

.search-input:focus {
  outline: none;
  box-shadow: 0 5px 20px rgba(0, 0, 0, 0.3);
  transform: translateY(-2px);
}

.search-btn {
  position: absolute;
  right: 5px;
  top: 50%;
  transform: translateY(-50%);
  background-color: var(--color-secondary);
  color: white;
  border: none;
  border-radius: 50%;
  width: 45px;
  height: 45px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: none;
  transition: all 0.3s ease;
  font-size: 1.1rem;
}

.search-btn:hover {
  background-color: var(--color-secondary-dark);
  transform: translateY(-50%) scale(1.1);
  box-shadow: 0 4px 12px rgba(25, 118, 210, 0.4);
}

.filter-options {
  display: flex;
  justify-content: center;
  gap: 1rem;
  flex-wrap: wrap;
  margin-top: 1rem;
}

.filter-select {
  padding: 0.5rem 1rem;
  border: none;
  border-radius: 20px;
  font-size: 0.9rem;
  background-color: rgba(255, 255, 255, 0.9);
  color: #333;
  cursor: none;
  transition: all 0.3s ease;
}

.filter-select:focus {
  outline: none;
  box-shadow: 0 4px 12px rgba(255, 255, 255, 0.3);
}

/* 热门推荐样式 */
.popular-spots {
  padding: 2rem 0 4rem;
  margin-bottom: 4rem;
  background: rgba(15, 25, 35, 0.75);
  backdrop-filter: blur(16px) saturate(180%);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: var(--border-radius-lg);
  box-shadow: var(--shadow-lg);
}

.popular-spots .container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 2rem;
}

.section-header {
  text-align: center;
  margin-bottom: 3rem;
}

.section-title {
  font-size: 2rem;
  font-weight: 700;
  color: var(--text-primary);
  margin-bottom: 1rem;
  position: relative;
  display: inline-block;
}

.section-title::after {
  content: '';
  position: absolute;
  bottom: -10px;
  left: 50%;
  transform: translateX(-50%);
  width: 60px;
  height: 3px;
  background-color: var(--color-secondary);
  border-radius: 1.5px;
}

.section-subtitle {
  font-size: 1.1rem;
  color: var(--text-secondary);
  margin-bottom: 2rem;
}

/* 景点列表样式 */
.spot-list-section {
  padding: 2rem 0 4rem;
  margin-bottom: 4rem;
  background: rgba(15, 25, 35, 0.75);
  backdrop-filter: blur(16px) saturate(180%);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: var(--border-radius-lg);
  box-shadow: var(--shadow-lg);
}

.spot-list-section .container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 2rem;
}

.spot-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 2rem;
}

/* 热门推荐区域特殊布局 */
.popular-spots .spot-grid {
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  max-width: 1200px;
  margin: 0 auto;
  gap: 1.5rem;
}

@media (min-width: 600px) {
  .popular-spots .spot-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (min-width: 1200px) {
  .popular-spots .spot-grid {
    grid-template-columns: repeat(3, 1fr);
  }
}

/* 热门推荐筛选 */
.popular-filter {
  display: flex;
  justify-content: center;
  gap: 1rem;
  margin-top: 1.5rem;
  flex-wrap: wrap;
}

/* 热门标签 */
.popular-badge {
  position: absolute;
  top: 1rem;
  right: 1rem;
  background: linear-gradient(135deg, #ec4899, #f97316);
  color: white;
  padding: 0.3rem 0.8rem;
  border-radius: 20px;
  font-size: 0.8rem;
  font-weight: 600;
  z-index: 10;
  box-shadow: var(--shadow-md);
}

/* 滑动动画 */
.slide-in {
  animation: slideIn 0.5s ease-in-out forwards;
  opacity: 0;
  transform: translateY(20px);
}

@keyframes slideIn {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.spot-card {
  background: rgba(255, 255, 255, 0.9);
  border: 1px solid rgba(79, 70, 229, 0.2);
  border-radius: var(--border-radius-lg);
  overflow: hidden;
  transition: all 0.3s ease;
  box-shadow: 0 10px 20px rgba(0, 0, 0, 0.1);
  position: relative;
  cursor: none;
}

.spot-card:hover {
  background: rgba(255, 255, 255, 0.95);
  transform: translateY(-10px) scale(1.02);
  box-shadow: 0 20px 35px -10px rgba(79, 70, 229, 0.3);
}

.recommended-badge {
  position: absolute;
  top: 1rem;
  left: 1rem;
  background: linear-gradient(135deg, #4f46e5, #ec4899, #06b6d4);
  color: white;
  padding: 0.3rem 0.8rem;
  border-radius: 20px;
  font-size: 0.8rem;
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 0.3rem;
  z-index: 10;
  box-shadow: var(--shadow-md);
}

.rank {
  background-color: rgba(255, 255, 255, 0.2);
  padding: 0.1rem 0.4rem;
  border-radius: 10px;
}

.spot-image {
  position: relative;
  height: 200px;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #f0f0f0;
}

.spot-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: all 0.5s ease;
  min-width: 100%;
  min-height: 100%;
  opacity: 0;
  animation: fadeIn 0.5s ease-in-out forwards;
}

@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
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
  background-color: #f0f0f0;
}

.loader-spinner {
  width: 40px;
  height: 40px;
  border: 4px solid rgba(25, 118, 210, 0.3);
  border-radius: 50%;
  border-top: 4px solid var(--color-secondary);
  animation: spin 1s linear infinite;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.spot-card:hover .spot-image .spot-img {
  transform: scale(1.1);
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
  padding: 1.5rem;
  opacity: 0;
  transition: all 0.3s ease;
  z-index: 5;
}

.spot-card:hover .image-overlay {
  opacity: 1;
}

.overlay-btn {
  z-index: 10;
  position: relative;
  margin-left: 0.5rem;
  background: linear-gradient(135deg, #4f46e5, #8b5cf6);
  color: white;
  padding: 0.5rem 1rem;
  border-radius: 20px;
  text-decoration: none;
  font-weight: 600;
  font-size: 0.9rem;
  transition: all 0.3s ease;
  box-shadow: var(--shadow-md);
}

.overlay-btn:hover {
  background: linear-gradient(145deg, #4f46e5, #8b5cf6);
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(79, 70, 229, 0.4);
}

.overlay-btn:first-child {
  margin-left: 0;
}

.spot-info {
  padding: 1.5rem;
}

.spot-name {
  font-size: 1.2rem;
  font-weight: 600;
  color: #333333;
  margin-bottom: 0.8rem;
}

.spot-meta {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 0.8rem;
}

.price {
  background: linear-gradient(135deg, #4f46e5, #8b5cf6);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  font-weight: 600;
  font-size: 1.1rem;
}

.region {
  color: #666666;
  font-size: 0.9rem;
}

.spot-stats {
  display: flex;
  gap: 1rem;
  margin-bottom: 1rem;
  font-size: 0.85rem;
  color: #666666;
}

.spot-type {
  background-color: rgba(79, 70, 229, 0.1);
  padding: 0.3rem 0.8rem;
  border-radius: 15px;
  font-size: 0.85rem;
  color: #4f46e5;
  display: inline-block;
}

/* 状态徽章样式 */
.status-badge {
  position: absolute;
  top: 1rem;
  right: 1rem;
  background-color: #4CAF50;
  color: white;
  padding: 0.3rem 0.8rem;
  border-radius: 20px;
  font-size: 0.8rem;
  font-weight: 600;
  z-index: 10;
}

.status-badge.closed {
  background-color: #F44336;
}

/* 折扣徽章样式 */
.discount-badge {
  position: absolute;
  top: 1rem;
  left: 1rem;
  background-color: #FF5722;
  color: white;
  padding: 0.3rem 0.8rem;
  border-radius: 20px;
  font-size: 0.8rem;
  font-weight: 600;
  z-index: 10;
}

/* 景点头部样式 */
.spot-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 0.8rem;
}

/* 收藏按钮样式 */
.favorite-btn {
  background: none;
  border: none;
  font-size: 1.2rem;
  color: #BDBDBD;
  cursor: none;
  transition: all 0.3s ease;
}

.favorite-btn:hover {
  color: #FFC107;
  transform: scale(1.1);
}

.favorite-btn.active {
  color: var(--color-primary);
}

/* 操作按钮样式 */
.spot-actions {
  display: flex;
  gap: 0.5rem;
  margin-bottom: 1rem;
}

.action-btn {
  flex: 1;
  text-align: center;
  padding: 0.5rem 1rem;
  border-radius: 20px;
  font-weight: 600;
  font-size: 0.9rem;
  transition: all 0.3s ease;
  box-shadow: var(--shadow-md);
}

.action-btn:first-child {
  background: linear-gradient(135deg, #4f46e5, #8b5cf6);
  color: white;
  border: none;
  text-decoration: none;
}

.action-btn:first-child:hover {
  background: linear-gradient(145deg, #4f46e5, #8b5cf6);
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(79, 70, 229, 0.4);
}

/* 景点描述样式 */
.spot-description {
  font-size: 0.9rem;
  color: var(--text-secondary);
  margin-bottom: 0.8rem;
  line-height: 1.4;
  overflow: hidden;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
}

/* 景点特色标签样式 */
.spot-features {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin-bottom: 1rem;
}

.feature-tag {
  background-color: rgba(79, 70, 229, 0.1);
  padding: 0.2rem 0.6rem;
  border-radius: 12px;
  font-size: 0.8rem;
  color: #4f46e5;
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
  border: 3px solid #f8f9fa;
  border-top: 3px solid var(--color-secondary);
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin-bottom: 1rem;
}

/* 错误状态 */
.error-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 4rem 0;
  text-align: center;
  background-color: white;
  border-radius: 15px;
  box-shadow: var(--shadow-md);
  margin: 2rem 0;
  max-width: 600px;
  margin-left: auto;
  margin-right: auto;
}

.error-icon {
  color: #F44336;
  margin-bottom: 1.5rem;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 80px;
  height: 80px;
  background-color: rgba(244, 67, 54, 0.1);
  border-radius: 50%;
  box-shadow: 0 4px 12px rgba(244, 67, 54, 0.2);
}

.warning-svg {
  width: 40px;
  height: 40px;
  color: #F44336;
}

.error-message {
  color: #F44336;
  margin-bottom: 2rem;
  font-size: 1.2rem;
  font-weight: 500;
  line-height: 1.4;
  padding: 0 2rem;
}

/* 空状态 */
.empty-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 4rem 0;
  text-align: center;
}

/* 分页样式 */
.pagination {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 1rem;
  margin-top: 3rem;
  margin-bottom: 2rem;
  flex-wrap: wrap;
}

/* 页码按钮样式 */
.page-numbers {
  display: flex;
  gap: 0.5rem;
  align-items: center;
}

/* 页面直达样式 */
.page-jump {
  display: flex;
  gap: 0.5rem;
  align-items: center;
}

.page-input {
  padding: 0.8rem 1rem;
  border: 1px solid #E0E0E0;
  border-radius: 25px;
  font-size: 1rem;
  width: 80px;
  text-align: center;
  transition: all 0.3s ease;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  cursor: none;
}

.page-input:focus {
  outline: none;
  border-color: var(--color-secondary);
  box-shadow: 0 4px 12px rgba(25, 118, 210, 0.3);
  transform: translateY(-2px);
}

.pagination-info {
  font-size: 1rem;
  color: var(--text-secondary);
  padding: 0 1rem;
}

/* 底部样式 */
.footer {
  background: rgba(15, 25, 35, 0.75);
  backdrop-filter: blur(16px) saturate(180%);
  border-top: 1px solid rgba(255, 255, 255, 0.2);
  color: #ffffff;
  padding: 4rem 0 2rem;
  border-radius: 30px 30px 0 0;
  margin-top: auto;
}

.footer .container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 2rem;
}

.footer-content {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 2rem;
  margin-bottom: 2rem;
}

.footer-section {
  padding: 1rem;
}

.footer-section-title {
  font-size: 1.2rem;
  font-weight: 600;
  margin-bottom: 1.5rem;
  color: var(--color-secondary);
}

.footer-section-text {
  font-size: 0.95rem;
  line-height: 1.6;
  margin-bottom: 1.5rem;
  opacity: 0.8;
}

.footer-social {
  display: flex;
  gap: 1rem;
}

.social-link {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  background-color: rgba(255, 255, 255, 0.1);
  border-radius: 50%;
  color: white;
  text-decoration: none;
  transition: all 0.3s ease;
  font-size: 1.1rem;
  cursor: none;
}

.social-link:hover {
  background-color: var(--color-secondary);
  transform: translateY(-2px);
}

.footer-links {
  list-style: none;
}

.footer-links li {
  margin-bottom: 0.8rem;
}

.footer-links a {
  color: white;
  text-decoration: none;
  font-size: 0.95rem;
  opacity: 0.8;
  transition: all 0.3s ease;
  cursor: none;
}

.footer-links a:hover {
  color: var(--color-secondary);
  opacity: 1;
  transform: translateX(5px);
}

.footer-contact {
  margin-bottom: 0.8rem;
  font-size: 0.95rem;
  opacity: 0.8;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.footer-subscribe {
  display: flex;
  gap: 0.5rem;
}

.subscribe-input {
  flex: 1;
  padding: 0.8rem 1rem;
  border: none;
  border-radius: 25px;
  font-size: 0.9rem;
  outline: none;
  cursor: none;
}

.footer-bottom {
  border-top: 1px solid rgba(255, 255, 255, 0.1);
  padding-top: 2rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 1rem;
}

.footer-copyright {
  font-size: 0.9rem;
  opacity: 0.8;
}

.footer-terms {
  display: flex;
  gap: 1.5rem;
}

.footer-terms a {
  color: white;
  text-decoration: none;
  font-size: 0.9rem;
  opacity: 0.8;
  transition: all 0.3s ease;
  cursor: none;
}

.footer-terms a:hover {
  color: var(--color-secondary);
  opacity: 1;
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
  
  .spot-grid {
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
}

@media (max-width: 480px) {
  .search-input-wrapper {
    padding: 0 1rem;
  }
  
  .section-title {
    font-size: 1.5rem;
  }
  
  .popular-spots .container,
  .spot-list-section .container,
  .footer .container {
    padding: 0 1rem;
  }
}
</style>