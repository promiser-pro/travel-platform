<template>
  <div class="home">

    <!-- 搜索框 -->
    <div class="search-section">
      <div class="container">
        <div class="search-box">
          <h2 class="search-title slide-in">发现您的下一次旅行</h2>
          <p class="search-subtitle slide-in" style="animation-delay: 0.2s;">搜索景点、线路、酒店，开启精彩旅程</p>
          <div class="search-form slide-in" style="animation-delay: 0.4s;">
            <div class="search-input-wrapper">
              <input type="text" class="search-input" placeholder="输入目的地、景点名称或关键词" v-model="searchKeyword" @keyup.enter="handleSearch">
              <button class="search-btn" @click="handleSearch"><el-icon><Search /></el-icon></button>
            </div>
          </div>
          <div class="hot-searches slide-in" style="animation-delay: 0.6s;">
            <span class="hot-searches-title">热门搜索：</span>
            <router-link to="/scenic-spot/list" class="hot-search-item">故宫</router-link>
            <router-link to="/scenic-spot/list" class="hot-search-item">长城</router-link>
            <router-link to="/scenic-spot/list" class="hot-search-item">西湖</router-link>
            <router-link to="/route/list" class="hot-search-item">北京5日游</router-link>
            <router-link to="/hotel/list" class="hot-search-item">三亚酒店</router-link>
          </div>
        </div>
      </div>
    </div>

    <!-- 轮播图 -->
    <div class="carousel">
      <div class="carousel-item" :class="{ active: currentSlide === 0 }">
        <img src="https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=beautiful%20mountain%20lake%20landscape%20with%20clear%20blue%20sky%20and%20reflection%20in%20water%2C%20scenic%20view%2C%20travel%20destination&image_size=landscape_16_9" alt="首页banner - 山水风景 - 美丽的山水湖泊风景，适合旅游探索">
        <div class="carousel-caption">
          <h1 class="carousel-title fade-in">探索美丽景点</h1>
          <p class="carousel-description fade-in" style="animation-delay: 0.2s;">发现大自然的神奇魅力，开启您的旅行之旅</p>
          <div class="carousel-buttons fade-in" style="animation-delay: 0.4s;">
            <router-link to="/scenic-spot/list" class="btn-primary">立即探索</router-link>
            <router-link to="/route/list" class="btn-secondary">热门线路</router-link>
          </div>
          <div class="carousel-indicators fade-in" style="animation-delay: 0.6s;">
            <span 
              v-for="(item, index) in 3" 
              :key="index" 
              class="indicator"
              :class="{ active: currentSlide === index }"
              @click="goToSlide(index)"
            ></span>
          </div>
        </div>
      </div>
    </div>

    <!-- 服务特色 -->
    <div class="services">
      <div class="container">
        <div class="section-header slide-in">
          <h2 class="section-title">我们的服务特色</h2>
          <p class="section-subtitle">为您提供优质、便捷的旅行服务</p>
        </div>
        <div class="services-grid">
          <div class="service-item slide-in" style="animation-delay: 0.1s;">
            <div class="service-icon">
              <el-icon><MapLocation /></el-icon>
            </div>
            <div class="service-image">
              <img src="https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=scenic%20spots%20map%2C%20tourist%20attractions%2C%20travel%20destinations&image_size=96x96" alt="图标 - 景点资源 - 景点地图和旅游目的地">
            </div>
            <h3 class="service-title">丰富的景点资源</h3>
            <p class="service-description">涵盖全国各大著名景点，提供详细的景点信息和攻略</p>
          </div>
          <div class="service-item slide-in" style="animation-delay: 0.2s;">
            <div class="service-icon">
              <el-icon><Tickets /></el-icon>
            </div>
            <div class="service-image">
              <img src="https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=online%20booking%20service%2C%20travel%20tickets%2C%20hotel%20reservation&image_size=96x96" alt="图标 - 在线预订 - 在线预订服务和旅游票务">
            </div>
            <h3 class="service-title">便捷的在线预订</h3>
            <p class="service-description">一键预订门票、酒店和旅游线路，享受优惠价格</p>
          </div>
        </div>
      </div>
    </div>

    <!-- 底部 -->
    <footer class="footer">
      <div class="container">
        <div class="footer-content">
          <div class="footer-section slide-in" style="animation-delay: 0.1s;">
            <h3 class="footer-section-title">关于我们</h3>
            <p class="footer-section-text">旅行家致力于为用户提供便捷、优质的旅游服务，让您的旅行更加轻松愉快。</p>
            <div class="footer-social">
              <a href="#" class="social-link"><el-icon><ChatLineRound /></el-icon></a>
              <a href="#" class="social-link"><el-icon><Promotion /></el-icon></a>
              <a href="#" class="social-link"><el-icon><Message /></el-icon></a>
            </div>
          </div>
        </div>
        <div class="footer-bottom slide-in" style="animation-delay: 0.5s;">
          <p class="footer-copyright">&copy; {{ new Date().getFullYear() }} 旅行家. 保留所有权利.</p>
        </div>
      </div>
    </footer>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { Search, ArrowLeft, ArrowRight, MapLocation, Tickets, Camera, Phone, View, Star, Timer, ChatLineRound, Promotion, Message, Position } from '@element-plus/icons-vue'

