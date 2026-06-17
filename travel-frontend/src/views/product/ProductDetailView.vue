<template>
  <div class="product-detail">
    <FixedBackground />
    <div class="product-detail-content">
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
      
      <!-- 产品内容 -->
      <template v-else>
        <!-- 沉浸式英雄区 -->
        <header class="hero-section">
          <!-- 视频背景 -->
          <div v-if="product.video_url" class="hero-video">
            <video :src="product.video_url" autoplay loop muted playsinline></video>
          </div>
          
          <!-- 轮播图片 -->
          <div class="image-carousel">
            <!-- 左箭头 -->
            <button class="carousel-btn prev" @click="prevSlide">
              <svg viewBox="0 0 60 60" fill="none" stroke="currentColor" stroke-width="1.5">
                <circle cx="30" cy="30" r="26" />
                <circle cx="30" cy="30" r="20" stroke-dasharray="6 4" stroke-width="1" />
                <circle cx="30" cy="30" r="14" stroke-dasharray="2 4" stroke-width="1" />
                <g stroke-width="0.8">
                  <line x1="30" y1="8" x2="30" y2="16" />
                  <line x1="30" y1="44" x2="30" y2="52" />
                  <line x1="8" y1="30" x2="16" y2="30" />
                  <line x1="44" y1="30" x2="52" y2="30" />
                  <line x1="14" y1="14" x2="20" y2="20" />
                  <line x1="46" y1="46" x2="40" y2="40" />
                  <line x1="14" y1="46" x2="20" y2="40" />
                  <line x1="46" y1="14" x2="40" y2="20" />
                </g>
                <path d="M22 30 L14 30 L18 25 M14 30 L18 35" stroke-width="2" />
                <path d="M24 26 L16 26 L19 22 M16 26 L19 29" stroke-dasharray="3 3" opacity="0.6" />
                <path d="M24 34 L16 34 L19 30 M16 34 L19 37" stroke-dasharray="2 4" opacity="0.6" />
              </svg>
            </button>
            
            <div class="carousel-container" :style="{ transform: `translateX(-${currentSlide * 100}%)` }">
              <div class="carousel-slide" v-for="(image, index) in product.images" :key="index">
                <img :src="image" :alt="product.name" @error="handleImageError(index)">
              </div>
            </div>

            <!-- 右箭头 -->
            <button class="carousel-btn next" @click="nextSlide">
              <svg viewBox="0 0 60 60" fill="none" stroke="currentColor" stroke-width="1.5">
                <circle cx="30" cy="30" r="26" />
                <circle cx="30" cy="30" r="20" stroke-dasharray="6 4" stroke-width="1" />
                <circle cx="30" cy="30" r="14" stroke-dasharray="2 4" stroke-width="1" />
                <g stroke-width="0.8">
                  <line x1="30" y1="8" x2="30" y2="16" />
                  <line x1="30" y1="44" x2="30" y2="52" />
                  <line x1="8" y1="30" x2="16" y2="30" />
                  <line x1="44" y1="30" x2="52" y2="30" />
                  <line x1="14" y1="14" x2="20" y2="20" />
                  <line x1="46" y1="46" x2="40" y2="40" />
                  <line x1="14" y1="46" x2="20" y2="40" />
                  <line x1="46" y1="14" x2="40" y2="20" />
                </g>
                <path d="M38 30 L46 30 L42 25 M46 30 L42 35" stroke-width="2" />
                <path d="M36 26 L44 26 L41 22 M44 26 L41 29" stroke-dasharray="3 3" opacity="0.6" />
                <path d="M36 34 L44 34 L41 30 M44 34 L41 37" stroke-dasharray="2 4" opacity="0.6" />
              </svg>
            </button>

            <div class="carousel-thumbnails">
              <div 
                class="thumbnail" 
                v-for="(image, index) in product.images" 
                :key="index"
                :class="{ active: currentSlide === index }"
                @click="currentSlide = index"
              >
                <img :src="image" :alt="product.name" @error="handleThumbnailError(index)">
              </div>
            </div>
          </div>
          
          <!-- 叠加信息 -->
          <div class="hero-content">
            <h1 class="product-title">{{ product.name }}</h1>
            <div class="product-rating">
              <span class="rating">★ {{ product.rating }}</span>
              <span class="review-count">({{ product.review_count || product.reviewCount }}条评价)</span>
            </div>
            <div class="product-actions">
              <button class="action-btn favorite" @click="toggleFavorite">
                <span :class="['favorite-icon', { active: product.favorite }]">❤️</span>
                收藏
              </button>
              <button class="action-btn share" @click="shareProduct">
                📤 分享
              </button>
            </div>
            <button class="hero-book-btn" @click="scrollToBooking">立即预订</button>
          </div>
        </header>
        
        <!-- 粘性导航栏 -->
        <div class="sticky-info" :class="{ visible: isSticky }">
          <div class="sticky-content">
            <h3>{{ product.name }}</h3>
            <div class="sticky-rating">★ {{ product.rating }}</div>
            <button class="sticky-book-btn" @click="scrollToBooking">快速预订</button>
          </div>
        </div>
        
        <!-- 两栏内容区 -->
        <div class="content-grid">
          <!-- 左侧内容 -->
          <div class="left-content">
            <!-- 核心信息区（图标网格） -->
            <BaseCard padding="30px" class="info-card">
              <h2>核心信息</h2>
              <div class="core-info-grid">
                <div class="core-info-item">
                  <div class="core-info-icon">🕘</div>
                  <div class="core-info-content">
                    <h3>{{ coreInfo.timeLabel }}</h3>
                    <p>{{ coreInfo.timeValue }}</p>
                    <p class="core-info-note">{{ coreInfo.timeNote }}</p>
                  </div>
                </div>
                <div class="core-info-item">
                  <div class="core-info-icon">📍</div>
                  <div class="core-info-content">
                    <h3>地址</h3>
                    <p>{{ product.address || '暂无地址信息' }}</p>
                    <div class="core-info-actions">
                      <button class="action-small" @click="copyAddress">复制</button>
                      <button class="action-small" @click="openMap">打开地图</button>
                    </div>
                  </div>
                </div>
                <div class="core-info-item">
                  <div class="core-info-icon">{{ coreInfo.seasonIcon }}</div>
                  <div class="core-info-content">
                    <h3>{{ coreInfo.seasonLabel }}</h3>
                    <p>{{ coreInfo.seasonValue }}</p>
                    <p class="core-info-note">{{ coreInfo.seasonNote }}</p>
                  </div>
                </div>
                <div class="core-info-item">
                  <div class="core-info-icon">⏱️</div>
                  <div class="core-info-content">
                    <h3>{{ coreInfo.durationLabel }}</h3>
                    <p>{{ coreInfo.durationValue }}</p>
                    <button class="action-small" v-if="productType === 'attraction'">推荐路线</button>
                  </div>
                </div>
                <div class="core-info-item">
                  <div class="core-info-icon">🎫</div>
                  <div class="core-info-content">
                    <h3>{{ coreInfo.priceLabel }}</h3>
                    <p>{{ coreInfo.priceValue }}</p>
                    <p class="core-info-note">{{ coreInfo.priceNote }}</p>
                  </div>
                </div>
                <div class="core-info-item">
                  <div class="core-info-icon">📞</div>
                  <div class="core-info-content">
                    <h3>联系电话</h3>
                    <p>{{ product.phone || product.contactPhone || '暂无电话' }}</p>
                    <button class="action-small" v-if="product.phone || product.contactPhone" @click="callPhone">一键拨打</button>
                  </div>
                </div>
              </div>
            </BaseCard>
            
            <!-- 详细描述区 -->
            <BaseCard padding="30px" class="info-card">
              <h2>详细介绍</h2>
              <div class="description" v-html="sanitizedDescription"></div>
            </BaseCard>
            
            <!-- 实用信息区（可折叠手风琴） -->
            <BaseCard padding="30px" class="info-card">
              <h2>实用信息</h2>
              <div class="accordion">
                <div class="accordion-item" v-for="(info, index) in practicalInfoList" :key="index">
                  <button class="accordion-header" @click="toggleAccordion(info.title)">
                    <span>{{ info.title }}</span>
                    <span :class="['accordion-icon', { active: accordionOpen === info.title }]">+</span>
                  </button>
                  <div class="accordion-content" v-show="accordionOpen === info.title">
                    <p>{{ info.content }}</p>
                  </div>
                </div>
              </div>
            </BaseCard>
            
            <!-- 地图区 -->
            <BaseCard padding="30px" class="info-card">
              <h2>位置地图</h2>
              <div class="map-container">
                <!-- 高德地形地图（山岳类景点优先） -->
                <TerrainMap
                  v-if="isMountainAttraction && amapConfigured"
                  :center="[product.longitude, product.latitude]"
                  :zoom="12"
                  :pitch="60"
                  :showTerrain="true"
                  :showBuildings="false"
                  @mapReady="onTerrainMapReady"
                  @mapError="onTerrainMapError"
                />
                <!-- 地图显示 -->
                <div v-else class="map-placeholder">
                  <div v-if="product.latitude && product.longitude" class="map-wrapper">
                    <div class="map-iframe-container">
                      <iframe 
                        :src="amapEmbedUrl" 
                        frameborder="0" 
                        class="map-iframe"
                        allow="geolocation"
                      ></iframe>
                    </div>
                    <div class="map-info">
                      <p class="map-address">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" style="margin-right: 6px;">
                          <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z" stroke="#E60000" stroke-width="2" fill="none"/>
                          <circle cx="12" cy="9" r="2" fill="#E60000"/>
                        </svg>
                        {{ product.address || '暂无地址信息' }}
                      </p>
                      <p class="map-coords">
                        <span class="coord-item">
                          经度: {{ product.longitude }}
                        </span>
                        <span class="coord-item">
                          纬度: {{ product.latitude }}
                        </span>
                      </p>
                      <button class="open-map-btn" @click="openMap">打开高德地图导航</button>
                    </div>
                  </div>
                  <div v-else class="map-error">
                    <p>暂无位置信息</p>
                  </div>
                </div>
              </div>
            </BaseCard>
            
            <!-- 用户评价区 -->
            <BaseCard padding="30px" class="info-card">
              <h2>用户评价</h2>
              <div class="review-summary">
                <div class="review-rating">
                  <div class="rating-circle">
                    <span class="rating-number">{{ product.rating }}</span>
                    <span class="rating-total">/ 5.0</span>
                  </div>
                  <div class="rating-breakdown">
                    <div class="rating-item">
                      <span>位置</span>
                      <div class="rating-bar">
                        <div class="rating-fill" style="width: 98%"></div>
                      </div>
                      <span>4.9</span>
                    </div>
                    <div class="rating-item">
                      <span>服务</span>
                      <div class="rating-bar">
                        <div class="rating-fill" style="width: 96%"></div>
                      </div>
                      <span>4.8</span>
                    </div>
                    <div class="rating-item">
                      <span>设施</span>
                      <div class="rating-bar">
                        <div class="rating-fill" style="width: 94%"></div>
                      </div>
                      <span>4.7</span>
                    </div>
                    <div class="rating-item">
                      <span>性价比</span>
                      <div class="rating-bar">
                        <div class="rating-fill" style="width: 92%"></div>
                      </div>
                      <span>4.6</span>
                    </div>
                  </div>
                </div>
              </div>
              <div class="review-list">
                <div class="review-item" v-for="review in product.reviews" :key="review.id">
                  <div class="review-user">{{ review.user }}</div>
                  <div class="review-rating-star">★ {{ review.rating }}</div>
                  <div class="review-content">{{ review.content }}</div>
                  <div v-if="review.image" class="review-image">
                    <img :src="review.image" :alt="review.content">
                  </div>
                </div>
              </div>
              <button class="review-btn" @click="loadMoreReviews" :disabled="loadingMore || !hasMore">
                <span v-if="loadingMore">加载中...</span>
                <span v-else-if="!hasMore">没有更多评论</span>
                <span v-else>查看更多评价</span>
              </button>
            </BaseCard>
            
            <!-- 相关游记区 -->
            <BaseCard padding="30px" class="info-card">
              <h2>相关游记</h2>
              <div class="nearby-items-scroll">
                <div class="nearby-item" v-for="post in relatedPosts" :key="post.id">
                  <div class="post-card" @click="navigateToPost(post.id)">
                    <div class="post-image">
                      <img :src="post.cover_image" :alt="post.title">
                    </div>
                    <div class="post-content">
                      <h3>{{ post.title }}</h3>
                      <p class="post-summary">{{ post.summary }}</p>
                      <div class="post-meta">
                        <span class="post-author">by {{ post.author }}</span>
                        <span class="post-date">{{ post.created_at }}</span>
                      </div>
                      <div class="post-likes">❤️ {{ post.likes }}</div>
                    </div>
                  </div>
                </div>
                <div v-if="loadingPosts" class="loading-item">
                  <div class="loading-spinner"></div>
                  <p>加载中...</p>
                </div>
                <div v-if="!loadingPosts && relatedPosts.length === 0" class="empty-item">
                  <p>暂无相关游记</p>
                </div>
              </div>
            </BaseCard>
          </div>
          
          <!-- 右侧预订卡片 -->
          <div class="right-content">
            <BaseCard padding="30px" class="booking-card" ref="bookingCard">
              <h2>立即预订</h2>
              <div class="price-display">
                <span class="price">¥{{ product.price_start || product.price }}</span>
                <span class="unit">起/人</span>
              </div>
              
              <!-- 日期选择器 -->
              <div class="date-picker">
                <h3>选择日期</h3>
                <input type="date" class="date-input">
                <p class="date-note">周一闭馆</p>
              </div>
              
              <!-- 人数选择器 -->
              <div class="people-picker">
                <h3>选择人数</h3>
                <div class="people-item">
                  <span>成人</span>
                  <div class="people-controls">
                    <button class="control-btn" @click="decreaseAdults">-</button>
                    <span>{{ adults }}</span>
                    <button class="control-btn" @click="increaseAdults">+</button>
                  </div>
                </div>
                <div class="people-item">
                  <span>儿童</span>
                  <div class="people-controls">
                    <button class="control-btn" @click="decreaseChildren">-</button>
                    <span>{{ children }}</span>
                    <button class="control-btn" @click="increaseChildren">+</button>
                  </div>
                  <span class="people-note">1.2米以下免费</span>
                </div>
                <div class="people-item">
                  <span>老人</span>
                  <div class="people-controls">
                    <button class="control-btn" @click="decreaseSeniors">-</button>
                    <span>{{ seniors }}</span>
                    <button class="control-btn" @click="increaseSeniors">+</button>
                  </div>
                  <span class="people-note">60岁以上半价</span>
                </div>
              </div>
              
              <!-- 附加服务 -->
              <div class="additional-services">
                <h3>附加服务</h3>
                <div class="service-item">
                  <input type="checkbox" id="guide" v-model="services.guide">
                  <label for="guide">导游讲解器 (¥20/台)</label>
                </div>
                <div class="service-item">
                  <input type="checkbox" id="tickets" v-model="services.tickets">
                  <label for="tickets">珍宝馆+钟表馆联票 (+¥10)</label>
                </div>
                <div class="service-item">
                  <input type="checkbox" id="gift" v-model="services.gift">
                  <label for="gift">故宫文创礼包 (¥50)</label>
                </div>
              </div>
              
              <!-- 总价 -->
              <div class="total-price">
                <span>总价</span>
                <span class="total-amount">¥{{ totalPrice }}</span>
              </div>
              
              <!-- 游客信息 -->
              <div class="visitor-info">
                <h3>游客信息</h3>
                <div class="form-group">
                  <label>联系人姓名 *</label>
                  <input type="text" class="form-input" v-model="visitorInfo.name" placeholder="请输入姓名">
                </div>
                <div class="form-group">
                  <label>手机号 *</label>
                  <input type="tel" class="form-input" v-model="visitorInfo.phone" placeholder="请输入手机号">
                </div>
                <div class="form-group">
                  <label>证件类型</label>
                  <select class="form-select" v-model="visitorInfo.idType">
                    <option value="id">身份证</option>
                    <option value="passport">护照</option>
                  </select>
                </div>
                <div class="form-group">
                  <label>证件号码 *</label>
                  <input type="text" class="form-input" v-model="visitorInfo.idNumber" placeholder="请输入证件号码">
                </div>
              </div>
              
              <!-- 取消政策 -->
              <div class="cancellation-policy">
                <h3>取消政策</h3>
                <p>{{ product.cancellation_policy }}</p>
              </div>
              
              <button class="booking-btn" @click="bookNow">
                立即预订
              </button>
            </BaseCard>
          </div>
        </div>
        
        <!-- 周边推荐区 -->
        <div class="nearby-section">
          <h2>周边推荐</h2>
          
          <!-- 附近酒店 -->
          <div class="nearby-category">
            <div class="category-header">
              <h3>附近酒店</h3>
              <a href="#" class="view-more">查看更多</a>
            </div>
            <div class="nearby-items-scroll">
              <div class="nearby-item" v-for="hotel in nearbyHotels" :key="hotel.id">
                <ProductCard 
                  :product="{
                    id: hotel.id,
                    name: hotel.name,
                    product_type: 'hotel',
                    slug: hotel.slug,
                    cover_image: hotel.cover_image,
                    price_start: hotel.price_start,
                    tags: ['酒店', hotel.distance || '附近']
                  }"
                />
              </div>
              <div v-if="loadingNearby.hotels" class="loading-item">
                <div class="loading-spinner"></div>
                <p>加载中...</p>
              </div>
              <div v-if="!loadingNearby.hotels && nearbyHotels.length === 0" class="empty-item">
                <p>暂无附近酒店</p>
              </div>
            </div>
          </div>
          
          <!-- 周边美食 -->
          <div class="nearby-category">
            <div class="category-header">
              <h3>周边美食</h3>
              <a href="#" class="view-more">查看更多</a>
            </div>
            <div class="nearby-items-scroll">
              <div class="nearby-item" v-for="restaurant in nearbyRestaurants" :key="restaurant.id">
                <ProductCard 
                  :product="{
                    id: restaurant.id,
                    name: restaurant.name,
                    product_type: 'restaurant',
                    slug: restaurant.slug,
                    cover_image: restaurant.cover_image,
                    price_start: restaurant.price_start,
                    tags: ['美食', restaurant.distance || '附近']
                  }"
                />
              </div>
              <div v-if="loadingNearby.restaurants" class="loading-item">
                <div class="loading-spinner"></div>
                <p>加载中...</p>
              </div>
              <div v-if="!loadingNearby.restaurants && nearbyRestaurants.length === 0" class="empty-item">
                <p>暂无周边美食</p>
              </div>
            </div>
          </div>
          
          <!-- 相关线路 -->
          <div class="nearby-category">
            <div class="category-header">
              <h3>相关线路</h3>
              <a href="#" class="view-more">查看更多</a>
            </div>
            <div class="nearby-items-scroll">
              <div class="nearby-item" v-for="tour in relatedTours" :key="tour.id">
                <ProductCard 
                  :product="{
                    id: tour.id,
                    name: tour.name,
                    product_type: 'tour',
                    slug: tour.slug,
                    cover_image: tour.cover_image,
                    price_start: tour.price_start,
                    tags: ['线路', '推荐']
                  }"
                />
              </div>
              <div v-if="loadingNearby.tours" class="loading-item">
                <div class="loading-spinner"></div>
                <p>加载中...</p>
              </div>
              <div v-if="!loadingNearby.tours && relatedTours.length === 0" class="empty-item">
                <p>暂无相关线路</p>
              </div>
            </div>
          </div>
        </div>
        
        <!-- 底部推荐观看区域 -->
        <div class="recommended-section" v-if="recommendedAreas.length > 0">
          <h2>推荐观看区域</h2>
          <div class="recommended-items">
            <div class="recommended-item" v-for="(area, index) in recommendedAreas" :key="index">
              <div class="recommended-item-content">
                <h3>{{ area.name }}</h3>
                <div class="recommended-item-info">
                  <span>{{ area.description }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </template>
    </div>
  </div>
</template>

<script>
import FixedBackground from '../../components/FixedBackground.vue'
import BaseCard from '../../components/common/BaseCard.vue'
import ProductCard from '../../components/ProductCard.vue'
import TerrainMap from '../../components/map/TerrainMap.vue'
import AMAP_CONFIG from '../../config/amap'
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useOrderStore } from '../../stores/order'
import { useProductStore } from '../../stores/productStore'
import api from '../../services/api'
import DOMPurify from 'dompurify'

