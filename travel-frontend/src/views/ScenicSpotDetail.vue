<template>
  <div class="scenic-spot-detail" :class="activeTheme">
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

    <!-- 右侧浮动导航 -->
    <div class="floating-nav">
      <button 
        v-for="(item, index) in navItems" 
        :key="item.id"
        :class="['nav-item', { active: currentSection === item.id }]"
        @click="scrollToSection(item.id)"
        :title="item.name"
      >
        <div class="nav-icon">{{ item.icon }}</div>
        <div class="nav-label">{{ item.name }}</div>
      </button>
    </div>

    <!-- 鼠标光晕 -->
    <div ref="mouseGlow" class="mouse-glow"></div>

    <!-- 粒子背景容器 -->
    <div class="particle-container">
      <canvas ref="particleCanvas"></canvas>
      <div class="aurora"></div>
    </div>

    <!-- 1. 英雄区 -->
    <section id="hero" class="hero-section">
      <div class="hero-bg">
        <div class="video-overlay"></div>
        <img 
          :src="scenicSpot.imageUrl" 
          :alt="scenicSpot.name"
          class="hero-image"
          @load="handleImageLoad"
        >
        <div class="hero-image-caption">{{ scenicSpot.imageCaption }}</div>
      </div>
      <div class="hero-content">
        <h1 class="scenic-name">{{ scenicSpot.name }}</h1>
        <div class="scenic-location">
          <span class="location">{{ scenicSpot.location }}</span>
          <span class="best-season">{{ scenicSpot.bestSeason }}</span>
        </div>
        <div class="scenic-rating">
          <div class="stars">
            <span v-for="i in 5" :key="i" class="star" :class="{ filled: i <= Math.floor(scenicSpot.rating) }"></span>
          </div>
          <span class="rating-value">{{ scenicSpot.rating }}</span>
          <span class="review-count">({{ scenicSpot.reviewCount }}条评价)</span>
          <span class="hot-badge">🔥 热门目的地</span>
        </div>
        
        <!-- 搜索栏 -->
        <div class="search-bar">
          <div class="search-container">
            <div class="search-item destination">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="search-icon">
                <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
                <circle cx="12" cy="10" r="3"></circle>
              </svg>
              <input 
                type="text" 
                placeholder="输入目的地" 
                class="search-input"
                v-model="searchData.destination"
                @input="handleDestinationInput"
                @keydown="handleKeyDown"
              >
              <!-- 搜索建议 -->
              <div v-if="showSuggestions && searchSuggestions.length > 0" class="search-suggestions">
                <div 
                  v-for="(suggestion, index) in searchSuggestions" 
                  :key="index"
                  class="suggestion-item"
                  :class="{ active: index === activeSuggestion }"
                  @click="selectSuggestion(suggestion)"
                >
                  {{ suggestion }}
                </div>
              </div>
            </div>
            <div class="search-separator"></div>
            <div class="search-item date">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="search-icon">
                <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
                <line x1="16" y1="2" x2="16" y2="6"></line>
                <line x1="8" y1="2" x2="8" y2="6"></line>
                <line x1="3" y1="10" x2="21" y2="10"></line>
              </svg>
              <input 
                type="date" 
                class="search-input"
                v-model="searchData.date"
                @change="handleDateChange"
              >
            </div>
            <div class="search-separator"></div>
            <div class="search-item people">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="search-icon">
                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
                <circle cx="9" cy="7" r="4"></circle>
                <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
                <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
              </svg>
              <input 
                type="number" 
                placeholder="人数" 
                min="1" 
                class="search-input"
                v-model="searchData.people"
                @change="handlePeopleChange"
              >
            </div>
            <button class="search-btn" @click="handleSearch">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="search-btn-icon">
                <circle cx="11" cy="11" r="8"></circle>
                <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
              </svg>
              <span>搜索</span>
            </button>
          </div>
          
          <!-- 热门搜索标签 -->
          <div class="hot-searches">
            <span class="hot-searches-title">热门搜索：</span>
            <a href="#" class="hot-search-tag" @click.prevent="selectSuggestion('故宫')">故宫</a>
            <a href="#" class="hot-search-tag" @click.prevent="selectSuggestion('长城')">长城</a>
            <a href="#" class="hot-search-tag" @click.prevent="selectSuggestion('西湖')">西湖</a>
            <a href="#" class="hot-search-tag" @click.prevent="selectSuggestion('北京5日游')">北京5日游</a>
            <a href="#" class="hot-search-tag" @click.prevent="selectSuggestion('三亚酒店')">三亚酒店</a>
            <a href="#" class="hot-search-tag" @click.prevent="selectSuggestion('成都美食')">成都美食</a>
          </div>
        </div>
      </div>
      <div class="floating-booking" :class="{ collapsed: isBookingCollapsed }">
        <div class="booking-content">
          <div class="price">从 ¥{{ scenicSpot.minPrice }} 起</div>
          <button class="book-btn" @click="openBookingPanel">立即预订</button>
        </div>
        <button class="collapse-btn" @click="isBookingCollapsed = !isBookingCollapsed">
          {{ isBookingCollapsed ? '展开' : '收起' }}
        </button>
      </div>
    </section>

    <!-- 2. 概览介绍 -->
    <section id="overview" class="overview-section">
      <div class="container">
        <div class="overview-content">
          <div class="overview-left">
            <h2 class="section-title">概览</h2>
            <div class="description">
              <p>{{ scenicSpot.description }}</p>
            </div>
            <div class="highlight-tags">
              <span 
                v-for="(tag, index) in scenicSpot.highlights" 
                :key="index"
                class="highlight-tag"
              >
                {{ tag }}
              </span>
            </div>
          </div>
          <div class="overview-right">
            <div class="info-card">
              <h3 class="card-title">关键信息</h3>
              <div class="info-item">
                <div class="info-label">最佳季节</div>
                <div class="info-value">{{ scenicSpot.bestSeason }}</div>
                <div class="season-progress">
                  <div class="progress-bar" :style="{ width: scenicSpot.seasonProbability + '%' }"></div>
                  <div class="progress-text">最佳观赏概率 {{ scenicSpot.seasonProbability }}%</div>
                </div>
              </div>
              <div class="info-item">
                <div class="info-label">建议时长</div>
                <div class="info-value">{{ scenicSpot.suggestedDuration }}</div>
              </div>
              <div class="info-item">
                <div class="info-label">语言</div>
                <div class="info-value">{{ scenicSpot.language }}</div>
              </div>
              <div class="info-item">
                <div class="info-label">货币</div>
                <div class="info-value">{{ scenicSpot.currency }}</div>
              </div>
              <div class="info-item">
                <div class="info-label">时差</div>
                <div class="info-value">{{ scenicSpot.timeZone }}</div>
              </div>
              <div class="map-thumbnail">
                <img :src="scenicSpot.mapUrl" :alt="scenicSpot.name + '地图'">
                <div class="map-caption">{{ scenicSpot.mapCaption }}</div>
                <button class="view-map-btn">查看大图</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- 产品特性模块 -->
    <section id="features" class="features-section">
      <div class="container">
        <h2 class="section-title">产品特性</h2>
        <div class="features-grid">
          <div 
            v-for="(feature, index) in scenicSpot.features" 
            :key="index"
            class="feature-card"
          >
            <div class="feature-icon">{{ feature.icon }}</div>
            <h3 class="feature-title">{{ feature.title }}</h3>
            <p class="feature-description">{{ feature.description }}</p>
          </div>
        </div>
      </div>
    </section>

    <!-- 产品规格模块 -->
    <section id="specifications" class="specifications-section">
      <div class="container">
        <h2 class="section-title">产品规格</h2>
        <div class="specs-container">
          <div class="spec-card">
            <h3 class="spec-card-title">📋 包含服务</h3>
            <ul class="spec-list">
              <li v-for="(service, index) in scenicSpot.specifications.includedServices" :key="index">
                <span class="check-icon">✓</span>
                {{ service }}
              </li>
            </ul>
          </div>
          <div class="spec-card">
            <h3 class="spec-card-title">🏨 住宿标准</h3>
            <div class="spec-details">
              <div class="spec-item">
                <span class="spec-label">酒店类型：</span>
                <span class="spec-value">{{ scenicSpot.specifications.accommodation.type }}</span>
              </div>
              <div class="spec-item">
                <span class="spec-label">酒店名称：</span>
                <span class="spec-value">{{ scenicSpot.specifications.accommodation.name }}</span>
              </div>
              <div class="spec-item">
                <span class="spec-label">酒店评分：</span>
                <span class="spec-value">{{ scenicSpot.specifications.accommodation.rating }}星</span>
              </div>
              <div class="spec-item">
                <span class="spec-label">房型：</span>
                <span class="spec-value">{{ scenicSpot.specifications.accommodation.roomType }}</span>
              </div>
              <div class="spec-item">
                <span class="spec-label">入住时间：</span>
                <span class="spec-value">{{ scenicSpot.specifications.accommodation.checkIn }}</span>
              </div>
              <div class="spec-item">
                <span class="spec-label">退房时间：</span>
                <span class="spec-value">{{ scenicSpot.specifications.accommodation.checkOut }}</span>
              </div>
              <div class="spec-amenities">
                <span class="spec-label">酒店设施：</span>
                <div class="amenities-tags">
                  <span v-for="(amenity, index) in scenicSpot.specifications.accommodation.amenities" :key="index" class="amenity-tag">
                    {{ amenity }}
                  </span>
                </div>
              </div>
            </div>
          </div>
          <div class="spec-card">
            <h3 class="spec-card-title">✈️ 交通安排</h3>
            <div class="spec-details">
              <div class="spec-item">
                <span class="spec-label">国际航班：</span>
                <span class="spec-value">{{ scenicSpot.specifications.transportation.flight }}</span>
              </div>
              <div class="spec-item">
                <span class="spec-label">当地交通：</span>
                <span class="spec-value">{{ scenicSpot.specifications.transportation.localTransport }}</span>
              </div>
              <div class="spec-item">
                <span class="spec-label">接送服务：</span>
                <span class="spec-value">{{ scenicSpot.specifications.transportation.airportPickup ? '包含机场接送' : '自理' }}</span>
              </div>
            </div>
          </div>
          <div class="spec-card">
            <h3 class="spec-card-title">🍽️ 餐饮安排</h3>
            <div class="spec-details">
              <div class="spec-item">
                <span class="spec-label">早餐：</span>
                <span class="spec-value">{{ scenicSpot.specifications.meals.breakfast }}</span>
              </div>
              <div class="spec-item">
                <span class="spec-label">午餐：</span>
                <span class="spec-value">{{ scenicSpot.specifications.meals.lunch }}</span>
              </div>
              <div class="spec-item">
                <span class="spec-label">晚餐：</span>
                <span class="spec-value">{{ scenicSpot.specifications.meals.dinner }}</span>
              </div>
              <div class="spec-item">
                <span class="spec-label">特殊饮食：</span>
                <span class="spec-value">{{ scenicSpot.specifications.meals.specialDiet }}</span>
              </div>
            </div>
          </div>
          <div class="spec-card">
            <h3 class="spec-card-title">👨‍🏫 导游服务</h3>
            <div class="spec-details">
              <div class="spec-item">
                <span class="spec-label">导游类型：</span>
                <span class="spec-value">{{ scenicSpot.specifications.guide.type }}</span>
              </div>
              <div class="spec-item">
                <span class="spec-label">服务语言：</span>
                <span class="spec-value">{{ scenicSpot.specifications.guide.language }}</span>
              </div>
              <div class="spec-item">
                <span class="spec-label">从业经验：</span>
                <span class="spec-value">{{ scenicSpot.specifications.guide.experience }}</span>
              </div>
              <div class="spec-item">
                <span class="spec-label">资质认证：</span>
                <span class="spec-value">{{ scenicSpot.specifications.guide.certification }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- 技术参数模块 -->
    <section id="technical" class="technical-section">
      <div class="container">
        <h2 class="section-title">技术参数</h2>
        <div class="tech-params-grid">
          <div class="tech-param-item">
            <div class="tech-param-icon">👥</div>
            <div class="tech-param-content">
              <div class="tech-param-label">团队规模</div>
              <div class="tech-param-value">{{ scenicSpot.technicalParams.groupSize }}</div>
            </div>
          </div>
          <div class="tech-param-item">
            <div class="tech-param-icon">📊</div>
            <div class="tech-param-content">
              <div class="tech-param-label">难度等级</div>
              <div class="tech-param-value">{{ scenicSpot.technicalParams.difficulty }}</div>
            </div>
          </div>
          <div class="tech-param-item">
            <div class="tech-param-icon">🏔️</div>
            <div class="tech-param-content">
              <div class="tech-param-label">海拔范围</div>
              <div class="tech-param-value">{{ scenicSpot.technicalParams.altitude }}</div>
            </div>
          </div>
          <div class="tech-param-item">
            <div class="tech-param-icon">🌡️</div>
            <div class="tech-param-content">
              <div class="tech-param-label">温度范围</div>
              <div class="tech-param-value">{{ scenicSpot.technicalParams.temperature }}</div>
            </div>
          </div>
          <div class="tech-param-item">
            <div class="tech-param-icon">🚶</div>
            <div class="tech-param-content">
              <div class="tech-param-label">体力要求</div>
              <div class="tech-param-value">{{ scenicSpot.technicalParams.physicalRequirement }}</div>
            </div>
          </div>
          <div class="tech-param-item">
            <div class="tech-param-icon">🎂</div>
            <div class="tech-param-content">
              <div class="tech-param-label">年龄限制</div>
              <div class="tech-param-value">{{ scenicSpot.technicalParams.ageLimit }}</div>
            </div>
          </div>
          <div class="tech-param-item">
            <div class="tech-param-icon">🌙</div>
            <div class="tech-param-content">
              <div class="tech-param-label">最佳观测时间</div>
              <div class="tech-param-value">{{ scenicSpot.technicalParams.bestViewingTime }}</div>
            </div>
          </div>
          <div class="tech-param-item">
            <div class="tech-param-icon">🌌</div>
            <div class="tech-param-content">
              <div class="tech-param-label">极光概率</div>
              <div class="tech-param-value">{{ scenicSpot.technicalParams.auroraProbability }}</div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- 3. 沉浸式相册 -->
    <section id="gallery" class="gallery-section">
      <div class="container">
        <h2 class="section-title">沉浸式相册</h2>
        <div class="gallery-container">
          <div class="main-image">
            <img 
              :src="currentImage.url" 
              :alt="currentImage.alt"
              class="gallery-main-img"
            >
            <div class="image-caption">{{ currentImage.caption }}</div>
            <button class="prev-btn" @click="prevImage">&lt;</button>
            <button class="next-btn" @click="nextImage">&gt;</button>
            <div class="image-counter">{{ currentImageIndex + 1 }} / {{ galleryImages.length }}</div>
          </div>
          <div class="thumbnail-bar">
            <div 
              v-for="(image, index) in galleryImages" 
              :key="index"
              class="thumbnail-item"
              :class="{ active: index === currentImageIndex }"
              @click="currentImageIndex = index"
            >
              <img :src="image.url" :alt="image.alt" class="thumbnail-img">
            </div>
          </div>
          <button class="vr-btn">VR 全景</button>
        </div>
      </div>
    </section>

    <!-- 4. 行程与活动 -->
    <section id="itinerary" class="itinerary-section">
      <div class="container">
        <h2 class="section-title">行程与活动</h2>
        <div class="timeline">
          <div 
            v-for="(day, index) in itinerary" 
            :key="index"
            class="timeline-item"
          >
            <div class="timeline-dot"></div>
            <div class="timeline-line" v-if="index < itinerary.length - 1"></div>
            <div class="timeline-content">
              <h3 class="day-title">Day {{ index + 1 }}</h3>
              <div class="activities">
                <div 
                  v-for="(activity, actIndex) in day.activities" 
                  :key="actIndex"
                  class="activity-card"
                  :class="{ 'included-activity': activity.included }"
                >
                  <div class="activity-header">
                    <h4 class="activity-name">{{ activity.name }}</h4>
                    <span v-if="activity.included" class="included-badge">已包含</span>
                  </div>
                  <div class="activity-meta">
                    <span class="activity-duration">⏱️ {{ activity.duration }}</span>
                    <span class="activity-price" v-if="activity.price > 0">¥{{ activity.price }}</span>
                    <span class="activity-price free" v-else>免费</span>
                  </div>
                  <p class="activity-description">{{ activity.description }}</p>
                  <div class="activity-highlights" v-if="activity.highlights">
                    <span class="highlight-label">亮点：</span>
                    <span 
                      v-for="(highlight, hIndex) in activity.highlights" 
                      :key="hIndex"
                      class="highlight-chip"
                    >
                      {{ highlight }}
                    </span>
                  </div>
                  <button class="book-activity-btn" v-if="!activity.included && activity.price > 0">预订</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- 5. 用户点评 -->
    <section id="reviews" class="reviews-section">
      <div class="container">
        <h2 class="section-title">用户点评</h2>
        <div class="review-summary">
          <div class="overall-rating">
            <div class="rating-circle">
              <svg viewBox="0 0 100 100" class="rating-svg">
                <circle cx="50" cy="50" r="45" fill="none" stroke="rgba(255,255,255,0.2)" stroke-width="10"/>
                <circle cx="50" cy="50" r="45" fill="none" stroke="url(#gradient)" stroke-width="10" stroke-dasharray="283" :stroke-dashoffset="strokeDashoffset" stroke-linecap="round"/>
                <defs>
                  <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stop-color="#4f46e5"/>
                    <stop offset="100%" stop-color="#ec4899"/>
                  </linearGradient>
                </defs>
              </svg>
              <div class="rating-value">{{ scenicSpot.rating }}</div>
            </div>
            <div class="rating-label">综合评分</div>
          </div>
          <div class="rating-details">
            <div 
              v-for="(item, index) in ratingDetails" 
              :key="index"
              class="rating-item"
            >
              <div class="rating-name">{{ item.name }}</div>
              <div class="rating-stars">
                <span v-for="i in 5" :key="i" class="star" :class="{ filled: i <= item.value }"></span>
              </div>
              <div class="rating-percentage">{{ item.percentage }}%</div>
            </div>
          </div>
        </div>
        <div class="review-filters">
          <button 
            v-for="filter in reviewFilters" 
            :key="filter.value"
            :class="['filter-btn', { active: activeFilter === filter.value }]"
            @click="activeFilter = filter.value"
          >
            {{ filter.label }}
          </button>
        </div>
        <div class="reviews-grid">
          <div 
            v-for="(review, index) in filteredReviews" 
            :key="index"
            class="review-card"
          >
            <div class="review-header">
              <img :src="review.avatar" :alt="review.avatarAlt" class="review-avatar">
              <div class="review-user-info">
                <div class="review-username">{{ review.username }}</div>
                <div class="review-time">{{ review.time }}</div>
              </div>
              <div class="review-rating">
                <span v-for="i in 5" :key="i" class="star" :class="{ filled: i <= review.rating }"></span>
              </div>
            </div>
            <div class="review-content">{{ review.content }}</div>
            <div class="review-actions">
              <button class="like-btn" @click="toggleLike(review)">
                <span class="like-icon">{{ review.liked ? '❤️' : '🤍' }}</span>
                <span class="like-count">{{ review.likes }}</span>
              </button>
            </div>
          </div>
        </div>
        <button class="load-more-btn">加载更多</button>
      </div>
    </section>

    <!-- 6. 预订面板 -->
    <section id="booking" class="booking-section">
      <div class="booking-overlay"></div>
      <div class="container">
        <h2 class="section-title">预订</h2>
        <div class="booking-panel">
          <div class="booking-form">
            <div class="form-group">
              <label>日期选择</label>
              <div class="date-picker">
                <div class="date-input">
                  <input type="date" v-model="booking.startDate">
                  <span class="date-label">出发</span>
                </div>
                <div class="date-separator">至</div>
                <div class="date-input">
                  <input type="date" v-model="booking.endDate">
                  <span class="date-label">返回</span>
                </div>
              </div>
            </div>
            <div class="form-group">
              <label>人数</label>
              <div class="people-selector">
                <div class="people-item">
                  <span class="people-label">成人</span>
                  <div class="people-controls">
                    <button class="control-btn" @click="decreaseAdults" :disabled="booking.adults <= 1">-</button>
                    <span class="people-count">{{ booking.adults }}</span>
                    <button class="control-btn" @click="increaseAdults">+</button>
                  </div>
                  <span class="people-price">¥{{ scenicSpot.adultPrice }}/人</span>
                </div>
                <div class="people-item">
                  <span class="people-label">儿童</span>
                  <div class="people-controls">
                    <button class="control-btn" @click="decreaseChildren" :disabled="booking.children <= 0">-</button>
                    <span class="people-count">{{ booking.children }}</span>
                    <button class="control-btn" @click="increaseChildren">+</button>
                  </div>
                  <span class="people-price">¥{{ Math.floor(scenicSpot.adultPrice * 0.7) }}/人</span>
                </div>
              </div>
            </div>
            <div class="form-group">
              <label>附加选项</label>
              <div class="addon-options">
                <div class="addon-item">
                  <input type="checkbox" id="hotel-upgrade" v-model="booking.addons.hotelUpgrade">
                  <label for="hotel-upgrade">酒店升级</label>
                  <span class="addon-price">+¥500</span>
                </div>
                <div class="addon-item">
                  <input type="checkbox" id="airport-transfer" v-model="booking.addons.airportTransfer">
                  <label for="airport-transfer">接机服务</label>
                  <span class="addon-price">+¥300</span>
                </div>
                <div class="addon-item">
                  <input type="checkbox" id="insurance" v-model="booking.addons.insurance">
                  <label for="insurance">旅行保险</label>
                  <span class="addon-price">+¥100</span>
                </div>
              </div>
            </div>
            <div class="price-summary">
              <div class="price-item">
                <span class="price-label">基础价格</span>
                <span class="price-value">¥{{ basePrice }}</span>
              </div>
              <div class="price-item" v-if="booking.addons.hotelUpgrade">
                <span class="price-label">酒店升级</span>
                <span class="price-value">+¥500</span>
              </div>
              <div class="price-item" v-if="booking.addons.airportTransfer">
                <span class="price-label">接机服务</span>
                <span class="price-value">+¥300</span>
              </div>
              <div class="price-item" v-if="booking.addons.insurance">
                <span class="price-label">旅行保险</span>
                <span class="price-value">+¥100</span>
              </div>
              <div class="price-item total">
                <span class="price-label">总价</span>
                <span class="price-value total-price">¥{{ totalPrice }}</span>
              </div>
            </div>
            <button class="book-now-btn">立即预订</button>
          </div>
        </div>
      </div>
    </section>

    <!-- 底部悬浮预订条（移动端） -->
    <div class="mobile-booking-bar">
      <div class="bar-price">¥{{ scenicSpot.minPrice }} 起</div>
      <button class="bar-book-btn">立即预订</button>
    </div>

    <!-- 回到顶部按钮 -->
    <button ref="backToTop" class="back-to-top" @click="scrollToTop">
      <span class="back-to-top-icon">↑</span>
    </button>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
import { useRoute } from 'vue-router'

const route = useRoute()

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

// 鼠标光晕
const mouseGlow = ref(null)

// 粒子背景
const particleCanvas = ref(null)

// 导航项
const navItems = ref([
  { id: 'overview', name: '概览', icon: '📋' },
  { id: 'gallery', name: '相册', icon: '🖼️' },
  { id: 'itinerary', name: '行程', icon: '🗓️' },
  { id: 'reviews', name: '点评', icon: '⭐' },
  { id: 'booking', name: '预订', icon: '📅' }
])

// 当前区块
const currentSection = ref('overview')

// 预订栏状态
const isBookingCollapsed = ref(false)

// 相册状态
const galleryImages = ref([
  { 
    url: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=iceland%20aurora%20northern%20lights%20night%20sky&image_size=landscape_16_9', 
    alt: '冰岛极光', 
    caption: '壮观的北极光在冰岛夜空舞动 - 在冰岛冬季的夜空中，绿色、紫色、粉色的光带如同天幕上的彩带，随着太阳风的活动强度变化，呈现出令人叹为观止的自然奇观。最佳观测时间为每年9月至次年3月。' 
  },
  { 
    url: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=iceland%20glacier%20blue%20ice%20cave&image_size=landscape_16_9', 
    alt: '冰洞', 
    caption: '神秘的蓝冰洞内部 - 瓦特纳冰川下的天然冰洞，阳光透过冰层折射出梦幻般的蓝色光芒。冰洞每年形态各异，需要专业向导带领才能安全探索，是冰岛最独特的自然奇观之一。' 
  },
  { 
    url: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=iceland%20black%20sand%20beach%20waves&image_size=landscape_16_9', 
    alt: '黑沙滩', 
    caption: '维克黑沙滩的波浪 - 世界最美黑沙滩之一，火山熔岩冷却后形成的黑色玄武岩颗粒，与北大西洋的白色浪花形成强烈对比。海边的玄武岩柱群更是摄影爱好者的天堂。' 
  },
  { 
    url: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=iceland%20waterfall%20skogafoss&image_size=landscape_16_9', 
    alt: '瀑布', 
    caption: '斯科加瀑布的壮观景象 - 冰岛最具代表性的瀑布之一，宽25米，落差60米。阳光照射时常常出现彩虹，沿瀑布旁的阶梯登顶可俯瞰壮丽的海岸线风光。' 
  },
  { 
    url: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=iceland%20geothermal%20hot%20spring&image_size=landscape_16_9', 
    alt: '温泉', 
    caption: '蓝湖地热温泉 - 世界著名的地热温泉，乳蓝色的温泉水富含硅和硫等矿物质，对皮肤有很好的保养功效。在寒冷的冰岛，泡在温暖的温泉中欣赏周围的熔岩地貌，是难忘的体验。' 
  }
])
const currentImageIndex = ref(0)

// 行程数据
const itinerary = ref([
  {
    day: 1,
    activities: [
      {
        name: '抵达雷克雅未克',
        duration: '2小时',
        price: 0,
        description: '抵达冰岛首都雷克雅未克凯夫拉维克国际机场，专车接机前往市区酒店办理入住。沿途欣赏冰岛独特的火山熔岩地貌，感受这片"冰与火之地"的独特魅力。',
        highlights: ['机场接机', '酒店入住', '市区观光'],
        included: true
      },
      {
        name: '欢迎晚宴',
        duration: '3小时',
        price: 200,
        description: '享用冰岛特色欢迎晚宴，品尝当地美食如发酵鲨鱼、烤羊腿等。导游将详细介绍行程安排和冰岛文化习俗，为接下来的旅程做好准备。',
        highlights: ['冰岛特色美食', '文化介绍', '行程说明'],
        included: false
      }
    ]
  },
  {
    day: 2,
    activities: [
      {
        name: '黄金圈一日游',
        duration: '8小时',
        price: 300,
        description: '游览冰岛最著名的黄金圈景区，包括：辛格维利尔国家公园（世界遗产，欧亚板块与北美板块分界处）、盖锡尔间歇泉（每5-10分钟喷发一次）、黄金瀑布（冰岛最壮观的瀑布之一）。',
        highlights: ['辛格维利尔国家公园', '间歇泉', '黄金瀑布'],
        included: false
      },
      {
        name: '蓝湖温泉',
        duration: '3小时',
        price: 180,
        description: '前往世界著名的蓝湖地热温泉，享受富含矿物质的乳蓝色温泉水。温泉水温约37-40°C，对皮肤有很好的保养功效。包含温泉门票和毛巾租赁。',
        highlights: ['地热温泉', '矿物质SPA', '火山熔岩景观'],
        included: false
      }
    ]
  },
  {
    day: 3,
    activities: [
      {
        name: '冰川徒步',
        duration: '4小时',
        price: 250,
        description: '在专业向导带领下，穿戴专业装备徒步探索瓦特纳冰川。欣赏壮观的冰川裂缝、冰塔和冰洞，了解冰川的形成与演变。全程配备安全装备，适合初学者。',
        highlights: ['专业装备', '冰川景观', '安全指导'],
        included: false
      },
      {
        name: '蓝冰洞探险',
        duration: '3小时',
        price: 350,
        description: '深入瓦特纳冰川下的天然蓝冰洞，欣赏梦幻般的蓝色冰晶世界。冰洞每年形态各异，由专业向导带领探索，是冰岛最独特的自然奇观之一。最佳观赏时间为11月至3月。',
        highlights: ['天然冰洞', '蓝冰奇观', '专业向导'],
        included: false
      }
    ]
  },
  {
    day: 4,
    activities: [
      {
        name: '维克黑沙滩',
        duration: '4小时',
        price: 200,
        description: '前往世界最美黑沙滩之一的维克黑沙滩，欣赏火山熔岩冷却后形成的黑色玄武岩颗粒与北大西洋白色浪花的强烈对比。参观著名的玄武岩柱群和海蚀洞。',
        highlights: ['黑沙滩', '玄武岩柱', '海蚀洞'],
        included: false
      },
      {
        name: '斯科加瀑布',
        duration: '2小时',
        price: 0,
        description: '参观冰岛最具代表性的斯科加瀑布，瀑布宽25米，落差60米。阳光照射时常常出现彩虹，沿瀑布旁的阶梯登顶可俯瞰壮丽的海岸线风光。',
        highlights: ['瀑布景观', '彩虹', '海岸线风光'],
        included: true
      }
    ]
  },
  {
    day: 5,
    activities: [
      {
        name: '极光观测',
        duration: '4小时',
        price: 150,
        description: '在专业极光向导带领下，前往最佳极光观测点。使用专业设备预测极光活动，配备专业摄影指导，帮助您拍摄完美的极光照片。提供保暖服装和热饮。',
        highlights: ['极光预测', '摄影指导', '保暖装备'],
        included: false
      },
      {
        name: '返程',
        duration: '3小时',
        price: 0,
        description: '酒店早餐后，专车送往凯夫拉维克国际机场，结束难忘的冰岛之旅。如有时间，可在机场免税店购买冰岛特色纪念品。',
        highlights: ['机场送机', '免税购物'],
        included: true
      }
    ]
  }
])

// 点评数据
const reviews = ref([
  {
    id: 1,
    username: '旅行者小王',
    avatar: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=asian%20male%20traveler%20portrait&image_size=square',
    avatarAlt: '旅行者小王的头像 - 一位热爱旅行的亚洲男性旅行者，曾多次前往北欧国家旅游',
    rating: 5,
    time: '2026-03-15',
    content: '冰岛极光真的太美了！我们很幸运，连续三天都看到了壮观的极光。导游非常专业，带我们去了最佳观测点。酒店也很舒适，早餐很丰富。强烈推荐这个行程！',
    likes: 45,
    liked: false
  },
  {
    id: 2,
    username: '摄影爱好者',
    avatar: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=photographer%20portrait&image_size=square',
    avatarAlt: '摄影爱好者的头像 - 一位专业摄影师，专注于风光和极光摄影',
    rating: 4,
    time: '2026-03-10',
    content: '作为一名摄影师，冰岛是我的天堂。黑沙滩、冰洞、瀑布，每一处都是绝佳的拍摄地点。唯一的小遗憾是天气有些多变，但这也是冰岛的魅力之一。',
    likes: 32,
    liked: false
  },
  {
    id: 3,
    username: '家庭旅行',
    avatar: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=family%20portrait&image_size=square',
    avatarAlt: '家庭旅行的头像 - 一对带着孩子旅行的幸福家庭',
    rating: 5,
    time: '2026-03-05',
    content: '带着家人一起来冰岛，孩子们非常兴奋。冰川徒步和温泉都很适合家庭。导游对孩子们很友好，耐心解答他们的问题。整体体验非常棒！',
    likes: 28,
    liked: false
  }
])

// 点评筛选
const reviewFilters = ref([
  { label: '最新', value: 'latest' },
  { label: '最高评分', value: 'highest' },
  { label: '有图', value: 'withImages' }
])
const activeFilter = ref('latest')

// 评分详情
const ratingDetails = ref([
  { name: '位置', value: 4.8, percentage: 96 },
  { name: '服务', value: 5.0, percentage: 100 },
  { name: '体验', value: 4.9, percentage: 98 },
  { name: '性价比', value: 4.7, percentage: 94 }
])

// 预订数据
const booking = ref({
  startDate: '',
  endDate: '',
  adults: 2,
  children: 0,
  addons: {
    hotelUpgrade: false,
    airportTransfer: false,
    insurance: false
  }
})

// 搜索相关状态
const searchData = ref({
  destination: '',
  date: '',
  people: 2
})

const searchSuggestions = ref([])
const showSuggestions = ref(false)
const activeSuggestion = ref(-1)

// HTML实体化函数，防止XSS攻击
const escapeHtml = (str) => {
  if (!str) return ''
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;')
}

// 景点数据
const scenicSpot = ref({
  id: 1,
  name: '冰岛极光',
  location: '冰岛 · 雷克雅未克',
  bestSeason: '冬季（11月-3月）',
  seasonProbability: 92,
  rating: 4.95,
  reviewCount: 0,
  minPrice: 2399,
  adultPrice: 2399,
  description: '在冰岛，您将看到世界上最壮观的北极光。当夜幕降临，绿色、紫色的光带在天空中舞动，仿佛置身于梦幻世界。除了极光，冰岛还有壮观的冰川、神秘的冰洞、黑色的沙滩和瀑布。这里是大自然的杰作，是每个旅行者一生中必去的地方。',
  highlights: ['极光观测', '冰川徒步', '冰洞探险', '黑沙滩', '温泉', '瀑布'],
  suggestedDuration: '5-7天',
  language: '英语 / 冰岛语',
  currency: '冰岛克朗 (ISK)',
  timeZone: 'UTC+0',
  imageUrl: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=iceland%20aurora%20panorama%20night%20sky&image_size=landscape_16_9',
  mapUrl: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=iceland%20map%20雷克雅未克&image_size=landscape_16_9',
  imageCaption: '冰岛极光全景 - 在冰岛首都雷克雅未克郊外的极光观测点，壮观的北极光在夜空中舞动，绿色和紫色的光带交织成梦幻般的景象。这是北半球最令人向往的自然奇观之一。',
  mapCaption: '冰岛地理位置示意图 - 冰岛位于北大西洋，是欧洲最西部的国家，首都雷克雅未克位于冰岛西南部，是世界上最北的首都。',
  specifications: {
    includedServices: [
      '往返国际机票（含税）',
      '全程4星级酒店住宿',
      '每日早餐及3顿特色晚餐',
      '专业中文导游全程陪同',
      '空调旅游巴士接送',
      '极光观测专业向导服务',
      '冰川徒步装备租赁',
      '冰洞探险门票',
      '蓝湖温泉门票',
      '旅行意外保险'
    ],
    accommodation: {
      type: '四星级酒店',
      name: '雷克雅未克中心酒店',
      rating: 4.5,
      amenities: ['免费WiFi', '早餐', '健身房', '桑拿', '停车场'],
      roomType: '标准双人房',
      checkIn: '14:00',
      checkOut: '12:00'
    },
    transportation: {
      flight: '国际航班直飞雷克雅未克',
      localTransport: '空调旅游巴士',
      transferIncluded: true,
      airportPickup: true
    },
    meals: {
      breakfast: '酒店自助早餐',
      lunch: '自理或团队餐（可选）',
      dinner: '包含3顿特色晚餐',
      specialDiet: '可提供素食/清真餐'
    },
    guide: {
      type: '专业中文导游',
      language: '中文/英语',
      experience: '5年以上冰岛带团经验',
      certification: '国际导游资格证'
    }
  },
  features: [
    {
      icon: '🌌',
      title: '极光观测',
      description: '专业极光预测系统，确保最佳观测时机，配备专业摄影指导'
    },
    {
      icon: '🏔️',
      title: '冰川徒步',
      description: '在专业向导带领下，安全探索欧洲最大冰川瓦特纳冰川'
    },
    {
      icon: '💎',
      title: '蓝冰洞',
      description: '探访神秘的天然冰洞，欣赏梦幻般的蓝色冰晶世界'
    },
    {
      icon: '♨️',
      title: '地热温泉',
      description: '体验世界著名的蓝湖温泉，享受地热SPA'
    },
    {
      icon: '🌊',
      title: '黑沙滩',
      description: '漫步世界最美黑沙滩，感受北大西洋的壮阔'
    },
    {
      icon: '📸',
      title: '摄影指导',
      description: '专业摄影师随团指导，记录难忘瞬间'
    }
  ],
  technicalParams: {
    groupSize: '8-16人小团',
    difficulty: '中等（适合大多数人）',
    altitude: '0-1500米',
    temperature: '-5°C至5°C',
    physicalRequirement: '能够步行3-4小时',
    ageLimit: '12-70岁',
    bestViewingTime: '21:00-02:00',
    auroraProbability: '85%（冬季）'
  }
})

// 计算属性
const currentImage = computed(() => {
  return galleryImages.value[currentImageIndex.value]
})

const filteredReviews = computed(() => {
  if (activeFilter.value === 'highest') {
    return [...reviews.value].sort((a, b) => b.rating - a.rating)
  }
  return reviews.value
})

const strokeDashoffset = computed(() => {
  const circumference = 2 * Math.PI * 45
  return circumference - (scenicSpot.value.rating / 5) * circumference
})

const basePrice = computed(() => {
  return (booking.value.adults * scenicSpot.value.adultPrice) + (booking.value.children * Math.floor(scenicSpot.value.adultPrice * 0.7))
})

const totalPrice = computed(() => {
  let price = basePrice.value
  if (booking.value.addons.hotelUpgrade) price += 500
  if (booking.value.addons.airportTransfer) price += 300
  if (booking.value.addons.insurance) price += 100
  return price
})

// 方法
const switchTheme = (theme) => {
  activeTheme.value = theme
  localStorage.setItem('travel-theme', theme)
}

const loadTheme = () => {
  const savedTheme = localStorage.getItem('travel-theme')
  if (savedTheme) {
    activeTheme.value = savedTheme
  }
}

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
  
  // 检测当前区块
  const sections = navItems.value.map(item => document.getElementById(item.id))
  const current = sections.find(section => {
    const rect = section.getBoundingClientRect()
    return rect.top <= 100 && rect.bottom >= 100
  })
  
  if (current) {
    currentSection.value = current.id
  }
}

