<template>
  <div 
    class="line-product-card"
    :class="{ 'hoverable': hoverable, [`type-${productType}`]: true }"
    @click="goToDetail"
  >
    <!-- 毛玻璃背景层 -->
    <div class="card-glass-bg"></div>
    
    <!-- 装饰背景 -->
    <div class="card-decoration">
      <svg class="decoration-svg" viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
        <path class="decoration-wave" d="M0,120 Q25,100 50,120 T100,120 T150,120 T200,120" />
        <path class="decoration-wave" d="M0,140 Q25,120 50,140 T100,140 T150,140 T200,140" />
        <path class="decoration-wave" d="M0,160 Q25,140 50,160 T100,160 T150,160 T200,160" />
        <circle class="decoration-dot" cx="20" cy="40" r="1" />
        <circle class="decoration-dot" cx="60" cy="80" r="1.5" />
        <circle class="decoration-dot" cx="140" cy="60" r="1" />
        <circle class="decoration-dot" cx="180" cy="100" r="1.5" />
        <circle class="decoration-dot" cx="40" cy="160" r="1" />
        <circle class="decoration-dot" cx="120" cy="180" r="1.5" />
      </svg>
    </div>

    <!-- 图片区域 -->
    <div class="card-image-wrapper">
      <div class="card-image">
        <!-- 类型标签 -->
        <div class="type-badge">
          <span class="type-icon-small">{{ typeEmoji }}</span>
          {{ typeLabel }}
        </div>
        
        <!-- 实际图片 -->
        <img 
          v-if="productImage && !imageError"
          :src="productImage" 
          :alt="product.name"
          class="product-cover-image"
          @error="handleImageError"
          @load="handleImageLoad"
        />
        
        <!-- SVG线条艺术图形（图片加载失败时显示） -->
        <div v-else class="line-art-container">
          <component 
            :is="lineArtComponent" 
            :variant="lineArtVariant"
            :color="lineColor"
            :stroke-width="1.5"
            class="line-art-graphic"
          />
        </div>
        
        <!-- 渐变遮罩 -->
        <div class="image-gradient-overlay"></div>
      </div>
      
      <!-- 价格标签 -->
      <div class="price-tag" v-if="showPrice">
        <span class="price-symbol">¥</span>
        <span class="price-value">{{ price }}</span>
        <span class="price-unit" v-if="priceUnit">{{ priceUnit }}</span>
      </div>
    </div>

    <!-- 信息区域 -->
    <div class="card-info">
      <!-- 标题行 -->
      <div class="title-row">
        <h3 class="product-name">{{ product.name }}</h3>
        <div class="rating-badge" v-if="product.rating">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" class="star-icon">
            <path d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z" 
                  fill="#f59e0b" stroke="#f59e0b" stroke-width="1.5"/>
          </svg>
          <span class="rating-value">{{ product.rating }}</span>
        </div>
      </div>

      <!-- 位置行 -->
      <div class="location-row" v-if="product.location || product.city">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" class="location-icon">
          <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z" stroke="#f59e0b" stroke-width="1.5" fill="none"/>
          <circle cx="12" cy="9" r="2" stroke="#f59e0b" stroke-width="1.5" fill="none"/>
        </svg>
        <span class="location-text">{{ product.location || product.city }}</span>
      </div>

      <!-- 标签行 -->
      <div class="tags-row" v-if="tags.length > 0">
        <span v-for="(tag, index) in tags" :key="index" class="line-tag">
          {{ tag }}
        </span>
      </div>

      <!-- 核心信息网格 -->
      <div class="quick-info-grid" v-if="quickInfoItems.length > 0">
        <div v-for="(item, index) in quickInfoItems" :key="index" class="quick-info-item">
          <span class="quick-info-icon">{{ item.icon }}</span>
          <span class="quick-info-text">{{ item.text }}</span>
        </div>
      </div>

      <!-- 按钮区域 -->
      <div class="action-row">
        <button class="line-btn" @click.stop="goToDetail">
          <span class="btn-text">查看详情</span>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" class="btn-arrow">
            <path d="M5 12h14M12 5l7 7-7 7" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue';
import { useRouter } from 'vue-router';
import { getProductLineArt, getVariantBySlug } from './ProductLineArt';

const props = defineProps({
  product: {
    type: Object,
    required: true
  },
  type: {
    type: String,
    default: ''
  },
  hoverable: {
    type: Boolean,
    default: true
  },
  showPrice: {
    type: Boolean,
    default: true
  },
  showRating: {
    type: Boolean,
    default: true
  }
});

const router = useRouter();
const imageError = ref(false);

const productType = computed(() => {
  return props.type || props.product.product_type || props.product.type || 'attraction';
});

const lineArtComponent = computed(() => {
  return getProductLineArt(props.product);
});

const lineArtVariant = computed(() => {
  return getVariantBySlug(props.product.slug, productType.value);
});

const lineColor = computed(() => {
  return '#f59e0b';
});

const productImage = computed(() => {
  return props.product.cover_image || props.product.imageUrl || props.product.image || null;
});

