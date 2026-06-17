<template>
  <!-- 固定背景 -->
  <FixedBackground />
  
  <div class="attraction-detail">
    <!-- 加载状态 -->
    <div v-if="loading" class="loading-container">
      <div class="loading-spinner"></div>
      <p>加载中...</p>
    </div>
    
    <!-- 错误状态 -->
    <div v-else-if="error" class="error-container">
      <div class="error-icon">⚠️</div>
      <p>{{ error }}</p>
      <button class="retry-btn" @click="fetchProductDetail">重试</button>
    </div>
    
    <!-- 景点详情内容 -->
    <template v-else>
      <!-- 英雄区 -->
      <div class="hero">
        <!-- 轮播图 -->
        <div class="hero-carousel" ref="carouselRef">
          <div 
            v-for="(image, index) in (product.images || [])" 
            :key="index" 
            class="carousel-item" 
            :class="{ active: currentSlide === index }"
            :style="{ backgroundImage: `url(${image})` }"
          ></div>
        </div>

        <!-- 轮播指示器 -->
        <div class="carousel-indicators">
          <button 
            v-for="(image, index) in (product.images || [])" 
            :key="index" 
            class="indicator" 
            :class="{ active: currentSlide === index }"
            @click="if (product.images && product.images.length > 0) { currentSlide = index }"
          ></button>
        </div>
        
        <div class="hero-content">
          <h1 class="text-hero-title">{{ product.name }}</h1>
          <div class="meta">
            <span class="rating text-breathe">⭐ {{ product.rating }}</span>
            <span class="review-count text-body">{{ product.review_count }} 条评价</span>
          </div>
          <div class="quick-info">
            <span class="info-item text-body">最佳季节: {{ product.best_season }}</span>
            <span class="info-item text-body">建议时长: {{ product.duration }}</span>
          </div>
          <div class="tags">
            <span v-for="tag in product.tags" :key="tag" class="tag">{{ tag }}</span>
          </div>
          <div class="hero-actions">
            <button class="action-btn favorite" @click="toggleFavorite">
              <span class="icon">{{ isFavorite ? '❤️' : '🤍' }}</span>
              {{ isFavorite ? '已收藏' : '收藏' }}
            </button>
            <button class="action-btn share">
              <span class="icon">🔗</span>
              分享
            </button>
            <button class="action-btn 3d-model" @click="showTaiheHall3D = true">
              <span class="icon">🏛️</span>
              3D太和殿
            </button>
          </div>
        </div>
      </div>
      
      <!-- 粘性信息栏 -->
      <div class="sticky-info-bar" :class="{ active: showStickyBar }">
        <div class="sticky-content">
          <div class="sticky-left">
            <h3 class="sticky-name">{{ product.name }}</h3>
            <div class="sticky-meta">
              <span class="rating">⭐ {{ product.rating }}</span>
              <span class="address">{{ product.city }}</span>
            </div>
          </div>
          <div class="sticky-right">
            <button class="sticky-book-btn" @click="scrollToBooking">立即预订</button>
            <button class="sticky-top-btn" @click="scrollToTop">↑</button>
          </div>
        </div>
      </div>
      
      <div class="container">
        <div class="content">
          <div class="main-info">
            <!-- 景点介绍 -->
            <div class="content-card">
              <h2 class="text-section-title text-fade-in">景点介绍</h2>
              <p>{{ product.description }}</p>
              
              <!-- 语音导览 -->
              <VoiceGuide :guideScript="product.guide_script" :description="product.description" />
              
              <!-- 3D预览 -->
              <div class="model-preview-section">
                <h3>3D预览</h3>
                <button @click="showModelViewer = true" class="model-btn">
                  <i class="fas fa-cube"></i> 查看3D模型
                </button>
                <ModelViewer3D v-model:visible="showModelViewer" :imageUrl="product.images[0]" />
              </div>
              <div class="info-grid">
                <div class="info-item">
                  <h3>最佳季节</h3>
                  <p>{{ product.best_season }}</p>
                </div>
                <div class="info-item">
                  <h3>开放时间</h3>
                  <p>{{ product.opening_hours }}</p>
                </div>
                <div class="info-item">
                  <h3>地址</h3>
                  <p>{{ product.address }}</p>
                </div>
                <div class="info-item">
                  <h3>建议游玩时长</h3>
                  <p>{{ product.duration }}</p>
                </div>
                <div class="info-item">
                  <h3>门票价格</h3>
                  <p>¥{{ product.price_start }}起</p>
                </div>
              </div>
              <!-- 地图 -->
              <div class="map-section">
                <h3>位置地图</h3>
                <div class="map-placeholder">
                  <img :src="`https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=map%20of%20${encodeURIComponent(product.name)}&image_size=landscape_16_9`" :alt="product.name + '地图'">
                  <div class="map-marker"></div>
                </div>
              </div>
              
              <!-- 实用信息 -->
              <div class="practical-info">
                <h3>实用信息</h3>
                
                <!-- 交通指南 -->
                <div class="info-item">
                  <h4>交通指南</h4>
                  <p v-if="product.traffic_guide">{{ product.traffic_guide }}</p>
                  <p v-else>暂无交通指南信息</p>
                </div>
                
                <!-- 注意事项 -->
                <div class="info-item">
                  <h4>注意事项</h4>
                  <p v-if="product.notice">{{ product.notice }}</p>
                  <p v-else>暂无注意事项信息</p>
                </div>
                
                <!-- 无障碍设施 -->
                <div class="info-item">
                  <h4>无障碍设施</h4>
                  <p v-if="product.accessibility">{{ product.accessibility }}</p>
                  <p v-else>暂无无障碍设施信息</p>
                </div>
                
                <!-- 宠物政策 -->
                <div class="info-item">
                  <h4>宠物政策</h4>
                  <p v-if="product.pet_policy">{{ product.pet_policy }}</p>
                  <p v-else>暂无宠物政策信息</p>
                </div>
              </div>
            </div>
            
            <!-- 附近推荐 -->
            <div class="content-card">
              <h2 class="text-section-title text-fade-in text-fade-in-delay-1">附近推荐</h2>
              
              <!-- 附近酒店 -->
              <div class="nearby-section">
                <div class="section-header">
                  <h3>附近热门酒店</h3>
                  <a href="#" class="view-more">查看更多</a>
                </div>
                <div class="horizontal-scroll" ref="hotelScrollRef">
                  <div class="scroll-content">
                    <div v-for="hotel in nearbyHotels" :key="hotel.id" class="nearby-card">
                      <img :src="hotel.image" :alt="hotel.name">
                      <div class="card-content">
                        <h4>{{ hotel.name }}</h4>
                        <div class="hotel-info">
                          <span class="stars">{{ '⭐'.repeat(hotel.stars) }}</span>
                          <span class="price">¥{{ hotel.price }}起</span>
                          <span class="distance">{{ hotel.distance }}</span>
                        </div>
                        <button class="view-btn">查看详情</button>
                      </div>
                    </div>
                  </div>
                  <button class="scroll-btn left" @click="scrollHorizontal('hotel', -1)">&lt;</button>
                  <button class="scroll-btn right" @click="scrollHorizontal('hotel', 1)">&gt;</button>
                </div>
              </div>
              
              <!-- 周边美食 -->
              <div class="nearby-section">
                <div class="section-header">
                  <h3>周边美食推荐</h3>
                  <a href="#" class="view-more">查看更多</a>
                </div>
                <div class="horizontal-scroll" ref="restaurantScrollRef">
                  <div class="scroll-content">
                    <div v-for="restaurant in nearbyRestaurants" :key="restaurant.id" class="nearby-card">
                      <img :src="restaurant.image" :alt="restaurant.name">
                      <div class="card-content">
                        <h4>{{ restaurant.name }}</h4>
                        <div class="restaurant-info">
                          <span class="cuisine">{{ restaurant.cuisine }}</span>
                          <span class="price">¥{{ restaurant.price }}人均</span>
                          <span class="rating">⭐ {{ restaurant.rating }}</span>
                        </div>
                        <button class="view-btn">查看详情</button>
                      </div>
                    </div>
                  </div>
                  <button class="scroll-btn left" @click="scrollHorizontal('restaurant', -1)">&lt;</button>
                  <button class="scroll-btn right" @click="scrollHorizontal('restaurant', 1)">&gt;</button>
                </div>
              </div>
              
              <!-- 相关线路 -->
              <div class="nearby-section">
                <div class="section-header">
                  <h3>相关旅游线路</h3>
                  <a href="#" class="view-more">查看更多</a>
                </div>
                <div class="horizontal-scroll" ref="routeScrollRef">
                  <div class="scroll-content">
                    <div v-for="route in relatedRoutes" :key="route.id" class="nearby-card">
                      <img :src="route.image" :alt="route.name">
                      <div class="card-content">
                        <h4>{{ route.name }}</h4>
                        <div class="route-info">
                          <span class="days">{{ route.days }}天</span>
                          <span class="price">¥{{ route.price }}起</span>
                          <span class="attractions">{{ route.attractions }}景点</span>
                        </div>
                        <button class="view-btn">查看详情</button>
                      </div>
                    </div>
                  </div>
                  <button class="scroll-btn left" @click="scrollHorizontal('route', -1)">&lt;</button>
                  <button class="scroll-btn right" @click="scrollHorizontal('route', 1)">&gt;</button>
                </div>
              </div>
            </div>
            
            <!-- 用户评价 -->
            <div class="content-card">
              <div class="review-header">
                <h2 class="text-section-title text-fade-in text-fade-in-delay-2">用户评价</h2>
                <div class="review-stats">
                  <div class="rating-overall">
                    <div class="rating-circle">
                      <span class="rating-number">{{ product.rating }}</span>
                      <span class="rating-max">/5</span>
                    </div>
                    <div class="rating-breakdown">
                      <div v-for="(score, key) in ratingBreakdown" :key="key" class="rating-item">
                        <span class="rating-label">{{ key }}</span>
                        <div class="rating-bar">
                          <div class="rating-fill" :style="{ width: score + '%' }"></div>
                        </div>
                        <span class="rating-value">{{ score }}%</span>
                      </div>
                    </div>
                  </div>
                  <div class="review-sort">
                    <label>排序：</label>
                    <select v-model="reviewSort">
                      <option value="latest">最新</option>
                      <option value="highest">最高评分</option>
                      <option value="most_helpful">最有帮助</option>
                    </select>
                  </div>
                </div>
              </div>
              
              <!-- 评价列表 -->
              <div class="review-list">
                <div v-for="review in reviews" :key="review.id" class="review-item">
                  <div class="review-user">
                    <img :src="review.avatar" :alt="review.username">
                    <div class="user-info">
                      <h4>{{ review.username }}</h4>
                      <div class="review-meta">
                        <span class="review-rating">{{ '⭐'.repeat(review.rating) }}</span>
                        <span class="review-date">{{ review.date }}</span>
                      </div>
                    </div>
                  </div>
                  <div class="review-content">
                    <p>{{ review.content }}</p>
                    <div v-if="review.images && review.images.length > 0" class="review-images">
                      <img v-for="(image, index) in review.images" :key="index" :src="image" :alt="'评价图片' + (index + 1)">
                    </div>
                  </div>
                  <div class="review-actions">
                    <button class="action-btn helpful" @click="toggleHelpful(review.id)">
                      <span class="icon">{{ review.isHelpful ? '👍' : '👍🏻' }}</span>
                      {{ review.helpfulCount }} 有用
                    </button>
                  </div>
                </div>
              </div>
              
              <!-- 分页 -->
              <div class="review-pagination">
                <button class="pagination-btn" :disabled="currentPage === 1" @click="changePage(currentPage - 1)">上一页</button>
                <span class="page-info">第 {{ currentPage }} 页，共 {{ totalPages }} 页</span>
                <button class="pagination-btn" :disabled="currentPage === totalPages" @click="changePage(currentPage + 1)">下一页</button>
              </div>
              
              <!-- 发表评价 -->
              <div class="review-submit">
                <h3>发表评价</h3>
                <div class="review-form">
                  <div class="form-group">
                    <label>评分：</label>
                    <div class="star-rating">
                      <span 
                        v-for="n in 5" 
                        :key="n" 
                        class="star" 
                        :class="{ active: userRating >= n }"
                        @click="userRating = n"
                      >⭐</span>
                    </div>
                  </div>
                  <div class="form-group">
                    <label>评价内容：</label>
                    <textarea v-model="reviewContent" placeholder="请输入您的评价..." rows="4"></textarea>
                  </div>
                  <div class="form-group">
                    <label>上传图片：</label>
                    <div class="image-upload">
                      <input type="file" multiple accept="image/*" @change="handleImageUpload">
                      <button class="upload-btn">选择图片</button>
                    </div>
                    <div class="uploaded-images">
                      <img v-for="(image, index) in uploadedImages" :key="index" :src="image" :alt="'上传图片' + (index + 1)">
                    </div>
                  </div>
                  <button class="submit-btn" @click="submitReview">提交评价</button>
                </div>
              </div>
            </div>
          </div>
          
          <!-- 相关游记推荐 -->
            <div class="content-card">
              <h2 class="text-section-title text-fade-in text-fade-in-delay-3">相关游记</h2>
              <div class="related-posts-section">
                <div class="section-header">
                  <h3>提及该景点的游记</h3>
                  <a href="#" class="view-more">查看更多</a>
                </div>
                <div class="horizontal-scroll" ref="postScrollRef">
                  <div class="scroll-content">
                    <div v-for="post in relatedPosts" :key="post.id" class="post-card">
                      <img :src="post.image" :alt="post.title">
                      <div class="card-content">
                        <h4>{{ post.title }}</h4>
                        <div class="post-info">
                          <div class="author">
                            <img :src="post.avatar" :alt="post.author">
                            <span>{{ post.author }}</span>
                          </div>
                          <div class="post-stats">
                            <span class="likes">{{ post.likes }} 赞</span>
                            <span class="views">{{ post.views }} 浏览</span>
                          </div>
                        </div>
                        <p class="post-excerpt">{{ post.excerpt }}</p>
                        <button class="view-btn">阅读全文</button>
                      </div>
                    </div>
                  </div>
                  <button class="scroll-btn left" @click="scrollHorizontal('post', -1)">&lt;</button>
                  <button class="scroll-btn right" @click="scrollHorizontal('post', 1)">&gt;</button>
                </div>
              </div>
            </div>
            
            <!-- 预订卡片 -->
          <div class="booking-card" ref="bookingCardRef">
            <h2 class="text-section-title text-fade-in text-fade-in-delay-4">立即预订</h2>
            <div class="price">
              <span class="price-start">¥{{ product.price_start }}</span>
              <span class="price-label">起/人</span>
            </div>
            
            <!-- 日期选择 -->
            <div class="form-group">
              <label>选择日期</label>
              <input type="date" v-model="bookingDate" min="{{ minDate }}">
            </div>
            
            <!-- 人数选择 -->
            <div class="form-group">
              <label>选择人数</label>
              <div class="quantity-selector">
                <div class="quantity-item">
                  <label>成人</label>
                  <div class="quantity-controls">
                    <button @click="adults = Math.max(1, adults - 1)">-</button>
                    <span class="quantity">{{ adults }}</span>
                    <button @click="adults += 1">+</button>
                  </div>
                </div>
                <div class="quantity-item">
                  <label>儿童</label>
                  <div class="quantity-controls">
                    <button @click="children = Math.max(0, children - 1)">-</button>
                    <span class="quantity">{{ children }}</span>
                    <button @click="children += 1">+</button>
                  </div>
                </div>
              </div>
            </div>
            
            <!-- 附加选项 -->
            <div class="form-group">
              <label>附加服务</label>
              <div class="addon-options">
                <div class="addon-item">
                  <input type="checkbox" id="guide" v-model="addons.guide">
                  <label for="guide">导游服务 (¥100/天)</label>
                </div>
                <div class="addon-item">
                  <input type="checkbox" id="insurance" v-model="addons.insurance">
                  <label for="insurance">旅游保险 (¥20/人)</label>
                </div>
              </div>
            </div>
            
            <!-- 总价计算 -->
            <div class="total-price">
              <div class="price-row">
                <span>门票费用</span>
                <span>¥{{ ticketPrice }}</span>
              </div>
              <div v-if="addons.guide" class="price-row">
                <span>导游服务</span>
                <span>¥100</span>
              </div>
              <div v-if="addons.insurance" class="price-row">
                <span>旅游保险</span>
                <span>¥{{ insurancePrice }}</span>
              </div>
              <div class="price-row total">
                <span>总价</span>
                <span class="total-amount">¥{{ totalPrice }}</span>
              </div>
            </div>
            
            <button class="book-button" @click="bookNow">立即预订</button>
            
            <div class="booking-info">
              <div class="info-row">
                <span class="icon">📅</span>
                <span>免费取消，提前3天</span>
              </div>
              <div class="info-row">
                <span class="icon">🎫</span>
                <span>无需换票，凭身份证入园</span>
              </div>
              <div class="info-row">
                <span class="icon">⏰</span>
                <span>快速入园，无需排队</span>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <!-- 移动端底部悬浮预订卡片 -->
      <div class="mobile-booking-card">
        <div class="mobile-booking-content">
          <div class="mobile-price">
            <span class="price-start">¥{{ product.price_start }}</span>
            <span class="price-label">起/人</span>
          </div>
          <button class="mobile-book-btn" @click="showMobileBooking = !showMobileBooking">
            {{ showMobileBooking ? '收起' : '立即预订' }}
          </button>
        </div>
        
        <!-- 展开的预订面板 -->
        <div class="mobile-booking-panel" v-if="showMobileBooking">
          <div class="panel-content">
            <h3>选择日期</h3>
            <input type="date" v-model="bookingDate" min="{{ minDate }}">
            
            <h3>选择人数</h3>
            <div class="mobile-quantity-selector">
              <div class="quantity-item">
                <label>成人</label>
                <div class="quantity-controls">
                  <button @click="adults = Math.max(1, adults - 1)">-</button>
                  <span class="quantity">{{ adults }}</span>
                  <button @click="adults += 1">+</button>
                </div>
              </div>
              <div class="quantity-item">
                <label>儿童</label>
                <div class="quantity-controls">
                  <button @click="children = Math.max(0, children - 1)">-</button>
                  <span class="quantity">{{ children }}</span>
                  <button @click="children += 1">+</button>
                </div>
              </div>
            </div>
            
            <h3>附加服务</h3>
            <div class="mobile-addon-options">
              <div class="addon-item">
                <input type="checkbox" id="mobile-guide" v-model="addons.guide">
                <label for="mobile-guide">导游服务 (¥100/天)</label>
              </div>
              <div class="addon-item">
                <input type="checkbox" id="mobile-insurance" v-model="addons.insurance">
                <label for="mobile-insurance">旅游保险 (¥20/人)</label>
              </div>
            </div>
            
            <div class="mobile-total-price">
              <div class="price-row">
                <span>门票费用</span>
                <span>¥{{ ticketPrice }}</span>
              </div>
              <div v-if="addons.guide" class="price-row">
                <span>导游服务</span>
                <span>¥100</span>
              </div>
              <div v-if="addons.insurance" class="price-row">
                <span>旅游保险</span>
                <span>¥{{ insurancePrice }}</span>
              </div>
              <div class="price-row total">
                <span>总价</span>
                <span class="total-amount">¥{{ totalPrice }}</span>
              </div>
            </div>
            
            <button class="mobile-book-now-btn" @click="bookNow">立即预订</button>
          </div>
        </div>
      </div>
    </template>
    
    <!-- 3D太和殿模态框 -->
    <TaiheHall3D v-model:visible="showTaiheHall3D" />
  </div>