export default {
  name: 'ProductDetailView',
  components: {
    FixedBackground,
    BaseCard,
    ProductCard,
    TerrainMap
  },
setup() {
    const route = useRoute()
    const router = useRouter()
    const orderStore = useOrderStore()
    const productStore = useProductStore()
    
    // 轮播图当前幻灯片
    const currentSlide = ref(0)
    
    // 产品数据
    const product = ref({})
    const loading = ref(true)
    const error = ref(null)
    
    // 粘性信息栏
    const isSticky = ref(false)
    
    // 预订卡片引用
    const bookingCard = ref(null)
    
    // 手风琴状态
    const accordionOpen = ref('')
    
    // 相关游记数据
    const relatedPosts = ref([])
    const loadingPosts = ref(false)
    
    // 周边推荐数据
    const nearbyHotels = ref([])
    const nearbyRestaurants = ref([])
    const relatedTours = ref([])
    const loadingNearby = ref({
      hotels: false,
      restaurants: false,
      tours: false
    })
    
    // 人数选择
    const adults = ref(1)
    const children = ref(0)
    const seniors = ref(0)
    
    // 附加服务
    const services = ref({
      guide: false,
      tickets: false,
      gift: false
    })
    
    // 游客信息
    const visitorInfo = ref({
      name: '',
      phone: '',
      idType: 'id',
      idNumber: ''
    })
    
    // 轮播图切换
    const nextSlide = () => {
      if (product.value.images && product.value.images.length > 0) {
        currentSlide.value = (currentSlide.value + 1) % product.value.images.length
      }
    }
    
    const prevSlide = () => {
      if (product.value.images && product.value.images.length > 0) {
        currentSlide.value = (currentSlide.value - 1 + product.value.images.length) % product.value.images.length
      }
    }
    
    // 计算总价
    const totalPrice = computed(() => {
      const basePrice = product.value.price_start || 60
      const adultPrice = adults.value * basePrice
      const seniorPrice = seniors.value * (basePrice / 2) // 老人半价
      const servicePrice = (
        (services.value.guide ? 20 : 0) +
        (services.value.tickets ? 10 : 0) +
        (services.value.gift ? 50 : 0)
      )
      return adultPrice + seniorPrice + servicePrice
    })
    
    // 判断是否为山岳类景点
    const isMountainAttraction = computed(() => {
      const mountainKeywords = ['山', '峰', '岭', '岳', '黄山', '泰山', '华山', '衡山', '嵩山', '峨眉', '武夷', '张家界', '庐山', '长白山', '玉龙', '雪山']
      const name = product.value.name || ''
      const tags = product.value.tags || []
      return mountainKeywords.some(keyword => 
        name.includes(keyword) || tags.some(tag => tag.includes(keyword))
      )
    })
    
    // 高德地图是否已配置
    const amapConfigured = computed(() => {
      return AMAP_CONFIG.isConfigured()
    })
    
    // 地形地图事件处理
    const onTerrainMapReady = (mapInstance) => {
      console.log('地形地图加载完成')
    }
    
    const onTerrainMapError = (errorMsg) => {
      console.warn('地形地图加载失败，将使用静态图:', errorMsg)
    }
    
    // 净化后的产品描述
    const sanitizedDescription = computed(() => {
      if (!product.value.description) return ''
      return DOMPurify.sanitize(product.value.description)
    })
    
    // 获取产品类型
    const getProductType = () => {
      const path = route.path
      if (path.includes('/attraction/')) return 'attraction'
      if (path.includes('/hotel/')) return 'hotel'
      if (path.includes('/restaurant/')) return 'restaurant'
      if (path.includes('/tour/')) return 'tour'
      return product.value.product_type || 'attraction'
    }
    
    const productType = computed(() => getProductType())
    
    // 核心信息计算属性
    const coreInfo = computed(() => {
      const type = productType.value
      const p = product.value
      
      if (type === 'hotel') {
        return {
          timeLabel: '入住时间',
          timeValue: p.checkInTime || '14:00后入住，12:00前退房',
          timeNote: '提前入住需咨询',
          seasonLabel: '酒店星级',
          seasonIcon: '⭐',
          seasonValue: p.starRating || p.rating ? `${p.starRating || p.rating}星级` : '精品酒店',
          seasonNote: '设施完善',
          durationLabel: '房间数量',
          durationValue: p.roomCount || '多种房型可选',
          priceLabel: '房价范围',
          priceValue: p.minPrice ? `¥${p.minPrice} - ¥${p.maxPrice || p.minPrice}` : '价格面议',
          priceNote: '含早餐/免费取消'
        }
      } else if (type === 'restaurant' || type === 'food') {
        return {
          timeLabel: '营业时间',
          timeValue: p.businessHours || p.openingHours || '10:00 - 22:00',
          timeNote: '节假日可能调整',
          seasonLabel: '特色菜品',
          seasonIcon: '🍽️',
          seasonValue: p.specialDish || p.type || '本地特色美食',
          seasonNote: '招牌推荐',
          durationLabel: '用餐时长',
          durationValue: p.diningDuration || '约1-2小时',
          priceLabel: '人均消费',
          priceValue: p.avgPrice || p.price ? `¥${p.avgPrice || p.price}/人` : '价格实惠',
          priceNote: '丰俭由人'
        }
      } else {
        return {
          timeLabel: '开放时间',
          timeValue: p.openingHours || p.opening_hours || '08:00 - 18:00',
          timeNote: '节假日可能延长',
          seasonLabel: '最佳季节',
          seasonIcon: '🌸',
          seasonValue: p.bestSeason || p.best_season || getBestSeason(p.name, p.region),
          seasonNote: '最佳观赏期',
          durationLabel: '建议时长',
          durationValue: p.duration || p.suggestDuration || '2-4小时',
          priceLabel: '门票价格',
          priceValue: p.ticketPrice || p.ticket_price || (p.price ? `¥${p.price}` : '免费开放'),
          priceNote: '学生/老人优惠'
        }
      }
    })
    
    // 根据景点名称和地区获取最佳季节
    const getBestSeason = (name, region) => {
      if (!name) return '四季皆宜'
      if (name.includes('雪') || name.includes('冰')) return '冬季（12月-2月）'
      if (name.includes('花') || name.includes('樱')) return '春季（3月-5月）'
      if (name.includes('避暑') || name.includes('海滨')) return '夏季（6月-8月）'
      if (name.includes('红叶') || name.includes('枫')) return '秋季（9月-11月）'
      if (region && region.includes('三亚')) return '全年适宜'
      if (region && region.includes('哈尔滨')) return '冬季（12月-2月）'
      return '四季皆宜'
    }
    
    // 实用信息列表
    const practicalInfoList = computed(() => {
      const type = productType.value
      const p = product.value
      
      if (type === 'hotel') {
        return [
          { title: '入住须知', content: p.checkInNotice || '请携带有效身份证件办理入住，14:00后可办理入住，12:00前退房。' },
          { title: '设施服务', content: p.facilities || '免费WiFi、停车场、24小时前台、行李寄存、叫醒服务' },
          { title: '停车信息', content: p.parkingInfo || '酒店提供免费停车位，先到先得' },
          { title: '儿童政策', content: p.childPolicy || '儿童使用现有床位免费，加床需额外收费' }
        ]
      } else if (type === 'restaurant' || type === 'food') {
        return [
          { title: '停车信息', content: p.parkingInfo || '附近有公共停车场，建议提前了解' },
          { title: '订座服务', content: p.reservationInfo || '支持电话预约，高峰期建议提前订座' },
          { title: '招牌菜品', content: p.signatureDish || p.specialDish || '本店特色菜品，欢迎品尝' },
          { title: '支付方式', content: p.paymentMethod || '支持现金、微信、支付宝等多种支付方式' }
        ]
      } else {
        return [
          { title: '交通指南', content: p.trafficGuide || p.traffic_guide || getTrafficGuide(p.name, p.address) },
          { title: '注意事项', content: p.notice || getNotice(p.name, p.type) },
          { title: '无障碍设施', content: p.accessibility || '景区设有无障碍通道，具体可咨询景区服务台' },
          { title: '宠物政策', content: p.petPolicy || p.pet_policy || '请勿携带宠物入园，导盲犬除外' }
        ]
      }
    })
    
    // 根据景点名称获取交通指南
    const getTrafficGuide = (name, address) => {
      if (!name) return '建议乘坐公共交通前往，具体路线请查询地图导航'
      if (name.includes('故宫') || name.includes('天安门')) return '地铁1号线天安门东站A口出，步行约5分钟'
      if (name.includes('西湖')) return '地铁1号线龙翔桥站D口出，步行约10分钟可达西湖'
      if (name.includes('长城')) return '德胜门乘坐877路直达八达岭长城，约2小时'
      if (name.includes('迪士尼')) return '地铁11号线迪士尼站直达'
      return `地址：${address || '请使用地图导航前往'}`
    }
    
    // 根据景点类型获取注意事项
    const getNotice = (name, type) => {
      if (!name) return '请遵守景区规定，文明游览'
      if (name.includes('故宫') || name.includes('博物馆')) return '周一闭馆（法定节假日除外），请提前预约购票'
      if (name.includes('长城')) return '穿着舒适的运动鞋，注意防晒和补水'
      if (name.includes('山') || name.includes('峰')) return '注意天气变化，建议携带雨具和保暖衣物'
      if (type === '自然风光') return '保护自然环境，请勿乱扔垃圾'
      return '请遵守景区规定，文明游览'
    }
    
    const amapEmbedUrl = computed(() => {
      const lng = product.value.longitude
      const lat = product.value.latitude
      const name = encodeURIComponent(product.value.name || '')
      return `https://m.amap.com/navi/?dest=${lng},${lat}&destName=${name}&key=`
    })

    // 推荐观看区域
    const recommendedAreas = computed(() => {
      const p = product.value
      const name = p.name || ''
      
      if (productType.value !== 'attraction') return []
      
      if (name.includes('故宫')) {
        return [
          { name: '太和殿', description: '紫禁城最大的宫殿，皇帝举行大典的地方' },
          { name: '乾清宫', description: '明清皇帝的寝宫，历史底蕴深厚' },
          { name: '御花园', description: '皇家园林，四季景色各异' },
          { name: '珍宝馆', description: '收藏皇家珍宝，不容错过' }
        ]
      } else if (name.includes('西湖')) {
        return [
          { name: '断桥残雪', description: '西湖十景之一，白娘子传说发生地' },
          { name: '苏堤春晓', description: '漫步苏堤，欣赏湖光山色' },
          { name: '雷峰塔', description: '登塔远眺，俯瞰西湖全景' },
          { name: '三潭印月', description: '西湖标志性景观，需乘船游览' }
        ]
      } else if (name.includes('长城') || name.includes('八达岭')) {
        return [
          { name: '好汉坡', description: '登高望远，体验"不到长城非好汉"' },
          { name: '北八楼', description: '八达岭长城最高点，视野开阔' },
          { name: '烽火台', description: '古代军事防御设施，历史见证' }
        ]
      } else if (name.includes('黄山')) {
        return [
          { name: '迎客松', description: '黄山标志性景观，国宝级名松' },
          { name: '光明顶', description: '观日出云海的最佳地点' },
          { name: '西海大峡谷', description: '黄山最美峡谷，步步惊心' },
          { name: '飞来石', description: '奇石景观，电视剧《红楼梦》取景地' }
        ]
      } else if (name.includes('颐和园')) {
        return [
          { name: '佛香阁', description: '颐和园标志性建筑，登阁俯瞰全园' },
          { name: '长廊', description: '世界最长画廊，彩绘精美' },
          { name: '十七孔桥', description: '昆明湖上的标志性桥梁' },
          { name: '苏州街', description: '仿江南水乡的皇家商业街' }
        ]
      }
      
      return []
    })
    
    // 获取产品详情
    const fetchProductDetail = async () => {
      try {
        loading.value = true
        error.value = null
        const slug = route.params.slug
        
        // 从productStore获取产品数据
        const productData = await productStore.fetchProductBySlug(slug)
        if (productData) {
          product.value = productData
        }
        
        // 获取相关数据
        await fetchRelatedData(slug)
      } catch (err) {
        error.value = '获取产品详情失败'
        console.error('获取产品详情失败:', err)
      } finally {
        loading.value = false
      }
    }
    
    // 获取相关数据（游记和周边推荐）
    const fetchRelatedData = async (slug) => {
      try {
        // 获取相关游记
        await fetchRelatedPosts(slug)
        
        // 获取周边酒店
        await fetchNearbyHotels(slug)
        
        // 获取周边美食
        await fetchNearbyRestaurants(slug)
        
        // 获取相关线路
        await fetchRelatedTours(slug)
      } catch (err) {
        console.error('获取相关数据失败:', err)
      }
    }
    
    // 获取相关游记
    const fetchRelatedPosts = async (slug) => {
      try {
        loadingPosts.value = true
        const response = await api.get(`/attractions/${slug}/related-posts`)
        relatedPosts.value = response.data.data || []
      } catch (err) {
        console.error('获取相关游记失败:', err)
        relatedPosts.value = []
      } finally {
        loadingPosts.value = false
      }
    }
    
    // 获取附近酒店
    const fetchNearbyHotels = async (slug) => {
      try {
        loadingNearby.value.hotels = true
        const response = await api.get(`/attractions/${slug}/nearby`, {
          params: { type: 'hotel', limit: 6 }
        })
        nearbyHotels.value = response.data.data || []
        
        // 如果没有数据，添加默认的周边酒店
        if (nearbyHotels.value.length === 0) {
          if (slug === 'gugong-beijing' || slug === 'forbidden-city' || slug === 'product-1775572079-840-1') {
            // 故宫周边酒店
            nearbyHotels.value = [
              {
                id: 101,
                slug: 'beijing-forbidden-city-hotel',
                name: '北京故宫酒店',
                cover_image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Beijing%20hotel%20near%20Forbidden%20City&image_size=landscape_4_3',
                price_start: 480,
                distance: '距景点约1km'
              },
              {
                id: 102,
                slug: 'beijing-grand-hotel',
                name: '北京大酒店',
                cover_image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=luxury%20Beijing%20hotel&image_size=landscape_4_3',
                price_start: 680,
                distance: '距景点约2km'
              }
            ]
          } else if (slug === 'xihu-hangzhou' || slug === 'product-1775572079-273-5') {
            // 西湖周边酒店
            nearbyHotels.value = [
              {
                id: 103,
                slug: 'hangzhou-west-lake-hotel',
                name: '杭州西湖酒店',
                cover_image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Hangzhou%20hotel%20with%20West%20Lake%20view&image_size=landscape_4_3',
                price_start: 580,
                distance: '距景点约1km'
              },
              {
                id: 104,
                slug: 'hangzhou-grand-resort',
                name: '杭州度假村',
                cover_image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Hangzhou%20resort%20near%20West%20Lake&image_size=landscape_4_3',
                price_start: 780,
                distance: '距景点约2.5km'
              }
            ]
          } else if (slug === 'huangshan' || slug === 'product-1775572079-812-7') {
            // 黄山周边酒店
            nearbyHotels.value = [
              {
                id: 105,
                slug: 'huangshan-grand-hotel',
                name: '黄山大酒店',
                cover_image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Huangshan%20Mountain%20hotel%20traditional%20Chinese%20style&image_size=landscape_4_3',
                price_start: 380,
                distance: '距景点约2km'
              },
              {
                id: 106,
                slug: 'huangshan-mountain-resort',
                name: '黄山山脚下 resort',
                cover_image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Huangshan%20Mountain%20resort%20with%20mountain%20view&image_size=landscape_4_3',
                price_start: 580,
                distance: '距景点约3km'
              }
            ]
          } else if (slug === 'product-1775572079-64-2') {
            // 八达岭长城周边酒店
            nearbyHotels.value = [
              {
                id: 107,
                slug: 'great-wall-hotel',
                name: '长城酒店',
                cover_image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=hotel%20near%20Great%20Wall%20Badaling&image_size=landscape_4_3',
                price_start: 320,
                distance: '距景点约3km'
              },
              {
                id: 108,
                slug: 'badaling-resort',
                name: '八达岭度假村',
                cover_image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=resort%20near%20Great%20Wall&image_size=landscape_4_3',
                price_start: 480,
                distance: '距景点约4km'
              }
            ]
          } else if (slug === 'product-1775572079-801-3') {
            // 颐和园周边酒店
            nearbyHotels.value = [
              {
                id: 109,
                slug: 'summer-palace-hotel',
                name: '颐和园酒店',
                cover_image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=hotel%20near%20Summer%20Palace%20Beijing&image_size=landscape_4_3',
                price_start: 420,
                distance: '距景点约1.5km'
              },
              {
                id: 110,
                slug: 'beijing-lake-view-hotel',
                name: '北京湖景酒店',
                cover_image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Beijing%20hotel%20with%20lake%20view&image_size=landscape_4_3',
                price_start: 520,
                distance: '距景点约2km'
              }
            ]
          } else if (slug === 'product-1775572079-866-9') {
            // 上海迪士尼乐园周边酒店
            nearbyHotels.value = [
              {
                id: 111,
                slug: 'disneyland-hotel-shanghai',
                name: '上海迪士尼酒店',
                cover_image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Shanghai%20Disneyland%20hotel&image_size=landscape_4_3',
                price_start: 880,
                distance: '距景点约0.5km'
              },
              {
                id: 112,
                slug: 'shanghai-themed-resort',
                name: '上海主题度假村',
                cover_image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=themed%20resort%20near%20Shanghai%20Disneyland&image_size=landscape_4_3',
                price_start: 680,
                distance: '距景点约1km'
              }
            ]
          } else if (slug === 'product-1775572079-349-10') {
            // 秦始皇兵马俑周边酒店
            nearbyHotels.value = [
              {
                id: 113,
                slug: 'xian-terracotta-hotel',
                name: '西安兵马俑酒店',
                cover_image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Xian%20hotel%20near%20Terracotta%20Army&image_size=landscape_4_3',
                price_start: 380,
                distance: '距景点约2km'
              },
              {
                id: 114,
                slug: 'xian-historical-hotel',
                name: '西安历史酒店',
                cover_image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=historical%20hotel%20in%20Xian&image_size=landscape_4_3',
                price_start: 480,
                distance: '距景点约3km'
              }
            ]
          } else if (slug === 'product-1775572079-147-11') {
            // 三亚亚龙湾周边酒店
            nearbyHotels.value = [
              {
                id: 115,
                slug: 'sanya-beach-resort',
                name: '三亚海滩度假村',
                cover_image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Sanya%20beach%20resort%20with%20ocean%20view&image_size=landscape_4_3',
                price_start: 680,
                distance: '距景点约0.5km'
              },
              {
                id: 116,
                slug: 'yalong-bay-hotel',
                name: '亚龙湾酒店',
                cover_image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Yalong%20Bay%20hotel%20Sanya&image_size=landscape_4_3',
                price_start: 580,
                distance: '距景点约1km'
              }
            ]
          } else if (slug === 'product-1775572079-687-12') {
            // 成都大熊猫繁育研究基地周边酒店
            nearbyHotels.value = [
              {
                id: 117,
                slug: 'chengdu-panda-hotel',
                name: '成都熊猫酒店',
                cover_image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Chengdu%20hotel%20near%20panda%20base&image_size=landscape_4_3',
                price_start: 380,
                distance: '距景点约2km'
              },
              {
                id: 118,
                slug: 'chengdu-city-hotel',
                name: '成都市中心酒店',
                cover_image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Chengdu%20city%20center%20hotel&image_size=landscape_4_3',
                price_start: 480,
                distance: '距景点约10km'
              }
            ]
          } else if (slug === 'product-1775572079-995-13') {
            // 苏州园林周边酒店
            nearbyHotels.value = [
              {
                id: 119,
                slug: 'suzhou-garden-hotel',
                name: '苏州园林酒店',
                cover_image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Suzhou%20hotel%20with%20garden%20view&image_size=landscape_4_3',
                price_start: 480,
                distance: '距景点约1km'
              },
              {
                id: 120,
                slug: 'suzhou-water-town-hotel',
                name: '苏州水乡酒店',
                cover_image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Suzhou%20water%20town%20hotel&image_size=landscape_4_3',
                price_start: 580,
                distance: '距景点约2km'
              }
            ]
          } else if (slug === 'iguazu-falls') {
            // 伊瓜苏瀑布周边酒店
            nearbyHotels.value = [
              {
                id: 122,
                slug: 'iguazu-falls-luxury-resort',
                name: '伊瓜苏瀑布豪华度假酒店',
                cover_image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Iguazu%20Falls%20luxury%20resort&image_size=landscape_4_3',
                price_start: 1200,
                distance: '距景点约1km'
              },
              {
                id: 123,
                slug: 'iguazu-rainforest-eco-hotel',
                name: '伊瓜苏雨林生态酒店',
                cover_image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Iguazu%20rainforest%20eco%20hotel&image_size=landscape_4_3',
                price_start: 850,
                distance: '距景点约2km'
              },
              {
                id: 124,
                slug: 'iguazu-view-hotel',
                name: '伊瓜苏瀑布观景酒店',
                cover_image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Iguazu%20Falls%20view%20hotel&image_size=landscape_4_3',
                price_start: 980,
                distance: '距景点约1.5km'
              }
            ]
          } else {
            // 默认周边酒店
            nearbyHotels.value = [
              {
                id: 125,
                slug: 'local-hotel',
                name: '当地酒店',
                cover_image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=local%20hotel%20near%20attraction&image_size=landscape_4_3',
                price_start: 380,
                distance: '距景点约2km'
              }
            ]
          }
        }
      } catch (err) {
        console.error('获取附近酒店失败:', err)
        nearbyHotels.value = []
        
        // 错误时添加默认数据
        nearbyHotels.value = [
          {
            id: 122,
            slug: 'default-hotel',
            name: '附近酒店',
            cover_image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=default%20hotel%20near%20attraction&image_size=landscape_4_3',
            price_start: 380,
            distance: '距景点约2km'
          }
        ]
      } finally {
        loadingNearby.value.hotels = false
      }
    }
    
    // 获取周边美食
    const fetchNearbyRestaurants = async (slug) => {
      try {
        loadingNearby.value.restaurants = true
        const response = await api.get(`/attractions/${slug}/nearby`, {
          params: { type: 'restaurant', limit: 6 }
        })
        nearbyRestaurants.value = response.data.data || []
        
        // 如果没有数据，添加默认的周边美食
        if (nearbyRestaurants.value.length === 0) {
          if (slug === 'gugong-beijing' || slug === 'forbidden-city' || slug === 'product-1775572079-840-1') {
            // 故宫周边美食
            nearbyRestaurants.value = [
              {
                id: 201,
                slug: 'beijing-roast-duck',
                name: '北京烤鸭店',
                cover_image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Beijing%20roast%20duck%20restaurant&image_size=landscape_4_3',
                price_start: 120,
                distance: '距景点约1.5km'
              },
              {
                id: 202,
                slug: 'beijing-noodle-shop',
                name: '北京面馆',
                cover_image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Beijing%20noodle%20shop&image_size=landscape_4_3',
                price_start: 50,
                distance: '距景点约1km'
              }
            ]
          } else if (slug === 'xihu-hangzhou' || slug === 'product-1775572079-273-5') {
            // 西湖周边美食
            nearbyRestaurants.value = [
              {
                id: 203,
                slug: 'hangzhou-fish-restaurant',
                name: '杭州西湖醋鱼',
                cover_image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Hangzhou%20West%20Lake%20fish%20restaurant&image_size=landscape_4_3',
                price_start: 90,
                distance: '距景点约1km'
              },
              {
                id: 204,
                slug: 'hangzhou-dim-sum',
                name: '杭州点心店',
                cover_image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Hangzhou%20dim%20sum%20restaurant&image_size=landscape_4_3',
                price_start: 60,
                distance: '距景点约1.5km'
              }
            ]
          } else if (slug === 'huangshan' || slug === 'product-1775572079-812-7') {
            // 黄山周边美食
            nearbyRestaurants.value = [
              {
                id: 205,
                slug: 'huangshan-local-restaurant',
                name: '黄山特色餐厅',
                cover_image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Chinese%20local%20restaurant%20with%20mountain%20view&image_size=landscape_4_3',
                price_start: 80,
                distance: '距景点约1km'
              },
              {
                id: 206,
                slug: 'huangshan-noodle-shop',
                name: '黄山面馆',
                cover_image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=traditional%20Chinese%20noodle%20shop&image_size=landscape_4_3',
                price_start: 40,
                distance: '距景点约0.5km'
              }
            ]
          } else if (slug === 'product-1775572079-64-2') {
            // 八达岭长城周边美食
            nearbyRestaurants.value = [
              {
                id: 207,
                slug: 'great-wall-restaurant',
                name: '长城餐厅',
                cover_image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=restaurant%20near%20Great%20Wall%20Badaling&image_size=landscape_4_3',
                price_start: 70,
                distance: '距景点约2km'
              },
              {
                id: 208,
                slug: 'badaling-local-food',
                name: '八达岭当地美食',
                cover_image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=local%20Chinese%20food%20near%20Great%20Wall&image_size=landscape_4_3',
                price_start: 50,
                distance: '距景点约1.5km'
              }
            ]
          } else if (slug === 'product-1775572079-801-3') {
            // 颐和园周边美食
            nearbyRestaurants.value = [
              {
                id: 209,
                slug: 'summer-palace-restaurant',
                name: '颐和园餐厅',
                cover_image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=restaurant%20near%20Summer%20Palace%20Beijing&image_size=landscape_4_3',
                price_start: 80,
                distance: '距景点约1km'
              },
              {
                id: 210,
                slug: 'beijing-lake-view-cafe',
                name: '北京湖景咖啡馆',
                cover_image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Beijing%20cafe%20with%20lake%20view&image_size=landscape_4_3',
                price_start: 40,
                distance: '距景点约1.5km'
              }
            ]
          } else if (slug === 'product-1775572079-866-9') {
            // 上海迪士尼乐园周边美食
            nearbyRestaurants.value = [
              {
                id: 211,
                slug: 'disneyland-restaurant-shanghai',
                name: '上海迪士尼餐厅',
                cover_image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Shanghai%20Disneyland%20restaurant&image_size=landscape_4_3',
                price_start: 100,
                distance: '距景点约0.5km'
              },
              {
                id: 212,
                slug: 'shanghai-fast-food',
                name: '上海快餐',
                cover_image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Shanghai%20fast%20food%20near%20Disneyland&image_size=landscape_4_3',
                price_start: 60,
                distance: '距景点约1km'
              }
            ]
          } else if (slug === 'product-1775572079-349-10') {
            // 秦始皇兵马俑周边美食
            nearbyRestaurants.value = [
              {
                id: 213,
                slug: 'xian-noodle-restaurant',
                name: '西安面馆',
                cover_image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Xian%20noodle%20restaurant&image_size=landscape_4_3',
                price_start: 40,
                distance: '距景点约2km'
              },
              {
                id: 214,
                slug: 'xian-local-food',
                name: '西安当地美食',
                cover_image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Xian%20local%20food%20restaurant&image_size=landscape_4_3',
                price_start: 70,
                distance: '距景点约3km'
              }
            ]
          } else if (slug === 'product-1775572079-147-11') {
            // 三亚亚龙湾周边美食
            nearbyRestaurants.value = [
              {
                id: 215,
                slug: 'sanya-seafood-restaurant',
                name: '三亚海鲜餐厅',
                cover_image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Sanya%20seafood%20restaurant&image_size=landscape_4_3',
                price_start: 120,
                distance: '距景点约0.5km'
              },
              {
                id: 216,
                slug: 'sanya-beach-bar',
                name: '三亚海滩酒吧',
                cover_image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Sanya%20beach%20bar&image_size=landscape_4_3',
                price_start: 80,
                distance: '距景点约1km'
              }
            ]
          } else if (slug === 'product-1775572079-687-12') {
            // 成都大熊猫繁育研究基地周边美食
            nearbyRestaurants.value = [
              {
                id: 217,
                slug: 'chengdu-hotpot',
                name: '成都火锅',
                cover_image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Chengdu%20hotpot%20restaurant&image_size=landscape_4_3',
                price_start: 90,
                distance: '距景点约2km'
              },
              {
                id: 218,
                slug: 'chengdu-sichuan-food',
                name: '成都川菜馆',
                cover_image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Sichuan%20food%20restaurant%20in%20Chengdu&image_size=landscape_4_3',
                price_start: 70,
                distance: '距景点约3km'
              }
            ]
          } else if (slug === 'product-1775572079-995-13') {
            // 苏州园林周边美食
            nearbyRestaurants.value = [
              {
                id: 219,
                slug: 'suzhou-local-restaurant',
                name: '苏州当地餐厅',
                cover_image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Suzhou%20local%20restaurant&image_size=landscape_4_3',
                price_start: 80,
                distance: '距景点约1km'
              },
              {
                id: 220,
                slug: 'suzhou-dessert-shop',
                name: '苏州甜品店',
                cover_image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Suzhou%20dessert%20shop&image_size=landscape_4_3',
                price_start: 40,
                distance: '距景点约1.5km'
              }
            ]
          } else if (slug === 'iguazu-falls') {
            // 伊瓜苏瀑布周边美食
            nearbyRestaurants.value = [
              {
                id: 222,
                slug: 'iguazu-view-restaurant',
                name: '伊瓜苏瀑布观景餐厅',
                cover_image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Iguazu%20Falls%20view%20restaurant&image_size=landscape_4_3',
                price_start: 150,
                distance: '距景点约1km'
              },
              {
                id: 223,
                slug: 'argentine-steakhouse',
                name: '阿根廷烤肉餐厅',
                cover_image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Argentinian%20steak%20restaurant&image_size=landscape_4_3',
                price_start: 120,
                distance: '距景点约1.5km'
              },
              {
                id: 224,
                slug: 'rainforest-cuisine',
                name: '雨林风味餐厅',
                cover_image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Rainforest%20cuisine%20restaurant&image_size=landscape_4_3',
                price_start: 90,
                distance: '距景点约2km'
              }
            ]
          } else {
            // 默认周边美食
            nearbyRestaurants.value = [
              {
                id: 225,
                slug: 'local-restaurant',
                name: '当地餐厅',
                cover_image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=local%20restaurant%20near%20attraction&image_size=landscape_4_3',
                price_start: 70,
                distance: '距景点约2km'
              }
            ]
          }
        }
      } catch (err) {
        console.error('获取周边美食失败:', err)
        nearbyRestaurants.value = []
        
        // 错误时添加默认数据
        nearbyRestaurants.value = [
          {
            id: 222,
            slug: 'default-restaurant',
            name: '附近餐厅',
            cover_image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=default%20restaurant%20near%20attraction&image_size=landscape_4_3',
            price_start: 70,
            distance: '距景点约2km'
          }
        ]
      } finally {
        loadingNearby.value.restaurants = false
      }
    }
    
    // 获取相关线路
    const fetchRelatedTours = async (slug) => {
      try {
        loadingNearby.value.tours = true
        const response = await api.get(`/attractions/${slug}/related/tours`)
        relatedTours.value = response.data.data || []
        
        // 如果没有数据，添加默认的相关线路
        if (relatedTours.value.length === 0) {
          if (slug === 'gugong-beijing' || slug === 'forbidden-city' || slug === 'product-1775572079-840-1') {
            // 故宫相关线路
            relatedTours.value = [
              {
                id: 301,
                slug: 'beijing-classic-tour',
                name: '北京经典一日游',
                cover_image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Beijing%20classic%20tour&image_size=landscape_4_3',
                price_start: 398,
                rating: 4.8
              },
              {
                id: 302,
                slug: 'beijing-cultural-tour',
                name: '北京文化之旅',
                cover_image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Beijing%20cultural%20tour&image_size=landscape_4_3',
                price_start: 498,
                rating: 4.9
              }
            ]
          } else if (slug === 'xihu-hangzhou' || slug === 'product-1775572079-273-5') {
            // 西湖相关线路
            relatedTours.value = [
              {
                id: 303,
                slug: 'hangzhou-west-lake-tour',
                name: '杭州西湖一日游',
                cover_image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Hangzhou%20West%20Lake%20tour&image_size=landscape_4_3',
                price_start: 298,
                rating: 4.7
              },
              {
                id: 304,
                slug: 'hangzhou-water-town-tour',
                name: '杭州水乡之旅',
                cover_image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Hangzhou%20water%20town%20tour&image_size=landscape_4_3',
                price_start: 398,
                rating: 4.8
              }
            ]
          } else if (slug === 'huangshan' || slug === 'product-1775572079-812-7') {
            // 黄山相关线路
            relatedTours.value = [
              {
                id: 305,
                slug: 'huangshan-3-day-tour',
                name: '黄山三日游',
                cover_image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Huangshan%20Mountain%203%20day%20tour&image_size=landscape_4_3',
                price_start: 1280,
                rating: 4.9
              },
              {
                id: 306,
                slug: 'huangshan-hiking-tour',
                name: '黄山徒步之旅',
                cover_image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Huangshan%20Mountain%20hiking%20trail&image_size=landscape_4_3',
                price_start: 980,
                rating: 4.8
              }
            ]
          } else if (slug === 'product-1775572079-64-2') {
            // 八达岭长城相关线路
            relatedTours.value = [
              {
                id: 307,
                slug: 'great-wall-day-tour',
                name: '长城一日游',
                cover_image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Great%20Wall%20day%20tour&image_size=landscape_4_3',
                price_start: 398,
                rating: 4.8
              },
              {
                id: 308,
                slug: 'beijing-outskirts-tour',
                name: '北京周边游',
                cover_image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Beijing%20outskirts%20tour&image_size=landscape_4_3',
                price_start: 498,
                rating: 4.7
              }
            ]
          } else if (slug === 'product-1775572079-801-3') {
            // 颐和园相关线路
            relatedTours.value = [
              {
                id: 309,
                slug: 'beijing-royal-gardens-tour',
                name: '北京皇家园林之旅',
                cover_image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Beijing%20royal%20gardens%20tour&image_size=landscape_4_3',
                price_start: 398,
                rating: 4.7
              },
              {
                id: 310,
                slug: 'beijing-lake-tour',
                name: '北京湖泊之旅',
                cover_image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Beijing%20lake%20tour&image_size=landscape_4_3',
                price_start: 298,
                rating: 4.6
              }
            ]
          } else if (slug === 'product-1775572079-866-9') {
            // 上海迪士尼乐园相关线路
            relatedTours.value = [
              {
                id: 311,
                slug: 'shanghai-disneyland-tour',
                name: '上海迪士尼乐园一日游',
                cover_image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Shanghai%20Disneyland%20tour&image_size=landscape_4_3',
                price_start: 598,
                rating: 4.9
              },
              {
                id: 312,
                slug: 'shanghai-family-tour',
                name: '上海亲子游',
                cover_image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Shanghai%20family%20tour&image_size=landscape_4_3',
                price_start: 698,
                rating: 4.8
              }
            ]
          } else if (slug === 'product-1775572079-349-10') {
            // 秦始皇兵马俑相关线路
            relatedTours.value = [
              {
                id: 313,
                slug: 'xian-historical-tour',
                name: '西安历史之旅',
                cover_image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Xian%20historical%20tour&image_size=landscape_4_3',
                price_start: 498,
                rating: 4.8
              },
              {
                id: 314,
                slug: 'terracotta-army-tour',
                name: '兵马俑一日游',
                cover_image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Terracotta%20Army%20tour&image_size=landscape_4_3',
                price_start: 398,
                rating: 4.9
              }
            ]
          } else if (slug === 'product-1775572079-147-11') {
            // 三亚亚龙湾相关线路
            relatedTours.value = [
              {
                id: 315,
                slug: 'sanya-beach-tour',
                name: '三亚海滩之旅',
                cover_image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Sanya%20beach%20tour&image_size=landscape_4_3',
                price_start: 598,
                rating: 4.8
              },
              {
                id: 316,
                slug: 'hainan-island-tour',
                name: '海南岛环岛游',
                cover_image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Hainan%20island%20tour&image_size=landscape_4_3',
                price_start: 1298,
                rating: 4.9
              }
            ]
          } else if (slug === 'product-1775572079-687-12') {
            // 成都大熊猫繁育研究基地相关线路
            relatedTours.value = [
              {
                id: 317,
                slug: 'chengdu-panda-tour',
                name: '成都熊猫之旅',
                cover_image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Chengdu%20panda%20tour&image_size=landscape_4_3',
                price_start: 298,
                rating: 4.9
              },
              {
                id: 318,
                slug: 'sichuan-food-tour',
                name: '四川美食之旅',
                cover_image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Sichuan%20food%20tour&image_size=landscape_4_3',
                price_start: 398,
                rating: 4.8
              }
            ]
          } else if (slug === 'product-1775572079-995-13') {
            // 苏州园林相关线路
            relatedTours.value = [
              {
                id: 319,
                slug: 'suzhou-garden-tour',
                name: '苏州园林之旅',
                cover_image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Suzhou%20garden%20tour&image_size=landscape_4_3',
                price_start: 298,
                rating: 4.8
              },
              {
                id: 320,
                slug: 'jiangnan-water-town-tour',
                name: '江南水乡之旅',
                cover_image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Jiangnan%20water%20town%20tour&image_size=landscape_4_3',
                price_start: 498,
                rating: 4.9
              }
            ]
          } else if (slug === 'iguazu-falls') {
            // 伊瓜苏瀑布相关线路
            relatedTours.value = [
              {
                id: 322,
                slug: 'iguazu-argentina-tour',
                name: '伊瓜苏瀑布阿根廷侧一日游',
                cover_image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Iguazu%20Falls%20Argentina%20side%20tour&image_size=landscape_4_3',
                price_start: 480,
                rating: 4.9
              },
              {
                id: 323,
                slug: 'iguazu-cross-border-tour',
                name: '伊瓜苏瀑布跨国二日游',
                cover_image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Iguazu%20Falls%20cross%20border%20tour&image_size=landscape_4_3',
                price_start: 880,
                rating: 4.8
              }
            ]
          } else {
            // 默认相关线路
            relatedTours.value = [
              {
                id: 324,
                slug: 'local-attraction-tour',
                name: '当地景点之旅',
                cover_image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=local%20attraction%20tour&image_size=landscape_4_3',
                price_start: 398,
                rating: 4.7
              }
            ]
          }
        }
      } catch (err) {
        console.error('获取相关线路失败:', err)
        relatedTours.value = []
        
        // 错误时添加默认数据
        relatedTours.value = [
          {
            id: 322,
            slug: 'default-tour',
            name: '相关线路',
            cover_image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=default%20tour&image_size=landscape_4_3',
            price_start: 398,
            rating: 4.7
          }
        ]
      } finally {
        loadingNearby.value.tours = false
      }
    }
    
    // 导航到游记详情页
    const navigateToPost = (postId) => {
      router.push(`/post/${postId}`)
    }
    

    
    // 粘性信息栏
    const handleScroll = () => {
      isSticky.value = window.scrollY > 500
    }
    
    // 收藏
    const toggleFavorite = () => {
      product.value.favorite = !product.value.favorite
    }
    
    // 分享
    const shareProduct = () => {
      if (navigator.share) {
        navigator.share({
          title: product.value.name,
          text: product.value.description.substring(0, 100) + '...',
          url: window.location.href
        })
      } else {
        navigator.clipboard.writeText(window.location.href)
        alert('链接已复制到剪贴板')
      }
    }
    
    // 预订
    const bookNow = async () => {
      const token = localStorage.getItem('accessToken')
      if (!token) {
        alert('请先登录后再进行预订')
        localStorage.setItem('redirectAfterLogin', window.location.hash)
        router.push('/login')
        return
      }
      
      if (!visitorInfo.value.name) {
        alert('请输入联系人姓名')
        return
      }
      
      if (!visitorInfo.value.phone) {
        alert('请输入手机号')
        return
      }
      
      if (!visitorInfo.value.idNumber) {
        alert('请输入证件号码')
        return
      }

      const productType = getProductType()

      const orderData = {
        productId: product.value.id,
        productType: productType,
        productSlug: product.value.slug,
        num: adults.value + children.value + seniors.value,
        totalPrice: totalPrice.value,
        orderDate: new Date().toISOString().split('T')[0],
        contactName: visitorInfo.value.name,
        contactPhone: visitorInfo.value.phone.trim()
      }

      try {
        const result = await orderStore.createOrder(orderData)
        if (result) {
          alert('预订成功！')
        }
      } catch (error) {
        const message = error.response?.status === 401 
          ? '登录已过期，请重新登录' 
          : (error.userMessage || error.message || '预订失败，请稍后重试')
        alert(message)
      }
    }
    
    // 滚动到预订卡片
    const scrollToBooking = () => {
      if (bookingCard.value) {
        bookingCard.value.$el.scrollIntoView({ behavior: 'smooth' })
      }
    }
    
    // 手风琴切换
    const toggleAccordion = (section) => {
      accordionOpen.value = accordionOpen.value === section ? '' : section
    }
    
    // 人数增减
    const increaseAdults = () => {
      adults.value++
    }
    
    const decreaseAdults = () => {
      if (adults.value > 1) {
        adults.value--
      }
    }
    
    const increaseChildren = () => {
      children.value++
    }
    
    const decreaseChildren = () => {
      if (children.value > 0) {
        children.value--
      }
    }
    
    const increaseSeniors = () => {
      seniors.value++
    }
    
    const decreaseSeniors = () => {
      if (seniors.value > 0) {
        seniors.value--
      }
    }
    
    // 复制地址
    const copyAddress = () => {
      navigator.clipboard.writeText(product.value.address)
      alert('地址已复制到剪贴板')
    }
    
    // 打开地图
    const openMap = () => {
      const { latitude, longitude } = product.value
      if (latitude && longitude) {
        window.open(`https://www.google.com/maps?q=${latitude},${longitude}`, '_blank')
      }
    }
    
    // 一键拨打
    const callPhone = () => {
      window.location.href = `tel:${product.value.contact_phone}`
    }
    
    // 地图错误处理
    const handleMapError = () => {
      console.error('地图加载失败')
    }
    
    // 刷新地图
    const refreshMap = () => {
      // 重新加载地图
      fetchProductDetail()
    }
    
    // 评论分页状态
    const currentPage = ref(1)
    const pageSize = ref(5)
    const hasMore = ref(true)
    const loadingMore = ref(false)
    
    // 加载更多评论
    const loadMoreReviews = async () => {
      if (loadingMore.value || !hasMore.value) return
      
      loadingMore.value = true
      try {
        // 模拟加载更多评论
        setTimeout(() => {
          // 模拟没有更多评论
          hasMore.value = false
          loadingMore.value = false
        }, 1000)
      } catch (error) {
        console.error('加载评论失败:', error)
        loadingMore.value = false
      }
    }
    
    // 处理轮播图图片加载失败
    const handleImageError = (index) => {
      if (product.value.images && product.value.images[index]) {
        product.value.images[index] = 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=West%20Lake%20Hangzhou%20scenic%20view&image_size=landscape_16_9'
      }
    }
    
    // 处理缩略图加载失败
    const handleThumbnailError = (index) => {
      if (product.value.images && product.value.images[index]) {
        product.value.images[index] = 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=West%20Lake%20Hangzhou%20thumbnail&image_size=square'
      }
    }
    
    onMounted(() => {
      window.addEventListener('scroll', handleScroll)
      fetchProductDetail()
      setInterval(() => {
        if (product.value.images) {
          currentSlide.value = (currentSlide.value + 1) % product.value.images.length
        }
      }, 5000)
    })
    
    // 监听路由参数变化，当slug变化时重新获取数据
    watch(() => route.params.slug, (newSlug) => {
      if (newSlug) {
        // 重置产品数据
        product.value = {}
        // 重新获取数据
        fetchProductDetail()
      }
    })
    
    onUnmounted(() => {
      window.removeEventListener('scroll', handleScroll)
    })
    
    return {
      product,
      loading,
      error,
      currentSlide,
      isSticky,
      bookingCard,
      accordionOpen,
      adults,
      children,
      seniors,
      services,
      visitorInfo,
      currentPage,
      pageSize,
      hasMore,
      loadingMore,
      totalPrice,
      sanitizedDescription,
      productType,
      coreInfo,
      practicalInfoList,
      recommendedAreas,
      amapEmbedUrl,
      isMountainAttraction,
      amapConfigured,
      onTerrainMapReady,
      onTerrainMapError,
      relatedPosts,
      loadingPosts,
      nearbyHotels,
      nearbyRestaurants,
      relatedTours,
      loadingNearby,
      toggleFavorite,
      shareProduct,
      bookNow,
      scrollToBooking,
      toggleAccordion,
      increaseAdults,
      decreaseAdults,
      increaseChildren,
      decreaseChildren,
      increaseSeniors,
      decreaseSeniors,
      copyAddress,
      openMap,
      callPhone,
      loadMoreReviews,
      handleImageError,
      handleThumbnailError,
      handleMapError,
      refreshMap,
      nextSlide,
      prevSlide,
      navigateToPost,
      productStore
    }
  }
}
</script>

