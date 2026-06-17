<template>
  <div class="home">
    <!-- 固定背景 -->
    <FixedBackground />
    
    <!-- 页面内容 -->
    <div class="home-content">
      <!-- 英雄区 -->
      <section class="hero-section">
        <div class="hero-content">
          <h1 class="hero-title" data-text="探索未被驯服的风景">探索未被驯服的风景</h1>
          <p class="hero-subtitle">定制你的梦想之旅 · 全球300+目的地</p>
          
          <!-- 巨型搜索栏 -->
          <div class="search-bar">
            <!-- 目的地输入框 -->
            <div class="search-field">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z"></path>
                <circle cx="12" cy="9" r="2"></circle>
              </svg>
              <input 
                type="text" 
                placeholder="想去哪里？"
              >
            </div>
            
            <!-- 日期选择器 -->
            <div class="search-field">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
                <line x1="16" y1="2" x2="16" y2="6"></line>
                <line x1="8" y1="2" x2="8" y2="6"></line>
                <line x1="3" y1="10" x2="21" y2="10"></line>
              </svg>
              <input type="text" placeholder="入住 → 退房">
            </div>
            
            <!-- 人数选择器 -->
            <div class="search-field">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
                <circle cx="9" cy="7" r="4"></circle>
                <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
                <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
              </svg>
              <input type="text" placeholder="2成人·1儿童">
            </div>
          </div>
          
          <!-- 线条风格搜索与随机按键 -->
          <div class="line-buttons">
            <!-- 搜索按键 -->
            <button class="line-button search-button" @click="handleSearch">
              <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="1.5">
                <!-- 外轮廓圆 -->
                <circle cx="32" cy="32" r="16" />
                <!-- 内圈装饰半圆虚线 -->
                <path d="M16 32 a16 16 0 0 0 32 0" stroke-dasharray="6 4" />
                <!-- 手柄 -->
                <path d="M40 40 l8 8" stroke-width="2" />
                <!-- 辅助线条（镜片反光） -->
                <line x1="24" y1="24" x2="32" y2="32" stroke-width="0.8" />
                <line x1="32" y1="24" x2="40" y2="32" stroke-width="0.8" />
              </svg>
            </button>
            
            <!-- 随机按键 -->
            <button class="line-button random-button" @click="handleRandomTravel">
              <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="1.5">
                <!-- 外圈装饰虚线圆环 -->
                <circle cx="32" cy="32" r="20" stroke-dasharray="6 4" />
                <!-- 顺时针箭头 -->
                <path d="M32 12 a20 20 0 0 1 0 40" stroke-dasharray="10 5" />
                <path d="M48 32 l-8 -8 l8 -8" />
                <!-- 逆时针箭头 -->
                <path d="M32 12 a20 20 0 0 0 0 40" stroke-dasharray="10 5" />
                <path d="M16 32 l8 -8 l-8 -8" />
                <!-- 中心圆点 -->
                <circle cx="32" cy="32" r="4" />
              </svg>
            </button>
          </div>
          
          <!-- 热门搜索标签 -->
          <div class="hot-search-tags">
            <span 
              v-for="tag in hotSearchTags" 
              :key="tag"
              class="hot-tag"
              @click="handleHotTagClick(tag)"
            >
              {{ tag }}
            </span>
          </div>
        </div>
        
        <!-- 动态线条背景 -->
        <DynamicLines />
      </section>
      
      <!-- 个性化推荐 -->
      <section class="section">
        <div class="section-header">
          <h2>为你推荐</h2>
          <button class="view-more" @click="refreshRecommendations" :disabled="recommendationsLoading">换一批</button>
        </div>
        <div v-if="recommendationsLoading" class="loading-container">
          <div class="loading-spinner"></div>
          <p>正在加载推荐...</p>
        </div>
        <div v-else class="card-container">
          <div 
            v-for="item in personalizedRecommendations" 
            :key="item.id"
            class="line-card"
            @click="goToDetail(item)"
          >
            <div class="card-image-container">
              <img :src="safeImage(item)" :alt="safeName(item)" class="card-image" @error="handleImageError">
              <!-- 价格标签 -->
              <div class="price-tag">
                ¥{{ safePrice(item) }}{{ safePrice(item) === 0 ? '免费' : '元起' }}
              </div>
              <!-- 专属图标 -->
              <div class="product-icon">
                <component :is="getProductIcon(item.product_type || item.type)" />
              </div>
            </div>
            <div class="card-content">
              <h3 class="card-title">{{ safeName(item) }}</h3>
              <div class="tags-container">
                <span class="tag">{{ item.type || '景点' }}</span>
                <span class="tag" v-if="item.hot">热门</span>
              </div>
              <div class="rating-container" :class="getRatingClass(item.rating)">
                <div class="star-rating animated-stars">
                  <span 
                    v-for="n in 5" 
                    :key="n" 
                    class="star-wrapper"
                    :class="{ 'high-rating-star': isHighRating(item.rating) }"
                    :style="{ animationDelay: (n - 1) * 0.1 + 's' }"
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" class="star-svg">
                      <defs>
                        <linearGradient 
                          v-if="isHighRating(item.rating)" 
                          :id="'rec-star-' + item.id + '-' + n"
                        >
                          <stop offset="0%" stop-color="#9333EA">
                            <animate attributeName="stop-color" values="#9333EA;#C026D3;#7C3AED;#9333EA" dur="2s" repeatCount="indefinite"/>
                          </stop>
                          <stop offset="50%" stop-color="#C026D3">
                            <animate attributeName="stop-color" values="#C026D3;#7C3AED;#9333EA;#C026D3" dur="2s" repeatCount="indefinite"/>
                          </stop>
                          <stop offset="100%" stop-color="#7C3AED">
                            <animate attributeName="stop-color" values="#7C3AED;#9333EA;#C026D3;#7C3AED" dur="2s" repeatCount="indefinite"/>
                          </stop>
                        </linearGradient>
                        <linearGradient 
                          v-else 
                          :id="'rec-star-' + item.id + '-' + n"
                        >
                          <stop offset="0%" stop-color="#E60000"/>
                          <stop 
                            :offset="getStarFillPercentage(item.rating, n) + '%'" 
                            :stop-color="getStarFillPercentage(item.rating, n) > 0 ? '#E60000' : '#ddd'"
                          />
                          <stop 
                            :offset="getStarFillPercentage(item.rating, n) + '%'" 
                            stop-color="#ddd"
                          />
                          <stop offset="100%" stop-color="#ddd"/>
                        </linearGradient>
                      </defs>
                      <path 
                        d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z" 
                        :fill="'url(#rec-star-' + item.id + '-' + n + ')'"
                        :stroke="isHighRating(item.rating) ? '#9333EA' : '#E60000'"
                        stroke-width="0.5"
                      />
                    </svg>
                  </span>
                </div>
                <span class="rating-text" :class="{ 'high-rating-text': isHighRating(item.rating) }">{{ item.rating || 4.5 }}</span>
                <span class="rating-count">({{ item.ratingCount || item.reviewCount || 0 }}条评价)</span>
              </div>
              <div class="location-container">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                  <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z" stroke="#E60000" stroke-width="1.5" fill="none"/>
                  <circle cx="12" cy="9" r="2" stroke="#E60000" stroke-width="1.5" fill="none"/>
                </svg>
                <span class="location-text">{{ item.city || '未知位置' }}</span>
              </div>
              <button class="btn-detail" @click.stop="goToDetail(item)">
                查看详情
              </button>
            </div>
          </div>
        </div>
      </section>
      
      <!-- 国内热门目的地推荐 -->
      <section class="section">
        <div class="section-header">
          <h2>国内热门目的地</h2>
          <button class="view-more" @click="router.push('/attractions?region=domestic')">查看全部</button>
        </div>
        <div class="card-container">
          <!-- 国内热门目的地 -->
          <div 
            v-for="item in domesticAttractions" 
            :key="item.slug"
            class="line-card"
            @click="goToDetail(item)"
          >
            <div class="card-image-container">
              <img :src="safeImage(item)" :alt="safeName(item)" class="card-image" @error="handleImageError">
              <!-- 价格标签 -->
              <div class="price-tag">
                ¥{{ safePrice(item) }}{{ safePrice(item) === 0 ? '免费' : '元起' }}
              </div>
              <!-- 专属图标 -->
              <div class="product-icon">
                <AttractionIcon />
              </div>
            </div>
            <div class="card-content">
              <h3 class="card-title">{{ safeName(item) }}</h3>
              <div class="tags-container">
                <span class="tag" :class="getRegionTagClass(item)">{{ getRegionLabel(item) }}</span>
                <span class="tag">景点</span>
                <span class="tag">热门</span>
              </div>
              <div class="rating-container" :class="getRatingClass(item.rating)">
                <div class="star-rating animated-stars">
                  <span 
                    v-for="n in 5" 
                    :key="n" 
                    class="star-wrapper"
                    :class="{ 'high-rating-star': isHighRating(item.rating) }"
                    :style="{ animationDelay: (n - 1) * 0.1 + 's' }"
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" class="star-svg">
                      <defs>
                        <linearGradient 
                          v-if="isHighRating(item.rating)" 
                          :id="'domestic-star-' + item.id + '-' + n"
                        >
                          <stop offset="0%" stop-color="#9333EA">
                            <animate attributeName="stop-color" values="#9333EA;#C026D3;#7C3AED;#9333EA" dur="2s" repeatCount="indefinite"/>
                          </stop>
                          <stop offset="50%" stop-color="#C026D3">
                            <animate attributeName="stop-color" values="#C026D3;#7C3AED;#9333EA;#C026D3" dur="2s" repeatCount="indefinite"/>
                          </stop>
                          <stop offset="100%" stop-color="#7C3AED">
                            <animate attributeName="stop-color" values="#7C3AED;#9333EA;#C026D3;#7C3AED" dur="2s" repeatCount="indefinite"/>
                          </stop>
                        </linearGradient>
                        <linearGradient 
                          v-else 
                          :id="'domestic-star-' + item.id + '-' + n"
                        >
                          <stop offset="0%" stop-color="#E60000"/>
                          <stop 
                            :offset="getStarFillPercentage(item.rating, n) + '%'" 
                            :stop-color="getStarFillPercentage(item.rating, n) > 0 ? '#E60000' : '#ddd'"
                          />
                          <stop 
                            :offset="getStarFillPercentage(item.rating, n) + '%'" 
                            stop-color="#ddd"
                          />
                          <stop offset="100%" stop-color="#ddd"/>
                        </linearGradient>
                      </defs>
                      <path 
                        d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z" 
                        :fill="'url(#domestic-star-' + item.id + '-' + n + ')'"
                        :stroke="isHighRating(item.rating) ? '#9333EA' : '#E60000'"
                        stroke-width="0.5"
                      />
                    </svg>
                  </span>
                </div>
                <span class="rating-text" :class="{ 'high-rating-text': isHighRating(item.rating) }">{{ item.rating || 4.5 }}</span>
                <span class="rating-count">({{ item.reviewCount || 0 }}条评价)</span>
              </div>
              <div class="location-container">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                  <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z" stroke="#E60000" stroke-width="1.5" fill="none"/>
                  <circle cx="12" cy="9" r="2" stroke="#E60000" stroke-width="1.5" fill="none"/>
                </svg>
                <span class="location-text">{{ item.city || '未知位置' }}</span>
              </div>
              <button class="btn-detail" @click.stop="goToDetail(item)">
                查看详情
              </button>
            </div>
          </div>
        </div>
      </section>
      
      <!-- 国外热门目的地推荐 -->
      <section class="section">
        <div class="section-header">
          <h2>🌏 国外热门目的地</h2>
          <button class="view-more" @click="router.push('/attractions?region=international')">查看全部</button>
        </div>
        <div class="card-container">
          <!-- 国外热门目的地 -->
          <div 
            v-for="item in internationalAttractions" 
            :key="item.slug"
            class="line-card"
            @click="goToDetail(item)"
          >
            <div class="card-image-container">
              <img :src="safeImage(item)" :alt="safeName(item)" class="card-image" @error="handleImageError">
              <div class="price-tag">
                ¥{{ safePrice(item) }}{{ safePrice(item) === 0 ? '免费' : '元起' }}
              </div>
              <div class="product-icon">
                <AttractionIcon />
              </div>
            </div>
            <div class="card-content">
              <h3 class="card-title">{{ safeName(item) }}</h3>
              <div class="tags-container">
                <span class="tag" :class="getRegionTagClass(item)">{{ getRegionLabel(item) }}</span>
                <span class="tag">景点</span>
                <span class="tag">热门</span>
              </div>
              <div class="rating-container" :class="getRatingClass(item.rating)">
                <div class="star-rating animated-stars">
                  <span 
                    v-for="n in 5" 
                    :key="n" 
                    class="star-wrapper"
                    :class="{ 'high-rating-star': isHighRating(item.rating) }"
                    :style="{ animationDelay: (n - 1) * 0.1 + 's' }"
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" class="star-svg">
                      <defs>
                        <linearGradient 
                          v-if="isHighRating(item.rating)" 
                          :id="'intl-star-' + item.id + '-' + n"
                        >
                          <stop offset="0%" stop-color="#9333EA">
                            <animate attributeName="stop-color" values="#9333EA;#C026D3;#7C3AED;#9333EA" dur="2s" repeatCount="indefinite"/>
                          </stop>
                          <stop offset="50%" stop-color="#C026D3">
                            <animate attributeName="stop-color" values="#C026D3;#7C3AED;#9333EA;#C026D3" dur="2s" repeatCount="indefinite"/>
                          </stop>
                          <stop offset="100%" stop-color="#7C3AED">
                            <animate attributeName="stop-color" values="#7C3AED;#9333EA;#C026D3;#7C3AED" dur="2s" repeatCount="indefinite"/>
                          </stop>
                        </linearGradient>
                        <linearGradient 
                          v-else 
                          :id="'intl-star-' + item.id + '-' + n"
                        >
                          <stop offset="0%" stop-color="#E60000"/>
                          <stop 
                            :offset="getStarFillPercentage(item.rating, n) + '%'" 
                            :stop-color="getStarFillPercentage(item.rating, n) > 0 ? '#E60000' : '#ddd'"
                          />
                          <stop 
                            :offset="getStarFillPercentage(item.rating, n) + '%'" 
                            stop-color="#ddd"
                          />
                          <stop offset="100%" stop-color="#ddd"/>
                        </linearGradient>
                      </defs>
                      <path 
                        d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z" 
                        :fill="'url(#intl-star-' + item.id + '-' + n + ')'"
                        :stroke="isHighRating(item.rating) ? '#9333EA' : '#E60000'"
                        stroke-width="0.5"
                      />
                    </svg>
                  </span>
                </div>
                <span class="rating-text" :class="{ 'high-rating-text': isHighRating(item.rating) }">{{ item.rating || 4.5 }}</span>
                <span class="rating-count">({{ item.reviewCount || 0 }}条评价)</span>
              </div>
              <div class="location-container">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                  <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z" stroke="#E60000" stroke-width="1.5" fill="none"/>
                  <circle cx="12" cy="9" r="2" stroke="#E60000" stroke-width="1.5" fill="none"/>
                </svg>
                <span class="location-text">{{ item.city || '未知位置' }}</span>
              </div>
              <button class="btn-detail" @click.stop="goToDetail(item)">
                查看详情
              </button>
            </div>
          </div>
        </div>
      </section>
      
      <!-- 季节景点推荐 -->
      <SeasonalRecommendations />
      
      <!-- 精选酒店推荐 -->
      <section class="section">
        <div class="section-header">
          <h2>精选酒店推荐</h2>
          <button class="view-more" @click="router.push('/hotels')">查看全部</button>
        </div>
        <div class="horizontal-scroll">
          <div 
            v-for="item in hotelRecommendations" 
            :key="item.id"
            class="line-card horizontal-card"
            @click="goToDetail(item)"
          >
            <div class="card-image-container">
              <img :src="safeImage(item)" :alt="safeName(item)" class="card-image" @error="handleImageError">
              <div class="price-tag">
                ¥{{ safePrice(item) }}元起
              </div>
              <div class="product-icon">
                <HotelIcon />
              </div>
            </div>
            <div class="card-content">
              <h3 class="card-title">{{ safeName(item) || '未知酒店' }}</h3>
              <div class="tags-container">
                <span class="tag">{{ item.type || '酒店' }}</span>
                <span class="tag" v-if="item.starLevel || item.star">{{ item.starLevel || item.star }}星级</span>
              </div>
              <div class="rating-container" :class="getRatingClass(item.rating)">
                <div class="star-rating animated-stars">
                  <span 
                    v-for="n in 5" 
                    :key="n" 
                    class="star-wrapper"
                    :class="{ 'high-rating-star': isHighRating(item.rating) }"
                    :style="{ animationDelay: (n - 1) * 0.1 + 's' }"
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" class="star-svg">
                      <defs>
                        <linearGradient 
                          v-if="isHighRating(item.rating)" 
                          :id="'hotel-star-' + item.id + '-' + n"
                        >
                          <stop offset="0%" stop-color="#9333EA">
                            <animate attributeName="stop-color" values="#9333EA;#C026D3;#7C3AED;#9333EA" dur="2s" repeatCount="indefinite"/>
                          </stop>
                          <stop offset="50%" stop-color="#C026D3">
                            <animate attributeName="stop-color" values="#C026D3;#7C3AED;#9333EA;#C026D3" dur="2s" repeatCount="indefinite"/>
                          </stop>
                          <stop offset="100%" stop-color="#7C3AED">
                            <animate attributeName="stop-color" values="#7C3AED;#9333EA;#C026D3;#7C3AED" dur="2s" repeatCount="indefinite"/>
                          </stop>
                        </linearGradient>
                        <linearGradient 
                          v-else 
                          :id="'hotel-star-' + item.id + '-' + n"
                        >
                          <stop offset="0%" stop-color="#E60000"/>
                          <stop 
                            :offset="getStarFillPercentage(item.rating, n) + '%'" 
                            :stop-color="getStarFillPercentage(item.rating, n) > 0 ? '#E60000' : '#ddd'"
                          />
                          <stop 
                            :offset="getStarFillPercentage(item.rating, n) + '%'" 
                            stop-color="#ddd"
                          />
                          <stop offset="100%" stop-color="#ddd"/>
                        </linearGradient>
                      </defs>
                      <path 
                        d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z" 
                        :fill="'url(#hotel-star-' + item.id + '-' + n + ')'"
                        :stroke="isHighRating(item.rating) ? '#9333EA' : '#E60000'"
                        stroke-width="0.5"
                      />
                    </svg>
                  </span>
                </div>
                <span class="rating-text" :class="{ 'high-rating-text': isHighRating(item.rating) }">{{ item.rating || 4.5 }}</span>
                <span class="rating-count">({{ item.reviewCount || item.review_count || 0 }}条评价)</span>
              </div>
              <div class="location-container">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                  <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z" stroke="#E60000" stroke-width="1.5" fill="none"/>
                  <circle cx="12" cy="9" r="2" stroke="#E60000" stroke-width="1.5" fill="none"/>
                </svg>
                <span class="location-text">{{ item.city || item.address || '未知位置' }}</span>
              </div>
              <button class="btn-detail" @click.stop="goToDetail(item)">
                查看详情
              </button>
            </div>
          </div>
        </div>
      </section>
      
      <!-- 口碑餐饮推荐 -->
      <section class="section">
        <div class="section-header">
          <h2>口碑餐饮推荐</h2>
          <button class="view-more" @click="router.push('/restaurants')">查看全部</button>
        </div>
        <div class="horizontal-scroll">
          <div 
            v-for="item in restaurantRecommendations" 
            :key="item.id"
            class="line-card horizontal-card"
            @click="goToDetail(item)"
          >
            <div class="card-image-container">
              <img :src="safeImage(item)" :alt="safeName(item)" class="card-image" @error="handleImageError">
              <div class="price-tag">
                ¥{{ safePrice(item) }}元起
              </div>
              <div class="product-icon">
                <RestaurantIcon />
              </div>
            </div>
            <div class="card-content">
              <h3 class="card-title">{{ safeName(item) || '未知餐厅' }}</h3>
              <div class="tags-container">
                <span class="tag">{{ item.type || '餐饮' }}</span>
                <span class="tag" v-if="item.cuisine">{{ item.cuisine }}</span>
              </div>
              <div class="rating-container" :class="getRatingClass(item.rating)">
                <div class="star-rating animated-stars">
                  <span 
                    v-for="n in 5" 
                    :key="n" 
                    class="star-wrapper"
                    :class="{ 'high-rating-star': isHighRating(item.rating) }"
                    :style="{ animationDelay: (n - 1) * 0.1 + 's' }"
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" class="star-svg">
                      <defs>
                        <linearGradient 
                          v-if="isHighRating(item.rating)" 
                          :id="'restaurant-star-' + item.id + '-' + n"
                        >
                          <stop offset="0%" stop-color="#9333EA">
                            <animate attributeName="stop-color" values="#9333EA;#C026D3;#7C3AED;#9333EA" dur="2s" repeatCount="indefinite"/>
                          </stop>
                          <stop offset="50%" stop-color="#C026D3">
                            <animate attributeName="stop-color" values="#C026D3;#7C3AED;#9333EA;#C026D3" dur="2s" repeatCount="indefinite"/>
                          </stop>
                          <stop offset="100%" stop-color="#7C3AED">
                            <animate attributeName="stop-color" values="#7C3AED;#9333EA;#C026D3;#7C3AED" dur="2s" repeatCount="indefinite"/>
                          </stop>
                        </linearGradient>
                        <linearGradient 
                          v-else 
                          :id="'restaurant-star-' + item.id + '-' + n"
                        >
                          <stop offset="0%" stop-color="#E60000"/>
                          <stop 
                            :offset="getStarFillPercentage(item.rating, n) + '%'" 
                            :stop-color="getStarFillPercentage(item.rating, n) > 0 ? '#E60000' : '#ddd'"
                          />
                          <stop 
                            :offset="getStarFillPercentage(item.rating, n) + '%'" 
                            stop-color="#ddd"
                          />
                          <stop offset="100%" stop-color="#ddd"/>
                        </linearGradient>
                      </defs>
                      <path 
                        d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z" 
                        :fill="'url(#restaurant-star-' + item.id + '-' + n + ')'"
                        :stroke="isHighRating(item.rating) ? '#9333EA' : '#E60000'"
                        stroke-width="0.5"
                      />
                    </svg>
                  </span>
                </div>
                <span class="rating-text" :class="{ 'high-rating-text': isHighRating(item.rating) }">{{ item.rating || 4.5 }}</span>
                <span class="rating-count">({{ item.reviewCount || item.review_count || 0 }}条评价)</span>
              </div>
              <div class="location-container">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                  <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z" stroke="#E60000" stroke-width="1.5" fill="none"/>
                  <circle cx="12" cy="9" r="2" stroke="#E60000" stroke-width="1.5" fill="none"/>
                </svg>
                <span class="location-text">{{ item.city || item.address || '未知位置' }}</span>
              </div>
              <button class="btn-detail" @click.stop="goToDetail(item)">
                查看详情
              </button>
            </div>
          </div>
        </div>
      </section>
      
      <!-- 限时灵感模块 -->
      <section class="section">
        <div class="inspiration-card" @click="goToDetail(currentInspiration)">
          <div class="inspiration-image">
            <transition name="inspiration-fade" mode="out-in">
              <img :src="currentInspiration.image" :alt="currentInspiration.name" :key="currentInspiration.id" @error="handleImageError">
            </transition>
            <div class="countdown-container">
              <h3>限时灵感</h3>
              <div class="countdown">
                <span class="countdown-item">{{ countdown.hours }}</span>
                <span class="countdown-separator">:</span>
                <span class="countdown-item">{{ countdown.minutes }}</span>
                <span class="countdown-separator">:</span>
                <span class="countdown-item">{{ countdown.seconds }}</span>
              </div>
              <p>距下次更换</p>
            </div>
          </div>
          <div class="inspiration-content">
            <transition name="inspiration-fade" mode="out-in">
              <div :key="currentInspiration.id">
                <h2>{{ currentInspiration.name }}</h2>
                <p>{{ currentInspiration.description }}</p>
                <button class="btn-detail">探索目的地</button>
              </div>
            </transition>
          </div>
        </div>
        <div class="inspiration-indicators">
          <button
            v-for="(item, index) in inspirationItems"
            :key="item.id"
            class="indicator-dot"
            :class="{ active: currentInspirationIndex === index }"
            @click="setInspirationIndex(index)"
          ></button>
        </div>
      </section>
      
      <!-- 中国旅游地图预览 -->
      <section class="section">
        <div class="section-header">
          <h2>中国旅游地图</h2>
          <button class="view-more" @click="router.push('/china-map')">探索全国景点</button>
        </div>
        <div class="map-preview-container" @click="router.push('/china-map')">
          <div class="map-preview-hint">
            <p>🗺️ 点击进入全屏交互体验</p>
            <p>查看全国景点分布 | 悬停查看详情</p>
          </div>
        </div>
      </section>
      
      <!-- 底部栏 -->
      <footer class="footer">
        <div class="footer-content">
          <div class="footer-column">
            <h3>关于我们</h3>
            <ul>
              <li><a href="#">公司简介</a></li>
              <li><a href="#">联系我们</a></li>
              <li><a href="#">加入我们</a></li>
              <li><a href="#">合作伙伴</a></li>
            </ul>
          </div>
          <div class="footer-column">
            <h3>帮助中心</h3>
            <ul>
              <li><a href="#">常见问题</a></li>
              <li><a href="#">预订指南</a></li>
              <li><a href="#">退款政策</a></li>
              <li><a href="#">客服中心</a></li>
            </ul>
          </div>
          <div class="footer-column">
            <h3>隐私政策</h3>
            <ul>
              <li><a href="#">隐私声明</a></li>
              <li><a href="#">用户协议</a></li>
              <li><a href="#">Cookie政策</a></li>
              <li><a href="#">数据安全</a></li>
            </ul>
          </div>
          <div class="footer-column">
            <h3>关注我们</h3>
            <div class="social-icons">
              <a href="#" class="social-icon"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"></path></svg></a>
              <a href="#" class="social-icon"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line></svg></a>
              <a href="#" class="social-icon"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M23 3a10.9 10.9 0 0 1-3.14 1.53 4.48 4.48 0 0 0-7.86 3v1A10.66 10.66 0 0 1 3 4s-4 9 5 13a11.64 11.64 0 0 1-7 2c9 5 20 0 20-11.5a4.5 4.5 0 0 0-.08-.83A7.72 7.72 0 0 0 23 3z"></path></svg></a>
              <a href="#" class="social-icon"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"></path><rect x="2" y="9" width="4" height="12"></rect><circle cx="4" cy="4" r="2"></circle></svg></a>
            </div>
            <p class="visit-count">今日访问人数: {{ visitCount }}</p>
          </div>
        </div>
        <div class="footer-bottom">
          <p>&copy; 2026 旅游行家. 保留所有权利.</p>
        </div>
      </footer>
    </div>
  </div>