const scrollToTop = () => {
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

const scrollToSection = (sectionId) => {
  const section = document.getElementById(sectionId)
  if (section) {
    section.scrollIntoView({ behavior: 'smooth' })
  }
}

const handleMouseMove = (e) => {
  if (mouseGlow.value) {
    mouseGlow.value.style.left = e.clientX + 'px'
    mouseGlow.value.style.top = e.clientY + 'px'
  }
  
  // 鼠标跟随效果 - 视差移动
  const heroImage = document.querySelector('.hero-image')
  if (heroImage) {
    const x = (e.clientX / window.innerWidth - 0.5) * 2
    const y = (e.clientY / window.innerHeight - 0.5) * 2
    heroImage.style.transform = `scale(1.05) translate(${x * 2}%, ${y * 2}%)`
    heroImage.style.transition = 'transform 0.1s ease-out'
  }
  
  // 粒子背景跟随鼠标
  if (particleCanvas.value) {
    const ctx = particleCanvas.value.getContext('2d')
    if (ctx) {
      // 这里可以添加粒子跟随鼠标的逻辑
    }
  }
}

const prevImage = () => {
  const galleryMainImg = document.querySelector('.gallery-main-img')
  if (galleryMainImg) {
    galleryMainImg.style.filter = 'blur(8px)'
    galleryMainImg.style.transform = 'translateX(-50px)'
    setTimeout(() => {
      currentImageIndex.value = (currentImageIndex.value - 1 + galleryImages.value.length) % galleryImages.value.length
      setTimeout(() => {
        galleryMainImg.style.filter = 'blur(0)'
        galleryMainImg.style.transform = 'translateX(0)'
      }, 50)
    }, 300)
  } else {
    currentImageIndex.value = (currentImageIndex.value - 1 + galleryImages.value.length) % galleryImages.value.length
  }
}

const nextImage = () => {
  const galleryMainImg = document.querySelector('.gallery-main-img')
  if (galleryMainImg) {
    galleryMainImg.style.filter = 'blur(8px)'
    galleryMainImg.style.transform = 'translateX(50px)'
    setTimeout(() => {
      currentImageIndex.value = (currentImageIndex.value + 1) % galleryImages.value.length
      setTimeout(() => {
        galleryMainImg.style.filter = 'blur(0)'
        galleryMainImg.style.transform = 'translateX(0)'
      }, 50)
    }, 300)
  } else {
    currentImageIndex.value = (currentImageIndex.value + 1) % galleryImages.value.length
  }
}

const toggleLike = (review) => {
  review.liked = !review.liked
  review.likes += review.liked ? 1 : -1
}

const increaseAdults = () => {
  booking.value.adults++
}

const decreaseAdults = () => {
  if (booking.value.adults > 1) {
    booking.value.adults--
  }
}

const increaseChildren = () => {
  booking.value.children++
}

const decreaseChildren = () => {
  if (booking.value.children > 0) {
    booking.value.children--
  }
}

const openBookingPanel = () => {
  scrollToSection('booking')
}

const handleImageLoad = () => {
  const heroImage = document.querySelector('.hero-image')
  if (heroImage) {
    heroImage.style.filter = 'blur(0)'
  }
}

// 搜索功能
const handleDestinationInput = (e) => {
  const value = e.target.value
  // 对输入的目的地进行HTML实体化处理
  searchData.value.destination = escapeHtml(value)
  
  // 模拟搜索建议
  if (value.length > 0) {
    searchSuggestions.value = [
      '冰岛极光',
      '挪威峡湾',
      '瑞士阿尔卑斯',
      '日本樱花',
      '马尔代夫',
      '故宫',
      '长城',
      '西湖'
    ].filter(item => item.includes(value))
    showSuggestions.value = true
  } else {
    searchSuggestions.value = []
    showSuggestions.value = false
  }
}

const selectSuggestion = (suggestion) => {
  // 对选择的建议进行HTML实体化处理
  searchData.value.destination = escapeHtml(suggestion)
  searchSuggestions.value = []
  showSuggestions.value = false
}

const handleDateChange = (e) => {
  const value = e.target.value
  // 对输入的日期进行HTML实体化处理
  searchData.value.date = escapeHtml(value)
}

const handlePeopleChange = (e) => {
  const value = e.target.value
  // 对输入的人数进行HTML实体化处理，然后转换为数字
  searchData.value.people = parseInt(escapeHtml(value)) || 1
}

const handleSearch = () => {
  // 对搜索数据进行HTML实体化处理后再使用
  const safeDestination = escapeHtml(searchData.value.destination)
  const safeDate = escapeHtml(searchData.value.date)
  const safePeople = searchData.value.people
  
  console.log('搜索数据:', { destination: safeDestination, date: safeDate, people: safePeople })
  // 这里可以添加搜索逻辑，比如跳转到搜索结果页面
  alert(`搜索：目的地=${safeDestination}, 日期=${safeDate}, 人数=${safePeople}`)
}

const handleKeyDown = (e) => {
  if (showSuggestions.value) {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      activeSuggestion.value = (activeSuggestion.value + 1) % searchSuggestions.value.length
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      activeSuggestion.value = (activeSuggestion.value - 1 + searchSuggestions.value.length) % searchSuggestions.value.length
    } else if (e.key === 'Enter') {
      e.preventDefault()
      if (activeSuggestion.value >= 0 && searchSuggestions.value[activeSuggestion.value]) {
        selectSuggestion(searchSuggestions.value[activeSuggestion.value])
      } else {
        handleSearch()
      }
    } else if (e.key === 'Escape') {
      showSuggestions.value = false
    }
  } else if (e.key === 'Enter') {
    handleSearch()
  }
}

