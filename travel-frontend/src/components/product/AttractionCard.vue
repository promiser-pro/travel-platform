<template>
  <div class="product-card" @click="goToDetail">
    <!-- 图片区域 -->
    <div class="card-image-container">
      <img :src="imageUrl" :alt="product.name" class="card-image">
      <!-- 价格标签 -->
      <div class="price-tag" v-if="showPrice">
        ¥{{ price }}{{ priceUnit }}
      </div>
    </div>

    <!-- 信息区域 -->
    <div class="card-content">
      <!-- 景点名称 -->
      <h3 class="card-title">{{ product.name }}</h3>

      <!-- 标签组 -->
      <div class="tags-container">
        <span class="tag">景点</span>
        <span class="tag" v-if="isHot">热门</span>
      </div>

      <!-- 评分区域 -->
      <div class="rating-container" v-if="showRating && product.rating">
        <div class="star-rating">
          <svg v-for="n in 5" :key="n" width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z" 
                  :style="{ color: n <= Math.round(product.rating) ? '#ff7d26' : '#ccc' }"/>
          </svg>
        </div>
        <span class="rating-text">{{ product.rating }} ({{ product.review_count || 0 }}条评价)</span>
      </div>

      <!-- 位置信息 -->
      <div class="location-container" v-if="product.location || product.city">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" class="location-icon">
          <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z" stroke="#999999" stroke-width="1.5" fill="none"/>
          <circle cx="12" cy="9" r="2" stroke="#999999" stroke-width="1.5" fill="none"/>
        </svg>
        <span class="location-text">{{ product.location || product.city }}</span>
      </div>

      <!-- 查看详情按钮 -->
      <button class="btn-detail" @click.stop="goToDetail">
        查看详情
      </button>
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
  return props.product.price_unit || '元起';
});

// 是否热门
const isHot = computed(() => {
  return props.product.is_hot || props.product.tags?.includes('热门') || false;
});

// 跳转到详情页
const goToDetail = () => {
  const slug = props.product.slug || props.product.id;
  if (slug) {
    router.push(`/attraction/${slug}`);
  }
};
</script>

<style scoped>
/* 卡片主容器（1:1还原） */
.product-card {
  width: 100%;
  background: #ffffff;
  border: 1px solid #eeeeee;
  border-radius: 12px;
  padding: 16px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.04);
  transition: all 0.3s ease;
  display: flex;
  flex-direction: column;
  height: 100%;
}

/* 卡片hover效果 */
.product-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0,0,0,0.06);
}

/* 图片区域 */
.card-image-container {
  position: relative;
  width: 100%;
  height: 180px;
  margin-bottom: 12px;
}

.card-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
  border-radius: 0;
}

/* 价格标签 */
.price-tag {
  position: absolute;
  top: 8px;
  right: 8px;
  background: #ff7d26;
  color: #ffffff;
  padding: 4px 8px;
  border-radius: 6px;
  font-size: 12px;
  font-weight: 500;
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
  background: #ff7d26;
  color: #ffffff;
  font-size: 12px;
  padding: 3px 6px;
  border-radius: 4px;
  margin-right: 6px;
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

/* 评分文字 */
.rating-text {
  font-size: 14px;
  color: #333333;
}

/* 位置容器 */
.location-container {
  display: flex;
  align-items: center;
  margin-bottom: 12px;
  gap: 6px;
}

/* 位置图标 */
.location-icon {
  flex-shrink: 0;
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
  border: 1px solid #ff7d26;
  background: transparent;
  color: #ff7d26;
  border-radius: 8px;
  text-align: center;
  line-height: 36px;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.3s;
  margin-top: auto;
}

.btn-detail:hover {
  background: rgba(255,125,38,0.1);
}

/* 响应式适配 */
@media (max-width: 768px) {
  .product-card {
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
}
</style>
