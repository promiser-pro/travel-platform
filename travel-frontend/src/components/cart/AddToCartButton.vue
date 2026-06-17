<template>
  <button 
    class="add-to-cart-btn"
    :class="{ 'in-cart': inCart, loading: loading }"
    :disabled="loading"
    @click="handleAdd"
  >
    <span v-if="loading" class="btn-loading"></span>
    <span v-else-if="inCart">已在购物车</span>
    <span v-else>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <circle cx="9" cy="21" r="1"/>
        <circle cx="20" cy="21" r="1"/>
        <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/>
      </svg>
      加入购物车
    </span>
  </button>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useCartStore } from '../../stores/cartStore'

const props = defineProps({
  itemType: {
    type: String,
    required: true,
    validator: (value) => ['scenic', 'hotel', 'restaurant'].includes(value)
  },
  itemId: {
    type: [Number, String],
    required: true
  },
  itemName: {
    type: String,
    default: ''
  },
  visitDate: {
    type: String,
    default: null
  },
  specs: {
    type: String,
    default: null
  }
})

const emit = defineEmits(['added', 'error'])

const cartStore = useCartStore()
const loading = ref(false)
const inCart = ref(false)

const checkInCart = async () => {
  await cartStore.fetchCart()
  const found = cartStore.items.find(
    item => item.itemType === props.itemType && item.itemId === Number(props.itemId)
  )
  inCart.value = !!found
}

const handleAdd = async () => {
  if (inCart.value) return
  
  loading.value = true
  try {
    const result = await cartStore.addToCart(
      props.itemType,
      Number(props.itemId),
      1,
      props.visitDate,
      props.specs
    )
    
    if (result.success) {
      inCart.value = true
      emit('added', result)
      window.dispatchEvent(new CustomEvent('cartUpdated'))
    } else {
      emit('error', result.message)
    }
  } catch (e) {
    emit('error', e.message)
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  checkInCart()
})
</script>

<style scoped>
.add-to-cart-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 12px 24px;
  background: #4ecdc4;
  color: white;
  border: none;
  border-radius: 25px;
  font-size: 15px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s;
}

.add-to-cart-btn:hover:not(:disabled) {
  background: #3dbdb5;
  transform: translateY(-1px);
}

.add-to-cart-btn:disabled {
  cursor: not-allowed;
}

.add-to-cart-btn.in-cart {
  background: #95a5a6;
}

.add-to-cart-btn.loading {
  opacity: 0.7;
}

.add-to-cart-btn svg {
  width: 18px;
  height: 18px;
}

.btn-loading {
  width: 18px;
  height: 18px;
  border: 2px solid rgba(255, 255, 255, 0.3);
  border-top-color: white;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}
</style>