<style scoped>
.product-detail {
  min-height: 100vh;
  position: relative;
  overflow-x: hidden;
}

.product-detail-content {
  position: relative;
  z-index: 1;
  padding: 0 16px 40px;
  max-width: 1200px;
  margin: 0 auto;
}

.hero-section {
  position: relative;
  margin-bottom: 60px;
}

/* 视频背景 */
.hero-video {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: 1;
  overflow: hidden;
}

.hero-video video {
  width: 100%;
  height: 100%;
  object-fit: cover;
  opacity: 0.7;
}

.image-carousel {
  position: relative;
  width: 100%;
  height: 60vh;
  overflow: hidden;
  border-radius: 0 0 32px 32px;
  z-index: 2;
}

.carousel-container {
  display: flex;
  height: 100%;
  transition: transform 0.5s ease;
}

.carousel-slide {
  flex: 0 0 100%;
  height: 100%;
}

.carousel-slide img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.carousel-thumbnails {
  position: absolute;
  bottom: 20px;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  gap: 10px;
  z-index: 10;
}

.thumbnail {
  width: 80px;
  height: 60px;
  border-radius: 8px;
  overflow: hidden;
  cursor: pointer;
  border: 2px solid transparent;
  transition: all 0.3s ease;
}

.thumbnail:hover {
  border-color: #f59e0b;
  transform: translateY(-5px);
}