</template>

<script>
import FixedBackground from '../../components/FixedBackground.vue'
import DynamicLines from '../../components/DynamicLines.vue'
import SeasonalRecommendations from '../../components/home/SeasonalRecommendations.vue'
import ForbiddenCityCard from '../../components/product/ForbiddenCityCard.vue'
import { ref, onMounted, onUnmounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useProductStore } from '../../stores/productStore'

// 产品专属图标组件
const AttractionIcon = {
  template: `
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#E60000" stroke-width="1.5">
      <path d="M3 18L9 6L15 18"></path>
      <path d="M9 6V18"></path>
      <rect x="12" y="12" width="6" height="6"></rect>
      <rect x="14" y="10" width="2" height="2"></rect>
    </svg>
  `
}

const HotelIcon = {
  template: `
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#E60000" stroke-width="1.5">
      <rect x="3" y="7" width="18" height="14"></rect>
      <line x1="7" y1="7" x2="7" y2="3"></line>
      <line x1="17" y1="7" x2="17" y2="3"></line>
      <path d="M7 13L17 13"></path>
      <path d="M7 17L17 17"></path>
    </svg>
  `
}

const RestaurantIcon = {
  template: `
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#E60000" stroke-width="1.5">
      <path d="M12 2L15 8L9 8L12 2Z"></path>
      <path d="M12 8L12 18"></path>
      <path d="M15 8L18 18"></path>
      <path d="M9 8L6 18"></path>
      <circle cx="12" cy="21" r="2"></circle>
    </svg>
  `
}

