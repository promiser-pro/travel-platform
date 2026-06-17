<template>
  <div class="forbidden-city-card" @click="goToDetail">
    <!-- 装饰背景 -->
    <div class="card-decoration">
      <svg class="decoration-svg" viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
        <!-- 波浪线条 -->
        <path class="decoration-wave" d="M0,120 Q25,100 50,120 T100,120 T150,120 T200,120" />
        <path class="decoration-wave" d="M0,140 Q25,120 50,140 T100,140 T150,140 T200,140" />
        <path class="decoration-wave" d="M0,160 Q25,140 50,160 T100,160 T150,160 T200,160" />
        <!-- 散点 -->
        <circle class="decoration-dot" cx="20" cy="40" r="1" />
        <circle class="decoration-dot" cx="60" cy="80" r="1.5" />
        <circle class="decoration-dot" cx="140" cy="60" r="1" />
        <circle class="decoration-dot" cx="180" cy="100" r="1.5" />
        <circle class="decoration-dot" cx="40" cy="160" r="1" />
        <circle class="decoration-dot" cx="120" cy="180" r="1.5" />
      </svg>
    </div>

    <!-- 图片区域 - 故宫线条艺术 -->
    <div class="card-image-wrapper">
      <div class="card-image">
        <!-- 类型标签 -->
        <div class="type-badge">
          景点
        </div>
        
        <!-- 故宫线条手绘图 -->
        <div class="line-art-container">
          <img 
            src="https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=detailed%20line%20drawing%20of%20Forbidden%20City%20太和殿%20with%20traditional%20Chinese%20architecture%2C%20ink%20style%2C%20white%20background%2C%20highly%20detailed%20line%20art&image_size=landscape_4_3" 
            alt="故宫博物院线条手绘图" 
            class="forbidden-city-svg"
          />
        </div>
        
        <!-- 类型图标 -->
        <div class="type-icon">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <!-- 简化太和殿 -->
            <path d="M4 16 L8 12 L12 8 L16 12 L20 16" stroke="#E60000" stroke-width="1.5" fill="none" stroke-linejoin="round"/>
            <line x1="6" y1="16" x2="6" y2="18" stroke="#E60000" stroke-width="1.5"/>
            <line x1="12" y1="16" x2="12" y2="18" stroke="#E60000" stroke-width="1.5"/>
            <line x1="18" y1="16" x2="18" y2="18" stroke="#E60000" stroke-width="1.5"/>
          </svg>
        </div>
      </div>
      <!-- 价格标签 -->
      <div class="price-tag">
        <span class="price-symbol">¥</span>
        <span class="price-value">60</span>
        <span class="price-unit">起</span>
      </div>
    </div>

    <!-- 信息区域 -->
    <div class="card-info">
      <!-- 标题行 -->
      <div class="title-row">
        <!-- 标题旁的故宫专属小图标 -->
        <div class="title-icon">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M4 16 L8 12 L12 8 L16 12 L20 16" stroke="#E60000" stroke-width="1.5" fill="none" stroke-linejoin="round"/>
            <line x1="6" y1="16" x2="6" y2="18" stroke="#E60000" stroke-width="1.5"/>
            <line x1="12" y1="16" x2="12" y2="18" stroke="#E60000" stroke-width="1.5"/>
            <line x1="18" y1="16" x2="18" y2="18" stroke="#E60000" stroke-width="1.5"/>
          </svg>
        </div>
        <h3 class="product-name">故宫博物院</h3>
      </div>

      <!-- 标签行 -->
      <div class="tags-row">
        <span class="line-tag">景点</span>
        <span class="line-tag">热门</span>
      </div>

      <!-- 评分和位置行 -->
      <div class="info-row">
        <!-- 评分 -->
        <div class="rating-section">
          <div class="star-rating">
            <svg v-for="n in 5" :key="n" width="14" height="14" viewBox="0 0 24 24" fill="none">
              <path d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z" 
                    :style="{ color: n <= Math.round(4.95) ? '#E60000' : 'transparent' }"
                    stroke-width="1.5"/>
            </svg>
          </div>
          <span class="rating-value">4.95</span>
          <span class="review-count">(23000条评价)</span>
        </div>
        
        <!-- 位置 -->
        <div class="location-section">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
            <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z" stroke="#E60000" stroke-width="1.5" fill="none"/>
            <circle cx="12" cy="9" r="2" stroke="#E60000" stroke-width="1.5" fill="none"/>
          </svg>
          <span class="location-text">北京市东城区</span>
        </div>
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
import { ref, computed } from 'vue';
import { useRouter } from 'vue-router';
import ForbiddenCityPanorama from './ProductLineArt/ForbiddenCityPanorama.vue';

const props = defineProps({
  hoverable: {
    type: Boolean,
    default: true
  }
});

const router = useRouter();

// 线条颜色
const lineColor = computed(() => '#E60000');

// 线条宽度
const strokeWidth = ref(1.5);

// 跳转到详情页
const goToDetail = () => {
  router.push('/attraction/forbidden-city');
};
</script>