.thumbnail.active {
  border-color: #f59e0b;
  box-shadow: 0 0 20px rgba(245, 158, 11, 0.5);
}

.thumbnail img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

/* 轮播按钮样式 */
.carousel-btn {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  width: 60px;
  height: 60px;
  background: transparent;
  border: none;
  cursor: pointer;
  color: #E60000;
  transition: all 0.3s ease;
  z-index: 10;
  display: flex;
  align-items: center;
  justify-content: center;
}

.carousel-btn svg {
  width: 100%;
  height: 100%;
  transition: all 0.3s ease;
}

.carousel-btn.prev {
  left: 20px;
}

.carousel-btn.next {
  right: 20px;
}

/* 悬停效果 */
.carousel-btn:hover {
  transform: translateY(-50%) scale(1.05);
  color: #FF7A28;
}

.carousel-btn:hover svg circle:first-child {
  stroke-width: 2.5;
  stroke: #FF7A28;
}

.carousel-btn:hover svg circle:nth-child(2) {
  stroke-dasharray: 3 3;
  animation: rotate 3s linear infinite;
}

.carousel-btn:active {
  transform: translateY(-50%) scale(0.96);
}

/* 旋转动画 */
@keyframes rotate {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}

.hero-content {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  padding: 40px;
  background: linear-gradient(to top, rgba(30, 20, 15, 0.9), transparent);
  color: white;
  z-index: 5;
}