// 粒子背景
const initParticles = () => {
  const canvas = particleCanvas.value
  if (!canvas) return
  
  const ctx = canvas.getContext('2d')
  canvas.width = window.innerWidth
  canvas.height = window.innerHeight
  
  const particles = []
  // 增加粒子数量以增强效果
  for (let i = 0; i < 200; i++) {
    // 初始位置偏向屏幕中心
    const centerX = canvas.width / 2
    const centerY = canvas.height / 2
    const offsetX = (Math.random() - 0.5) * canvas.width * 0.6
    const offsetY = (Math.random() - 0.5) * canvas.height * 0.6
    
    particles.push({
      x: centerX + offsetX,
      y: centerY + offsetY,
      size: Math.random() * 3 + 1,
      speedX: Math.random() * 0.5 - 0.25,
      speedY: Math.random() * 0.5 - 0.25,
      color: `rgba(${79 + Math.random() * 176}, ${70 + Math.random() * 185}, ${229 + Math.random() * 26}, ${Math.random() * 0.5 + 0.1})` // 蓝紫色调
    })
  }
  
  let mouseX = canvas.width / 2
  let mouseY = canvas.height / 2
  
  // 鼠标移动时更新鼠标位置
  const handleMouseMoveForParticles = (e) => {
    mouseX = e.clientX
    mouseY = e.clientY
  }
  
  window.addEventListener('mousemove', handleMouseMoveForParticles)
  
  const animate = () => {
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    
    particles.forEach(particle => {
      // 粒子向鼠标方向轻微移动，实现果冻效果
      const dx = mouseX - particle.x
      const dy = mouseY - particle.y
      const distance = Math.sqrt(dx * dx + dy * dy)
      
      // 计算鼠标位置与屏幕中心的偏移
      const centerOffsetX = (mouseX - canvas.width / 2) * 0.05
      const centerOffsetY = (mouseY - canvas.height / 2) * 0.05
      
      // 粒子同时受到鼠标吸引和中心偏移的影响
      if (distance < 150) {
        particle.x += dx * 0.001
        particle.y += dy * 0.001
      }
      
      // 当鼠标位于中心时，粒子也趋向于中心
      const centerDx = (canvas.width / 2 + centerOffsetX) - particle.x
      const centerDy = (canvas.height / 2 + centerOffsetY) - particle.y
      particle.x += centerDx * 0.0005
      particle.y += centerDy * 0.0005
      
      // 绘制粒子
      ctx.fillStyle = particle.color
      ctx.beginPath()
      ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2)
      ctx.fill()
      
      // 绘制粒子光晕
      ctx.fillStyle = `rgba(${79 + Math.random() * 176}, ${70 + Math.random() * 185}, ${229 + Math.random() * 26}, ${Math.random() * 0.1})`
      ctx.beginPath()
      ctx.arc(particle.x, particle.y, particle.size * 3, 0, Math.PI * 2)
      ctx.fill()
      
      // 更新粒子位置
      particle.x += particle.speedX
      particle.y += particle.speedY
      
      // 边界检测
      if (particle.x < 0 || particle.x > canvas.width) {
        particle.speedX *= -1
      }
      if (particle.y < 0 || particle.y > canvas.height) {
        particle.speedY *= -1
      }
    })
    
    requestAnimationFrame(animate)
  }
  
  animate()
}