<style scoped>
/* ===== 卡片容器 ===== */
.forbidden-city-card {
  position: relative;
  border: 1.5px solid #E60000;
  border-radius: 12px;
  background: transparent;
  overflow: hidden;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  flex-direction: column;
  height: 100%;
}

.forbidden-city-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  border-radius: 12px;
  pointer-events: none;
  z-index: 0;
}

/* Hover效果 */
.forbidden-city-card:hover {
  border-width: 2px;
  border-color: #FF3333;
  transform: translateY(-4px);
}

.forbidden-city-card:hover .type-icon {
  transform: rotate(3deg) scale(1.05);
}

.forbidden-city-card:hover .line-btn {
  border-width: 2px;
  background: linear-gradient(135deg, rgba(230, 0, 0, 0.1), rgba(255, 51, 51, 0.05));
}

.forbidden-city-card:hover .forbidden-city-svg {
  stroke-width: 2px;
  transform: scale(1.02);
}

/* ===== 装饰背景 ===== */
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

.decoration-wave {
  stroke: #E60000;
  stroke-width: 1;
  fill: none;
}

.decoration-dot {
  fill: #E60000;
}

/* ===== 图片区域 ===== */
.card-image-wrapper {
  position: relative;
  padding: 12px;
  z-index: 1;
}

.card-image {
  position: relative;
  border: 1.5px solid #E60000;
  border-radius: 12px;
  overflow: hidden;
  height: 200px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(255, 255, 255, 0.05);
}

/* 类型标签 */
.type-badge {
  position: absolute;
  top: 8px;
  left: 8px;
  background: rgba(255, 255, 255, 0.95);
  border: 1.5px solid #E60000;
  border-radius: 20px;
  padding: 2px 10px;
  font-size: 12px;
  font-weight: 500;
  color: #E60000;
  z-index: 2;
}

/* 类型图标 */
.type-icon {
  position: absolute;
  top: 8px;
  right: 8px;
  width: 32px;
  height: 32px;
  background: rgba(255, 255, 255, 0.95);
  border: 1.5px solid #E60000;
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

/* 价格标签 */
.price-tag {
  position: absolute;
  bottom: 20px;
  right: 20px;
  background: rgba(255, 255, 255, 0.95);
  border: 1.5px solid #E60000;
  border-radius: 20px;
  padding: 4px 12px;
  display: flex;
  align-items: baseline;
  gap: 2px;
  z-index: 2;
}

.price-symbol {
  font-size: 12px;
  color: #E60000;
  font-weight: 600;
}

.price-value {
  font-size: 18px;
  color: #E60000;
  font-weight: 700;
}

.price-unit {
  font-size: 12px;
  color: #E60000;
}

/* ===== 线条艺术容器 ===== */
.line-art-container {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}

.forbidden-city-svg {
  width: 90%;
  height: 90%;
  transition: all 0.3s ease;
}

/* ===== 信息区域 ===== */
.card-info {
  padding: 0 12px 12px;
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 8px;
  z-index: 1;
}

/* 标题 */
.title-row {
  display: flex;
  align-items: center;
  gap: 8px;
}

.title-icon {
  flex-shrink: 0;
}

.product-name {
  font-size: 16px;
  font-weight: 600;
  color: #333;
  margin: 0;
  line-height: 1.4;
  flex: 1;
}

/* 标签 */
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
  border: 1.5px solid #E60000;
  border-radius: 20px;
  color: #E60000;
  font-size: 12px;
  font-weight: 500;
}

/* 信息行 */
.info-row {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}

.rating-section {
  display: flex;
  align-items: center;
  gap: 4px;
}

.star-rating {
  display: flex;
  gap: 2px;
}

.rating-value {
  font-size: 14px;
  font-weight: 600;
  color: #E60000;
}

.review-count {
  font-size: 12px;
  color: #666;
}

.location-section {
  display: flex;
  align-items: center;
  gap: 4px;
}

.location-text {
  font-size: 13px;
  color: #666;
}

/* 按钮 */
.action-row {
  margin-top: auto;
  padding-top: 8px;
}

.line-btn {
  width: 100%;
  padding: 8px 16px;
  background: transparent;
  border: 1.5px solid #E60000;
  border-radius: 8px;
  color: #E60000;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
}

.line-btn:hover {
  border-width: 2px;
  background: linear-gradient(135deg, rgba(230, 0, 0, 0.1), rgba(255, 51, 51, 0.05));
}

/* ===== 响应式适配 ===== */
@media (max-width: 768px) {
  .forbidden-city-card {
    border-width: 1px;
    border-radius: 8px;
  }

  .card-image-wrapper {
    padding: 8px;
  }

  .card-image {
    border-width: 1px;
    border-radius: 8px;
    height: 160px;
  }

  .type-badge {
    border-width: 1px;
    padding: 1px 8px;
    font-size: 11px;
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

  .info-row {
    gap: 8px;
  }

  .line-btn {
    border-width: 1px;
    font-size: 13px;
    padding: 6px 12px;
  }
}
</style>