.product-title {
  font-size: 3rem;
  font-weight: 800;
  margin-bottom: 10px;
  text-shadow: 0 4px 8px rgba(0, 0, 0, 0.5);
  text-stroke: 1px rgba(0, 0, 0, 0.3);
  -webkit-text-stroke: 1px rgba(0, 0, 0, 0.3);
}

.product-rating {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 20px;
}

.rating {
  color: #f59e0b;
  font-weight: 600;
  font-size: 1.2rem;
}

.review-count {
  color: rgba(255, 255, 255, 0.7);
  font-size: 14px;
}

.product-actions {
  display: flex;
  gap: 15px;
  flex-wrap: wrap;
  margin-bottom: 20px;
}

.action-btn {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 20px;
  background: rgba(30, 20, 15, 0.75);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 200, 150, 0.25);
  border-radius: 12px;
  color: white;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
}

.action-btn:hover {
  background: linear-gradient(135deg, #f59e0b, #f97316);
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(245, 158, 11, 0.3);
}

.favorite-icon {
  transition: all 0.3s ease;
}

.favorite-icon.active {
  color: #ef4444;
  transform: scale(1.2);
}

.hero-book-btn {
  padding: 15px 30px;
  background: linear-gradient(135deg, #f59e0b, #f97316);
  border: none;
  border-radius: 12px;
  color: white;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 4px 12px rgba(245, 158, 11, 0.3);
}

.hero-book-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 16px rgba(245, 158, 11, 0.4);
}

.sticky-info {
  position: fixed;
  top: -100px;
  left: 0;
  right: 0;
  background: rgba(30, 20, 15, 0.9);
  backdrop-filter: blur(16px);
  border-bottom: 1px solid rgba(255, 200, 150, 0.25);
  padding: 20px;
  z-index: 100;
  transition: top 0.3s ease;
}

.sticky-info.visible {
  top: 0;
}

.sticky-content {
  display: flex;
  align-items: center;
  justify-content: space-between;
  max-width: 1400px;
  margin: 0 auto;
}

.sticky-content h3 {
  color: white;
  font-size: 18px;
  margin: 0;
}

.sticky-rating {
  color: #f59e0b;
  font-weight: 600;
}

.sticky-book-btn {
  padding: 10px 24px;
  background: linear-gradient(135deg, #f59e0b, #f97316);
  border: none;
  border-radius: 8px;
  color: white;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
}

.sticky-book-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(245, 158, 11, 0.3);
}

.content-grid {
  display: grid;
  grid-template-columns: 2fr 1fr;
  gap: 30px;
  margin-bottom: 60px;
}

.left-content {
  display: flex;
  flex-direction: column;
  gap: 30px;
}

.right-content {
  position: sticky;
  top: 120px;
  align-self: start;
}

.info-card {
  margin-bottom: 30px;
}

.info-card h2 {
  color: white;
  margin-bottom: 20px;
  font-size: 1.5rem;
}

/* 核心信息网格 */
.core-info-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 20px;
}