</template>

<script setup>
import { ref, onMounted, computed, onUnmounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import FixedBackground from '../components/FixedBackground.vue'
import VoiceGuide from '../components/common/VoiceGuide.vue'
import ModelViewer3D from '../components/common/ModelViewer3D.vue'
import TaiheHall3D from '../components/TaiheHall3D.vue'
import api from '../services/api'

const route = useRoute()
const router = useRouter()

// 景点数据
const product = ref({})
const loading = ref(true)
const error = ref(null)

// 轮播相关
const currentSlide = ref(0)
const carouselRef = ref(null)
let carouselInterval = null

// 3D太和殿
const showTaiheHall3D = ref(false)

// 粘性信息栏
const showStickyBar = ref(false)

// 附近推荐数据
const nearbyHotels = ref([])
const nearbyRestaurants = ref([])
const relatedRoutes = ref([])
const relatedPosts = ref([])

// 滚动容器引用
const hotelScrollRef = ref(null)
const restaurantScrollRef = ref(null)
const routeScrollRef = ref(null)
const postScrollRef = ref(null)

// 评价相关
const reviews = ref([])
const ratingBreakdown = ref({
  '位置': 95,
  '服务': 90,
  '设施': 85,
  '性价比': 92
})
const reviewSort = ref('latest')
const currentPage = ref(1)
const totalPages = ref(5)

// 发表评价
const userRating = ref(0)
const reviewContent = ref('')
const uploadedImages = ref([])

// 预订相关
const bookingCardRef = ref(null)
const bookingDate = ref('')
const adults = ref(1)
const children = ref(0)
const addons = ref({
  guide: false,
  insurance: false
})

// 收藏状态
const isFavorite = ref(false)

// 3D模型预览
const showModelViewer = ref(false)

// 移动端预订卡片
const showMobileBooking = ref(false)

// 计算属性
const minDate = computed(() => {
  const today = new Date()
  return today.toISOString().split('T')[0]
})

const ticketPrice = computed(() => {
  return (adults.value + children.value * 0.5) * product.value.price_start
})

const insurancePrice = computed(() => {
  return (adults.value + children.value) * 20
})

const totalPrice = computed(() => {
  let total = ticketPrice.value
  if (addons.value.guide) total += 100
  if (addons.value.insurance) total += insurancePrice.value
  return total
})



// 滚动方法
const scrollToBooking = () => {
  bookingCardRef.value.scrollIntoView({ behavior: 'smooth' })
}

const scrollToTop = () => {
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

const scrollHorizontal = (type, direction) => {
  let scrollRef
  switch (type) {
    case 'hotel':
      scrollRef = hotelScrollRef
      break
    case 'restaurant':
      scrollRef = restaurantScrollRef
      break
    case 'route':
      scrollRef = routeScrollRef
      break
    case 'post':
      scrollRef = postScrollRef
      break
  }
  
  if (scrollRef.value) {
    const content = scrollRef.value.querySelector('.scroll-content')
    if (content) {
      content.scrollBy({ left: direction * 300, behavior: 'smooth' })
    }
  }
}

// 收藏方法
const toggleFavorite = () => {
  isFavorite.value = !isFavorite.value
  // 这里可以添加收藏API调用
}

// 评价方法
const toggleHelpful = (reviewId) => {
  const review = reviews.value.find(r => r.id === reviewId)
  if (review) {
    review.isHelpful = !review.isHelpful
    review.helpfulCount += review.isHelpful ? 1 : -1
  }
}

const changePage = (page) => {
  currentPage.value = page
  // 这里可以添加分页API调用
}

const handleImageUpload = (event) => {
  const files = event.target.files
  for (let i = 0; i < files.length && uploadedImages.value.length < 9; i++) {
    const reader = new FileReader()
    reader.onload = (e) => {
      uploadedImages.value.push(e.target.result)
    }
    reader.readAsDataURL(files[i])
  }
}

const submitReview = () => {
  // 这里可以添加提交评价API调用
  alert('评价提交成功！')
  userRating.value = 0
  reviewContent.value = ''
  uploadedImages.value = []
}

// 预订方法
const bookNow = () => {
  // 这里可以添加创建订单API调用
  alert('预订成功！正在跳转到订单页面...')
  router.push('/orders')
}

// 滚动监听
const handleScroll = () => {
  showStickyBar.value = window.scrollY > 500
}

// 获取景点详情
const fetchProductDetail = async () => {
  try {
    loading.value = true
    error.value = null
    const response = await api.get(`/attractions/${route.params.slug}`)
    product.value = response.data.data
    fetchNearbyData(product.value.slug)
    fetchReviews(product.value.id)
  } catch (err) {
    console.error('获取景点详情失败:', err)
    error.value = '获取景点详情失败，请稍后重试'
  } finally {
    loading.value = false
  }
}

// 获取附近数据
const fetchNearbyData = async (slug) => {
  try {
    // 从后端API获取附近酒店
    const hotelsResponse = await api.get(`/attractions/${slug}/nearby?type=hotel&limit=6`)
    nearbyHotels.value = hotelsResponse.data.data
    
    // 从后端API获取附近餐饮
    const restaurantsResponse = await api.get(`/attractions/${slug}/nearby?type=restaurant&limit=6`)
    nearbyRestaurants.value = restaurantsResponse.data.data
    
    // 从后端API获取相关线路
    const routesResponse = await api.get(`/attractions/${slug}/related/tours?limit=4`)
    relatedRoutes.value = routesResponse.data.data
    
    // 从后端API获取相关游记
    const postsResponse = await api.get(`/posts?relatedTo=attraction&keyword=${encodeURIComponent(product.value.name)}`)
    relatedPosts.value = postsResponse.data.data
  } catch (error) {
    console.error('获取附近数据失败:', error)
    // 使用备用数据
    nearbyHotels.value = [
      {
        id: 1,
        name: '庐山大酒店',
        image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=luxury%20hotel%20near%20mountain&image_size=landscape_4_3',
        stars: 4,
        price: 388,
        distance: '距景点1.2km'
      },
      {
        id: 2,
        name: '云海山庄',
        image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=mountain%20resort%20hotel&image_size=landscape_4_3',
        stars: 5,
        price: 588,
        distance: '距景点2.5km'
      },
      {
        id: 3,
        name: '庐山宾馆',
        image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=traditional%20chinese%20hotel&image_size=landscape_4_3',
        stars: 3,
        price: 288,
        distance: '距景点0.8km'
      }
    ]
    
    nearbyRestaurants.value = [
      {
        id: 1,
        name: '庐山风味餐厅',
        image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=chinese%20restaurant%20interior&image_size=landscape_4_3',
        cuisine: '赣菜',
        price: 88,
        rating: 4.5
      },
      {
        id: 2,
        name: '云海餐厅',
        image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=restaurant%20with%20mountain%20view&image_size=landscape_4_3',
        cuisine: '川菜',
        price: 128,
        rating: 4.8
      },
      {
        id: 3,
        name: '庐山小吃',
        image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=chinese%20street%20food&image_size=landscape_4_3',
        cuisine: '小吃',
        price: 48,
        rating: 4.3
      }
    ]
    
    relatedRoutes.value = [
      {
        id: 1,
        name: '庐山三日游',
        image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=mountain%20travel%20route&image_size=landscape_4_3',
        days: 3,
        price: 1280,
        attractions: '5个'
      },
      {
        id: 2,
        name: '庐山+鄱阳湖二日游',
        image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=lake%20and%20mountain%20tour&image_size=landscape_4_3',
        days: 2,
        price: 880,
        attractions: '4个'
      },
      {
        id: 3,
        name: '庐山深度游',
        image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=mountain%20hiking%20trail&image_size=landscape_4_3',
        days: 4,
        price: 1580,
        attractions: '7个'
      }
    ]
    
    relatedPosts.value = [
      {
        id: 1,
        title: '庐山云海三日游，美得不像话',
        image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=mountain%20travel%20blog&image_size=landscape_4_3',
        author: '旅行达人小王',
        avatar: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=user%20avatar%20male&image_size=square',
        likes: 128,
        views: 3456,
        excerpt: '庐山的云海真的太美了，尤其是清晨时分，仿佛置身仙境。这次行程安排得非常合理，分享给大家...'
      },
      {
        id: 2,
        title: '庐山摄影攻略：最佳拍摄点推荐',
        image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=mountain%20photography&image_size=landscape_4_3',
        author: '摄影爱好者小李',
        avatar: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=user%20avatar%20female&image_size=square',
        likes: 256,
        views: 5678,
        excerpt: '作为一名摄影爱好者，我整理了庐山的最佳拍摄点，包括日出、云海、瀑布等场景的拍摄技巧...'
      },
      {
        id: 3,
        title: '庐山美食全攻略，当地特色不容错过',
        image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=chinese%20local%20food&image_size=landscape_4_3',
        author: '美食家小张',
        avatar: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=user%20avatar%20chef&image_size=square',
        likes: 189,
        views: 4321,
        excerpt: '庐山不仅风景美，美食也很有特色。这次旅行我尝试了当地的各种特色菜肴，推荐给大家...'
      },
      {
        id: 4,
        title: '庐山徒步路线推荐，适合不同难度',
        image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=mountain%20hiking%20path&image_size=landscape_4_3',
        author: '户外爱好者小陈',
        avatar: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=user%20avatar%20outdoor&image_size=square',
        likes: 212,
        views: 3890,
        excerpt: '庐山有很多徒步路线，适合不同体力水平的游客。我整理了几条经典路线，包括难度、时长和风景特点...'
      }
    ]
  }
}

// 获取评价数据
const fetchReviews = async (id) => {
  try {
    // 模拟数据
    reviews.value = [
      {
        id: 1,
        username: '旅行者123',
        avatar: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=user%20avatar%201&image_size=square',
        rating: 5,
        date: '2026-04-01',
        content: '庐山的云海真的太美了！我们去的那天天气很好，看到了壮观的云海景观。山上空气清新，风景秀丽，是一个非常适合休闲度假的地方。',
        images: [
          'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=mountain%20sea%20of%20clouds&image_size=landscape_4_3'
        ],
        helpfulCount: 23,
        isHelpful: false
      },
      {
        id: 2,
        username: '山水客',
        avatar: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=user%20avatar%202&image_size=square',
        rating: 4,
        date: '2026-03-25',
        content: '庐山的风景确实不错，但是山上的住宿有点贵。建议提前预订，否则可能会遇到涨价的情况。整体来说还是值得一去的。',
        images: [],
        helpfulCount: 15,
        isHelpful: true
      },
      {
        id: 3,
        username: '摄影爱好者',
        avatar: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=user%20avatar%203&image_size=square',
        rating: 5,
        date: '2026-03-15',
        content: '庐山是摄影的天堂！无论是云海、日出还是瀑布，都非常出片。我去了三天，每天都能拍到不同的美景。强烈推荐摄影爱好者前往。',
        images: [
          'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=mountain%20sunrise&image_size=landscape_4_3',
          'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=mountain%20waterfall&image_size=landscape_4_3'
        ],
        helpfulCount: 32,
        isHelpful: false
      }
    ]
  } catch (error) {
    console.error('获取评价数据失败:', error)
  }
}

// 生命周期
onMounted(() => {
  fetchProductDetail()
  window.addEventListener('scroll', handleScroll)
  
  // 轮播自动播放
  carouselInterval = setInterval(() => {
    if (product.value.images && product.value.images.length > 0) {
      currentSlide.value = (currentSlide.value + 1) % product.value.images.length
    }
  }, 5000)
})

onUnmounted(() => {
  window.removeEventListener('scroll', handleScroll)
  if (carouselInterval) {
    clearInterval(carouselInterval)
  }
})
</script>

<style scoped>
.attraction-detail {
  min-height: 100vh;
  background: transparent;
  position: relative;
}

/* 英雄区 */
.hero {
  height: 80vh;
  min-height: 600px;
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  text-align: center;
  margin-bottom: 60px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
  overflow: hidden;
}

/* 轮播图 */
.hero-carousel {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 1;
}

.carousel-item {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-size: cover;
  background-position: center;
  opacity: 0;
  transition: opacity 1s ease;
  filter: blur(10px);
  animation: blurIn 1s ease forwards;
}

.carousel-item.active {
  opacity: 1;
}

@keyframes blurIn {
  to {
    filter: blur(0);
  }
}

.carousel-indicators {
  position: absolute;
  bottom: 20px;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  gap: 10px;
  z-index: 10;
}

.indicator {
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.5);
  border: none;
  cursor: pointer;
  transition: all 0.3s ease;
}

.indicator.active {
  background: rgba(255, 200, 150, 0.8);
  transform: scale(1.2);
}

/* 英雄区内容 */
.hero-content {
  position: relative;
  z-index: 2;
  max-width: 800px;
  padding: 0 24px;
  animation: fadeIn 1s ease-out;
}

.hero h1 {
  font-size: clamp(2rem, 5vw, 4rem);
  font-weight: 800;
  margin-bottom: 20px;
  background: linear-gradient(135deg, #f59e0b, #f97316);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  text-shadow: 0 2px 10px rgba(0, 0, 0, 0.3);
}

.meta {
  display: flex;
  justify-content: center;
  gap: 20px;
  margin-bottom: 20px;
  font-size: 16px;
  font-weight: 500;
}

.quick-info {
  display: flex;
  justify-content: center;
  gap: 30px;
  margin-bottom: 20px;
  font-size: 14px;
  color: rgba(255, 255, 255, 0.9);
}

.tags {
  display: flex;
  justify-content: center;
  flex-wrap: wrap;
  gap: 12px;
  margin-bottom: 30px;
}

.tag {
  background: rgba(255, 200, 150, 0.2);
  padding: 6px 16px;
  border-radius: 20px;
  font-size: 14px;
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 200, 150, 0.3);
  transition: all 0.3s ease;
}

.tag:hover {
  background: rgba(255, 200, 150, 0.3);
  transform: translateY(-2px);
}

.hero-actions {
  display: flex;
  justify-content: center;
  gap: 20px;
  margin-top: 20px;
}

.action-btn {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 24px;
  background: rgba(255, 255, 255, 0.2);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.3);
  border-radius: 25px;
  color: white;
  cursor: pointer;
  transition: all 0.3s ease;
  font-size: 14px;
  font-weight: 500;
}