const RouteIcon = {
  template: `
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#E60000" stroke-width="1.5">
      <path d="M12 2L15 8L9 8L12 2Z"></path>
      <path d="M12 8L12 18"></path>
      <path d="M15 8L18 18"></path>
      <path d="M9 8L6 18"></path>
      <circle cx="12" cy="21" r="2"></circle>
    </svg>
  `
}

export default {
  name: 'HomeView',
  components: {
    FixedBackground,
    DynamicLines,
    SeasonalRecommendations,
    ForbiddenCityCard,
    AttractionIcon,
    HotelIcon,
    RestaurantIcon,
    RouteIcon
  },
  setup() {
    const router = useRouter()
    const productStore = useProductStore()
    
    const safeGet = (obj, path, defaultValue = '') => {
      if (!obj) return defaultValue;
      const keys = path.split('.');
      let result = obj;
      for (const key of keys) {
        if (result === null || result === undefined) return defaultValue;
        result = result[key];
      }
      return result ?? defaultValue;
    };
    
    const safePrice = (item) => {
      const price = safeGet(item, 'price', 0) || safeGet(item, 'priceStart', 0) || safeGet(item, 'price_start', 0);
      return parseFloat(price) || 0;
    };
    
    const safeRating = (item) => {
      const rating = safeGet(item, 'rating', 0);
      const parsed = parseFloat(rating);
      return isNaN(parsed) ? 0 : Math.max(0, Math.min(5, parsed));
    };
    
    const safeReviewCount = (item) => {
      const count = safeGet(item, 'reviewCount', 0) || safeGet(item, 'review_count', 0);
      const parsed = parseInt(count, 10);
      return isNaN(parsed) ? 0 : Math.max(0, parsed);
    };
    
    const safeImage = (item) => {
      return safeGet(item, 'image', '') || safeGet(item, 'coverImage', '') || safeGet(item, 'cover_image', '') || '/default-image.jpg';
    };
    
    const safeName = (item) => {
      return safeGet(item, 'name', '未知景点');
    };
    
    const safeTags = (item) => {
      const tags = safeGet(item, 'tags', []);
      if (!Array.isArray(tags)) return [];
      return tags.filter(tag => tag && typeof tag === 'string');
    };
    
    // 处理搜索点击
    const handleSearch = () => {
      // 滚动到搜索栏或提交搜索
      const searchBar = document.querySelector('.search-bar')
      if (searchBar) {
        searchBar.scrollIntoView({ behavior: 'smooth' })
        // 可以在这里添加搜索逻辑
      }
    }
    
    // 处理随机旅行点击
    const handleRandomTravel = () => {
      // 跳转到随机产品页面
      router.push('/random')
    }
    
    // 热门搜索标签
    const hotSearchTags = ref(['故宫', '长城', '西湖', '冰岛', '三亚'])
    
    // 热门标签映射到对应的景点slug
    const hotTagSlugMap = {
      '故宫': 'product-1775572079-840-1',
      '长城': 'product-1775572079-64-2',
      '西湖': 'xihu-hangzhou',
      '冰岛': null,
      '三亚': 'product-1775572079-147-11'
    }
    
    // 处理热门标签点击
    const handleHotTagClick = (tag) => {
      const slug = hotTagSlugMap[tag]
      if (slug) {
        router.push(`/attraction/${slug}`)
      } else {
        router.push({ path: '/search', query: { keyword: tag } })
      }
    }
    
    // 备用推荐数据
    const fallbackRecommendations = [
      {
        id: 1,
        name: '黄山风景区',
        type: '景点',
        product_type: 'attraction',
        slug: 'huangshan',
        image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Huangshan%20Yellow%20Mountain%20peaks%20with%20sea%20of%20clouds%20sunrise%20pine%20trees%20dramatic%20landscape%20China&image_size=landscape_4_3',
        rating: 4.9,
        reviewCount: 0,
        price: 230,
        hot: true,
        city: '黄山'
      },
      {
        id: 2,
        name: '故宫博物院',
        type: '景点',
        product_type: 'attraction',
        slug: 'forbidden-city',
        image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Forbidden%20City%20Beijing%20palace%20complex%20with%20traditional%20Chinese%20architecture&image_size=landscape_4_3',
        rating: 4.8,
        reviewCount: 0,
        price: 60,
        hot: true,
        city: '北京'
      },
      {
        id: 3,
        name: '三亚亚龙湾',
        type: '景点',
        product_type: 'attraction',
        slug: 'sanya',
        image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Sanya%20Yalong%20Bay%20tropical%20beach%20with%20palm%20trees%20and%20blue%20water&image_size=landscape_4_3',
        rating: 4.9,
        reviewCount: 0,
        price: 150,
        hot: true,
        city: '三亚'
      },
      {
        id: 4,
        name: '丽江古城',
        type: '景点',
        product_type: 'attraction',
        slug: 'lijiang',
        image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Lijiang%20ancient%20town%20with%20Jade%20Dragon%20Snow%20Mountain%20and%20Lugu%20Lake&image_size=landscape_4_3',
        rating: 4.7,
        reviewCount: 0,
        price: 80,
        hot: false,
        city: '丽江'
      }
    ]
    
    // 个性化推荐 - 使用推荐算法
    const personalizedRecommendations = ref(fallbackRecommendations)
    const recommendationsLoading = ref(false)
    
    const loadPersonalizedRecommendations = async () => {
      recommendationsLoading.value = true
      try {
        const recommendations = await productStore.fetchPersonalizedRecommendations(8)
        if (recommendations && recommendations.length > 0) {
          personalizedRecommendations.value = recommendations
        } else {
          personalizedRecommendations.value = fallbackRecommendations
        }
      } catch (error) {
        console.error('加载推荐数据失败:', error)
        personalizedRecommendations.value = fallbackRecommendations
      } finally {
        recommendationsLoading.value = false
      }
    }
    
    // 国内热门目的地推荐 - 从store中获取
    const domesticAttractions = computed(() => {
      return productStore.getDomesticAttractions
    })
    
    // 国外热门目的地推荐 - 从store中获取
    const internationalAttractions = computed(() => {
      return productStore.getInternationalAttractions
    })
    
    // 酒店推荐 - 从store中获取
    const hotelRecommendations = computed(() => {
      return productStore.getHotHotels
    })
    
    // 餐饮推荐 - 从store中获取
    const restaurantRecommendations = computed(() => {
      return productStore.getHotRestaurants
    })
    
    // 限时灵感
    const inspirationItems = ref([
      {
        id: 1,
        name: '冰岛极光之旅',
        type: '景点',
        product_type: 'attraction',
        slug: 'iceland-aurora',
        image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=iceland%20aurora%20northern%20lights%20landscape&image_size=landscape_16_9',
        description: '追寻极光的神秘魅力，探索冰岛的冰与火之歌',
        price: 8999
      },
      {
        id: 2,
        name: '马尔代夫碧海蓝天',
        type: '景点',
        product_type: 'attraction',
        slug: 'maldives',
        image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=maldives%20turquoise%20ocean%20overwater%20villa%20tropical%20paradise&image_size=landscape_16_9',
        description: '沉浸于印度洋的蔚蓝梦境，享受极致海岛度假体验',
        price: 12999
      },
      {
        id: 3,
        name: '瑞士阿尔卑斯雪山',
        type: '景点',
        product_type: 'attraction',
        slug: 'swiss-alps',
        image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=swiss%20alps%20snow%20mountain%20lake%20reflection%20scenic&image_size=landscape_16_9',
        description: '漫步欧洲之巅，感受阿尔卑斯的壮美与纯净',
        price: 15999
      },
      {
        id: 4,
        name: '日本京都红叶季',
        type: '景点',
        product_type: 'attraction',
        slug: 'kyoto-autumn',
        image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=kyoto%20japan%20autumn%20red%20maple%20temple%20traditional&image_size=landscape_16_9',
        description: '穿越千年古都，在红叶与古寺间邂逅日式美学',
        price: 6999
      }
    ])
    const currentInspirationIndex = ref(0)
    const currentInspiration = computed(() => inspirationItems.value[currentInspirationIndex.value])
    let inspirationInterval = null
    
    const setInspirationIndex = (index) => {
      currentInspirationIndex.value = index
      resetInspirationInterval()
    }
    
    const nextInspiration = () => {
      currentInspirationIndex.value = (currentInspirationIndex.value + 1) % inspirationItems.value.length
    }
    
    const resetInspirationInterval = () => {
      if (inspirationInterval) {
        clearInterval(inspirationInterval)
      }
      inspirationInterval = setInterval(nextInspiration, 5000)
    }
    
    // 倒计时
    const countdown = ref({
      hours: '23',
      minutes: '59',
      seconds: '59'
    })
    
    // 访问人数
    const visitCount = ref(12345)
    
    // 跳转到详情页
    const goToDetail = (product) => {
      const typeMap = {
        attraction: 'attraction',
        hotel: 'hotel',
        restaurant: 'restaurant',
        tour: 'tour'
      };
      const type = product.product_type || product.type;
      const slug = product.slug;
      if (type && slug) {
        const mappedType = typeMap[type] || 'attraction';
        router.push(`/${mappedType}/${slug}`);
      } else {
        console.error('产品缺少必要字段', product);
      }
    };

    const getRegionLabel = (item) => {
      const country = item.country || '';
      const region = item.region || '';
      if (region === 'domestic' || country === '中国' || country === '' || !country) {
        return '国内';
      }
      return '国外';
    };

    const getRegionTagClass = (item) => {
      const country = item.country || '';
      const region = item.region || '';
      if (region === 'domestic' || country === '中国' || country === '' || !country) {
        return 'tag-domestic';
      }
      return 'tag-international';
    };
    
    // 刷新推荐
    const refreshRecommendations = async () => {
      await loadPersonalizedRecommendations();
    };
    
    // 获取产品图标
    const getStarFillPercentage = (rating, starIndex) => {
      const ratingValue = rating || 4.5
      const starValue = starIndex
      const filledPercentage = Math.max(0, Math.min(100, (ratingValue - (starValue - 1)) * 100))
      return filledPercentage
    }
    
    const isHighRating = (rating) => {
      const ratingValue = rating || 0
      return ratingValue >= 4.9
    }
    
    const getRatingClass = (rating) => {
      return isHighRating(rating) ? 'high-rating' : 'normal-rating'
    }
    
    const getProductIcon = (type) => {
      switch (type) {
        case '景点':
        case 'attraction':
          return 'AttractionIcon';
        case '酒店':
        case 'hotel':
          return 'HotelIcon';
        case '餐饮':
        case 'restaurant':
          return 'RestaurantIcon';
        case '线路':
        case 'tour':
          return 'RouteIcon';
        default:
          return 'AttractionIcon';
      }
    };
    
    // 图片加载错误处理
    const handleImageError = (event) => {
      const img = event.target;
      const name = img.alt || '景点';
      img.src = `https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=${encodeURIComponent(name)}%20scenic%20landscape%20travel%20destination%20beautiful%20view&image_size=landscape_4_3`;
    };
    
    // 倒计时更新
    let countdownInterval;
    
    const updateCountdown = () => {
      // 简单模拟倒计时
      let seconds = parseInt(countdown.value.seconds);
      let minutes = parseInt(countdown.value.minutes);
      let hours = parseInt(countdown.value.hours);
      
      seconds--;
      if (seconds < 0) {
        seconds = 59;
        minutes--;
        if (minutes < 0) {
          minutes = 59;
          hours--;
          if (hours < 0) {
            hours = 23;
          }
        }
      }
      
      countdown.value = {
        hours: hours.toString().padStart(2, '0'),
        minutes: minutes.toString().padStart(2, '0'),
        seconds: seconds.toString().padStart(2, '0')
      };
    };
    
    // 更新伊瓜苏瀑布图片
    const updateIguazuFallsImage = () => {
      const iguazuSlug = 'product-1775572079-946-85';
      const newImageUrl = 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=detailed%20line%20drawing%20of%20Iguazu%20Falls%20waterfall%20with%20multiple%20waterfalls%2C%20rocks%2C%20and%20river%2C%20white%20background%2C%20no%20black%20border%2C%20highly%20detailed%20line%20art%2C%20similar%20style%20to%20Huangshan%20Mountain%20line%20drawing&image_size=landscape_4_3';
      
      // 更新productsMap中的产品
      productStore.updateProductImage(iguazuSlug, newImageUrl);
      
      // 同时更新hotAttractions数组中的伊瓜苏瀑布产品
      const attractions = productStore.getHotAttractions;
      const iguazuIndex = attractions.findIndex(item => item.slug === iguazuSlug);
      if (iguazuIndex !== -1) {
        attractions[iguazuIndex].cover_image = newImageUrl;
        attractions[iguazuIndex].image = newImageUrl;
      }
    };
    
    // 页面加载动画
    onMounted(async () => {
      document.body.classList.add('loaded');
      
      // 获取热门产品数据和个性化推荐
      await Promise.all([
        loadPersonalizedRecommendations(),
        productStore.fetchHotProducts('attraction', 6),
        productStore.fetchHotProducts('hotel', 6),
        productStore.fetchHotProducts('restaurant', 6),
        // 获取国内和国外热门景点
        productStore.fetchDomesticAttractions(6),
        productStore.fetchInternationalAttractions(6)
      ]);
      
      // 更新伊瓜苏瀑布图片
      updateIguazuFallsImage();
      
      // 启动倒计时
      countdownInterval = setInterval(updateCountdown, 1000);
      
      // 启动灵感轮播
      resetInspirationInterval();
      
      // 模拟访问人数增长
      setInterval(() => {
        visitCount.value += Math.floor(Math.random() * 10) + 1;
      }, 30000);
    })
    
    onUnmounted(() => {
      document.body.classList.remove('loaded');
      if (countdownInterval) {
        clearInterval(countdownInterval);
      }
      if (inspirationInterval) {
        clearInterval(inspirationInterval);
      }
    })
    
    return {
      hotSearchTags,
      handleHotTagClick,
      personalizedRecommendations,
      recommendationsLoading,
      domesticAttractions,
      internationalAttractions,
      hotelRecommendations,
      restaurantRecommendations,
      inspirationItems,
      currentInspiration,
      currentInspirationIndex,
      setInspirationIndex,
      countdown,
      visitCount,
      goToDetail,
      getRegionLabel,
      getRegionTagClass,
      refreshRecommendations,
      getProductIcon,
      getStarFillPercentage,
      isHighRating,
      getRatingClass,
      handleImageError,
      handleSearch,
      handleRandomTravel,
      router,
      productStore,
      safeGet,
      safePrice,
      safeRating,
      safeReviewCount,
      safeImage,
      safeName,
      safeTags
    }
  }
}
</script>