.core-info-item {
  display: flex;
  align-items: flex-start;
  gap: 15px;
  padding: 20px;
  background: rgba(30, 20, 15, 0.5);
  border-radius: 12px;
  border: 1px solid rgba(255, 200, 150, 0.2);
}

.core-info-icon {
  font-size: 24px;
  flex-shrink: 0;
}

.core-info-content {
  flex: 1;
}

.core-info-content h3 {
  font-size: 14px;
  font-weight: 600;
  color: #f59e0b;
  margin-bottom: 8px;
}

.core-info-content p {
  font-size: 14px;
  color: rgba(255, 255, 255, 0.8);
  margin: 0 0 10px 0;
}

.core-info-note {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.6);
}

.core-info-actions {
  display: flex;
  gap: 10px;
  margin-top: 10px;
}

.action-small {
  padding: 6px 12px;
  background: rgba(255, 102, 0, 0.2);
  border: 1px solid rgba(255, 102, 0, 0.4);
  border-radius: 6px;
  color: #ff6600;
  font-size: 12px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.action-small:hover {
  background: rgba(255, 102, 0, 0.4);
  transform: translateY(-1px);
}

/* 详细描述区 */
.description {
  color: #2c3e50;
  line-height: 1.6;
  margin-bottom: 30px;
  background: rgba(255, 255, 240, 0.8);
  padding: 20px;
  border-radius: 8px;
}

.description h3 {
  color: #1a1a1a;
  margin: 20px 0 10px 0;
  font-size: 1.2rem;
}

.description p {
  margin-bottom: 16px;
}

/* 媒体画廊 */
.media-gallery {
  margin-top: 30px;
  padding-top: 30px;
  border-top: 1px solid rgba(255, 200, 150, 0.2);
}

/* 手风琴 */
.accordion {
  margin-top: 20px;
}

.accordion-item {
  margin-bottom: 10px;
  border: 1px solid rgba(255, 200, 150, 0.2);
  border-radius: 8px;
  overflow: hidden;
}

.accordion-header {
  width: 100%;
  padding: 15px 20px;
  background: rgba(30, 20, 15, 0.5);
  color: white;
  border: none;
  text-align: left;
  cursor: pointer;
  display: flex;
  justify-content: space-between;
  align-items: center;
  transition: all 0.3s ease;
}

.accordion-header:hover {
  background: rgba(30, 20, 15, 0.7);
}

.accordion-icon {
  font-size: 18px;
  transition: transform 0.3s ease;
}

.accordion-icon.active {
  transform: rotate(45deg);
}

.accordion-content {
  padding: 0 20px 20px;
  background: rgba(30, 20, 15, 0.3);
  color: rgba(255, 255, 255, 0.8);
  line-height: 1.6;
}

.accordion-content p {
  margin: 15px 0 0 0;
}

/* 地图区 */
.map-container {
  margin-top: 20px;
}

.map-placeholder {
  position: relative;
  width: 100%;
  border-radius: 12px;
  overflow: hidden;
}

.map-iframe-container {
  width: 100%;
  height: 350px;
  border-radius: 12px;
  overflow: hidden;
}

.map-iframe {
  width: 100%;
  height: 100%;
  border: none;
}

.open-map-btn {
  margin-top: 10px;
  padding: 8px 20px;
  background: #E60000;
  color: white;
  border: none;
  border-radius: 20px;
  cursor: pointer;
  font-size: 14px;
}

.open-map-btn:hover {
  background: #cc0000;
}

.map-container {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
}

.map-visual {
  flex: 1;
  position: relative;
  background: linear-gradient(135deg, #e8f4f8 0%, #d4e8ed 50%, #c5dde4 100%);
  overflow: hidden;
}

.map-grid {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  padding: 20px;
}

.grid-line {
  width: 100%;
  height: 1px;
  background: rgba(100, 150, 180, 0.15);
}

.grid-line.vertical {
  position: absolute;
  width: 1px;
  height: 100%;
  top: 0;
  left: auto;
}

.map-grid .grid-line:nth-child(1) { left: 10%; }
.map-grid .grid-line:nth-child(2) { left: 20%; }
.map-grid .grid-line:nth-child(3) { left: 30%; }
.map-grid .grid-line:nth-child(4) { left: 40%; }
.map-grid .grid-line:nth-child(5) { left: 50%; }
.map-grid .grid-line:nth-child(6) { left: 60%; }
.map-grid .grid-line:nth-child(7) { left: 70%; }
.map-grid .grid-line:nth-child(8) { left: 80%; }
.map-grid .grid-line:nth-child(9) { left: 90%; }
.map-grid .grid-line:nth-child(10) { left: 95%; }

.location-marker {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -100%);
  z-index: 10;
}

.marker-pin {
  position: relative;
  z-index: 2;
  filter: drop-shadow(0 4px 8px rgba(230, 0, 0, 0.3));
  animation: markerBounce 2s ease-in-out infinite;
}

@keyframes markerBounce {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-8px); }
}