// 生命周期
onMounted(() => {
  // 加载主题
  loadTheme()
  
  // 初始化粒子背景
  initParticles()
  
  // 添加事件监听
  window.addEventListener('scroll', updateScrollProgress)
  window.addEventListener('mousemove', handleMouseMove)
  window.addEventListener('resize', () => {
    if (particleCanvas.value) {
      particleCanvas.value.width = window.innerWidth
      particleCanvas.value.height = window.innerHeight
    }
  })
  
  // 初始化滚动进度
  updateScrollProgress()
  
  // 初始化英雄区图片模糊效果
  const heroImage = document.querySelector('.hero-image')
  if (heroImage) {
    heroImage.style.filter = 'blur(10px)'
  }
})

onUnmounted(() => {
  // 移除事件监听
  window.removeEventListener('scroll', updateScrollProgress)
  window.removeEventListener('mousemove', handleMouseMove)
  window.removeEventListener('resize', () => {})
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
  --transition-fast: all 0.2s cubic-bezier(0.2, 0.9, 0.4, 1.1);
  --transition-slow: all 0.5s cubic-bezier(0.2, 0.9, 0.4, 1.1);
  --font-family: 'PingFang SC', 'Microsoft YaHei', 'Helvetica Neue', Arial, sans-serif;
  --text-shadow: 0 2px 4px rgba(0, 0, 0, 0.4);
  --text-stroke: 0.75px rgba(0, 0, 0, 0.3);
  --text-shadow-light: 0 1px 2px rgba(255, 255, 255, 0.2);
  --text-shadow-dark: 0 1px 3px rgba(0, 0, 0, 0.5);
}

/* 主题切换动画 */
.theme-transition {
  transition: background-color 0.5s ease, color 0.5s ease, border-color 0.5s ease;
}

/* 全局文本样式 */
* {
  font-family: var(--font-family);
  text-rendering: optimizeLegibility;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

/* 文本清晰显示优化 */
.text-high-visibility {
  color: var(--text-primary);
  text-shadow: var(--text-shadow);
  -webkit-text-stroke: var(--text-stroke);
  font-weight: 500;
  line-height: 1.5;
  will-change: text-shadow;
}

/* 标题文本优化 */
h1, h2, h3, h4, h5, h6 {
  color: var(--text-primary);
  text-shadow: var(--text-shadow-dark);
  -webkit-text-stroke: var(--text-stroke);
  font-weight: 700;
  line-height: 1.2;
  will-change: text-shadow;
}

/* 正文文本优化 */
p, span, div {
  color: var(--text-primary);
  text-shadow: var(--text-shadow);
  line-height: 1.5;
  will-change: text-shadow;
}

/* 链接文本优化 */
a {
  color: var(--primary-color);
  text-shadow: var(--text-shadow);
  font-weight: 500;
  transition: all 0.3s ease;
  will-change: color, text-shadow;
}

a:hover {
  color: var(--secondary-color);
  text-decoration: none;
}

/* 深色科技风主题 */
.scenic-spot-detail.theme-dark {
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
.scenic-spot-detail.theme-light {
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
.scenic-spot-detail.theme-vintage {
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

.scenic-spot-detail {
  min-height: 100vh;
  overflow-x: hidden;
  position: relative;
  transition: background-color 0.5s ease, color 0.5s ease;
}

/* 主题切换器样式 */
.theme-switcher {
  position: fixed;
  top: 100px;
  right: var(--spacing-xl);
  display: flex;
  gap: var(--spacing-sm);
  z-index: 999;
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
  height: 4px;
  background: var(--primary-gradient);
  z-index: 9999;
  transition: width 0.1s ease;
  box-shadow: 0 0 10px rgba(79, 70, 229, 0.5);
}

/* 右侧浮动导航 */
.floating-nav {
  position: fixed;
  right: var(--spacing-xl);
  top: 50%;
  transform: translateY(-50%);
  display: flex;
  flex-direction: column;
  gap: var(--spacing-md);
  z-index: 999;
  background: var(--bg-card);
  backdrop-filter: blur(16px) saturate(180%);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: var(--border-radius-md);
  padding: var(--spacing-md);
  box-shadow: var(--shadow-md);
  transition: all var(--transition-normal);
}

.nav-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--spacing-xs);
  padding: var(--spacing-sm);
  border-radius: var(--border-radius-sm);
  cursor: pointer;
  transition: all var(--transition-normal);
  background: transparent;
  border: none;
  color: var(--text-secondary);
}

.nav-item:hover {
  background: rgba(255, 255, 255, 0.1);
  color: var(--text-primary);
  transform: translateX(-5px);
}

.nav-item.active {
  color: var(--primary-color);
  background: rgba(79, 70, 229, 0.2);
}

.nav-icon {
  font-size: 1.2rem;
}

.nav-label {
  font-size: 0.7rem;
  opacity: 0;
  transition: opacity var(--transition-normal);
  white-space: nowrap;
}

.nav-item:hover .nav-label {
  opacity: 1;
}

/* 鼠标光晕 */
.mouse-glow {
  position: fixed;
  width: 200px;
  height: 200px;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(79, 70, 229, 0.1) 0%, transparent 70%);
  pointer-events: none;
  z-index: 1;
  transform: translate(-50%, -50%);
  transition: transform 0.1s ease;
  will-change: transform;
}

/* 粒子背景容器 */
.particle-container {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: -1;
  overflow: hidden;
}

.particle-container canvas {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
}

.aurora {
  position: absolute;
  top: 20%;
  left: -10%;
  width: 120%;
  height: 60%;
  background: linear-gradient(90deg, transparent, rgba(79, 70, 229, 0.2), rgba(236, 72, 153, 0.2), rgba(6, 182, 212, 0.2), transparent);
  animation: aurora-move 25s ease-in-out infinite;
  opacity: 0.4;
  border-radius: 50%;
  filter: blur(50px);
}

.aurora::before {
  content: '';
  position: absolute;
  top: 30%;
  left: -10%;
  width: 120%;
  height: 40%;
  background: linear-gradient(90deg, transparent, rgba(79, 70, 229, 0.1), rgba(236, 72, 153, 0.1), transparent);
  animation: aurora-move 30s ease-in-out infinite reverse;
  opacity: 0.6;
  border-radius: 50%;
  filter: blur(30px);
}

@keyframes aurora-move {
  0%, 100% {
    transform: translateX(-10%) translateY(0) rotate(0deg);
  }
  25% {
    transform: translateX(5%) translateY(-5%) rotate(1deg);
  }
  50% {
    transform: translateX(10%) translateY(10%) rotate(0deg);
  }
  75% {
    transform: translateX(5%) translateY(15%) rotate(-1deg);
  }
}

/* 容器 */
.container {
  max-width: 1140px;
  margin: 0 auto;
  padding: 0 var(--spacing-md);
}

/* 通用区块样式 */
section {
  padding: var(--spacing-2xl) 0;
  position: relative;
  z-index: 1;
  background-color: transparent;
  min-height: 100vh;
  display: flex;
  align-items: center;
}

.section-title {
  font-size: 2.2rem;
  font-weight: 700;
  margin-bottom: var(--spacing-xl);
  background: var(--primary-gradient);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  display: inline-block;
  text-align: center;
  width: 100%;
}

/* 1. 英雄区 */
.hero-section {
  height: 100vh;
  display: flex;
  align-items: center;
  position: relative;
  overflow: hidden;
}

/* 搜索栏样式 */
.search-bar {
  margin-top: 40px;
  width: 100%;
  max-width: 1000px;
  z-index: 1000;
  position: relative;
}

.search-container {
  display: flex;
  align-items: center;
  gap: 8px;
  background: rgba(15, 25, 35, 0.7);
  backdrop-filter: blur(16px) saturate(180%);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 80px;
  padding: 8px;
  box-shadow: 0 20px 40px -12px rgba(0, 0, 0, 0.4);
  transition: all 0.3s cubic-bezier(0.2, 0.9, 0.4, 1.1);
  width: 100%;
}

.search-container:focus-within {
  box-shadow: 0 0 0 2px rgba(139, 92, 246, 0.3);
}

.search-item {
  position: relative;
  flex: 1;
  display: flex;
  align-items: center;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 60px;
  height: 56px;
  padding: 0 24px;
  transition: all 0.3s cubic-bezier(0.2, 0.9, 0.4, 1.1);
  min-width: 0;
}

.search-item:focus-within {
  background: rgba(255, 255, 255, 0.2);
  box-shadow: 0 0 0 3px rgba(139, 92, 246, 0.5);
}

.search-icon {
  width: 20px;
  height: 20px;
  color: #8b5cf6;
  margin-right: 12px;
  transition: all 0.3s cubic-bezier(0.2, 0.9, 0.4, 1.1);
}

.search-item:focus-within .search-icon {
  color: #ffffff;
}

.search-input {
  flex: 1;
  background: transparent;
  border: none;
  outline: none;
  color: #ffffff;
  font-size: 16px;
  font-family: 'PingFang SC', 'Microsoft YaHei', sans-serif;
}

.search-input::placeholder {
  color: #a0aec0;
}

.search-separator {
  width: 1px;
  height: 32px;
  background: rgba(255, 255, 255, 0.2);
  margin: 0 8px;
}

.search-btn {
  display: inline-block;
  align-items: center;
  justify-content: center;
  gap: 8px;
  height: 56px;
  padding: 0 32px;
  background: linear-gradient(135deg, #8b5cf6, #ec4899);
  border: none;
  border-radius: 60px;
  color: #ffffff;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s cubic-bezier(0.2, 0.9, 0.4, 1.1);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
  flex-shrink: 0;
  margin-left: 8px;
  position: relative;
  z-index: 1;
  white-space: nowrap;
}

.search-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 12px 24px rgba(139, 92, 246, 0.4);
  background: linear-gradient(145deg, #8b5cf6, #ec4899);
}

.search-btn:hover .search-btn-icon {
  transform: rotate(5deg);
}

.search-btn:active {
  transform: translateY(1px);
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.2);
}

/* 响应式设计 */
@media (max-width: 1199px) {
  .search-btn span {
    display: none;
  }
  
  .search-btn {
    padding: 0 24px;
  }
}

@media (max-width: 999px) {
  .search-container {
    flex-wrap: wrap;
    border-radius: 20px;
    padding: 12px;
  }
  
  .search-item {
    flex: 1 1 calc(50% - 16px);
    margin-bottom: 8px;
  }
  
  .search-separator {
    display: none;
  }
  
  .search-btn {
    flex: 1 1 100%;
    margin-left: 0;
  }
  
  .search-suggestions {
    border-radius: 0 0 20px 20px;
  }
  
  .suggestion-item:last-child {
    border-radius: 0 0 20px 20px;
  }
}

.search-btn-icon {
  width: 20px;
  height: 20px;
  transition: all 0.3s cubic-bezier(0.2, 0.9, 0.4, 1.1);
}

/* 搜索建议 */
.search-suggestions {
  position: absolute;
  top: 100%;
  left: 0;
  right: 0;
  background: rgba(15, 25, 35, 0.95);
  backdrop-filter: blur(16px) saturate(180%);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 0 0 60px 60px;
  max-height: 300px;
  overflow-y: auto;
  z-index: 1001;
  margin-top: 8px;
  box-shadow: 0 10px 20px rgba(0, 0, 0, 0.3);
}

.suggestion-item {
  padding: 12px 24px;
  color: #ffffff;
  cursor: pointer;
  transition: all 0.3s cubic-bezier(0.2, 0.9, 0.4, 1.1);
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.suggestion-item:hover,
.suggestion-item.active {
  background: rgba(99, 102, 241, 0.2);
  color: #ffffff;
  transform: translateX(4px);
}

.suggestion-item:last-child {
  border-bottom: none;
  border-radius: 0 0 60px 60px;
}

/* 热门搜索标签 */
.hot-searches {
  margin-top: 20px;
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
}

.hot-searches-title {
  color: #cbd5e1;
  font-size: 14px;
  font-weight: 500;
  white-space: nowrap;
}

.hot-search-tag {
  display: inline-block;
  padding: 8px 20px;
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(10px);
  border-radius: 40px;
  color: #cbd5e1;
  font-size: 14px;
  text-decoration: none;
  transition: all 0.3s cubic-bezier(0.2, 0.9, 0.4, 1.1);
  cursor: pointer;
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.hot-search-tag:hover {
  background: linear-gradient(135deg, #8b5cf6, #ec4899);
  color: #ffffff;
  transform: scale(1.05);
  box-shadow: 0 4px 12px rgba(139, 92, 246, 0.3);
}

/* 响应式设计 */
@media (max-width: 1280px) {
  .search-container {
    max-width: 900px;
  }
  
  .search-item {
    padding: 0 20px;
  }
  
  .search-btn {
    padding: 0 24px;
  }
}

@media (max-width: 1024px) {
  .search-container {
    flex-wrap: wrap;
    border-radius: 20px;
  }
  
  .search-item {
    flex: 1 1 calc(50% - 16px);
    margin: 4px;
  }
  
  .search-separator {
    display: none;
  }
  
  .search-btn {
    flex: 1 1 100%;
    margin: 4px;
  }
}

.hero-bg {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: 0;
}

.video-overlay {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: linear-gradient(to top, rgba(0, 0, 0, 0.7), transparent);
  z-index: 1;
}

.hero-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.1s ease, filter 1s ease;
  will-change: transform, filter;
}

.hero-content {
  position: relative;
  z-index: 2;
  max-width: 800px;
  padding: 0 var(--spacing-xl);
  animation: fadeInUp 1s ease forwards;
}

.scenic-name {
  font-size: clamp(3rem, 10vw, 6rem);
  font-weight: 800;
  margin-bottom: var(--spacing-lg);
  background: var(--primary-gradient);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  text-shadow: 0 0 20px rgba(79, 70, 229, 0.5);
  animation: neon-scan 3s ease-in-out infinite;
}

@keyframes neon-scan {
  0%, 100% {
    text-shadow: 0 0 20px rgba(79, 70, 229, 0.5);
  }
  50% {
    text-shadow: 0 0 30px rgba(79, 70, 229, 0.8), 0 0 40px rgba(236, 72, 153, 0.6);
  }
}

.scenic-location {
  display: flex;
  gap: var(--spacing-lg);
  margin-bottom: var(--spacing-lg);
  font-size: 1.1rem;
  color: var(--text-secondary);
}

.scenic-rating {
  display: flex;
  align-items: center;
  gap: var(--spacing-md);
  margin-bottom: var(--spacing-xl);
}

.stars {
  display: flex;
  gap: 2px;
}

.star {
  width: 20px;
  height: 20px;
  background: rgba(255, 255, 255, 0.2);
  clip-path: polygon(50% 0%, 61% 35%, 98% 35%, 68% 57%, 79% 91%, 50% 70%, 21% 91%, 32% 57%, 2% 35%, 39% 35%);
  transition: all var(--transition-normal);
}

.star.filled {
  background: var(--primary-gradient);
}

.rating-value {
  font-size: 1.2rem;
  font-weight: 600;
  color: var(--text-primary);
}

.review-count {
  color: var(--text-secondary);
  font-size: 0.9rem;
}

.hot-badge {
  background: var(--primary-gradient);
  color: var(--text-primary);
  padding: var(--spacing-xs) var(--spacing-sm);
  border-radius: var(--border-radius-full);
  font-size: 0.8rem;
  font-weight: 600;
  animation: pulse 2s infinite;
}

.floating-booking {
  position: fixed;
  bottom: var(--spacing-xl);
  right: var(--spacing-xl);
  background: var(--bg-card);
  backdrop-filter: blur(16px) saturate(180%);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: var(--border-radius-lg);
  padding: var(--spacing-lg);
  box-shadow: var(--shadow-lg);
  z-index: 999;
  transition: all var(--transition-normal);
  display: flex;
  align-items: center;
  gap: var(--spacing-md);
}

.floating-booking.collapsed {
  padding: var(--spacing-md);
  width: 60px;
  height: 60px;
  justify-content: center;
}

.booking-content {
  display: flex;
  align-items: center;
  gap: var(--spacing-md);
  transition: all var(--transition-normal);
}

.floating-booking.collapsed .booking-content {
  display: none;
}

.price {
  font-size: 1.2rem;
  font-weight: 600;
  color: var(--primary-color);
}

.book-btn {
  padding: var(--spacing-sm) var(--spacing-xl);
  background: var(--primary-gradient);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: var(--border-radius-full);
  color: var(--text-primary);
  font-size: 0.9rem;
  font-weight: 600;
  cursor: pointer;
  transition: all var(--transition-normal);
  box-shadow: var(--shadow-md);
  animation: pulse 2s infinite;
}

.book-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 10px 20px rgba(79, 70, 229, 0.4);
}

.collapse-btn {
  background: transparent;
  border: none;
  color: var(--text-secondary);
  cursor: pointer;
  font-size: 0.8rem;
  transition: all var(--transition-normal);
}

.collapse-btn:hover {
  color: var(--text-primary);
}

/* 2. 概览介绍 */
.overview-content {
  display: grid;
  grid-template-columns: 60% 40%;
  gap: var(--spacing-2xl);
  align-items: start;
}

.overview-left {
  animation: slideInLeft 1s ease forwards;
  opacity: 0;
}

.overview-right {
  animation: slideInRight 1s ease forwards;
  opacity: 0;
  animation-delay: 0.3s;
}

.description {
  font-size: 1.1rem;
  line-height: 1.6;
  margin-bottom: var(--spacing-xl);
  color: var(--text-secondary);
}

.highlight-tags {
  display: flex;
  flex-wrap: wrap;
  gap: var(--spacing-md);
  margin-bottom: var(--spacing-xl);
}

.highlight-tag {
  background: var(--bg-card);
  backdrop-filter: blur(16px) saturate(180%);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: var(--border-radius-full);
  padding: var(--spacing-sm) var(--spacing-md);
  font-size: 0.9rem;
  transition: all var(--transition-normal);
  cursor: pointer;
}

.highlight-tag:hover {
  transform: scale(1.05);
  background: var(--primary-gradient);
  color: var(--text-primary);
  box-shadow: 0 0 20px rgba(79, 70, 229, 0.5);
}

.info-card {
  background: var(--bg-card);
  backdrop-filter: blur(16px) saturate(180%);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: var(--border-radius-lg);
  padding: var(--spacing-xl);
  box-shadow: var(--shadow-lg);
}

.card-title {
  font-size: 1.3rem;
  font-weight: 600;
  margin-bottom: var(--spacing-xl);
  color: var(--text-primary);
}

.info-item {
  margin-bottom: var(--spacing-lg);
  padding-bottom: var(--spacing-lg);
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.info-item:last-child {
  border-bottom: none;
  margin-bottom: 0;
  padding-bottom: 0;
}

.info-label {
  font-size: 0.9rem;
  color: var(--text-secondary);
  margin-bottom: var(--spacing-xs);
}

.info-value {
  font-size: 1.1rem;
  font-weight: 600;
  color: var(--text-primary);
  margin-bottom: var(--spacing-sm);
}

.season-progress {
  position: relative;
  height: 8px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: var(--border-radius-full);
  overflow: hidden;
  margin-bottom: var(--spacing-xs);
}

.progress-bar {
  position: absolute;
  top: 0;
  left: 0;
  height: 100%;
  background: var(--primary-gradient);
  border-radius: var(--border-radius-full);
  transition: width 1s ease;
}

.progress-text {
  font-size: 0.8rem;
  color: var(--text-secondary);
  text-align: right;
}

.map-thumbnail {
  margin-top: var(--spacing-xl);
  border-radius: var(--border-radius-md);
  overflow: hidden;
  position: relative;
}

.map-thumbnail img {
  width: 100%;
  height: 200px;
  object-fit: cover;
  transition: transform var(--transition-normal);
}

.map-thumbnail:hover img {
  transform: scale(1.05);
}

.view-map-btn {
  position: absolute;
  bottom: var(--spacing-md);
  right: var(--spacing-md);
  background: var(--bg-card);
  backdrop-filter: blur(16px) saturate(180%);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: var(--border-radius-md);
  padding: var(--spacing-xs) var(--spacing-sm);
  font-size: 0.8rem;
  cursor: pointer;
  transition: all var(--transition-normal);
}

.view-map-btn:hover {
  background: var(--primary-gradient);
  color: var(--text-primary);
  transform: translateY(-2px);
}

.map-caption {
  position: absolute;
  bottom: 40px;
  left: var(--spacing-md);
  right: var(--spacing-md);
  background: rgba(0, 0, 0, 0.6);
  padding: var(--spacing-sm);
  border-radius: var(--border-radius-sm);
  color: var(--text-primary);
  font-size: 0.8rem;
  text-align: center;
}

.hero-image-caption {
  position: absolute;
  bottom: var(--spacing-xl);
  left: var(--spacing-xl);
  right: var(--spacing-xl);
  background: rgba(0, 0, 0, 0.5);
  padding: var(--spacing-sm) var(--spacing-md);
  border-radius: var(--border-radius-md);
  color: var(--text-primary);
  font-size: 0.9rem;
  max-width: 600px;
  z-index: 2;
}

/* 产品特性模块 */
.features-section {
  padding: var(--spacing-2xl) 0;
}

.features-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: var(--spacing-xl);
}

.feature-card {
  background: var(--bg-card);
  backdrop-filter: blur(16px) saturate(180%);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: var(--border-radius-lg);
  padding: var(--spacing-xl);
  text-align: center;
  transition: all var(--transition-normal);
  box-shadow: var(--shadow-md);
}

.feature-card:hover {
  transform: translateY(-5px);
  box-shadow: var(--shadow-lg);
  border-color: var(--primary-color);
}

.feature-icon {
  font-size: 3rem;
  margin-bottom: var(--spacing-md);
}

.feature-title {
  font-size: 1.2rem;
  font-weight: 600;
  margin-bottom: var(--spacing-sm);
  color: var(--text-primary);
}

.feature-description {
  font-size: 0.9rem;
  color: var(--text-secondary);
  line-height: 1.5;
}

/* 产品规格模块 */
.specifications-section {
  padding: var(--spacing-2xl) 0;
}

.specs-container {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
  gap: var(--spacing-xl);
}

.spec-card {
  background: var(--bg-card);
  backdrop-filter: blur(16px) saturate(180%);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: var(--border-radius-lg);
  padding: var(--spacing-xl);
  box-shadow: var(--shadow-md);
  transition: all var(--transition-normal);
}

.spec-card:hover {
  transform: translateY(-3px);
  box-shadow: var(--shadow-lg);
  border-color: var(--primary-color);
}

.spec-card-title {
  font-size: 1.1rem;
  font-weight: 600;
  margin-bottom: var(--spacing-lg);
  color: var(--text-primary);
  padding-bottom: var(--spacing-sm);
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.spec-list {
  list-style: none;
  padding: 0;
  margin: 0;
}

.spec-list li {
  display: flex;
  align-items: center;
  gap: var(--spacing-sm);
  padding: var(--spacing-sm) 0;
  color: var(--text-secondary);
  font-size: 0.9rem;
  border-bottom: 1px solid rgba(255, 255, 255, 0.05);
}

.spec-list li:last-child {
  border-bottom: none;
}

.check-icon {
  color: var(--primary-color);
  font-weight: bold;
}

.spec-details {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-sm);
}

.spec-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: var(--spacing-xs) 0;
  border-bottom: 1px solid rgba(255, 255, 255, 0.05);
}

.spec-item:last-child {
  border-bottom: none;
}

.spec-label {
  color: var(--text-secondary);
  font-size: 0.9rem;
}

.spec-value {
  color: var(--text-primary);
  font-size: 0.9rem;
  font-weight: 500;
}

.spec-amenities {
  margin-top: var(--spacing-sm);
}

.amenities-tags {
  display: flex;
  flex-wrap: wrap;
  gap: var(--spacing-xs);
  margin-top: var(--spacing-xs);
}

.amenity-tag {
  background: rgba(255, 255, 255, 0.1);
  padding: var(--spacing-xs) var(--spacing-sm);
  border-radius: var(--border-radius-full);
  font-size: 0.8rem;
  color: var(--text-secondary);
}

/* 技术参数模块 */
.technical-section {
  padding: var(--spacing-2xl) 0;
}

.tech-params-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: var(--spacing-lg);
}

.tech-param-item {
  background: var(--bg-card);
  backdrop-filter: blur(16px) saturate(180%);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: var(--border-radius-md);
  padding: var(--spacing-lg);
  display: flex;
  align-items: center;
  gap: var(--spacing-md);
  transition: all var(--transition-normal);
  box-shadow: var(--shadow-md);
}

.tech-param-item:hover {
  transform: translateY(-3px);
  box-shadow: var(--shadow-lg);
  border-color: var(--primary-color);
}

.tech-param-icon {
  font-size: 2rem;
}

.tech-param-content {
  flex: 1;
}

.tech-param-label {
  font-size: 0.8rem;
  color: var(--text-secondary);
  margin-bottom: var(--spacing-xs);
}

.tech-param-value {
  font-size: 1rem;
  font-weight: 600;
  color: var(--text-primary);
}

/* 3. 沉浸式相册 */
.gallery-container {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-xl);
}

