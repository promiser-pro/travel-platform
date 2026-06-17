<template>
  <div class="ripple-container" @click="createRipple">
    <slot></slot>
    <div 
      v-for="ripple in ripples" 
      :key="ripple.id"
      class="ripple"
      :style="{
        left: ripple.x + 'px',
        top: ripple.y + 'px',
        animationDuration: ripple.duration + 'ms'
      }"
      @animationend="removeRipple(ripple.id)"
    ></div>
  </div>
</template>

<script setup>
import { ref } from 'vue'

const ripples = ref([])
let rippleId = 0

const createRipple = (e) => {
  const container = e.currentTarget
  const rect = container.getBoundingClientRect()
  const x = e.clientX - rect.left
  const y = e.clientY - rect.top
  
  const newRipple = {
    id: rippleId++,
    x: x,
    y: y,
    duration: 600
  }
  
  ripples.value.push(newRipple)
}

const removeRipple = (id) => {
  ripples.value = ripples.value.filter(ripple => ripple.id !== id)
}
</script>

<style scoped>
.ripple-container {
  position: relative;
  overflow: hidden;
  cursor: pointer;
}

.ripple {
  position: absolute;
  border: 2px solid #e67e22;
  border-radius: 50%;
  transform: scale(0);
  animation: ripple 0.6s linear;
  pointer-events: none;
  background: transparent;
}

@keyframes ripple {
  to {
    transform: scale(4);
    opacity: 0;
  }
}
</style>