<style scoped>
.home {
  position: relative;
  height: auto;
  min-height: auto;
  overflow: hidden;
}

.home-content {
  position: relative;
  z-index: 2;
}

/* 英雄区 */
.hero-section {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 80vh;
  text-align: center;
  padding: 0 20px;
}

.hero-content {
  text-align: center;
  max-width: 1000px;
  z-index: 2;
  width: 100%;
}

/* 主标题（双重线条镂空） */
.hero-title {
  font-size: clamp(3rem, 8vw, 5rem);
  font-weight: 800;
  color: transparent;
  -webkit-text-stroke: 2px #E60000;
  text-stroke: 2px #E60000;
  position: relative;
  margin-bottom: 40px;
  animation: fadeInUp 0.6s, pulse 2s infinite;
  letter-spacing: -0.02em;
}

.hero-title::before {
  content: attr(data-text);
  position: absolute;
  left: 0;
  top: 0;
  width: 100%;
  height: 100%;
  -webkit-text-stroke: 1px #FF3333;
  text-stroke: 1px #FF3333;
  color: transparent;
  z-index: -1;
}

/* 副标题 */
.hero-subtitle {
  font-size: 1.2rem;
  color: #FF9999;
  margin-bottom: 40px;
  position: relative;
  padding-bottom: 15px;
  font-weight: 400;
}