.marker-pulse {
  position: absolute;
  bottom: -10px;
  left: 50%;
  transform: translateX(-50%);
  width: 40px;
  height: 20px;
  background: radial-gradient(ellipse, rgba(230, 0, 0, 0.3) 0%, transparent 70%);
  animation: pulse 2s ease-in-out infinite;
}

@keyframes pulse {
  0%, 100% { transform: translateX(-50%) scale(1); opacity: 0.6; }
  50% { transform: translateX(-50%) scale(1.5); opacity: 0.2; }
}

.map-info {
  background: linear-gradient(135deg, #1a2a3a 0%, #0d1a26 100%);
  padding: 16px 20px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.map-address {
  display: flex;
  align-items: center;
  color: #ffffff;
  font-size: 14px;
  margin: 0;
}

.map-coords {
  display: flex;
  gap: 20px;
  color: rgba(255, 255, 255, 0.7);
  font-size: 12px;
  margin: 0;
}

.coord-item {
  display: flex;
  align-items: center;
  gap: 6px;
}

.map-placeholder img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.map-marker {
  position: absolute;
  width: 20px;
  height: 20px;
  background: #ff6600;
  border-radius: 50%;
  transform: translate(-50%, -50%);
  box-shadow: 0 0 10px rgba(255, 102, 0, 0.8);
  animation: pulse 2s infinite;
}

@keyframes pulse {
  0% {
    box-shadow: 0 0 0 0 rgba(255, 102, 0, 0.7);
  }
  70% {
    box-shadow: 0 0 0 10px rgba(255, 102, 0, 0);
  }
  100% {
    box-shadow: 0 0 0 0 rgba(255, 102, 0, 0);
  }
}

/* 用户评价区 */
.review-summary {
  margin-bottom: 30px;
}

.review-rating {
  display: flex;
  align-items: center;
  gap: 30px;
}

.rating-circle {
  width: 100px;
  height: 100px;
  border-radius: 50%;
  background: conic-gradient(#f59e0b 0deg, #f59e0b 356.4deg, rgba(255, 255, 255, 0.2) 356.4deg);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 24px;
  font-weight: 700;
}

.rating-total {
  font-size: 14px;
  font-weight: 400;
  color: rgba(255, 255, 255, 0.7);
}

.rating-breakdown {
  flex: 1;
}

.rating-item {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 10px;
}

.rating-item span {
  width: 60px;
  font-size: 14px;
  color: rgba(255, 255, 255, 0.8);
}

.rating-bar {
  flex: 1;
  height: 8px;
  background: rgba(255, 255, 255, 0.2);
  border-radius: 4px;
  overflow: hidden;
}

.rating-fill {
  height: 100%;
  background: linear-gradient(90deg, #f59e0b, #f97316);
  transition: width 0.5s ease;
}

.review-list {
  margin-bottom: 20px;
}

.review-item {
  padding: 20px;
  background: rgba(30, 20, 15, 0.5);
  border-radius: 12px;
  margin-bottom: 15px;
  border: 1px solid rgba(255, 200, 150, 0.2);
}

.review-user {
  font-weight: 600;
  color: #f59e0b;
  margin-bottom: 5px;
}

.review-rating-star {
  color: #f59e0b;
  margin-bottom: 10px;
}

.review-content {
  color: rgba(255, 255, 255, 0.8);
  line-height: 1.5;
  margin-bottom: 10px;
}

.review-image {
  width: 100%;
  max-height: 200px;
  border-radius: 8px;
  overflow: hidden;
}

.review-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.review-btn {
  width: 100%;
  padding: 12px;
  background: rgba(30, 20, 15, 0.5);
  border: 1px solid rgba(255, 200, 150, 0.2);
  border-radius: 8px;
  color: white;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.review-btn:hover {
  background: rgba(30, 20, 15, 0.7);
  border-color: #f59e0b;
}

/* 相关游记区 */
.posts-container {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 20px;
}

.post-card {
  background: rgba(30, 20, 15, 0.5);
  border: 1px solid rgba(255, 200, 150, 0.2);
  border-radius: 12px;
  overflow: hidden;
  transition: all 0.3s ease;
  cursor: pointer;
}

.post-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
  border-color: #ff6600;
}

.post-image {
  width: 100%;
  height: 160px;
  overflow: hidden;
}

.post-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.3s ease;
}

.post-card:hover .post-image img {
  transform: scale(1.05);
}

.post-content {
  padding: 15px;
}

.post-content h3 {
  color: white;
  margin-bottom: 10px;
  font-size: 16px;
  line-height: 1.4;
}

.post-summary {
  color: rgba(255, 255, 255, 0.7);
  font-size: 13px;
  line-height: 1.4;
  margin-bottom: 12px;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  text-overflow: ellipsis;
}

.post-meta {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
  font-size: 12px;
  color: rgba(255, 255, 255, 0.6);
}

.post-author {
  color: rgba(255, 255, 255, 0.6);
  font-size: 12px;
}

.post-date {
  color: rgba(255, 255, 255, 0.5);
  font-size: 12px;
}

.post-likes {
  color: #ef4444;
  font-size: 12px;
  font-weight: 600;
}

/* 分类标题 */
.category-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15px;
}

.view-more {
  color: #ff6600;
  font-size: 14px;
  text-decoration: none;
  transition: color 0.3s ease;
}

.view-more:hover {
  color: #ff3300;
  text-decoration: underline;
}

/* 加载状态 */
.loading-item {
  flex: 0 0 260px;
  padding: 40px 20px;
  background: rgba(30, 20, 15, 0.5);
  border: 1px solid rgba(255, 200, 150, 0.2);
  border-radius: 12px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 10px;
}

.loading-spinner {
  width: 30px;
  height: 30px;
  border: 2px solid rgba(255, 255, 255, 0.2);
  border-top: 2px solid #ff6600;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

/* 空状态 */
.empty-item {
  flex: 0 0 260px;
  padding: 40px 20px;
  background: rgba(30, 20, 15, 0.5);
  border: 1px solid rgba(255, 200, 150, 0.2);
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: rgba(255, 255, 255, 0.6);
  font-size: 14px;
}

/* 预订卡片 */
.booking-card {
  position: sticky;
  top: 120px;
  background: rgba(30, 20, 15, 0.8);
  backdrop-filter: blur(10px);
}

.booking-card h2 {
  color: white;
  margin-bottom: 20px;
  font-size: 1.5rem;
}

.price-display {
  display: flex;
  align-items: baseline;
  gap: 8px;
  margin-bottom: 30px;
}

.price-display .price {
  font-size: 2.5rem;
  font-weight: 700;
  color: #f59e0b;
}

.price-display .unit {
  color: rgba(255, 255, 255, 0.7);
  font-size: 14px;
}

/* 日期选择器 */
.date-picker {
  margin-bottom: 20px;
}

.date-picker h3 {
  color: white;
  margin-bottom: 10px;
  font-size: 14px;
  font-weight: 600;
}

.date-input {
  width: 100%;
  padding: 10px;
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 200, 150, 0.2);
  border-radius: 8px;
  color: white;
  font-size: 14px;
}

.date-input::-webkit-calendar-picker-indicator {
  filter: invert(1);
}

.date-note {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.6);
  margin-top: 5px;
}

/* 人数选择器 */
.people-picker {
  margin-bottom: 20px;
}

.people-picker h3 {
  color: white;
  margin-bottom: 10px;
  font-size: 14px;
  font-weight: 600;
}

.people-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 15px;
  padding: 10px;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 8px;
}