.action-btn:hover {
  background: rgba(255, 255, 255, 0.3);
  transform: translateY(-3px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
}

.action-btn.favorite:hover {
  animation: heartbeat 0.6s ease;
}

.action-btn.3d-model {
  border-color: rgba(255, 255, 255, 0.5);
}

.action-btn.3d-model:hover {
  background: rgba(255, 255, 255, 0.3);
  border-color: rgba(255, 255, 255, 0.8);
  transform: translateY(-3px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
}

@keyframes heartbeat {
  0%, 100% {
    transform: translateY(-3px) scale(1);
  }
  50% {
    transform: translateY(-3px) scale(1.1);
  }
}

/* 粘性信息栏 */
.sticky-info-bar {
  position: fixed;
  top: -100px;
  left: 0;
  right: 0;
  background: rgba(30, 20, 15, 0.9);
  backdrop-filter: blur(16px);
  border-bottom: 1px solid rgba(255, 200, 150, 0.25);
  z-index: 100;
  transition: top 0.3s ease;
}

.sticky-info-bar.active {
  top: 0;
}

.sticky-content {
  max-width: 1200px;
  margin: 0 auto;
  padding: 16px 24px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.sticky-left {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
}

.sticky-name {
  font-size: 18px;
  font-weight: 700;
  color: white;
  margin-bottom: 4px;
}

.sticky-meta {
  display: flex;
  gap: 12px;
  font-size: 14px;
  color: #d4a373;
}

.sticky-right {
  display: flex;
  gap: 12px;
  align-items: center;
}

.sticky-book-btn {
  padding: 8px 20px;
  background: linear-gradient(135deg, #f59e0b, #f97316);
  color: white;
  border: none;
  border-radius: 20px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
}

.sticky-book-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(245, 158, 11, 0.3);
}

.sticky-top-btn {
  width: 36px;
  height: 36px;
  background: rgba(255, 200, 150, 0.2);
  border: 1px solid rgba(255, 200, 150, 0.3);
  border-radius: 50%;
  color: white;
  font-size: 16px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.sticky-top-btn:hover {
  background: rgba(255, 200, 150, 0.3);
  transform: translateY(-2px);
}

/* 容器 */
.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 24px;
  position: relative;
  z-index: 1;
}

.content {
  display: grid;
  grid-template-columns: 1fr 350px;
  gap: 40px;
}

/* 内容卡片 */
.content-card {
  background: rgba(30, 20, 15, 0.75);
  backdrop-filter: blur(16px);
  border: 1px solid rgba(255, 200, 150, 0.25);
  border-radius: 24px;
  padding: 32px;
  margin-bottom: 32px;
  box-shadow: 0 20px 35px -10px rgba(0, 0, 0, 0.4);
  transition: all 0.3s ease;
  animation: slideUp 0.8s ease-out forwards;
  opacity: 0;
  transform: translateY(30px);
}

.content-card:hover {
  background: rgba(45, 30, 20, 0.85);
  backdrop-filter: blur(20px);
  box-shadow: 0 30px 45px -12px rgba(0, 0, 0, 0.5);
  transform: translateY(-5px);
}

.main-info h2 {
  font-size: 28px;
  font-weight: 700;
  margin-bottom: 24px;
  color: #ffffff;
  background: linear-gradient(135deg, #f59e0b, #f97316);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.main-info h3 {
  font-size: 20px;
  font-weight: 600;
  margin-bottom: 16px;
  color: #f59e0b;
}

.main-info p {
  font-size: 16px;
  line-height: 1.8;
  margin-bottom: 24px;
  color: #d4a373;
}

/* 信息网格 */
.info-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 24px;
  margin-bottom: 32px;
}

.info-item h3 {
  font-size: 16px;
  font-weight: 600;
  margin-bottom: 12px;
  color: #f59e0b;
}

.info-item p {
  font-size: 14px;
  color: #d4a373;
  margin-bottom: 0;
}

/* 地图 */
.map-section {
  margin-top: 32px;
}

.map-placeholder {
  position: relative;
  width: 100%;
  height: 300px;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 10px 20px rgba(0, 0, 0, 0.3);
}

.map-placeholder img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.map-marker {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 30px;
  height: 30px;
  background: #f59e0b;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-weight: bold;
  animation: pulse 1.5s ease infinite;
}

@keyframes pulse {
  0% {
    box-shadow: 0 0 0 0 rgba(245, 158, 11, 0.7);
  }
  70% {
    box-shadow: 0 0 0 10px rgba(245, 158, 11, 0);
  }
  100% {
    box-shadow: 0 0 0 0 rgba(245, 158, 11, 0);
  }
}

/* 3D预览 */
.model-preview-section {
  margin: 32px 0;
  padding: 20px;
  background: rgba(45, 30, 20, 0.6);
  border-radius: 16px;
  border: 1px solid rgba(255, 200, 150, 0.2);
}

.model-btn {
  display: flex;
  align-items: center;
  gap: 10px;
  background: linear-gradient(135deg, #ff9a9e 0%, #fecfef 100%);
  color: #333;
  border: none;
  border-radius: 50px;
  padding: 12px 24px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 4px 12px rgba(255, 150, 100, 0.3);
  margin-top: 10px;
}

.model-btn:hover {
  transform: scale(1.05);
  box-shadow: 0 6px 16px rgba(255, 150, 100, 0.4);
}

/* 附近推荐 */
.nearby-section {
  margin-bottom: 40px;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.section-header h3 {
  font-size: 20px;
  font-weight: 600;
  color: #f59e0b;
  margin: 0;
}

.view-more {
  color: #f59e0b;
  text-decoration: none;
  font-size: 14px;
  font-weight: 500;
  transition: color 0.3s ease;
}

.view-more:hover {
  color: #f97316;
  text-decoration: underline;
}

/* 横向滚动 */
.horizontal-scroll {
  position: relative;
  overflow: hidden;
  margin: 0 -10px;
}

.scroll-content {
  display: flex;
  gap: 20px;
  padding: 0 10px;
  overflow-x: auto;
  scroll-behavior: smooth;
  scrollbar-width: thin;
  scrollbar-color: rgba(255, 200, 150, 0.5) rgba(30, 20, 15, 0.5);
}

.scroll-content::-webkit-scrollbar {
  height: 8px;
}

.scroll-content::-webkit-scrollbar-track {
  background: rgba(30, 20, 15, 0.5);
  border-radius: 4px;
}

.scroll-content::-webkit-scrollbar-thumb {
  background: rgba(255, 200, 150, 0.5);
  border-radius: 4px;
}

.scroll-content::-webkit-scrollbar-thumb:hover {
  background: rgba(255, 200, 150, 0.8);
}

.nearby-card {
  flex: 0 0 300px;
  background: rgba(45, 30, 20, 0.85);
  backdrop-filter: blur(16px);
  border: 1px solid rgba(255, 200, 150, 0.25);
  border-radius: 16px;
  overflow: hidden;
  transition: all 0.3s ease;
  animation: slideUp 0.6s ease-out forwards;
  opacity: 0;
  transform: translateY(20px);
}

.nearby-card:hover {
  transform: translateY(-10px) scale(1.02);
  box-shadow: 0 20px 35px -10px rgba(0, 0, 0, 0.4);
}

.nearby-card img {
  width: 100%;
  height: 180px;
  object-fit: cover;
  transition: transform 0.3s ease;
}

.nearby-card:hover img {
  transform: scale(1.05);
}

.card-content {
  padding: 20px;
}

.card-content h4 {
  font-size: 16px;
  font-weight: 600;
  color: white;
  margin-bottom: 12px;
}

.hotel-info,
.restaurant-info,
.route-info {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-bottom: 16px;
  font-size: 14px;
  color: #d4a373;
}

.view-btn {
  width: 100%;
  padding: 8px 0;
  background: rgba(255, 200, 150, 0.2);
  border: 1px solid rgba(255, 200, 150, 0.3);
  border-radius: 8px;
  color: #f59e0b;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
}

.view-btn:hover {
  background: rgba(255, 200, 150, 0.3);
  transform: translateY(-2px);
}

.scroll-btn {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  width: 40px;
  height: 40px;
  background: rgba(30, 20, 15, 0.8);
  backdrop-filter: blur(16px);
  border: 1px solid rgba(255, 200, 150, 0.25);
  border-radius: 50%;
  color: white;
  font-size: 18px;
  cursor: pointer;
  z-index: 5;
  transition: all 0.3s ease;
}

.scroll-btn:hover {
  background: rgba(45, 30, 20, 0.9);
  transform: translateY(-50%) scale(1.1);
}

.scroll-btn.left {
  left: 0;
}

.scroll-btn.right {
  right: 0;
}

/* 游记卡片 */
.post-card {
  flex: 0 0 320px;
  background: rgba(45, 30, 20, 0.85);
  backdrop-filter: blur(16px);
  border: 1px solid rgba(255, 200, 150, 0.25);
  border-radius: 16px;
  overflow: hidden;
  transition: all 0.3s ease;
  animation: slideUp 0.6s ease-out forwards;
  opacity: 0;
  transform: translateY(20px);
}

.post-card:hover {
  transform: translateY(-10px) scale(1.02);
  box-shadow: 0 20px 35px -10px rgba(0, 0, 0, 0.4);
}

.post-card img {
  width: 100%;
  height: 180px;
  object-fit: cover;
  transition: transform 0.3s ease;
}

.post-card:hover img {
  transform: scale(1.05);
}

.post-info {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.author {
  display: flex;
  align-items: center;
  gap: 8px;
}

.author img {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  object-fit: cover;
  border: 2px solid rgba(255, 200, 150, 0.3);
}

.author span {
  font-size: 14px;
  color: #d4a373;
  font-weight: 500;
}

.post-stats {
  display: flex;
  gap: 12px;
  font-size: 12px;
  color: #d4a373;
}

.post-excerpt {
  font-size: 14px;
  line-height: 1.5;
  color: #d4a373;
  margin-bottom: 16px;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* 评价区 */
.review-header {
  margin-bottom: 32px;
}

.review-stats {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-top: 20px;
}

.rating-overall {
  display: flex;
  gap: 30px;
  align-items: center;
}

.rating-circle {
  width: 120px;
  height: 120px;
  border-radius: 50%;
  background: conic-gradient(#f59e0b 0deg, #f59e0b 288deg, rgba(255, 200, 150, 0.2) 288deg, rgba(255, 200, 150, 0.2) 360deg);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-direction: column;
  border: 4px solid rgba(255, 200, 150, 0.3);
}

.rating-number {
  font-size: 32px;
  font-weight: 700;
  color: white;
}

.rating-max {
  font-size: 16px;
  color: #d4a373;
}

.rating-breakdown {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.rating-item {
  display: flex;
  align-items: center;
  gap: 12px;
}

.rating-label {
  width: 60px;
  font-size: 14px;
  color: #d4a373;
  font-weight: 500;
}

.rating-bar {
  flex: 1;
  height: 8px;
  background: rgba(255, 200, 150, 0.2);
  border-radius: 4px;
  overflow: hidden;
}

.rating-fill {
  height: 100%;
  background: linear-gradient(90deg, #f59e0b, #f97316);
  border-radius: 4px;
  transition: width 0.5s ease;
}

.rating-value {
  width: 40px;
  font-size: 14px;
  color: #f59e0b;
  font-weight: 500;
  text-align: right;
}

.review-sort {
  display: flex;
  align-items: center;
  gap: 12px;
}

.review-sort label {
  font-size: 14px;
  color: #d4a373;
  font-weight: 500;
}

.review-sort select {
  padding: 8px 12px;
  background: rgba(45, 30, 20, 0.85);
  border: 1px solid rgba(255, 200, 150, 0.25);
  border-radius: 8px;
  color: white;
  font-size: 14px;
  cursor: pointer;
}

.review-list {
  margin-bottom: 32px;
}

.review-item {
  background: rgba(45, 30, 20, 0.6);
  backdrop-filter: blur(16px);
  border: 1px solid rgba(255, 200, 150, 0.15);
  border-radius: 16px;
  padding: 20px;
  margin-bottom: 20px;
  transition: all 0.3s ease;
}

.review-item:hover {
  background: rgba(45, 30, 20, 0.8);
  transform: translateY(-2px);
}

.review-user {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 16px;
}

.review-user img {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  object-fit: cover;
  border: 2px solid rgba(255, 200, 150, 0.3);
}

.user-info h4 {
  font-size: 16px;
  font-weight: 600;
  color: white;
  margin-bottom: 4px;
}

.review-meta {
  display: flex;
  gap: 12px;
  font-size: 14px;
  color: #d4a373;
}

.review-content {
  margin-bottom: 16px;
}

.review-content p {
  font-size: 14px;
  line-height: 1.6;
  color: #d4a373;
  margin-bottom: 12px;
}

.review-images {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
}

.review-images img {
  width: 80px;
  height: 80px;
  object-fit: cover;
  border-radius: 8px;
  cursor: pointer;
  transition: transform 0.3s ease;
}

.review-images img:hover {
  transform: scale(1.1);
}

.review-actions {
  display: flex;
  gap: 12px;
}

.review-actions .action-btn {
  padding: 6px 16px;
  font-size: 12px;
}

.review-pagination {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 16px;
  margin-bottom: 32px;
}

.pagination-btn {
  padding: 8px 16px;
  background: rgba(45, 30, 20, 0.85);
  border: 1px solid rgba(255, 200, 150, 0.25);
  border-radius: 8px;
  color: white;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.pagination-btn:hover:not(:disabled) {
  background: rgba(255, 200, 150, 0.2);
  transform: translateY(-2px);
}

.pagination-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.page-info {
  font-size: 14px;
  color: #d4a373;
  font-weight: 500;
}

.review-submit {
  margin-top: 40px;
  padding-top: 32px;
  border-top: 1px solid rgba(255, 200, 150, 0.2);
}

.review-form {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.form-group label {
  font-size: 14px;
  font-weight: 500;
  color: #f59e0b;
}

.star-rating {
  display: flex;
  gap: 8px;
}

.star {
  font-size: 24px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.star:hover,
.star.active {
  transform: scale(1.2);
}

.form-group input[type="date"] {
  padding: 12px;
  background: rgba(45, 30, 20, 0.85);
  border: 1px solid rgba(255, 200, 150, 0.25);
  border-radius: 8px;
  color: white;
  font-size: 14px;
}

.form-group textarea {
  padding: 12px;
  background: rgba(45, 30, 20, 0.85);
  border: 1px solid rgba(255, 200, 150, 0.25);
  border-radius: 8px;
  color: white;
  font-size: 14px;
  resize: vertical;
  min-height: 120px;
}

.image-upload {
  position: relative;
  margin-bottom: 16px;
}

.image-upload input[type="file"] {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  opacity: 0;
  cursor: pointer;
}

.upload-btn {
  padding: 12px 24px;
  background: rgba(255, 200, 150, 0.2);
  border: 1px solid rgba(255, 200, 150, 0.3);
  border-radius: 8px;
  color: #f59e0b;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
  text-align: center;
}

.upload-btn:hover {
  background: rgba(255, 200, 150, 0.3);
  transform: translateY(-2px);
}

.uploaded-images {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
}

.uploaded-images img {
  width: 80px;
  height: 80px;
  object-fit: cover;
  border-radius: 8px;
  border: 1px solid rgba(255, 200, 150, 0.3);
}

.submit-btn {
  padding: 12px 24px;
  background: linear-gradient(135deg, #f59e0b, #f97316);
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  align-self: flex-start;
}

.submit-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(245, 158, 11, 0.3);
}

/* 预订卡片 */
.booking-card {
  background: rgba(30, 20, 15, 0.75);
  backdrop-filter: blur(16px);
  border: 1px solid rgba(255, 200, 150, 0.25);
  border-radius: 24px;
  padding: 32px;
  position: sticky;
  top: 100px;
  box-shadow: 0 20px 35px -10px rgba(0, 0, 0, 0.4);
  transition: all 0.3s ease;
  animation: slideInRight 0.8s ease-out forwards;
  opacity: 0;
  transform: translateX(50px);
}

.booking-card:hover {
  background: rgba(45, 30, 20, 0.85);
  backdrop-filter: blur(20px);
  box-shadow: 0 30px 45px -12px rgba(0, 0, 0, 0.5);
}

.booking-card h2 {
  font-size: 24px;
  font-weight: 700;
  margin-bottom: 24px;
  color: #ffffff;
  background: linear-gradient(135deg, #f59e0b, #f97316);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.price {
  margin-bottom: 24px;
}

.price-start {
  font-size: 36px;
  font-weight: 700;
  color: #f59e0b;
}

.price-label {
  font-size: 18px;
  color: #d4a373;
  margin-left: 8px;
}

.quantity-selector {
  display: flex;
  gap: 20px;
  margin-top: 8px;
}

.quantity-item {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.quantity-item label {
  font-size: 14px;
  color: #d4a373;
  font-weight: 500;
}

.quantity-controls {
  display: flex;
  align-items: center;
  gap: 12px;
}

.quantity-controls button {
  width: 32px;
  height: 32px;
  background: rgba(255, 200, 150, 0.2);
  border: 1px solid rgba(255, 200, 150, 0.3);
  border-radius: 8px;
  color: white;
  font-size: 16px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.quantity-controls button:hover {
  background: rgba(255, 200, 150, 0.3);
  transform: scale(1.1);
}

.quantity {
  font-size: 16px;
  font-weight: 600;
  color: white;
  min-width: 30px;
  text-align: center;
}

.addon-options {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-top: 8px;
}

.addon-item {
  display: flex;
  align-items: center;
  gap: 12px;
}

.addon-item input[type="checkbox"] {
  width: 16px;
  height: 16px;
  accent-color: #f59e0b;
}

.addon-item label {
  font-size: 14px;
  color: #d4a373;
  font-weight: 500;
  cursor: pointer;
}

.total-price {
  margin: 24px 0;
  padding: 20px;
  background: rgba(45, 30, 20, 0.6);
  border-radius: 12px;
  border: 1px solid rgba(255, 200, 150, 0.15);
}

.price-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
  font-size: 14px;
  color: #d4a373;
}

.price-row.total {
  margin-top: 16px;
  padding-top: 16px;
  border-top: 1px solid rgba(255, 200, 150, 0.2);
  font-size: 16px;
  font-weight: 600;
}

.total-amount {
  font-size: 20px;
  font-weight: 700;
  color: #f59e0b;
}

.book-button {
  width: 100%;
  padding: 18px;
  background: linear-gradient(135deg, #f59e0b, #f97316);
  color: white;
  border: none;
  border-radius: 12px;
  font-size: 18px;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.3s ease;
  margin-bottom: 24px;
  box-shadow: 0 4px 12px rgba(245, 158, 11, 0.3);
}

.book-button:hover {
  transform: translateY(-3px);
  box-shadow: 0 8px 16px rgba(245, 158, 11, 0.4);
}

.booking-info {
  border-top: 1px solid rgba(255, 200, 150, 0.2);
  padding-top: 20px;
}

.info-row {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 16px;
  font-size: 14px;
  color: #d4a373;
  font-weight: 500;
}

.icon {
  font-size: 18px;
}

/* 动画 */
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

@keyframes slideUp {
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes slideInRight {
  to {
    opacity: 1;
    transform: translateX(0);
  }
}

/* 响应式设计 */
@media (max-width: 1200px) {
  .content {
    grid-template-columns: 1fr 320px;
  }
  
  .sticky-content {
    max-width: 1000px;
  }
}

@media (max-width: 992px) {
  .content {
    grid-template-columns: 1fr 280px;
  }
  
  .hero {
    height: 70vh;
  }
  
  .rating-overall {
    flex-direction: column;
    align-items: flex-start;
    gap: 20px;
  }
}

@media (max-width: 768px) {
  .hero {
    height: 60vh;
    min-height: 400px;
    margin-bottom: 40px;
  }
  
  .hero h1 {
    font-size: 32px;
  }
  
  .quick-info {
    flex-direction: column;
    gap: 10px;
  }
  
  .hero-actions {
    flex-direction: column;
    align-items: center;
  }
  
  .carousel-btn {
    width: 40px;
    height: 40px;
    font-size: 20px;
  }
  
  .sticky-content {
    padding: 12px 16px;
  }
  
  .sticky-name {
    font-size: 16px;
  }
  
  .sticky-meta {
    font-size: 12px;
    gap: 8px;
  }
  
  .sticky-book-btn {
    padding: 6px 16px;
    font-size: 12px;
  }
  
  .sticky-top-btn {
    width: 32px;
    height: 32px;
    font-size: 14px;
  }
  
  .container {
    padding: 0 16px;
  }
  
  .content {
    grid-template-columns: 1fr;
    gap: 32px;
  }
  
  .content-card {
    padding: 24px;
    margin-bottom: 24px;
  }
  
  .main-info h2 {
    font-size: 24px;
  }
  
  .info-grid {
    grid-template-columns: 1fr;
    gap: 16px;
  }
  
  .map-placeholder {
    height: 200px;
  }
  
  .nearby-card {
    flex: 0 0 280px;
  }
  
  .review-stats {
    flex-direction: column;
    gap: 20px;
    align-items: flex-start;
  }
  
  .booking-card {
    position: relative;
    top: 0;
    padding: 24px;
  }
  
  .quantity-selector {
    flex-direction: column;
    gap: 16px;
  }
  
  .price-start {
    font-size: 32px;
  }
  
  .book-button {
    padding: 16px;
    font-size: 16px;
  }
  
  /* 移动端底部固定预订按钮 */
  .booking-card {
    margin-bottom: 80px;
  }
  
  /* 底部固定按钮 */
  @media (max-width: 768px) {
    .booking-card {
      position: relative;
    }
    
    /* 可以添加底部固定的预订按钮 */
  }
}

@media (max-width: 480px) {
  .hero {
    height: 50vh;
    min-height: 300px;
  }
  
  .hero h1 {
    font-size: 24px;
  }
  
  .meta {
    flex-direction: column;
    gap: 10px;
  }
  
  .tags {
    gap: 8px;
  }
  
  .tag {
    font-size: 12px;
    padding: 4px 12px;
  }
  
  .content-card {
    padding: 16px;
  }
  
  .main-info h2 {
    font-size: 20px;
  }
  
  .nearby-card {
    flex: 0 0 240px;
  }
  
  .nearby-card img {
    height: 140px;
  }
  
  .card-content {
    padding: 16px;
  }
}

/* 移动端底部悬浮预订卡片 */
.mobile-booking-card {
  display: none;
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  background: rgba(30, 20, 15, 0.95);
  backdrop-filter: blur(16px);
  border-top: 1px solid rgba(255, 200, 150, 0.25);
  z-index: 1000;
  box-shadow: 0 -10px 30px rgba(0, 0, 0, 0.3);
}

.mobile-booking-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 20px;
}

.mobile-price .price-start {
  font-size: 24px;
  font-weight: 700;
  color: #f59e0b;
}

.mobile-price .price-label {
  font-size: 14px;
  color: #d4a373;
  margin-left: 4px;
}

.mobile-book-btn {
  padding: 10px 24px;
  background: linear-gradient(135deg, #f59e0b, #f97316);
  color: white;
  border: none;
  border-radius: 20px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
}

.mobile-book-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(245, 158, 11, 0.3);
}

.mobile-booking-panel {
  max-height: 400px;
  overflow-y: auto;
  animation: slideUp 0.3s ease-out;
}

.panel-content {
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.panel-content h3 {
  font-size: 16px;
  font-weight: 600;
  color: #f59e0b;
  margin: 0;
}

.mobile-quantity-selector {
  display: flex;
  gap: 20px;
}

.mobile-addon-options {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.mobile-total-price {
  margin: 16px 0;
  padding: 16px;
  background: rgba(45, 30, 20, 0.6);
  border-radius: 12px;
  border: 1px solid rgba(255, 200, 150, 0.15);
}

.mobile-book-now-btn {
  padding: 16px;
  background: linear-gradient(135deg, #f59e0b, #f97316);
  color: white;
  border: none;
  border-radius: 12px;
  font-size: 18px;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 4px 12px rgba(245, 158, 11, 0.3);
}

.mobile-book-now-btn:hover {
  transform: translateY(-3px);
  box-shadow: 0 8px 16px rgba(245, 158, 11, 0.4);
}

/* 响应式显示 */
@media (max-width: 768px) {
  .mobile-booking-card {
    display: block;
  }
  
  .booking-card {
    display: none;
  }
}
</style>