.main-image {
  position: relative;
  height: 80vh;
  border-radius: var(--border-radius-lg);
  overflow: hidden;
  box-shadow: var(--shadow-lg);
  background: var(--bg-card);
}

.gallery-main-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: all 0.3s ease-in-out;
  will-change: transform, filter;
}

.image-caption {
  position: absolute;
  bottom: var(--spacing-xl);
  left: var(--spacing-xl);
  background: rgba(0, 0, 0, 0.5);
  padding: var(--spacing-sm) var(--spacing-md);
  border-radius: var(--border-radius-md);
  color: var(--text-primary);
  font-size: 1rem;
  opacity: 0;
  transition: opacity var(--transition-normal);
}

.main-image:hover .image-caption {
  opacity: 1;
}

.prev-btn,
.next-btn {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  background: var(--bg-card);
  backdrop-filter: blur(16px) saturate(180%);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 50%;
  width: 50px;
  height: 50px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.5rem;
  cursor: pointer;
  transition: all var(--transition-normal);
  opacity: 0;
  z-index: 10;
}

.prev-btn {
  left: var(--spacing-lg);
}

.next-btn {
  right: var(--spacing-lg);
}

.main-image:hover .prev-btn,
.main-image:hover .next-btn {
  opacity: 1;
}

.prev-btn:hover,
.next-btn:hover {
  background: var(--primary-gradient);
  transform: translateY(-50%) scale(1.1);
  box-shadow: 0 0 20px rgba(79, 70, 229, 0.5);
}

