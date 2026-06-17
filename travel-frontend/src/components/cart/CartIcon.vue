<template>
  <router-link to="/cart" class="cart-icon" :class="{ 'has-items': count > 0 }">
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
      <circle cx="9" cy="21" r="1"/>
      <circle cx="20" cy="21" r="1"/>
      <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/>
    </svg>
    <span v-if="count > 0" class="cart-badge">{{ count > 99 ? '99+' : count }}</span>
  </router-link>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { useCartStore } from '../../stores/cartStore'

const cartStore = useCartStore()
const count = ref(0)

const updateCount = async () => {
  count.value = await cartStore.getCartCount()
}

onMounted(() => {
  updateCount()
  window.addEventListener('cartUpdated', updateCount)
})

onUnmounted(() => {
  window.removeEventListener('cartUpdated', updateCount)
})
</script>

<style scoped>
.cart-icon {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  color: #333;
  transition: color 0.3s;
}

.cart-icon:hover {
  color: #4ecdc4;
}

.cart-icon svg {
  width: 22px;
  height: 22px;
}

.cart-badge {
  position: absolute;
  top: 2px;
  right: 2px;
  min-width: 18px;
  height: 18px;
  padding: 0 5px;
  background: #ff6b6b;
  color: white;
  font-size: 11px;
  font-weight: 600;
  border-radius: 9px;
  display: flex;
  align-items: center;
  justify-content: center;
}
</style>
