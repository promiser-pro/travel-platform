<template>
  <div class="star-rating">
    <span 
      v-for="i in 5" 
      :key="i"
      class="star"
      :class="{
        'filled': i <= Math.floor(rating),
        'half-filled': i === Math.ceil(rating) && rating % 1 !== 0
      }"
    >
      ★
    </span>
  </div>
</template>

<script setup>
const props = defineProps({
  rating: {
    type: Number,
    required: true
  },
  size: {
    type: Number,
    default: 16
  },
  color: {
    type: String,
    default: '#ffd700'
  }
});
</script>

<style scoped>
.star-rating {
  display: flex;
  align-items: center;
}

.star {
  font-size: v-bind(size + 'px');
  color: rgba(255, 255, 255, 0.3);
  transition: all 0.3s ease;
}

.star.filled {
  color: v-bind(color);
  text-shadow: 0 0 8px rgba(255, 215, 0, 0.5);
}

.star.half-filled {
  position: relative;
  color: rgba(255, 255, 255, 0.3);
}

.star.half-filled::before {
  content: '★';
  position: absolute;
  left: 0;
  top: 0;
  width: 50%;
  overflow: hidden;
  color: v-bind(color);
  text-shadow: 0 0 8px rgba(255, 215, 0, 0.5);
}
</style>