.people-controls {
  display: flex;
  align-items: center;
  gap: 15px;
}

.control-btn {
  width: 30px;
  height: 30px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 200, 150, 0.2);
  color: white;
  font-size: 16px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.3s ease;
}

.control-btn:hover {
  background: rgba(255, 102, 0, 0.2);
  border-color: #ff6600;
}

.people-note {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.6);
  margin-left: 10px;
}

/* 附加服务 */
.additional-services {
  margin-bottom: 20px;
}

.additional-services h3 {
  color: white;
  margin-bottom: 10px;
  font-size: 14px;
  font-weight: 600;
}

.service-item {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 10px;
  padding: 10px;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 8px;
}

.service-item input[type="checkbox"] {
  width: 16px;
  height: 16px;
  accent-color: #f59e0b;
}

.service-item label {
  color: rgba(255, 255, 255, 0.8);
  font-size: 14px;
  cursor: pointer;
  flex: 1;
}

/* 总价 */
.total-price {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  padding: 15px;
  background: rgba(255, 102, 0, 0.1);
  border-radius: 8px;
  border: 1px solid rgba(255, 102, 0, 0.2);
}

.total-price span {
  color: white;
  font-weight: 600;
}

.total-amount {
  font-size: 18px;
  color: #f59e0b;
}

/* 游客信息 */
.visitor-info {
  margin-bottom: 20px;
  padding: 15px;
  background: rgba(255, 255, 240, 0.1);
  border-radius: 8px;
  border: 1px solid rgba(255, 200, 150, 0.2);
}

.visitor-info h3 {
  color: white;
  margin-bottom: 15px;
  font-size: 14px;
  font-weight: 600;
}

.form-group {
  margin-bottom: 15px;
}

.form-group label {
  display: block;
  margin-bottom: 5px;
  color: rgba(255, 255, 255, 0.8);
  font-size: 14px;
}

.form-input,
.form-select {
  width: 100%;
  padding: 10px;
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 200, 150, 0.2);
  border-radius: 8px;
  color: white;
  font-size: 14px;
}

.form-input:focus,
.form-select:focus {
  outline: none;
  border-color: #f59e0b;
  box-shadow: 0 0 0 2px rgba(245, 158, 11, 0.2);
}

/* 取消政策 */
.cancellation-policy {
  margin-bottom: 20px;
}

.cancellation-policy h3 {
  color: white;
  margin-bottom: 10px;
  font-size: 14px;
  font-weight: 600;
}

.cancellation-policy p {
  color: rgba(255, 255, 255, 0.8);
  font-size: 14px;
  margin: 0;
}

.booking-btn {
  padding: 15px;
  background: linear-gradient(135deg, #f59e0b, #f97316);
  border: none;
  border-radius: 12px;
  color: white;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  width: 100%;
}

.booking-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(245, 158, 11, 0.3);
}

/* 周边推荐区 */
.nearby-section {
  margin-bottom: 60px;
}

.nearby-section h2 {
  color: white;
  margin-bottom: 30px;
  font-size: 1.5rem;
}

.nearby-category {
  margin-bottom: 40px;
}

.nearby-category h3 {
  color: #f59e0b;
  margin-bottom: 15px;
  font-size: 1.2rem;
}

.nearby-items-scroll {
  display: flex;
  gap: 20px;
  overflow-x: auto;
  padding-bottom: 10px;
  scrollbar-width: thin;
  scrollbar-color: #ff6600 rgba(255, 255, 255, 0.1);
}

.nearby-items-scroll::-webkit-scrollbar {
  height: 6px;
}

.nearby-items-scroll::-webkit-scrollbar-track {
  background: rgba(255, 255, 255, 0.1);
  border-radius: 3px;
}

.nearby-items-scroll::-webkit-scrollbar-thumb {
  background: #ff6600;
  border-radius: 3px;
}

.nearby-item {
  flex: 0 0 260px;
  transition: transform 0.3s ease;
}

.nearby-item:hover {
  transform: translateY(-5px);
}

/* 线条风格卡片 */
.nearby-item .product-card {
  border: 1.5px solid #ff6600;
  border-radius: 0;
  background: rgba(30, 20, 15, 0.5);
  backdrop-filter: blur(10px);
  padding: 0;
  transition: all 0.3s ease;
}

.nearby-item .product-card:hover {
  border-width: 2px;
  border-color: #ff3300;
  transform: translateY(-5px);
  box-shadow: 0 10px 30px rgba(255, 102, 0, 0.2);
}

.nearby-item .card-content {
  padding: 15px;
}

.nearby-item .card-title {
  color: white;
  font-size: 16px;
  margin-bottom: 10px;
}

.nearby-item .card-price {
  color: #ff6600;
  font-size: 18px;
  font-weight: 600;
  margin-bottom: 10px;
}

.nearby-item .card-tags {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.nearby-item .card-tag {
  border: 1px solid #ff6600;
  border-radius: 12px;
  padding: 4px 12px;
  font-size: 12px;
  color: #ff6600;
  background: transparent;
}

/* 底部推荐区 */
.recommended-section {
  margin-bottom: 60px;
}

.recommended-section h2 {
  color: white;
  margin-bottom: 30px;
  font-size: 1.5rem;
}

.recommended-items {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 20px;
}

.recommended-item {
  padding: 20px;
  background: rgba(30, 20, 15, 0.5);
  border-radius: 12px;
  border: 1px solid rgba(255, 200, 150, 0.2);
  transition: all 0.3s ease;
}

.recommended-item:hover {
  transform: translateY(-5px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
}

.recommended-item-content h3 {
  color: white;
  margin-bottom: 10px;
  font-size: 16px;
}

.recommended-item-info {
  display: flex;
  justify-content: space-between;
  color: rgba(255, 255, 255, 0.8);
  font-size: 14px;
}

@media (max-width: 1200px) {
  .content-grid {
    grid-template-columns: 1fr;
  }
  
  .right-content {
    position: static;
  }
  
  .core-info-grid {
    grid-template-columns: 1fr;
  }
  
  .review-rating {
    flex-direction: column;
    align-items: flex-start;
    gap: 20px;
  }
}

@media (max-width: 768px) {
  .hero-content {
    padding: 20px;
  }
  
  .product-title {
    font-size: 2rem;
  }
  
  .product-actions {
    flex-direction: column;
    align-items: stretch;
  }
  
  .action-btn {
    justify-content: center;
  }
  
  .sticky-content {
    flex-direction: column;
    gap: 10px;
    text-align: center;
  }
  
  .posts-container {
    grid-template-columns: 1fr;
  }
  
  .nearby-item {
    flex: 0 0 250px;
  }
  
  .recommended-items {
    grid-template-columns: 1fr;
  }
}

/* 加载状态 */
.loading-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 60vh;
  color: white;
  gap: 20px;
}

.loading-spinner {
  width: 60px;
  height: 60px;
  border: 4px solid rgba(255, 200, 150, 0.3);
  border-radius: 50%;
  border-top: 4px solid #f59e0b;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

/* 错误状态 */
.error-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 60vh;
  color: white;
  gap: 20px;
  text-align: center;
  padding: 0 20px;
}

.error-icon {
  font-size: 48px;
  margin-bottom: 10px;
}

.retry-btn {
  padding: 12px 24px;
  background: linear-gradient(135deg, #f59e0b, #f97316);
  border: none;
  border-radius: 8px;
  color: white;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
}

.retry-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(245, 158, 11, 0.3);
}

/* 实用信息网格 */
.info-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 20px;
  margin-top: 30px;
  padding-top: 30px;
  border-top: 1px solid rgba(255, 200, 150, 0.2);
}

.info-item h3 {
  font-size: 14px;
  font-weight: 600;
  color: #f59e0b;
  margin-bottom: 8px;
}

.info-item p {
  font-size: 14px;
  color: rgba(255, 255, 255, 0.8);
  margin: 0;
}
</style>