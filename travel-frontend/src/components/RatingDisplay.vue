<template>
  <div class="rating-display" :class="sizeClass" @mouseenter="handleMouseEnter" @mouseleave="handleMouseLeave">
    <div class="stars-container">
      <span 
        v-for="(star, index) in 5" 
        :key="index"
        class="star"
        :class="{ 
          'filled': index < Math.floor(displayRating),
          'half-filled': index === Math.floor(displayRating) && displayRating % 1 !== 0,
          'hover': hoverRating > index,
          'interactive': interactive
        }"
        @click="handleClick(index + 1)"
        @mouseover="handleMouseOver(index + 1)"
      >
        <span class="star-background">★</span>
        <span class="star-foreground" :style="getStarForegroundStyle(index)">★</span>
      </span>
    </div>
    <span v-if="showRatingText" class="rating-text">
      {{ displayRating.toFixed(1) }}
    </span>
    <span v-if="showReviewCount && reviewCount > 0" class="review-count">
      ({{ formatReviewCount(reviewCount) }})
    </span>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue'

const props = defineProps({
  modelValue: {
    type: Number,
    default: 0
  },
  maxRating: {
    type: Number,
    default: 5
  },
  size: {
    type: String,
    default: 'medium',
    validator: (value) => ['small', 'medium', 'large'].includes(value)
  },
  showRatingText: {
    type: Boolean,
    default: true
  },
  showReviewCount: {
    type: Boolean,
    default: false
  },
  reviewCount: {
    type: Number,
    default: 0
  },
  interactive: {
    type: Boolean,
    default: false
  },
  colorScheme: {
    type: String,
    default: 'gold',
    validator: (value) => ['gold', 'orange', 'blue', 'purple', 'green'].includes(value)
  }
})

const emit = defineEmits(['update:modelValue', 'change'])

const hoverRating = ref(0)
const animatedRating = ref(props.modelValue)

const displayRating = computed(() => {
  return hoverRating.value > 0 ? hoverRating.value : animatedRating.value
})

const sizeClass = computed(() => {
  return `size-${props.size}`
})

const colorStyles = {
  gold: {
    primary: '#FFD700',
    secondary: '#FFA500',
    shadow: 'rgba(255, 215, 0, 0.5)'
  },
  orange: {
    primary: '#FF9800',
    secondary: '#F57C00',
    shadow: 'rgba(255, 152, 0, 0.5)'
  },
  blue: {
    primary: '#2196F3',
    secondary: '#1976D2',
    shadow: 'rgba(33, 150, 243, 0.5)'
  },
  purple: {
    primary: '#9C27B0',
    secondary: '#7B1FA2',
    shadow: 'rgba(156, 39, 176, 0.5)'
  },
  green: {
    primary: '#4CAF50',
    secondary: '#388E3C',
    shadow: 'rgba(76, 175, 80, 0.5)'
  }
}

const getStarForegroundStyle = (index) => {
  const rating = displayRating.value
  const colors = colorStyles[props.colorScheme]
  
  if (index < Math.floor(rating)) {
    return {
      width: '100%',
      background: `linear-gradient(135deg, ${colors.primary}, ${colors.secondary})`
    }
  } else if (index === Math.floor(rating) && rating % 1 !== 0) {
    const percentage = (rating % 1) * 100
    return {
      width: `${percentage}%`,
      background: `linear-gradient(135deg, ${colors.primary}, ${colors.secondary})`
    }
  }
  return { width: '0%' }
}

const formatReviewCount = (count) => {
  if (count >= 10000) {
    return `${(count / 10000).toFixed(1)}万`
  } else if (count >= 1000) {
    return `${(count / 1000).toFixed(1)}千`
  }
  return count.toString()
}

const handleClick = (rating) => {
  if (props.interactive) {
    emit('update:modelValue', rating)
    emit('change', rating)
  }
}

const handleMouseOver = (rating) => {
  if (props.interactive) {
    hoverRating.value = rating
  }
}

const handleMouseEnter = () => {
  if (props.interactive) {
    hoverRating.value = props.modelValue
  }
}

const handleMouseLeave = () => {
  if (props.interactive) {
    hoverRating.value = 0
  }
}

watch(() => props.modelValue, (newValue) => {
  let start = animatedRating.value
  const end = Math.max(0, Math.min(props.maxRating, newValue))
  const duration = 500
  const startTime = Date.now()
  
  const animate = () => {
    const elapsed = Date.now() - startTime
    const progress = Math.min(elapsed / duration, 1)
    const easeOutCubic = 1 - Math.pow(1 - progress, 3)
    
    animatedRating.value = start + (end - start) * easeOutCubic
    
    if (progress < 1) {
      requestAnimationFrame(animate)
    }
  }
  
  requestAnimationFrame(animate)
}, { immediate: true })
</script>

<style scoped>
.rating-display {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}

.stars-container {
  display: flex;
  gap: 2px;
}

.star {
  position: relative;
  display: inline-block;
  cursor: default;
  transition: transform 0.2s ease;
  width: 1em;
  height: 1em;
  line-height: 1;
  text-align: center;
}

.star.interactive {
  cursor: pointer;
}

.star:hover {
  transform: scale(1.2);
}

.star-background,
.star-foreground {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  line-height: 1;
  display: flex;
  align-items: center;
  justify-content: center;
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

.rating-text {
  font-weight: 700;
  font-size: inherit;
  background: linear-gradient(135deg, #FFD700, #FFA500);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  animation: pulse 2s infinite;
}

@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.8; }
}

.review-count {
  color: #666;
  font-size: inherit;
  font-weight: 400;
}

.size-small {
  font-size: 12px;
}

.size-small .star {
  font-size: 14px;
  width: 14px;
  height: 14px;
}

.size-medium {
  font-size: 14px;
}

.size-medium .star {
  font-size: 18px;
  width: 18px;
  height: 18px;
}

.size-large {
  font-size: 18px;
}

.size-large .star {
  font-size: 28px;
  width: 28px;
  height: 28px;
}

.star.hover .star-background {
  color: #FFE4B5;
}
</style>