.image-counter {
  position: absolute;
  bottom: var(--spacing-xl);
  right: var(--spacing-xl);
  background: rgba(0, 0, 0, 0.5);
  padding: var(--spacing-xs) var(--spacing-sm);
  border-radius: var(--border-radius-md);
  color: var(--text-primary);
  font-size: 0.9rem;
  opacity: 0;
  transition: opacity var(--transition-normal);
}

.main-image:hover .image-counter {
  opacity: 1;
}

.thumbnail-bar {
  display: flex;
  gap: var(--spacing-md);
  overflow-x: auto;
  padding: var(--spacing-md) 0;
  scrollbar-width: thin;
  scrollbar-color: var(--primary-color) transparent;
}

.thumbnail-bar::-webkit-scrollbar {
  height: 6px;
}

.thumbnail-bar::-webkit-scrollbar-track {
  background: transparent;
}

.thumbnail-bar::-webkit-scrollbar-thumb {
  background: var(--primary-color);
  border-radius: var(--border-radius-full);
}

.thumbnail-item {
  flex: 0 0 120px;
  height: 80px;
  border-radius: var(--border-radius-md);
  overflow: hidden;
  cursor: pointer;
  transition: all var(--transition-normal);
  border: 2px solid transparent;
}

.thumbnail-item:hover {
  transform: scale(1.05);
  border-color: var(--primary-color);
}