.hero-subtitle::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 50%;
  transform: translateX(-50%);
  width: 80px;
  height: 2px;
  background: #E60000;
}

/* 双重线条装饰 */
.hero-title::after {
  content: '';
  position: absolute;
  bottom: -20px;
  left: 50%;
  transform: translateX(-50%);
  width: 200px;
  height: 1px;
  background: #E60000;
}

.hero-title::before {
  content: '';
  position: absolute;
  bottom: -20px;
  left: 50%;
  transform: translateX(-50%);
  width: 60px;
  height: 1px;
  background: #E60000;
  z-index: 1;
}

/* 巨型搜索栏 */
.search-bar {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  background: rgba(0,0,0,0.3);
  backdrop-filter: blur(12px);
  border: 1.5px solid #E60000;
  border-radius: 80px;
  padding: 8px;
  width: min(90%, 1000px);
  margin: 0 auto 2rem;
  transition: all 0.3s ease;
  position: relative;
}

/* 搜索栏装饰角线 */
.search-bar::before,
.search-bar::after {
  content: '';
  position: absolute;
  width: 16px;
  height: 16px;
  border: 1px solid #E60000;
}

.search-bar::before {
  top: 8px;
  left: 8px;
  border-right: none;
  border-bottom: none;
}

.search-bar::after {
  bottom: 8px;
  right: 8px;
  border-left: none;
  border-top: none;
}