const price = computed(() => {
  return props.product.price_start || props.product.price || props.product.min_price || 0;
});

const priceUnit = computed(() => {
  return props.product.price_unit || (productType.value === 'hotel' ? '晚' : '起');
});

const typeLabel = computed(() => {
  const typeLabels = {
    'attraction': '景点',
    'hotel': '酒店',
    'restaurant': '餐饮',
    'tour': '线路',
    'route': '线路',
    'post': '游记',
    'travel-note': '游记'
  };
  return typeLabels[productType.value] || '产品';
});

const typeEmoji = computed(() => {
  const emojis = {
    'attraction': '🏔️',
    'hotel': '🏨',
    'restaurant': '🍽️',
    'tour': '🗺️',
    'route': '🗺️',
    'post': '📝',
    'travel-note': '📝'
  };
  return emojis[productType.value] || '📍';
});

const tags = computed(() => {
  const tags = [];
  if (props.product.tags && Array.isArray(props.product.tags)) {
    tags.push(...props.product.tags.slice(0, 2));
  }
  if (props.product.category && props.product.category !== typeLabel.value) {
    tags.push(props.product.category);
  }
  return tags.slice(0, 2);
});

const quickInfoItems = computed(() => {
  const items = [];
  if (props.product.duration) {
    items.push({ icon: '⏱️', text: props.product.duration });
  }
  if (props.product.best_season) {
    items.push({ icon: '🌸', text: props.product.best_season.split('（')[0] });
  }
  if (props.product.opening_hours) {
    items.push({ icon: '🕐', text: '已开放' });
  }
  return items.slice(0, 3);
});

const handleImageError = () => {
  imageError.value = true;
};

const handleImageLoad = () => {
  imageError.value = false;
};

const goToDetail = () => {
  const typeMap = {
    'attraction': 'attraction',
    'hotel': 'hotel',
    'restaurant': 'restaurant',
    'tour': 'tour',
    'route': 'route',
    'post': 'post',
    'travel-note': 'post'
  };
  
  const type = typeMap[productType.value] || 'attraction';
  const slug = props.product.slug || props.product.id;
  
  if (slug) {
    router.push(`/${type}/${slug}`);
  }
};
</script>

<style scoped>
/* ===== 卡片容器 ===== */
.line-product-card {
  position: relative;
  border-radius: 16px;
  background: rgba(30, 20, 15, 0.85);
  backdrop-filter: blur(16px) saturate(180%);
  -webkit-backdrop-filter: blur(16px) saturate(180%);
  overflow: hidden;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  flex-direction: column;
  height: 100%;
  border: 1px solid rgba(255, 200, 150, 0.2);
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
}

/* 毛玻璃背景层 */
.card-glass-bg {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: linear-gradient(135deg, 
    rgba(30, 20, 15, 0.9) 0%, 
    rgba(45, 30, 20, 0.85) 50%, 
    rgba(30, 20, 15, 0.9) 100%);
  z-index: 0;
}

/* Hover效果 */
.line-product-card.hoverable:hover {
  transform: translateY(-6px);
  box-shadow: 0 12px 40px rgba(245, 158, 11, 0.25);
  border-color: rgba(245, 158, 11, 0.4);
}

.line-product-card.hoverable:hover .card-glass-bg {
  background: linear-gradient(135deg, 
    rgba(35, 25, 18, 0.95) 0%, 
    rgba(50, 35, 22, 0.9) 50%, 
    rgba(35, 25, 18, 0.95) 100%);
}

.line-product-card.hoverable:hover .line-btn {
  background: linear-gradient(135deg, #f59e0b, #f97316);
  color: white;
  box-shadow: 0 4px 12px rgba(245, 158, 11, 0.3);
}

/* ===== 装饰背景 ===== */
.card-decoration {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  pointer-events: none;
  z-index: 1;
  opacity: 0.08;
  overflow: hidden;
}

.decoration-svg {
  width: 100%;
  height: 100%;
}

.decoration-wave {
  stroke: #f59e0b;
  stroke-width: 1;
  fill: none;
}

.decoration-dot {
  fill: #f59e0b;
}

/* ===== 图片区域 ===== */
.card-image-wrapper {
  position: relative;
  padding: 12px;
  z-index: 2;
}

.card-image {
  position: relative;
  border-radius: 12px;
  overflow: hidden;
  aspect-ratio: 16 / 10;
  background: rgba(0, 0, 0, 0.3);
  border: 1px solid rgba(255, 200, 150, 0.15);
}

/* 产品封面图片 */
.product-cover-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.3s ease;
}

.line-product-card.hoverable:hover .product-cover-image {
  transform: scale(1.05);
}

.line-art-container {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(255, 255, 255, 0.03);
  border-radius: 12px;
  overflow: hidden;
}

.line-art-graphic {
  width: 90%;
  height: 90%;
  transition: all 0.3s ease;
}

.line-product-card.hoverable:hover .line-art-graphic {
  transform: scale(1.02);
}

.line-product-card.hoverable:hover .line-art-graphic :deep(svg) {
  stroke-width: 2px;
}