.thumbnail-item.active {
  border-color: var(--primary-color);
  box-shadow: 0 0 20px rgba(79, 70, 229, 0.5);
}

.thumbnail-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform var(--transition-normal);
}

.thumbnail-item:hover .thumbnail-img {
  transform: scale(1.1);
}

.vr-btn {
  align-self: center;
  padding: var(--spacing-sm) var(--spacing-xl);
  background: var(--primary-gradient);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: var(--border-radius-full);
  color: var(--text-primary);
  font-size: 0.9rem;
  font-weight: 600;
  cursor: pointer;
  transition: all var(--transition-normal);
  box-shadow: var(--shadow-md);
}

.vr-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 10px 20px rgba(79, 70, 229, 0.4);
}

/* 4. 行程与活动 */
.timeline {
  position: relative;
  max-width: 800px;
  margin: 0 auto;
}

.timeline::before {
  content: '';
  position: absolute;
  left: 20px;
  top: 0;
  bottom: 0;
  width: 2px;
  background: var(--primary-gradient);
  border-radius: var(--border-radius-full);
}

.timeline-item {
  position: relative;
  margin-bottom: var(--spacing-2xl);
  padding-left: var(--spacing-xl);
  animation: fadeInUp 0.6s ease forwards;
  opacity: 0;
}

.timeline-item:nth-child(1) { animation-delay: 0.1s; }
.timeline-item:nth-child(2) { animation-delay: 0.2s; }
.timeline-item:nth-child(3) { animation-delay: 0.3s; }

.timeline-dot {
  position: absolute;
  left: 11px;
  top: 0;
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background: var(--primary-gradient);
  border: 3px solid var(--bg-dark);
  box-shadow: 0 0 10px rgba(79, 70, 229, 0.5);
  animation: pulse 2s infinite;
}

.timeline-line {
  position: absolute;
  left: 20px;
  top: 20px;
  bottom: -40px;
  width: 2px;
  background: var(--primary-gradient);
  border-radius: var(--border-radius-full);
}

.day-title {
  font-size: 1.3rem;
  font-weight: 600;
  margin-bottom: var(--spacing-lg);
  color: var(--text-primary);
}

.activities {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-lg);
}

.activity-card {
  background: var(--bg-card);
  backdrop-filter: blur(16px) saturate(180%);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: var(--border-radius-lg);
  padding: var(--spacing-lg);
  transition: all var(--transition-normal);
  box-shadow: var(--shadow-md);
}

.activity-card:hover {
  transform: translateX(5px);
  box-shadow: var(--shadow-lg);
  border-color: var(--primary-color);
}

.activity-name {
  font-size: 1.1rem;
  font-weight: 600;
  margin-bottom: var(--spacing-sm);
  color: var(--text-primary);
}

.activity-meta {
  display: flex;
  justify-content: space-between;
  margin-bottom: var(--spacing-sm);
  font-size: 0.9rem;
  color: var(--text-secondary);
}

.activity-duration {
  font-weight: 500;
}

.activity-price {
  font-weight: 600;
  color: var(--primary-color);
}

.activity-description {
  font-size: 0.9rem;
  line-height: 1.4;
  margin-bottom: var(--spacing-md);
  color: var(--text-secondary);
}

.book-activity-btn {
  padding: var(--spacing-xs) var(--spacing-md);
  background: var(--primary-gradient);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: var(--border-radius-full);
  color: var(--text-primary);
  font-size: 0.8rem;
  font-weight: 600;
  cursor: pointer;
  transition: all var(--transition-normal);
  box-shadow: var(--shadow-sm);
}

.book-activity-btn:hover {
  transform: translateY(-2px);
  box-shadow: var(--shadow-md);
}

.activity-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: var(--spacing-sm);
}

.included-badge {
  background: linear-gradient(135deg, #10b981, #059669);
  color: white;
  padding: 2px 8px;
  border-radius: var(--border-radius-full);
  font-size: 0.7rem;
  font-weight: 600;
}

.activity-price.free {
  color: #10b981;
}

.activity-highlights {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--spacing-xs);
  margin-bottom: var(--spacing-sm);
}

.highlight-label {
  font-size: 0.8rem;
  color: var(--text-secondary);
}

.highlight-chip {
  background: rgba(255, 255, 255, 0.1);
  padding: 2px 8px;
  border-radius: var(--border-radius-full);
  font-size: 0.75rem;
  color: var(--text-secondary);
}

.included-activity {
  border-color: rgba(16, 185, 129, 0.3);
  background: rgba(16, 185, 129, 0.05);
}

/* 5. 用户点评 */
.review-summary {
  display: flex;
  gap: var(--spacing-2xl);
  margin-bottom: var(--spacing-xl);
  align-items: center;
  justify-content: center;
  flex-wrap: wrap;
}

.overall-rating {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--spacing-sm);
}

.rating-circle {
  position: relative;
  width: 150px;
  height: 150px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.rating-svg {
  width: 100%;
  height: 100%;
  transform: rotate(-90deg);
}

.rating-value {
  position: absolute;
  font-size: 1.8rem;
  font-weight: 700;
  color: var(--text-primary);
}

.rating-label {
  font-size: 1rem;
  color: var(--text-secondary);
}

.rating-details {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-lg);
}

.rating-item {
  display: flex;
  align-items: center;
  gap: var(--spacing-md);
}

.rating-name {
  width: 80px;
  font-size: 0.9rem;
  color: var(--text-secondary);
}

.rating-stars {
  flex: 1;
  display: flex;
  gap: 2px;
}

.rating-percentage {
  width: 50px;
  text-align: right;
  font-size: 0.8rem;
  color: var(--text-secondary);
}

.review-filters {
  display: flex;
  gap: var(--spacing-md);
  margin-bottom: var(--spacing-xl);
  justify-content: center;
  flex-wrap: wrap;
}

.filter-btn {
  padding: var(--spacing-sm) var(--spacing-md);
  background: var(--bg-card);
  backdrop-filter: blur(16px) saturate(180%);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: var(--border-radius-full);
  color: var(--text-secondary);
  font-size: 0.9rem;
  cursor: pointer;
  transition: all var(--transition-normal);
}

.filter-btn:hover {
  background: rgba(255, 255, 255, 0.1);
  color: var(--text-primary);
}

.filter-btn.active {
  background: var(--primary-gradient);
  color: var(--text-primary);
  box-shadow: 0 0 20px rgba(79, 70, 229, 0.5);
}

.reviews-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: var(--spacing-xl);
  margin-bottom: var(--spacing-xl);
}

.review-card {
  background: var(--bg-card);
  backdrop-filter: blur(16px) saturate(180%);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: var(--border-radius-lg);
  padding: var(--spacing-lg);
  transition: all var(--transition-normal);
  box-shadow: var(--shadow-md);
}

.review-card:hover {
  transform: translateY(-5px);
  box-shadow: var(--shadow-lg);
  border-color: var(--primary-color);
}

.review-header {
  display: flex;
  align-items: center;
  gap: var(--spacing-md);
  margin-bottom: var(--spacing-md);
}

.review-avatar {
  width: 50px;
  height: 50px;
  border-radius: 50%;
  object-fit: cover;
}

.review-user-info {
  flex: 1;
}

.review-username {
  font-size: 1rem;
  font-weight: 600;
  color: var(--text-primary);
  margin-bottom: 2px;
}

.review-time {
  font-size: 0.8rem;
  color: var(--text-secondary);
}

.review-rating {
  display: flex;
  gap: 2px;
}

.review-content {
  font-size: 0.9rem;
  line-height: 1.4;
  margin-bottom: var(--spacing-md);
  color: var(--text-secondary);
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
  text-overflow: ellipsis;
}

.review-actions {
  display: flex;
  justify-content: flex-end;
}

.like-btn {
  display: flex;
  align-items: center;
  gap: var(--spacing-xs);
  background: transparent;
  border: none;
  color: var(--text-secondary);
  font-size: 0.8rem;
  cursor: pointer;
  transition: all var(--transition-normal);
  padding: var(--spacing-xs) var(--spacing-sm);
  border-radius: var(--border-radius-sm);
}

.like-btn:hover {
  background: rgba(255, 255, 255, 0.1);
  color: var(--text-primary);
}

.like-icon {
  font-size: 1rem;
}

.load-more-btn {
  display: block;
  margin: 0 auto;
  padding: var(--spacing-sm) var(--spacing-xl);
  background: var(--bg-card);
  backdrop-filter: blur(16px) saturate(180%);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: var(--border-radius-full);
  color: var(--text-secondary);
  font-size: 0.9rem;
  cursor: pointer;
  transition: all var(--transition-normal);
  box-shadow: var(--shadow-md);
}

.load-more-btn:hover {
  background: var(--primary-gradient);
  color: var(--text-primary);
  transform: translateY(-2px);
  box-shadow: var(--shadow-lg);
}

/* 6. 预订面板 */
.booking-panel {
  background: var(--bg-card);
  backdrop-filter: blur(16px) saturate(180%);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: var(--border-radius-lg);
  padding: var(--spacing-xl);
  box-shadow: var(--shadow-lg);
  max-width: 600px;
  margin: 0 auto;
  transition: all var(--transition-normal);
  will-change: transform, box-shadow;
  position: relative;
  z-index: 999;
}

/* 预订面板遮罩层 */
.booking-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.6);
  z-index: 998;
  display: none;
}

/* 当预订面板可见时显示遮罩层 */
.booking-section.active .booking-overlay {
  display: block;
}

.booking-form {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-xl);
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-sm);
}

.form-group label {
  font-size: 1rem;
  font-weight: 600;
  color: var(--text-primary);
}

.date-picker {
  display: flex;
  align-items: center;
  gap: var(--spacing-md);
  flex-wrap: wrap;
}

.date-input {
  flex: 1;
  min-width: 200px;
  position: relative;
}

.date-input input {
  width: 100%;
  padding: var(--spacing-sm) var(--spacing-md);
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: var(--border-radius-md);
  color: var(--text-primary);
  font-size: 0.9rem;
  transition: all var(--transition-normal);
}

.date-input input:focus {
  outline: none;
  border-color: var(--primary-color);
  box-shadow: 0 0 20px rgba(79, 70, 229, 0.3);
}

.date-label {
  position: absolute;
  top: -20px;
  left: var(--spacing-md);
  font-size: 0.8rem;
  color: var(--text-secondary);
}

.date-separator {
  color: var(--text-secondary);
  font-size: 1.2rem;
  font-weight: 600;
}

