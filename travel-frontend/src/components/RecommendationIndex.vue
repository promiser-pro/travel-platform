<template>
  <div class="recommendation-index" :class="[sizeClass, getRecommendationClass()]" @mouseenter="showTooltip = true" @mouseleave="showTooltip = false">
    <!-- 主要推荐指数显示 -->
    <div class="main-display">
      <!-- 视觉化评分指示器 -->
      <div class="visual-indicator">
        <!-- 星级显示 -->
        <div class="stars-container">
          <span 
            v-for="(star, index) in 5" 
            :key="index"
            class="star"
            :class="{ 
              'filled': index < Math.floor(recommendationValue),
              'half-filled': index === Math.floor(recommendationValue) && recommendationValue % 1 !== 0
            }"
          >
            <span class="star-background">★</span>
            <span class="star-foreground" :style="getStarForegroundStyle(index)">★</span>
          </span>
        </div>
        
        <!-- 进度条显示 -->
        <div class="progress-container">
          <div class="progress-bar" :style="{ width: `${(recommendationValue / 5) * 100}%`, backgroundColor: getRecommendationColor() }"></div>
        </div>
      </div>
      
      <!-- 推荐数值 -->
      <div class="value-display">
        <span class="recommendation-value">{{ recommendationValue.toFixed(1) }}</span>
        <span class="max-value">/ 5.0</span>
      </div>
    </div>
    
    <!-- 推荐理由 -->
    <div class="recommendation-reason" v-if="recommendationReason">
      <span class="reason-icon">{{ getReasonIcon() }}</span>
      <span class="reason-text">{{ recommendationReason }}</span>
    </div>
    
    <!-- 用户评价数量 -->
    <div class="user-reviews" v-if="userReviewCount > 0">
      <el-icon><View /></el-icon>
      <span>{{ formatReviewCount(userReviewCount) }} 人评价</span>
    </div>
    
    <!-- 悬停提示框 -->
    <div class="tooltip" v-if="showTooltip && detailedInfo">
      <div class="tooltip-header">
        <h4>推荐依据</h4>
      </div>
      <div class="tooltip-content">
        <div class="tooltip-item" v-for="(item, index) in detailedInfo" :key="index">
          <span class="item-label">{{ item.label }}:</span>
          <span class="item-value">{{ item.value }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { View } from '@element-plus/icons-vue'

const props = defineProps({
  // 推荐指数值（0-5）
  modelValue: {
    type: Number,
    default: 0
  },
  // 推荐理由
  recommendationReason: {
    type: String,
    default: ''
  },
  // 用户评价数量
  userReviewCount: {
    type: Number,
    default: 0
  },
  // 详细信息（悬停时显示）
  detailedInfo: {
    type: Array,
    default: () => []
  },
  // 组件大小
  size: {
    type: String,
    default: 'medium',
    validator: (value) => ['small', 'medium', 'large'].includes(value)
  }
})

const showTooltip = ref(false)

// 推荐指数值（限制在0-5之间）
const recommendationValue = computed(() => {
  return Math.max(0, Math.min(5, props.modelValue))
})

// 组件大小类
const sizeClass = computed(() => {
  return `size-${props.size}`
})

// 根据推荐指数获取颜色
const getRecommendationColor = () => {
  const value = recommendationValue.value
  if (value >= 4) {
    return '#4CAF50' // 绿色 - 高推荐度
  } else if (value >= 3) {
    return '#FFC107' // 黄色 - 中等推荐度
  } else {
    return '#F44336' // 红色 - 低推荐度
  }
}

// 根据推荐指数获取CSS类
const getRecommendationClass = () => {
  const value = recommendationValue.value
  if (value >= 4) {
    return 'high-recommendation'
  } else if (value >= 3) {
    return 'medium-recommendation'
  } else {
    return 'low-recommendation'
  }
}

// 获取推荐理由图标
const getReasonIcon = () => {
  const value = recommendationValue.value
  if (value >= 4) {
    return '🔥'
  } else if (value >= 3) {
    return '⭐'
  } else {
    return '⚠️'
  }
}

// 获取星星前景样式
const getStarForegroundStyle = (index) => {
  const value = recommendationValue.value
  const color = getRecommendationColor()
  
  if (index < Math.floor(value)) {
    return {
      width: '100%',
      background: `linear-gradient(135deg, ${color}, ${color}99)`
    }
  } else if (index === Math.floor(value) && value % 1 !== 0) {
    const percentage = (value % 1) * 100
    return {
      width: `${percentage}%`,
      background: `linear-gradient(135deg, ${color}, ${color}99)`
    }
  }
  return { width: '0%' }
}

// 格式化评价数量
const formatReviewCount = (count) => {
  if (count >= 10000) {
    return `${(count / 10000).toFixed(1)}万`
  } else if (count >= 1000) {
    return `${(count / 1000).toFixed(1)}千`
  }
  return count.toString()
}
</script>

<style scoped>
.recommendation-index {
  position: relative;
  display: inline-flex;
  flex-direction: column;
  align-items: center;
  gap: var(--spacing-sm);
  padding: var(--spacing-md);
  border-radius: var(--border-radius-lg);
  background: #fff;
  box-shadow: var(--shadow-sm);
  transition: all var(--transition-normal);
}

.recommendation-index:hover {
  box-shadow: var(--shadow-md);
  transform: translateY(-2px);
}

/* 推荐指数等级样式 */
.high-recommendation {
  border-left: 4px solid #4CAF50;
}

.medium-recommendation {
  border-left: 4px solid #FFC107;
}

.low-recommendation {
  border-left: 4px solid #F44336;
}

/* 主要显示区域 */
.main-display {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--spacing-sm);
}

