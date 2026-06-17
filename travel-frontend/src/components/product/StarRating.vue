<template>
  <div class="star-rating">
    <div 
      v-for="star in 5" 
      :key="star"
      :class="['star', { 
        'filled': star <= rating, 
        'hover': !readonly && star <= hoverRating 
      }]"
      @click="handleClick(star)"
      @mouseenter="handleMouseEnter(star)"
      @mouseleave="handleMouseLeave()"
    >
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z" 
              :fill="star <= (readonly ? rating : (hoverRating || rating)) ? '#FFD700' : 'rgba(255, 255, 255, 0.3)'"/>
      </svg>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue'

const props = defineProps({
  rating: {
    type: Number,
    default: 0
  },
  readonly: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['update:rating'])

const hoverRating = ref(0)

const handleClick = (star) => {
  if (!props.readonly) {
    emit('update:rating', star)
  }
}

const handleMouseEnter = (star) => {
  if (!props.readonly) {
    hoverRating.value = star
  }
}

const handleMouseLeave = () => {
  if (!props.readonly) {
    hoverRating.value = 0
  }
}
</script>

<style scoped>
.star-rating {
  display: flex;
  gap: 4px;
  align-items: center;
}

.star {
  cursor: pointer;
  transition: all 0.2s ease;
}

.star:hover {
  transform: scale(1.1);
}

.star svg {
  width: 24px;
  height: 24px;
}

.star.filled svg {
  fill: #FFD700;
}

.star.hover svg {
  fill: #FFD700;
  opacity: 0.8;
}

@media (max-width: 768px) {
  .star svg {
    width: 20px;
    height: 20px;
  }
}
</style>