.people-selector {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-lg);
}

.people-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: var(--spacing-md);
}

.people-label {
  font-size: 0.9rem;
  color: var(--text-secondary);
  min-width: 80px;
}

.people-controls {
  display: flex;
  align-items: center;
  gap: var(--spacing-md);
  flex: 1;
  max-width: 200px;
}

.control-btn {
  width: 30px;
  height: 30px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.2);
  color: var(--text-primary);
  font-size: 1.1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all var(--transition-normal);
  display: flex;
  align-items: center;
  justify-content: center;
}

.control-btn:hover:not(:disabled) {
  background: var(--primary-gradient);
  transform: scale(1.1);
  box-shadow: 0 0 10px rgba(79, 70, 229, 0.5);
}

.control-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.people-count {
  font-size: 1rem;
  font-weight: 600;
  color: var(--text-primary);
  min-width: 30px;
  text-align: center;
}

.people-price {
  font-size: 0.9rem;
  color: var(--primary-color);
  font-weight: 600;
}

.addon-options {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-md);
}

.addon-item {
  display: flex;
  align-items: center;
  gap: var(--spacing-md);
  flex-wrap: wrap;
}

.addon-item input[type="checkbox"] {
  width: 18px;
  height: 18px;
  accent-color: var(--primary-color);
  cursor: pointer;
}

.addon-item label {
  flex: 1;
  font-size: 0.9rem;
  color: var(--text-secondary);
  cursor: pointer;
}

.addon-price {
  font-size: 0.9rem;
  color: var(--primary-color);
  font-weight: 600;
}

.price-summary {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-sm);
  padding: var(--spacing-lg);
  background: rgba(255, 255, 255, 0.05);
  border-radius: var(--border-radius-md);
  border: 1px solid rgba(255, 255, 255, 0.1);
  transition: all var(--transition-normal);
}

.price-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 0.9rem;
}

.price-label {
  color: var(--text-secondary);
}

.price-value {
  color: var(--text-primary);
  font-weight: 500;
}

.price-item.total {
  border-top: 1px solid rgba(255, 255, 255, 0.1);
  padding-top: var(--spacing-sm);
  margin-top: var(--spacing-sm);
  font-size: 1.1rem;
}

.total-price {
  font-size: 1.3rem;
  font-weight: 700;
  color: var(--primary-color);
  animation: price-pulse 1s ease-in-out;
}

@keyframes price-pulse {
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

.book-now-btn {
  padding: var(--spacing-md) var(--spacing-xl);
  background: var(--primary-gradient);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: var(--border-radius-full);
  color: var(--text-primary);
  font-size: 1.1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all var(--transition-normal);
  box-shadow: var(--shadow-md);
  animation: pulse 2s infinite;
  width: 100%;
}

.book-now-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 10px 20px rgba(79, 70, 229, 0.4);
}

/* 预订面板响应式设计 */
@media (max-width: 768px) {
  .booking-panel {
    padding: var(--spacing-lg);
    margin: 0 var(--spacing-md);
  }
  
  .date-picker {
    flex-direction: column;
    align-items: stretch;
  }
  
  .date-input {
    min-width: auto;
  }
  
  .people-item {
    flex-direction: column;
    align-items: stretch;
    text-align: left;
  }
  
  .people-controls {
    max-width: none;
  }
  
  .book-now-btn {
    font-size: 1rem;
    padding: var(--spacing-sm) var(--spacing-lg);
  }
}

@media (max-width: 480px) {
  .booking-panel {
    padding: var(--spacing-md);
    margin: 0 var(--spacing-sm);
  }
  
  .form-group label {
    font-size: 0.9rem;
  }
  
  .date-input input {
    font-size: 0.8rem;
    padding: var(--spacing-xs) var(--spacing-sm);
  }
  
  .people-label {
    font-size: 0.8rem;
  }
  
  .control-btn {
    width: 28px;
    height: 28px;
    font-size: 1rem;
  }
  
  .addon-item label {
    font-size: 0.8rem;
  }
  
  .price-item {
    font-size: 0.8rem;
  }
  
  .total-price {
    font-size: 1.1rem;
  }
  
  .book-now-btn {
    font-size: 0.9rem;
    padding: var(--spacing-xs) var(--spacing-md);
  }
}

/* 底部悬浮预订条（移动端） */
.mobile-booking-bar {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  background: var(--bg-card);
  backdrop-filter: blur(16px) saturate(180%);
  border-top: 1px solid rgba(255, 255, 255, 0.2);
  padding: var(--spacing-lg);
  display: flex;
  justify-content: space-between;
  align-items: center;
  box-shadow: 0 -5px 20px rgba(0, 0, 0, 0.2);
  z-index: 999;
  display: none;
  transition: all var(--transition-normal);
}

.bar-price {
  font-size: 1.2rem;
  font-weight: 600;
  color: var(--primary-color);
}

.bar-book-btn {
  padding: var(--spacing-sm) var(--spacing-xl);
  background: var(--primary-gradient);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: var(--border-radius-full);
  color: var(--text-primary);
  font-size: 0.9rem;
  font-weight: 600;
  cursor: pointer;
  transition: all var(--transition-normal);
  box-shadow: var(--shadow-md);
  animation: pulse 2s infinite;
  white-space: nowrap;
}

.bar-book-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 10px 20px rgba(79, 70, 229, 0.4);
}

/* 移动端响应式优化 */
@media (max-width: 768px) {
  .mobile-booking-bar {
    display: flex;
    padding: var(--spacing-md);
  }
  
  .bar-price {
    font-size: 1.1rem;
  }
  
  .bar-book-btn {
    padding: var(--spacing-xs) var(--spacing-lg);
    font-size: 0.8rem;
  }
  
  /* 确保区块间距适合移动端 */
  section {
    padding: var(--spacing-xl) 0;
  }
  
  /* 确保文字大小适合移动端 */
  .scenic-name {
    font-size: 2.5rem;
  }
  
  .section-title {
    font-size: 1.8rem;
  }
  
  .description {
    font-size: 1rem;
  }
  
  /* 确保图片在移动端正确显示 */
  .hero-image {
    object-fit: cover;
  }
  
  .gallery-main-img {
    object-fit: cover;
  }
  
  /* 确保按钮在移动端易于点击 */
  .book-btn,
  .vr-btn,
  .book-activity-btn,
  .load-more-btn {
    padding: var(--spacing-sm) var(--spacing-md);
    font-size: 0.8rem;
  }
  
  /* 确保表单元素在移动端易于操作 */
  .date-input input,
  .control-btn {
    height: 44px;
    font-size: 1rem;
  }
  
  /* 确保点评卡片在移动端正确显示 */
  .review-card {
    padding: var(--spacing-md);
  }
  
  /* 确保时间线在移动端正确显示 */
  .timeline-item {
    padding-left: var(--spacing-lg);
  }
  
  .timeline-dot {
    left: 6px;
    width: 16px;
    height: 16px;
  }
  
  .timeline-line {
    left: 15px;
  }
}

@media (max-width: 480px) {
  .mobile-booking-bar {
    padding: var(--spacing-sm);
  }
  
  .bar-price {
    font-size: 1rem;
  }
  
  .bar-book-btn {
    padding: var(--spacing-xs) var(--spacing-md);
    font-size: 0.7rem;
  }
  
  .scenic-name {
    font-size: 2rem;
  }
  
  .section-title {
    font-size: 1.5rem;
  }
  
  .description {
    font-size: 0.9rem;
  }
  
  .container {
    padding: 0 var(--spacing-sm);
  }
  
  section {
    padding: var(--spacing-lg) 0;
  }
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
  transition: all var(--transition-normal);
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

@keyframes slideInLeft {
  from {
    opacity: 0;
    transform: translateX(-30px);
  }
  to {
    opacity: 1;
    transform: translateX(0);
  }
}

@keyframes slideInRight {
  from {
    opacity: 0;
    transform: translateX(30px);
  }
  to {
    opacity: 1;
    transform: translateX(0);
  }
}

/* 响应式设计 */
@media (max-width: 1200px) {
  .overview-content {
    grid-template-columns: 1fr;
  }
  
  .floating-nav {
    right: var(--spacing-lg);
  }
  
  .floating-booking {
    right: var(--spacing-lg);
    bottom: var(--spacing-lg);
  }
  
  .reviews-grid {
    grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
  }
}

@media (max-width: 992px) {
  .scenic-name {
    font-size: 3.5rem;
  }
  
  .overview-content {
    gap: var(--spacing-xl);
  }
  
  .main-image {
    height: 70vh;
  }
}

@media (max-width: 768px) {
  .scenic-name {
    font-size: 2.5rem;
  }
  
  .floating-nav {
    display: none;
  }
  
  .floating-booking {
    display: none;
  }
  
  .mobile-booking-bar {
    display: flex;
  }
  
  .review-summary {
    flex-direction: column;
    align-items: flex-start;
  }
  
  .reviews-grid {
    grid-template-columns: 1fr;
  }
  
  .date-picker {
    flex-direction: column;
    align-items: stretch;
  }
  
  .date-input {
    min-width: auto;
  }
  
  .people-item {
    flex-direction: column;
    align-items: stretch;
    text-align: left;
  }
  
  .people-controls {
    max-width: none;
  }
  
  .main-image {
    height: 60vh;
  }
  
  .thumbnail-item {
    flex: 0 0 100px;
    height: 70px;
  }
  
  .timeline::before {
    left: 15px;
  }
  
  .timeline-dot {
    left: 6px;
    width: 16px;
    height: 16px;
  }
  
  .timeline-line {
    left: 15px;
  }
  
  .timeline-item {
    padding-left: var(--spacing-lg);
  }
  
  .booking-panel {
    margin: 0 var(--spacing-md);
  }
}

@media (max-width: 576px) {
  .hero-content {
    padding: 0 var(--spacing-lg);
  }
  
  .scenic-name {
    font-size: 2rem;
  }
  
  .container {
    padding: 0 var(--spacing-md);
  }
  
  .section-title {
    font-size: 1.8rem;
  }
  
  .highlight-tags {
    gap: var(--spacing-sm);
  }
  
  .highlight-tag {
    font-size: 0.8rem;
    padding: var(--spacing-xs) var(--spacing-sm);
  }
  
  .info-card {
    padding: var(--spacing-lg);
  }
  
  .main-image {
    height: 50vh;
  }
  
  .thumbnail-bar {
    gap: var(--spacing-sm);
  }
  
  .thumbnail-item {
    flex: 0 0 80px;
    height: 60px;
  }
  
  .booking-panel {
    padding: var(--spacing-lg);
    margin: 0 var(--spacing-sm);
  }
  
  .mobile-booking-bar {
    padding: var(--spacing-md);
  }
  
  .bar-price {
    font-size: 1rem;
  }
  
  .bar-book-btn {
    padding: var(--spacing-xs) var(--spacing-md);
    font-size: 0.8rem;
  }
  
  .back-to-top {
    bottom: 80px;
    right: var(--spacing-lg);
  }
  
  .theme-switcher {
    top: var(--spacing-lg);
    right: var(--spacing-lg);
  }
  
  .mouse-glow {
    display: none;
  }
  
  .aurora {
    display: none;
  }
  
  .particle-container canvas {
    display: none;
  }
  
  .particle-container {
    background: var(--bg-dark);
  }
}

@media (max-width: 480px) {
  .scenic-name {
    font-size: 1.8rem;
  }
  
  .section-title {
    font-size: 1.5rem;
  }
  
  .description {
    font-size: 0.9rem;
  }
  
  .container {
    padding: 0 var(--spacing-sm);
  }
  
  section {
    padding: var(--spacing-lg) 0;
  }
  
  .mobile-booking-bar {
    padding: var(--spacing-sm);
  }
  
  .bar-price {
    font-size: 0.9rem;
  }
  
  .bar-book-btn {
    padding: var(--spacing-xs) var(--spacing-sm);
    font-size: 0.7rem;
  }
  
  .back-to-top {
    bottom: 70px;
    right: var(--spacing-md);
    width: 40px;
    height: 40px;
  }
  
  .back-to-top-icon {
    font-size: 1.2rem;
  }
  
  .theme-switcher {
    top: var(--spacing-md);
    right: var(--spacing-md);
  }
  
  .theme-btn {
    width: 35px;
    height: 35px;
  }
}
</style>