const router = useRouter()
const currentSlide = ref(0)
const searchKeyword = ref('')
let slideInterval = null

const handleSearch = () => {
  if (searchKeyword.value) {
    router.push({
      path: '/search',
      query: { keyword: searchKeyword.value }
    })
  }
}

// 轮播图功能
const prevSlide = () => {
  currentSlide.value = (currentSlide.value - 1 + 3) % 3
}

const nextSlide = () => {
  currentSlide.value = (currentSlide.value + 1) % 3
}

const goToSlide = (index) => {
  currentSlide.value = index
}

const startSlideInterval = () => {
  slideInterval = setInterval(() => {
    nextSlide()
  }, 5000)
}

const stopSlideInterval = () => {
  if (slideInterval) {
    clearInterval(slideInterval)
  }
}

onMounted(() => {
  startSlideInterval()
})

onUnmounted(() => {
  stopSlideInterval()
})
</script>

<style scoped>
.home {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

/* 轮播图控制按钮 */
.carousel-controls {
  position: absolute;
  top: 50%;
  left: 0;
  right: 0;
  transform: translateY(-50%);
  display: flex;
  justify-content: space-between;
  padding: 0 var(--spacing-xl);
  z-index: 10;
}

.control-btn {
  width: 50px;
  height: 50px;
  border-radius: 50%;
  background-color: rgba(255, 255, 255, 0.9);
  border: none;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all var(--transition-normal);
  font-size: 24px;
  color: var(--text-primary);
  box-shadow: var(--shadow-md);
  backdrop-filter: blur(10px);
}

.control-btn:hover {
  background-color: var(--primary-color);
  color: #fff;
  transform: scale(1.1);
  box-shadow: var(--shadow-lg);
}

/* 轮播图指示器 */
.carousel-indicators {
  position: absolute;
  bottom: var(--spacing-xl);
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  gap: var(--spacing-sm);
}

.indicator {
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background-color: rgba(255, 255, 255, 0.6);
  cursor: pointer;
  transition: all var(--transition-normal);
  box-shadow: var(--shadow-sm);
}

.indicator.active {
  width: 30px;
  border-radius: 6px;
  background-color: var(--primary-color);
  box-shadow: var(--shadow-md);
}

/* 轮播图按钮组 */
.carousel-buttons {
  display: flex;
  gap: var(--spacing-md);
  margin-bottom: var(--spacing-md);
}

/* 服务项目图片 */
.service-image {
  width: 100%;
  height: 120px;
  margin-bottom: var(--spacing-lg);
  border-radius: var(--border-radius-md);
  overflow: hidden;
  box-shadow: var(--shadow-md);
}

.service-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: all var(--transition-normal);
}

.service-item:hover .service-image img {
  transform: scale(1.1);
}

/* 热门景点和热门线路网格布局 */
.spot-grid,
.route-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: var(--spacing-lg);
  margin-top: var(--spacing-xl);
}

/* 响应式设计 */
@media (max-width: 1200px) {
  .spot-grid,
  .route-grid {
    grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  }
}

@media (max-width: 768px) {
  .services-grid,
  .spot-grid,
  .route-grid,
  .notes-grid,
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
  .carousel-item img {
    height: 300px;
  }
  
  .carousel-caption {
    padding: var(--spacing-lg);
  }
  
  .carousel-title {
    font-size: var(--font-size-2xl);
  }
  
  .section-title {
    font-size: var(--font-size-2xl);
  }
  
  .spot-grid,
  .route-grid {
    grid-template-columns: 1fr;
  }
}
</style>