.search-bar.focused {
  border-width: 2px;
  box-shadow: 0 0 20px rgba(230,0,0,0.3);
}

/* 搜索字段 */
.search-field {
  flex: 1;
  min-width: 200px;
  position: relative;
  display: flex;
  align-items: center;
  padding: 0 15px;
  border-bottom: 1px solid #E60000;
  transition: all 0.3s ease;
}

.search-field::after {
  content: '';
  position: absolute;
  bottom: -1px;
  left: 15px;
  right: 15px;
  height: 1px;
  background: repeating-linear-gradient(90deg, #E60000 0px, #E60000 4px, transparent 4px, transparent 8px);
}

.search-field:focus-within {
  border-bottom-width: 2px;
  border-bottom-color: #E60000;
}

.search-field:focus-within::after {
  display: none;
}

.search-field svg {
  color: #E60000;
  margin-right: 10px;
  flex-shrink: 0;
}

.search-field input {
  flex: 1;
  background: transparent;
  border: none;
  color: #fff;
  font-size: 1rem;
  padding: 12px 0;
  outline: none;
}

.search-field input::placeholder {
  color: rgba(255,255,255,0.7);
}

/* 搜索按钮 */
.search-btn {
  background: transparent;
  border: 1.5px solid #E60000;
  color: #E60000;
  padding: 12px 24px;
  border-radius: 40px;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 8px;
  transition: all 0.3s ease;
  font-weight: 500;
}

.search-btn:hover {
  border-width: 2px;
  background: rgba(230,0,0,0.1);
  transform: translateY(-2px);
}

/* 随机旅行按钮 */
.random-btn {
  background: transparent;
  border: 1.5px solid #E60000;
  color: #E60000;
  width: 48px;
  height: 48px;
  border-radius: 50%;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.3s ease;
}

.random-btn:hover {
  border-width: 2px;
  transform: rotate(360deg) scale(1.1);
  background: rgba(230,0,0,0.1);
}

/* 热门搜索标签 */
.hot-search-tags {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 8px;
  margin-top: 20px;
  overflow-x: auto;
  padding-bottom: 10px;
}

.hot-tag {
  display: inline-block;
  border: 1.5px solid #E60000;
  border-radius: 40px;
  padding: 6px 20px;
  color: #FF6666;
  cursor: pointer;
  transition: all 0.2s ease;
  font-size: 0.9rem;
  white-space: nowrap;
}

.hot-tag:hover {
  border-width: 2px;
  background: rgba(230,0,0,0.1);
  transform: scale(1.05);
}

/* 线条风格搜索与随机按键 */
.line-buttons {
  display: flex;
  justify-content: center;
  gap: 30px;
  margin-top: 32px;
}

.line-button {
  width: 80px;
  height: 80px;
  background: rgba(255, 255, 255, 0.1);
  border: 2px solid #E60000;
  border-radius: 50%;
  cursor: pointer;
  color: #E60000;
  transition: all 0.3s ease;
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 2px 8px rgba(230, 0, 0, 0.15);
}

.line-button svg {
  width: 48px;
  height: 48px;
  transition: all 0.3s ease;
}

/* 搜索按键悬停效果 */
.search-button:hover {
  transform: scale(1.05);
}

.search-button:hover svg circle:first-child {
  stroke-width: 2.5;
  stroke: #FF7A28;
}

.search-button:hover svg path:nth-child(2) {
  stroke-dasharray: 3 3;
  animation: rotate 3s linear infinite;
}

.search-button:hover svg path:nth-child(3) {
  transform: translate(2px, 2px);
}

/* 随机按键悬停效果 */
.random-button:hover {
  transform: scale(1.05);
}

.random-button:hover svg {
  animation: rotate 4s linear infinite;
}

.random-button:hover svg circle:last-child {
  animation: pulse-scale 1.5s ease-in-out infinite;
}

/* 点击效果 */
.line-button:active {
  transform: scale(0.95);
}

/* 动画效果 */
@keyframes fadeInUp {
  from {
    opacity: 0;
    transform: translateY(30px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes pulse {
  0%, 100% {
    filter: brightness(1);
  }
  50% {
    filter: brightness(1.1);
  }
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

/* 脉冲缩放动画 */
@keyframes pulse-scale {
  0% {
    transform: scale(1);
  }
  50% {
    transform: scale(1.2);
  }
  100% {
    transform: scale(1);
  }
}

/* 移动端适配 */
@media (max-width: 768px) {
  .line-button {
    width: 48px;
    height: 48px;
  }
  
  .line-button svg {
    width: 36px;
    height: 36px;
  }
  
  .line-buttons {
    gap: 16px;
    margin-top: 24px;
  }
}

/* 首次访问引导闪烁效果 */
@keyframes blink {
  0%, 100% {
    opacity: 1;
  }
  50% {
    opacity: 0.5;
  }
}

.line-button {
  animation: blink 1s ease-in-out 2;
  animation-delay: 1s;
}

/* 通用区块样式 */
.section {
  padding: 60px 20px;
  background: transparent;
  margin: 40px 0 0 0;
  position: relative;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 30px;
  max-width: 1200px;
  margin-left: auto;
  margin-right: auto;
}

.section-header h2 {
  font-size: 2rem;
  color: #333333;
  font-weight: 600;
  position: relative;
}

.section-header h2::after {
  content: '';
  position: absolute;
  bottom: -10px;
  left: 0;
  width: 60px;
  height: 2px;
  background: #E60000;
}

.view-more {
  background: transparent;
  border: 1px solid #E60000;
  color: #E60000;
  padding: 8px 20px;
  border-radius: 20px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.view-more:hover {
  background: #E60000;
  color: white;
  transform: translateY(-2px);
}

/* 卡片矩阵布局 */
.card-container {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 24px;
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px 0;
}

/* 线条风格卡片 */
.line-card {
  width: 100%;
  background: transparent;
  border: 1.5px solid #E60000;
  border-radius: 12px;
  padding: 16px;
  transition: all 0.3s ease;
  display: flex;
  flex-direction: column;
  height: 100%;
  position: relative;
  overflow: hidden;
}

.loading-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 60px 0;
  width: 100%;
}

.loading-spinner {
  width: 50px;
  height: 50px;
  border: 3px solid rgba(230, 0, 0, 0.3);
  border-top-color: #E60000;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.loading-container p {
  margin-top: 16px;
  color: rgba(255, 255, 255, 0.7);
  font-size: 14px;
}

/* 卡片装饰背景 */
.line-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: url("data:image/svg+xml,%3Csvg width='100' height='100' viewBox='0 0 100 100' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M11 18c3.866 0 7-3.134 7-7s-3.134-7-7-7-7 3.134-7 7 3.134 7 7 7zm48 25c3.866 0 7-3.134 7-7s-3.134-7-7-7-7 3.134-7 7 3.134 7 7 7zm-43-7c1.657 0 3-1.343 3-3s-1.343-3-3-3-3 1.343-3 3 1.343 3 3 3zm63 31c1.657 0 3-1.343 3-3s-1.343-3-3-3-3 1.343-3 3 1.343 3 3 3zM34 90c1.657 0 3-1.343 3-3s-1.343-3-3-3-3 1.343-3 3 1.343 3 3 3zm56-76c1.657 0 3-1.343 3-3s-1.343-3-3-3-3 1.343-3 3 1.343 3 3 3zM12 86c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm28-65c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm23-11c2.76 0 5-2.24 5-5s-2.24-5-5-5-5 2.24-5 5 2.24 5 5 5zm-6 60c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm29 22c2.76 0 5-2.24 5-5s-2.24-5-5-5-5 2.24-5 5 2.24 5 5 5zM32 63c2.76 0 5-2.24 5-5s-2.24-5-5-5-5 2.24-5 5 2.24 5 5 5zm57-13c2.76 0 5-2.24 5-5s-2.24-5-5-5-5 2.24-5 5 2.24 5 5 5zm-9-21c1.105 0 2-.895 2-2s-.895-2-2-2-2 .895-2 2 .895 2 2 2zM60 91c1.105 0 2-.895 2-2s-.895-2-2-2-2 .895-2 2 .895 2 2 2zM35 41c1.105 0 2-.895 2-2s-.895-2-2-2-2 .895-2 2 .895 2 2 2zM12 60c1.105 0 2-.895 2-2s-.895-2-2-2-2 .895-2 2 .895 2 2 2z' fill='%23E60000' fill-opacity='0.1' fill-rule='evenodd'/%3E%3C/svg%3E");
  opacity: 0.1;
  z-index: -1;
}

/* 卡片hover效果 */
.line-card:hover {
  border-width: 2px;
  border-color: #FF3333;
  transform: translateY(-2px);
}

/* 图片区域 */
.card-image-container {
  position: relative;
  width: 100%;
  height: 180px;
  margin-bottom: 12px;
  border: 1.5px solid #E60000;
  border-radius: 12px;
  overflow: hidden;
  background: linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%);
}

.card-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
  border-radius: 10px;
  border: none;
  box-shadow: none;
  outline: none;
  transition: transform 0.3s ease;
}

.line-card:hover .card-image {
  transform: scale(1.05);
}

/* 价格标签 */
.price-tag {
  position: absolute;
  bottom: 8px;
  right: 8px;
  border: 1.5px solid #E60000;
  color: #E60000;
  padding: 4px 8px;
  border-radius: 6px;
  font-size: 12px;
  font-weight: 500;
  background: rgba(255,255,255,0.95);
  z-index: 2;
  box-shadow: 0 2px 8px rgba(0,0,0,0.2);
}

/* 产品图标 */
.product-icon {
  position: absolute;
  top: 8px;
  right: 8px;
  background: rgba(255,255,255,0.95);
  padding: 8px;
  border-radius: 8px;
  transition: all 0.3s ease;
  z-index: 2;
  box-shadow: 0 2px 8px rgba(0,0,0,0.2);
}

.line-card:hover .product-icon {
  transform: rotate(3deg) scale(1.05);
}

/* 内容区域 */
.card-content {
  flex: 1;
  display: flex;
  flex-direction: column;
}

/* 标题 */
.card-title {
  font-size: 16px;
  font-weight: 500;
  color: #333333;
  margin: 0 0 8px 0;
  line-height: 1.4;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* 标签容器 */
.tags-container {
  margin-bottom: 8px;
}

/* 标签 */
.tag {
  display: inline-block;
  border: 1.5px solid #E60000;
  color: #E60000;
  font-size: 12px;
  padding: 3px 6px;
  border-radius: 4px;
  margin-right: 6px;
  background: rgba(255,255,255,0.9);
}

.tag-domestic {
  border-color: #E60000;
  color: #E60000;
  background: rgba(230, 0, 0, 0.08);
}

.tag-international {
  border-color: #2563EB;
  color: #2563EB;
  background: rgba(37, 99, 235, 0.08);
}

/* 评分容器 */
.rating-container {
  display: flex;
  align-items: center;
  margin-bottom: 8px;
  gap: 8px;
}

/* 星星评分 */
.star-rating {
  display: flex;
  gap: 2px;
}

.star-rating.animated-stars .star-wrapper {
  display: inline-block;
  animation: starPopIn 0.4s ease-out forwards;
  opacity: 0;
  transform: scale(0);
}

@keyframes starPopIn {
  0% {
    opacity: 0;
    transform: scale(0) rotate(-180deg);
  }
  50% {
    transform: scale(1.2) rotate(10deg);
  }
  100% {
    opacity: 1;
    transform: scale(1) rotate(0deg);
  }
}

.star-rating .star-svg {
  filter: drop-shadow(0 1px 2px rgba(230, 0, 0, 0.3));
  transition: transform 0.2s ease;
}

.star-rating .star-wrapper:hover .star-svg {
  transform: scale(1.2);
  filter: drop-shadow(0 2px 4px rgba(230, 0, 0, 0.5));
}

.rating-count {
  font-size: 12px;
  color: #999;
  margin-left: 4px;
}

.rating-text {
  font-size: 14px;
  color: #333333;
  font-weight: 600;
  transition: all 0.3s ease;
}

.rating-text.high-rating-text {
  background: linear-gradient(135deg, #9333EA, #C026D3, #7C3AED);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  font-weight: 700;
  animation: textGlow 2s ease-in-out infinite;
}

@keyframes textGlow {
  0%, 100% {
    filter: drop-shadow(0 0 2px rgba(147, 51, 234, 0.3));
  }
  50% {
    filter: drop-shadow(0 0 8px rgba(147, 51, 234, 0.6));
  }
}

.high-rating-star .star-svg {
  filter: drop-shadow(0 0 6px rgba(147, 51, 234, 0.5));
  animation: starPulse 1.5s ease-in-out infinite;
}

@keyframes starPulse {
  0%, 100% {
    filter: drop-shadow(0 0 4px rgba(147, 51, 234, 0.4));
    transform: scale(1);
  }
  50% {
    filter: drop-shadow(0 0 10px rgba(147, 51, 234, 0.8));
    transform: scale(1.05);
  }
}

.rating-container.high-rating {
  background: linear-gradient(135deg, rgba(147, 51, 234, 0.05), rgba(192, 38, 211, 0.08));
  border-radius: 12px;
  padding: 8px 12px;
  margin: -8px -12px;
}

/* 位置容器 */
.location-container {
  display: flex;
  align-items: center;
  margin-bottom: 12px;
  gap: 6px;
}

/* 位置文字 */
.location-text {
  font-size: 13px;
  color: #666666;
}

/* 查看详情按钮 */
.btn-detail {
  width: 100%;
  height: 36px;
  border: 1.5px solid #E60000;
  background: transparent;
  color: #E60000;
  border-radius: 8px;
  text-align: center;
  line-height: 36px;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.3s;
  margin-top: auto;
}

.btn-detail:hover {
  border-width: 2px;
  background: rgba(230,0,0,0.1);
  transform: translateY(-2px);
}

/* 水平滚动容器 */
.horizontal-scroll {
  max-width: 1200px;
  margin: 0 auto;
  overflow-x: auto;
  padding: 20px 0;
  white-space: nowrap;
  -webkit-overflow-scrolling: touch;
  scrollbar-width: thin;
  scrollbar-color: #E60000 transparent;
}

.horizontal-scroll::-webkit-scrollbar {
  height: 6px;
}

.horizontal-scroll::-webkit-scrollbar-track {
  background: transparent;
}

.horizontal-scroll::-webkit-scrollbar-thumb {
  background-color: #E60000;
  border-radius: 3px;
}

.horizontal-card {
  display: inline-block;
  width: 260px;
  margin-right: 24px;
  white-space: normal;
}

/* 限时灵感模块 */
.inspiration-card {
  max-width: 1200px;
  margin: 0 auto;
  background: rgba(30,20,15,0.7);
  backdrop-filter: blur(16px);
  border: 1.5px solid #E60000;
  border-radius: 16px;
  overflow: hidden;
  display: flex;
  flex-wrap: wrap;
  cursor: pointer;
  transition: all 0.3s ease;
}

.inspiration-card:hover {
  border-width: 2px;
  transform: translateY(-2px);
  box-shadow: 0 8px 32px rgba(230,0,0,0.2);
}

.inspiration-image {
  flex: 1;
  min-width: 300px;
  position: relative;
  height: 300px;
  overflow: hidden;
}

.inspiration-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.inspiration-indicators {
  display: flex;
  justify-content: center;
  gap: 10px;
  margin-top: 16px;
}

.indicator-dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  border: 1.5px solid #E60000;
  background: transparent;
  cursor: pointer;
  transition: all 0.3s ease;
  padding: 0;
}

.indicator-dot:hover {
  background: rgba(230, 0, 0, 0.3);
}

.indicator-dot.active {
  background: #E60000;
  transform: scale(1.2);
}

.inspiration-fade-enter-active,
.inspiration-fade-leave-active {
  transition: opacity 0.5s ease;
}

.inspiration-fade-enter-from,
.inspiration-fade-leave-to {
  opacity: 0;
}

.countdown-container {
  position: absolute;
  top: 20px;
  right: 20px;
  background: rgba(0,0,0,0.8);
  padding: 16px;
  border-radius: 12px;
  text-align: center;
  border: 1px solid #E60000;
}

.countdown-container h3 {
  color: #FF9999;
  margin: 0 0 12px 0;
  font-size: 14px;
}

.countdown {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  margin-bottom: 8px;
}

.countdown-item {
  background: #E60000;
  color: white;
  padding: 8px 12px;
  border-radius: 6px;
  font-size: 18px;
  font-weight: 600;
  min-width: 40px;
  text-align: center;
}

.countdown-separator {
  color: #E60000;
  font-size: 18px;
  font-weight: 600;
}

.countdown-container p {
  color: #FF9999;
  margin: 0;
  font-size: 12px;
}

.inspiration-content {
  flex: 1;
  min-width: 300px;
  padding: 32px;
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.inspiration-content h2 {
  color: #FF9999;
  margin: 0 0 16px 0;
  font-size: 24px;
  font-weight: 600;
}

.inspiration-content p {
  color: #fed7aa;
  margin: 0 0 24px 0;
  line-height: 1.6;
}

.inspiration-content .btn-detail {
  align-self: flex-start;
  width: auto;
  padding: 0 24px;
}

/* 底部栏 */
.footer {
  background: rgba(30,20,15,0.9);
  border-top: 1px solid #E60000;
  padding: 40px 20px;
  margin-top: 60px;
}

.footer-content {
  max-width: 1200px;
  margin: 0 auto;
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 40px;
  margin-bottom: 40px;
}

.footer-column h3 {
  color: #FF9999;
  margin: 0 0 20px 0;
  font-size: 18px;
  font-weight: 600;
  position: relative;
  padding-bottom: 10px;
}

.footer-column h3::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 0;
  width: 40px;
  height: 2px;
  background: #E60000;
}

.footer-column ul {
  list-style: none;
  padding: 0;
  margin: 0;
}

.footer-column li {
  margin-bottom: 12px;
}

.footer-column a {
  color: #fed7aa;
  text-decoration: none;
  transition: all 0.3s ease;
}

.footer-column a:hover {
  color: #E60000;
  transform: translateX(5px);
}

.social-icons {
  display: flex;
  gap: 16px;
  margin-bottom: 20px;
}

.social-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  border: 1px solid #E60000;
  border-radius: 50%;
  color: #E60000;
  transition: all 0.3s ease;
}

.social-icon:hover {
  background: #E60000;
  color: white;
  transform: scale(1.1);
}

.visit-count {
  color: #fed7aa;
  font-size: 14px;
  margin: 0;
}

.footer-bottom {
  max-width: 1200px;
  margin: 0 auto;
  padding-top: 20px;
  border-top: 1px solid rgba(230,0,0,0.3);
  text-align: center;
}

.footer-bottom p {
  color: #fed7aa;
  margin: 0;
  font-size: 14px;
}

/* 响应式设计 */
@media (max-width: 1023px) {
  .search-field {
    min-width: 150px;
  }
  
  .search-btn {
    padding: 10px 20px;
  }
  
  .inspiration-card {
    flex-direction: column;
  }
  
  .inspiration-image {
    height: 200px;
  }
  
  .inspiration-content {
    padding: 24px;
  }
}

@media (max-width: 768px) {
  .hero-section {
    min-height: 70vh;
  }
  
  .hero-title {
    font-size: clamp(2.5rem, 5vw, 4rem);
  }
  
  .hero-subtitle {
    font-size: 1rem;
    margin-bottom: 30px;
  }
  
  /* 搜索栏换行为两行 */
  .search-bar {
    flex-direction: column;
    align-items: stretch;
    border-radius: 20px;
    padding: 12px;
  }
  
  .search-field {
    min-width: auto;
    width: 100%;
  }
  
  .search-btn {
    width: 100%;
    justify-content: center;
    margin-top: 8px;
  }
  
  .random-btn {
    position: absolute;
    right: 12px;
    top: 50%;
    transform: translateY(-50%);
  }
  
  .section {
    padding: 40px 15px;
  }
  
  .section-header h2 {
    font-size: 1.5rem;
  }
  
  .card-container {
    grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
    gap: 16px;
    padding: 16px 0;
  }
  
  .line-card {
    padding: 12px;
  }
  
  .card-image-container {
    height: 160px;
    margin-bottom: 10px;
  }
  
  .card-title {
    font-size: 14px;
    margin-bottom: 6px;
  }
  
  .tags-container {
    margin-bottom: 6px;
  }
  
  .rating-container {
    margin-bottom: 6px;
  }
  
  .location-container {
    margin-bottom: 10px;
  }
  
  .btn-detail {
    height: 32px;
    line-height: 32px;
    font-size: 13px;
  }
  
  .horizontal-card {
    width: 240px;
    margin-right: 16px;
  }
  
  .inspiration-content h2 {
    font-size: 20px;
  }
  
  .footer-content {
    gap: 30px;
  }
}

@media (max-width: 480px) {
  .hero-section {
    min-height: 60vh;
    padding: 0 15px;
  }
  
  .hero-title {
    font-size: clamp(2rem, 4vw, 3rem);
  }
  
  .hero-subtitle {
    font-size: 0.9rem;
    margin-bottom: 20px;
  }
  
  .search-bar {
    padding: 8px;
  }
  
  .search-field input {
    font-size: 0.9rem;
  }
  
  .hot-tag {
    font-size: 0.8rem;
    padding: 4px 16px;
  }
  
  .card-container {
    grid-template-columns: 1fr;
    gap: 12px;
  }
  
  .horizontal-card {
    width: 100%;
    margin-right: 0;
  }
  
  .inspiration-image {
    height: 150px;
  }
  
  .inspiration-content {
    padding: 16px;
  }
  
  .countdown-container {
    padding: 12px;
  }
  
  .countdown-item {
    padding: 6px 10px;
    font-size: 16px;
  }
  
  .footer-content {
    grid-template-columns: 1fr;
    gap: 20px;
  }
}

.map-preview-container {
  position: relative;
  width: 100%;
  height: 400px;
  background: linear-gradient(135deg, #0a1a2a 0%, #1e3a5f 50%, #0a1a2a 100%);
  border-radius: 20px;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.3s ease;
  border: 1px solid rgba(58, 158, 255, 0.3);
}

.map-preview-container:hover {
  transform: scale(1.02);
  box-shadow: 0 10px 40px rgba(58, 158, 255, 0.3);
}

.map-preview-hint {
  text-align: center;
  color: #fff;
}

.map-preview-hint p {
  margin: 10px 0;
  font-size: 18px;
  font-weight: 500;
}

.map-preview-hint p:first-child {
  font-size: 24px;
  margin-bottom: 15px;
}
</style>