/* 视觉化指示器 */
.visual-indicator {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--spacing-sm);
  width: 100%;
}

/* 星级显示 */
.stars-container {
  display: flex;
  gap: 2px;
}

.star {
  position: relative;
  display: inline-block;
  transition: transform 0.2s ease;
}

.star:hover {
  transform: scale(1.1);
}

.star-background,
.star-foreground {
  position: absolute;
  top: 0;
  left: 0;
  line-height: 1;
  transition: all 0.3s ease;
}

.star-background {
  color: #e0e0e0;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.1);
}

.star-foreground {
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  overflow: hidden;
  white-space: nowrap;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.2);
}

/* 进度条 */
.progress-container {
  width: 100%;
  height: 8px;
  background: #f0f0f0;
  border-radius: 4px;
  overflow: hidden;
}

.progress-bar {
  height: 100%;
  border-radius: 4px;
  transition: width 0.5s ease, background-color 0.3s ease;
}

/* 数值显示 */
.value-display {
  display: flex;
  align-items: baseline;
  gap: 4px;
}

.recommendation-value {
  font-weight: 700;
  font-size: 1.5em;
  transition: color 0.3s ease;
}

.high-recommendation .recommendation-value {
  color: #4CAF50;
}

.medium-recommendation .recommendation-value {
  color: #FFC107;
}

.low-recommendation .recommendation-value {
  color: #F44336;
}

.max-value {
  font-size: 0.8em;
  color: #666;
}

/* 推荐理由 */
.recommendation-reason {
  display: flex;
  align-items: center;
  gap: 8px;
  text-align: center;
  font-size: 0.9em;
  color: var(--text-secondary);
  width: 100%;
}

.reason-icon {
  font-size: 1.2em;
}

.reason-text {
  flex: 1;
  line-height: 1.4;
}

/* 用户评价 */
.user-reviews {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 0.8em;
  color: #666;
}

/* 悬停提示框 */
.tooltip {
  position: absolute;
  top: 100%;
  left: 50%;
  transform: translateX(-50%);
  margin-top: var(--spacing-sm);
  padding: var(--spacing-md);
  background: rgba(0, 0, 0, 0.8);
  color: #fff;
  border-radius: var(--border-radius-md);
  box-shadow: var(--shadow-lg);
  z-index: 1000;
  min-width: 200px;
  max-width: 300px;
  animation: fadeIn 0.2s ease;
}

.tooltip::before {
  content: '';
  position: absolute;
  top: -8px;
  left: 50%;
  transform: translateX(-50%);
  border-width: 8px;
  border-style: solid;
  border-color: transparent transparent rgba(0, 0, 0, 0.8) transparent;
}

.tooltip-header {
  margin-bottom: var(--spacing-sm);
  border-bottom: 1px solid rgba(255, 255, 255, 0.2);
  padding-bottom: var(--spacing-sm);
}

.tooltip-header h4 {
  margin: 0;
  font-size: 0.9em;
  font-weight: 600;
}

.tooltip-content {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.tooltip-item {
  display: flex;
  justify-content: space-between;
  font-size: 0.8em;
}

.item-label {
  color: rgba(255, 255, 255, 0.8);
}

.item-value {
  font-weight: 600;
}

/* 大小变体 */
.size-small {
  font-size: 12px;
  padding: var(--spacing-sm);
}

.size-small .star {
  font-size: 14px;
}

.size-small .recommendation-value {
  font-size: 1.2em;
}

.size-medium {
  font-size: 14px;
  padding: var(--spacing-md);
}

.size-medium .star {
  font-size: 18px;
}

.size-medium .recommendation-value {
  font-size: 1.5em;
}

.size-large {
  font-size: 16px;
  padding: var(--spacing-lg);
}

.size-large .star {
  font-size: 24px;
}

.size-large .recommendation-value {
  font-size: 1.8em;
}

/* 动画 */
@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateX(-50%) translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateX(-50%) translateY(0);
  }
}

/* 响应式设计 */
@media (max-width: 768px) {
  .recommendation-index {
    padding: var(--spacing-sm);
  }
  
  .size-large {
    font-size: 14px;
    padding: var(--spacing-md);
  }
  
  .size-large .star {
    font-size: 20px;
  }
  
  .size-large .recommendation-value {
    font-size: 1.5em;
  }
}

@media (max-width: 480px) {
  .recommendation-index {
    padding: var(--spacing-xs);
  }
  
  .size-medium {
    font-size: 12px;
    padding: var(--spacing-sm);
  }
  
  .size-medium .star {
    font-size: 16px;
  }
  
  .size-medium .recommendation-value {
    font-size: 1.2em;
  }
  
  .tooltip {
    min-width: 150px;
    max-width: 250px;
    padding: var(--spacing-sm);
  }
}

/* WCAG可访问性 */
@media (prefers-reduced-motion: reduce) {
  .recommendation-index,
  .star,
  .progress-bar {
    transition: none;
  }
  
  @keyframes fadeIn {
    from {
      opacity: 0;
    }
    to {
      opacity: 1;
    }
  }
}

/* 高对比度模式 */
@media (prefers-contrast: high) {
  .recommendation-index {
    border: 1px solid #000;
  }
  
  .star-background {
    color: #ccc;
  }
  
  .progress-container {
    background: #999;
  }
}
</style>