<template>
  <div 
    class="line-product-card"
    :class="{ 'hoverable': hoverable, [`type-${productType}`]: true }"
    @click="goToDetail"
  >
    <!-- 装饰背景 -->
    <div class="card-decoration">
      <svg class="decoration-svg" viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
        <path class="decoration-line" d="M0,100 Q50,50 100,100 T200,100" />
        <circle class="decoration-dot" cx="30" cy="30" r="1.5" />
        <circle class="decoration-dot" cx="170" cy="40" r="1" />
        <circle class="decoration-dot" cx="150" cy="160" r="1.5" />
        <circle class="decoration-dot" cx="40" cy="170" r="1" />
      </svg>
    </div>

    <!-- 图片区域 -->
    <div class="card-image-wrapper">
      <div class="card-image">
        <img :src="imageUrl" :alt="product.name" loading="lazy">
        <!-- 类型图标 -->
        <div class="type-icon">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <!-- 景点：山水+城楼 -->
            <g v-if="productType === 'attraction'">
              <path d="M3,20 L8,12 L12,16 L16,10 L21,20" stroke="#FF7A28" stroke-width="1.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
              <rect x="14" y="6" width="6" height="8" stroke="#FF7A28" stroke-width="1.5" fill="none"/>
              <path d="M14,6 L17,3 L20,6" stroke="#FF7A28" stroke-width="1.5" fill="none" stroke-linejoin="round"/>
              <rect x="16" y="9" width="2" height="2" stroke="#FF7A28" stroke-width="1" fill="none"/>
            </g>
            <!-- 酒店：建筑+床 -->
            <g v-else-if="productType === 'hotel'">
              <rect x="4" y="6" width="12" height="14" stroke="#FF7A28" stroke-width="1.5" fill="none"/>
              <rect x="6" y="8" width="3" height="3" stroke="#FF7A28" stroke-width="1" fill="none"/>
              <rect x="11" y="8" width="3" height="3" stroke="#FF7A28" stroke-width="1" fill="none"/>
              <rect x="6" y="13" width="8" height="5" stroke="#FF7A28" stroke-width="1" fill="none"/>
              <path d="M4,20 L20,20" stroke="#FF7A28" stroke-width="1.5" stroke-linecap="round"/>
            </g>
            <!-- 餐饮：餐具 -->
            <g v-else-if="productType === 'restaurant'">
              <path d="M6,4 L6,14 C6,16 8,17 8,17" stroke="#FF7A28" stroke-width="1.5" fill="none" stroke-linecap="round"/>
              <path d="M10,4 L10,14 C10,16 12,17 12,17" stroke="#FF7A28" stroke-width="1.5" fill="none" stroke-linecap="round"/>
              <path d="M16,8 C16,8 18,8 18,12 C18,16 16,17 16,17" stroke="#FF7A28" stroke-width="1.5" fill="none" stroke-linecap="round"/>
              <path d="M14,20 C14,18 16,17 18,17 C20,17 22,18 22,20" stroke="#FF7A28" stroke-width="1.5" fill="none" stroke-linecap="round"/>
            </g>
            <!-- 线路：路线+指南针 -->
            <g v-else-if="productType === 'tour' || productType === 'route'">
              <path d="M2,12 L8,8 L14,14 L22,6" stroke="#FF7A28" stroke-width="1.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
              <circle cx="18" cy="16" r="4" stroke="#FF7A28" stroke-width="1.5" fill="none"/>
              <path d="M18,14 L19,16 L18,18 L17,16 Z" stroke="#FF7A28" stroke-width="1" fill="none"/>
            </g>
            <!-- 游记：钢笔+相机 -->
            <g v-else-if="productType === 'post' || productType === 'travel-note'">
              <path d="M4,20 L8,16 L16,8 L18,6 L20,8 L18,10 L10,18 Z" stroke="#FF7A28" stroke-width="1.5" fill="none" stroke-linejoin="round"/>
              <rect x="14" y="4" width="6" height="4" stroke="#FF7A28" stroke-width="1" fill="none"/>
              <circle cx="17" cy="6" r="1" stroke="#FF7A28" stroke-width="1" fill="none"/>
            </g>
            <!-- 默认图标 -->
            <g v-else>
              <rect x="4" y="4" width="16" height="16" stroke="#FF7A28" stroke-width="1.5" fill="none"/>
              <circle cx="12" cy="12" r="4" stroke="#FF7A28" stroke-width="1.5" fill="none"/>
            </g>
          </svg>
        </div>
      </div>
      <!-- 价格标签 -->
      <div class="price-tag" v-if="showPrice">
        <span class="price-symbol">¥</span>
        <span class="price-value">{{ price }}</span>
        <span class="price-unit" v-if="priceUnit">/{{ priceUnit }}</span>
      </div>
    </div>

    <!-- 信息区域 -->
    <div class="card-info">
      <!-- 标题行 -->
      <div class="title-row">
        <h3 class="product-name">{{ product.name }}</h3>
      </div>

      <!-- 标签行 -->
      <div class="tags-row" v-if="tags.length > 0">
        <span v-for="(tag, index) in tags" :key="index" class="line-tag">
          {{ tag }}
        </span>
      </div>

      <!-- 评分行 -->
      <div class="rating-row" v-if="showRating && product.rating">
        <div class="star-rating">
          <svg v-for="n in 5" :key="n" width="14" height="14" viewBox="0 0 24 24" fill="none">
            <path d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z" 
                  :stroke="n <= Math.round(product.rating) ? '#FF7A28' : '#ccc'"
                  :fill="n <= Math.round(product.rating) ? 'none' : 'none'"
                  stroke-width="1.5"/>
          </svg>
        </div>
        <span class="rating-value">{{ product.rating }}</span>
        <span class="review-count" v-if="product.review_count">({{ product.review_count }}评价)</span>
      </div>

      <!-- 位置行 -->
      <div class="location-row" v-if="product.location || product.city">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" class="location-icon">
          <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z" stroke="#FF7A28" stroke-width="1.5" fill="none"/>
          <circle cx="12" cy="9" r="2" stroke="#FF7A28" stroke-width="1.5" fill="none"/>
        </svg>
        <span class="location-text">{{ product.location || product.city }}</span>
      </div>

      <!-- 按钮 -->
      <div class="action-row">
        <button class="line-btn" @click.stop="goToDetail">
          查看详情
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue';
import { useRouter } from 'vue-router';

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

