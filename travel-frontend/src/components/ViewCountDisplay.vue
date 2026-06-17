<template>
  <div class="view-count-display" :class="sizeClass">
    <div class="view-icon-wrapper">
      <span class="view-icon" :class="{ 'animated': animate }">👁</span>
    </div>
    <span class="view-count-text">
      {{ displayCount }}
    </span>
    <span v-if="showLabel" class="view-label">
      {{ label }}
    </span>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue'

const props = defineProps({
  count: {
    type: Number,
    default: 0
  },
  size: {
    type: String,
    default: 'medium',
    validator: (value) => ['small', 'medium', 'large'].includes(value)
  },
  showLabel: {
    type: Boolean,
    default: false
  },
  label: {
    type: String,
    default: '浏览'
  },
  animate: {
    type: Boolean,
    default: true
  },
  colorScheme: {
    type: String,
    default: 'blue',
    validator: (value) => ['blue', 'purple', 'green', 'orange', 'red'].includes(value)
  }
})

const animatedCount = ref(0)

const sizeClass = computed(() => {
  return `size-${props.size}`
})

const displayCount = computed(() => {
  return formatViewCount(Math.round(animatedCount.value))
})

const formatViewCount = (count) => {
  if (count >= 100000000) {
    return `${(count / 100000000).toFixed(1)}亿`
  } else if (count >= 10000) {
    return `${(count / 10000).toFixed(1)}万`
  } else if (count >= 1000) {
    return `${(count / 1000).toFixed(1)}k`
  }
  return count.toLocaleString()
}

watch(() => props.count, (newValue) => {
  if (props.animate) {
    let start = animatedCount.value
    const end = Math.max(0, newValue)
    const duration = 800
    const startTime = Date.now()
    
    const animate = () => {
      const elapsed = Date.now() - startTime
      const progress = Math.min(elapsed / duration, 1)
      const easeOutExpo = 1 - Math.pow(2, -10 * progress)
      
      animatedCount.value = Math.floor(start + (end - start) * easeOutExpo)
      
      if (progress < 1) {
        requestAnimationFrame(animate)
      }
    }
    
    requestAnimationFrame(animate)
  } else {
    animatedCount.value = newValue
  }
}, { immediate: true })
</script>

<style scoped>
.view-count-display {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 12px;
  background: linear-gradient(135deg, rgba(255, 255, 255, 0.9), rgba(248, 249, 250, 0.9));
  border-radius: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  transition: all 0.3s ease;
}

.view-count-display:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.12);
}

.view-icon-wrapper {
  display: flex;
  align-items: center;
  justify-content: center;
}

.view-icon {
  font-size: inherit;
  line-height: 1;
  transition: transform 0.3s ease;
}

.view-icon.animated {
  animation: eyeBlink 3s infinite;
}

@keyframes eyeBlink {
  0%, 45%, 55%, 100% {
    transform: scaleY(1);
  }
  50% {
    transform: scaleY(0.1);
  }
}

.view-count-text {
  font-weight: 700;
  background: linear-gradient(135deg, #1976D2, #42A5F5);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  letter-spacing: 0.5px;
}

.view-label {
  font-weight: 500;
  color: #666;
  opacity: 0.85;
}

.size-small {
  font-size: 12px;
  padding: 2px 8px;
  gap: 4px;
}

.size-medium {
  font-size: 14px;
}

.size-large {
  font-size: 18px;
  padding: 6px 16px;
  gap: 8px;
}

.view-count-display.size-small:hover {
  transform: translateY(-1px);
}

.view-count-display.size-large:hover {
  transform: translateY(-3px);
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.15);
}
</style>