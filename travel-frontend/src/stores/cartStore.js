import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import api from '../api/index.js'

export const useCartStore = defineStore('cart', () => {
  const items = ref([])
  const loading = ref(false)
  const error = ref(null)

  const totalCount = computed(() => {
    return items.value.reduce((sum, item) => sum + item.quantity, 0)
  })

  const selectedCount = computed(() => {
    return items.value
      .filter(item => item.selected)
      .reduce((sum, item) => sum + item.quantity, 0)
  })

  const totalPrice = computed(() => {
    return items.value
      .filter(item => item.selected)
      .reduce((sum, item) => sum + (item.subtotal || 0), 0)
  })

  const selectedItems = computed(() => {
    return items.value.filter(item => item.selected)
  })

  const allSelected = computed(() => {
    return items.value.length > 0 && items.value.every(item => item.selected)
  })

  const fetchCart = async () => {
    loading.value = true
    error.value = null
    try {
      const response = await api.get('/cart/list')
      if (response.data.success) {
        items.value = response.data.data || []
      }
    } catch (e) {
      error.value = e.message
      console.error('获取购物车失败:', e)
    } finally {
      loading.value = false
    }
  }

  const addToCart = async (itemType, itemId, quantity = 1, visitDate = null, specs = null) => {
    loading.value = true
    error.value = null
    try {
      const response = await api.post('/cart/add', {
        itemType,
        itemId,
        quantity,
        visitDate,
        specs
      })
      if (response.data.success) {
        await fetchCart()
        return { success: true, message: response.data.message }
      }
      return { success: false, message: response.data.message }
    } catch (e) {
      error.value = e.message
      return { success: false, message: e.message }
    } finally {
      loading.value = false
    }
  }

  const updateQuantity = async (cartId, quantity) => {
    try {
      const response = await api.put(`/cart/quantity/${cartId}?quantity=${quantity}`)
      if (response.data.success) {
        await fetchCart()
        return true
      }
      return false
    } catch (e) {
      error.value = e.message
      return false
    }
  }

  const removeItem = async (cartId) => {
    try {
      const response = await api.delete(`/cart/${cartId}`)
      if (response.data.success) {
        await fetchCart()
        return true
      }
      return false
    } catch (e) {
      error.value = e.message
      return false
    }
  }

  const removeSelected = async () => {
    try {
      const response = await api.delete('/cart/selected')
      if (response.data.success) {
        await fetchCart()
        return true
      }
      return false
    } catch (e) {
      error.value = e.message
      return false
    }
  }

  const updateSelected = async (cartId, selected) => {
    try {
      const response = await api.put(`/cart/select/${cartId}?selected=${selected}`)
      if (response.data.success) {
        await fetchCart()
        return true
      }
      return false
    } catch (e) {
      error.value = e.message
      return false
    }
  }

  const updateAllSelected = async (selected) => {
    try {
      const response = await api.put(`/cart/select-all?selected=${selected}`)
      if (response.data.success) {
        await fetchCart()
        return true
      }
      return false
    } catch (e) {
      error.value = e.message
      return false
    }
  }

  const getCartCount = async () => {
    try {
      const response = await api.get('/cart/count')
      return response.data.count || 0
    } catch (e) {
      return 0
    }
  }

  const clearCart = () => {
    items.value = []
  }

  return {
    items,
    loading,
    error,
    totalCount,
    selectedCount,
    totalPrice,
    selectedItems,
    allSelected,
    fetchCart,
    addToCart,
    updateQuantity,
    removeItem,
    removeSelected,
    updateSelected,
    updateAllSelected,
    getCartCount,
    clearCart
  }
})