// 计算产品类型
const productType = computed(() => {
  return props.type || props.product.product_type || props.product.type || 'attraction';
});

// 图片URL
const imageUrl = computed(() => {
  return props.product.cover_image || props.product.image || props.product.thumbnail || '/default-image.jpg';
});

// 价格
const price = computed(() => {
  return props.product.price_start || props.product.price || props.product.min_price || 0;
});

// 价格单位
const priceUnit = computed(() => {
  return props.product.price_unit || (productType.value === 'hotel' ? '晚' : '起');
});

// 标签
const tags = computed(() => {
  const tags = [];
  if (props.product.tags && Array.isArray(props.product.tags)) {
    tags.push(...props.product.tags.slice(0, 2));
  }
  if (props.product.category) {
    tags.unshift(props.product.category);
  }
  const typeLabels = {
    'attraction': '景点',
    'hotel': '酒店',
    'restaurant': '餐饮',
    'tour': '线路',
    'route': '线路',
    'post': '游记',
    'travel-note': '游记'
  };
  if (typeLabels[productType.value] && !tags.includes(typeLabels[productType.value])) {
    tags.unshift(typeLabels[productType.value]);
  }
  return tags.slice(0, 2);
});

// 跳转到详情页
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
.line-product-card {
  position: relative;
  border: 1.5px solid #FF7A28;
  border-radius: 12px;
  background: transparent;
  overflow: hidden;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  flex-direction: column;
  height: 100%;
}

.line-product-card.hoverable:hover {
  border-width: 2px;
  border-color: #FF944D;
  transform: translateY(-4px);
}

.line-product-card.hoverable:hover .type-icon {
  transform: rotate(3deg) scale(1.05);
}

.line-product-card.hoverable:hover .line-btn {
  border-width: 2px;
  background: linear-gradient(135deg, rgba(255, 122, 40, 0.1), rgba(255, 148, 77, 0.05));
}

.card-decoration {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  pointer-events: none;
  z-index: 0;
  opacity: 0.1;
  overflow: hidden;
}

.decoration-svg {
  width: 100%;
  height: 100%;
}