/* 渐变遮罩 */
.image-gradient-overlay {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  height: 50%;
  background: linear-gradient(to top, rgba(30, 20, 15, 0.6), transparent);
  pointer-events: none;
}

/* 类型标签 */
.type-badge {
  position: absolute;
  top: 10px;
  left: 10px;
  background: rgba(30, 20, 15, 0.85);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(245, 158, 11, 0.4);
  border-radius: 20px;
  padding: 4px 12px;
  font-size: 12px;
  font-weight: 600;
  color: #f59e0b;
  z-index: 3;
  display: flex;
  align-items: center;
  gap: 4px;
}

.type-icon-small {
  font-size: 12px;
}

/* 价格标签 */
.price-tag {
  position: absolute;
  bottom: 22px;
  right: 22px;
  background: linear-gradient(135deg, #f59e0b, #f97316);
  border-radius: 20px;
  padding: 6px 14px;
  display: flex;
  align-items: baseline;
  gap: 2px;
  z-index: 3;
  box-shadow: 0 4px 12px rgba(245, 158, 11, 0.3);
}

.price-symbol {
  font-size: 12px;
  color: white;
  font-weight: 600;
}

.price-value {
  font-size: 20px;
  color: white;
  font-weight: 700;
}

.price-unit {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.9);
}

/* ===== 信息区域 ===== */
.card-info {
  padding: 0 14px 14px;
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 10px;
  z-index: 2;
}

/* 标题行 */
.title-row {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 8px;
}

.product-name {
  font-size: 16px;
  font-weight: 700;
  color: white;
  margin: 0;
  line-height: 1.4;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  flex: 1;
}

.rating-badge {
  display: flex;
  align-items: center;
  gap: 4px;
  background: rgba(245, 158, 11, 0.15);
  border: 1px solid rgba(245, 158, 11, 0.3);
  border-radius: 12px;
  padding: 2px 8px;
  flex-shrink: 0;
}

.rating-value {
  font-size: 13px;
  font-weight: 700;
  color: #f59e0b;
}

/* 位置行 */
.location-row {
  display: flex;
  align-items: center;
  gap: 6px;
}

.location-icon {
  flex-shrink: 0;
}

.location-text {
  font-size: 13px;
  color: rgba(255, 255, 255, 0.7);
}

/* 标签行 */
.tags-row {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.line-tag {
  display: inline-flex;
  align-items: center;
  padding: 3px 10px;
  background: rgba(245, 158, 11, 0.1);
  border: 1px solid rgba(245, 158, 11, 0.3);
  border-radius: 20px;
  color: #f59e0b;
  font-size: 11px;
  font-weight: 500;
}

/* 快速信息网格 */
.quick-info-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(80px, 1fr));
  gap: 8px;
  margin-top: 4px;
}

.quick-info-item {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 6px 10px;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 8px;
  border: 1px solid rgba(255, 200, 150, 0.1);
}

.quick-info-icon {
  font-size: 12px;
}

.quick-info-text {
  font-size: 11px;
  color: rgba(255, 255, 255, 0.7);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* 按钮 */
.action-row {
  margin-top: auto;
  padding-top: 8px;
}

.line-btn {
  width: 100%;
  padding: 10px 16px;
  background: rgba(245, 158, 11, 0.15);
  border: 1px solid rgba(245, 158, 11, 0.4);
  border-radius: 10px;
  color: #f59e0b;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
}

.btn-arrow {
  transition: transform 0.3s ease;
}

.line-product-card.hoverable:hover .btn-arrow {
  transform: translateX(4px);
}

/* ===== 响应式适配 ===== */
@media (max-width: 768px) {
  .line-product-card {
    border-radius: 12px;
  }

  .card-image-wrapper {
    padding: 10px;
  }

  .card-image {
    border-radius: 10px;
  }

  .type-badge {
    padding: 3px 10px;
    font-size: 11px;
  }

  .price-tag {
    padding: 4px 10px;
    bottom: 18px;
    right: 18px;
  }

  .price-value {
    font-size: 16px;
  }

  .card-info {
    padding: 0 10px 10px;
    gap: 8px;
  }

  .product-name {
    font-size: 14px;
  }

  .line-tag {
    font-size: 10px;
    padding: 2px 8px;
  }

  .line-btn {
    font-size: 13px;
    padding: 8px 14px;
  }
}

/* ===== 类型特定样式 ===== */
.type-attraction .type-badge {
  background: rgba(30, 20, 15, 0.85);
  border-color: rgba(245, 158, 11, 0.4);
}

.type-hotel .type-badge {
  background: rgba(30, 25, 20, 0.85);
  border-color: rgba(251, 191, 36, 0.4);
}

.type-restaurant .type-badge {
  background: rgba(30, 20, 15, 0.85);
  border-color: rgba(239, 68, 68, 0.4);
}

.type-tour .type-badge,
.type-route .type-badge {
  background: rgba(25, 30, 20, 0.85);
  border-color: rgba(34, 197, 94, 0.4);
}

.type-post .type-badge,
.type-travel-note .type-badge {
  background: rgba(30, 25, 30, 0.85);
  border-color: rgba(168, 85, 247, 0.4);
}
</style>