.decoration-line {
  stroke: #FF7A28;
  stroke-width: 1;
  fill: none;
}

.decoration-dot {
  fill: #FF7A28;
}

.card-image-wrapper {
  position: relative;
  padding: 12px;
  z-index: 1;
}

.card-image {
  position: relative;
  border: 1.5px solid #FF7A28;
  border-radius: 12px;
  overflow: hidden;
  aspect-ratio: 16 / 10;
}

.card-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
  transition: transform 0.3s ease;
}

.line-product-card.hoverable:hover .card-image img {
  transform: scale(1.05);
}

.type-icon {
  position: absolute;
  top: 8px;
  right: 8px;
  width: 32px;
  height: 32px;
  background: rgba(255, 255, 255, 0.95);
  border: 1.5px solid #FF7A28;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.3s ease;
  z-index: 2;
}

.type-icon svg {
  width: 20px;
  height: 20px;
}

.price-tag {
  position: absolute;
  bottom: 20px;
  right: 20px;
  background: rgba(255, 255, 255, 0.95);
  border: 1.5px solid #FF7A28;
  border-radius: 20px;
  padding: 4px 12px;
  display: flex;
  align-items: baseline;
  gap: 2px;
  z-index: 2;
}

.price-symbol {
  font-size: 12px;
  color: #FF7A28;
  font-weight: 600;
}

.price-value {
  font-size: 18px;
  color: #FF7A28;
  font-weight: 700;
}

.price-unit {
  font-size: 12px;
  color: #FF7A28;
}

.card-info {
  padding: 0 12px 12px;
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 8px;
  z-index: 1;
}

.title-row {
  display: flex;
  align-items: flex-start;
  gap: 8px;
}

.product-name {
  font-size: 16px;
  font-weight: 600;
  color: #333;
  margin: 0;
  line-height: 1.4;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.tags-row {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.line-tag {
  display: inline-flex;
  align-items: center;
  padding: 2px 10px;
  background: transparent;
  border: 1.5px solid #FF7A28;
  border-radius: 20px;
  color: #FF7A28;
  font-size: 12px;
  font-weight: 500;
}

.rating-row {
  display: flex;
  align-items: center;
  gap: 6px;
}

.star-rating {
  display: flex;
  gap: 2px;
}

.rating-value {
  font-size: 14px;
  font-weight: 600;
  color: #FF7A28;
}

.review-count {
  font-size: 12px;
  color: #666;
}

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
  color: #666;
}

.action-row {
  margin-top: auto;
  padding-top: 8px;
}

.line-btn {
  width: 100%;
  padding: 8px 16px;
  background: transparent;
  border: 1.5px solid #FF7A28;
  border-radius: 8px;
  color: #FF7A28;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
}

.line-btn:hover {
  border-width: 2px;
  background: linear-gradient(135deg, rgba(255, 122, 40, 0.1), rgba(255, 148, 77, 0.05));
}

@media (max-width: 768px) {
  .line-product-card {
    border-width: 1px;
    border-radius: 8px;
  }

  .card-image-wrapper {
    padding: 8px;
  }

  .card-image {
    border-width: 1px;
    border-radius: 8px;
  }

  .type-icon {
    width: 28px;
    height: 28px;
    border-width: 1px;
  }

  .type-icon svg {
    width: 16px;
    height: 16px;
  }

  .price-tag {
    border-width: 1px;
    padding: 2px 8px;
    bottom: 16px;
    right: 16px;
  }

  .price-value {
    font-size: 16px;
  }

  .card-info {
    padding: 0 8px 8px;
    gap: 6px;
  }

  .product-name {
    font-size: 14px;
  }

  .line-tag {
    border-width: 1px;
    font-size: 11px;
    padding: 1px 8px;
  }

  .line-btn {
    border-width: 1px;
    font-size: 13px;
    padding: 6px 12px;
  }
}

.type-attraction .type-icon { background: rgba(255, 247, 237, 0.95); }
.type-hotel .type-icon { background: rgba(255, 251, 235, 0.95); }
.type-restaurant .type-icon { background: rgba(255, 253, 240, 0.95); }
.type-tour .type-icon, .type-route .type-icon { background: rgba(255, 245, 240, 0.95); }
.type-post .type-icon, .type-travel-note .type-icon { background: rgba(255, 250, 245, 0.95); }
</style>
