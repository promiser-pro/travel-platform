<template>
  <div class="cart-page">
    <div class="cart-header">
      <h1>我的购物车</h1>
      <div class="cart-count" v-if="cartStore.totalCount > 0">
        共 {{ cartStore.totalCount }} 件商品
      </div>
    </div>

    <div v-if="cartStore.loading" class="loading-container">
      <div class="loading-spinner"></div>
      <span>加载中...</span>
    </div>

    <div v-else-if="cartStore.items.length === 0" class="empty-cart">
      <div class="empty-icon">🛒</div>
      <p>购物车是空的</p>
      <p class="empty-hint">快去挑选心仪的景点、酒店或餐厅吧</p>
      <router-link to="/attractions" class="browse-btn">浏览景点</router-link>
    </div>

    <div v-else class="cart-content">
      <div class="cart-list">
        <div class="cart-toolbar">
          <label class="select-all">
            <input 
              type="checkbox" 
              :checked="cartStore.allSelected"
              @change="handleSelectAll"
            />
            <span>全选</span>
          </label>
          <button 
            class="remove-selected-btn"
            @click="handleRemoveSelected"
            :disabled="cartStore.selectedCount === 0"
          >
            删除选中
          </button>
        </div>

        <div 
          v-for="item in cartStore.items" 
          :key="item.id"
          class="cart-item"
          :class="{ 'item-disabled': !item.selected }"
        >
          <label class="item-select">
            <input 
              type="checkbox" 
              v-model="item.selected"
              @change="handleSelectItem(item.id, item.selected)"
            />
          </label>
          
          <div class="item-image">
            <img :src="item.itemImage || defaultImage" :alt="item.itemName" />
            <span class="item-type-tag">{{ getTypeLabel(item.itemType) }}</span>
          </div>
          
          <div class="item-info">
            <h3 class="item-name">{{ item.itemName }}</h3>
            <div class="item-meta">
              <span v-if="item.visitDate" class="visit-date">
                游玩日期：{{ formatDate(item.visitDate) }}
              </span>
              <span v-if="item.specs" class="specs">{{ item.specs }}</span>
            </div>
          </div>
          
          <div class="item-price">
            <span class="price-label">单价</span>
            <span class="price-value">¥{{ item.price }}</span>
          </div>
          
          <div class="item-quantity">
            <span class="quantity-label">数量</span>
            <div class="quantity-control">
              <button 
                class="qty-btn"
                @click="handleQuantityChange(item.id, item.quantity - 1)"
                :disabled="item.quantity <= 1"
              >-</button>
              <input 
                type="number" 
                :value="item.quantity"
                @change="handleQuantityChange(item.id, parseInt($event.target.value) || 1)"
                min="1"
              />
              <button 
                class="qty-btn"
                @click="handleQuantityChange(item.id, item.quantity + 1)"
              >+</button>
            </div>
          </div>
          
          <div class="item-subtotal">
            <span class="subtotal-label">小计</span>
            <span class="subtotal-value">¥{{ item.subtotal }}</span>
          </div>
          
          <button class="remove-btn" @click="handleRemove(item.id)">
            删除
          </button>
        </div>
      </div>

      <div class="cart-summary">
        <div class="summary-row">
          <span>已选商品</span>
          <span>{{ cartStore.selectedCount }} 件</span>
        </div>
        <div class="summary-row total">
          <span>合计</span>
          <span class="total-price">¥{{ cartStore.totalPrice.toFixed(2) }}</span>
        </div>
        <button 
          class="checkout-btn"
          :disabled="cartStore.selectedCount === 0"
          @click="handleCheckout"
        >
          结算 ({{ cartStore.selectedCount }})
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useCartStore } from '../../stores/cartStore'

const router = useRouter()
const cartStore = useCartStore()
const defaultImage = '/images/default-product.png'

onMounted(() => {
  cartStore.fetchCart()
})

const getTypeLabel = (type) => {
  const labels = {
    scenic: '景点',
    hotel: '酒店',
    restaurant: '餐厅'
  }
  return labels[type] || type
}

const formatDate = (dateStr) => {
  if (!dateStr) return ''
  const date = new Date(dateStr)
  return date.toLocaleDateString('zh-CN')
}

const handleSelectAll = async () => {
  await cartStore.updateAllSelected(!cartStore.allSelected)
}

const handleSelectItem = async (cartId, selected) => {
  await cartStore.updateSelected(cartId, selected)
}

const handleQuantityChange = async (cartId, quantity) => {
  if (quantity < 1) return
  await cartStore.updateQuantity(cartId, quantity)
}

const handleRemove = async (cartId) => {
  if (confirm('确定要删除该商品吗？')) {
    await cartStore.removeItem(cartId)
  }
}

const handleRemoveSelected = async () => {
  if (confirm(`确定要删除选中的 ${cartStore.selectedCount} 件商品吗？`)) {
    await cartStore.removeSelected()
  }
}

const handleCheckout = () => {
  router.push('/checkout')
}
</script>

<style scoped>
.cart-page {
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
}

.cart-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  padding-bottom: 15px;
  border-bottom: 1px solid #eee;
}

.cart-header h1 {
  font-size: 24px;
  font-weight: 600;
  color: #333;
}

.cart-count {
  color: #666;
  font-size: 14px;
}

.loading-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 100px 0;
  color: #666;
}

.loading-spinner {
  width: 40px;
  height: 40px;
  border: 3px solid #eee;
  border-top-color: #4ecdc4;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
  margin-bottom: 15px;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.empty-cart {
  text-align: center;
  padding: 100px 0;
}

.empty-icon {
  font-size: 80px;
  margin-bottom: 20px;
}

.empty-cart p {
  color: #666;
  margin-bottom: 10px;
}

.empty-hint {
  font-size: 14px;
  color: #999;
}

.browse-btn {
  display: inline-block;
  margin-top: 20px;
  padding: 12px 30px;
  background: #4ecdc4;
  color: white;
  border-radius: 25px;
  text-decoration: none;
  transition: background 0.3s;
}

.browse-btn:hover {
  background: #3dbdb5;
}

.cart-content {
  display: flex;
  gap: 20px;
}

.cart-list {
  flex: 1;
}

.cart-toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 15px;
  background: #f8f8f8;
  border-radius: 8px;
  margin-bottom: 15px;
}

.select-all {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
}

.select-all input {
  width: 18px;
  height: 18px;
  cursor: pointer;
}

.remove-selected-btn {
  padding: 8px 16px;
  background: white;
  border: 1px solid #ddd;
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.3s;
}

.remove-selected-btn:hover:not(:disabled) {
  border-color: #ff6b6b;
  color: #ff6b6b;
}

.remove-selected-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.cart-item {
  display: flex;
  align-items: center;
  gap: 15px;
  padding: 20px;
  background: white;
  border: 1px solid #eee;
  border-radius: 8px;
  margin-bottom: 10px;
  transition: all 0.3s;
}

.cart-item:hover {
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.05);
}

.cart-item.item-disabled {
  opacity: 0.6;
}

.item-select input {
  width: 18px;
  height: 18px;
  cursor: pointer;
}

.item-image {
  position: relative;
  width: 100px;
  height: 80px;
  border-radius: 6px;
  overflow: hidden;
}

.item-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.item-type-tag {
  position: absolute;
  bottom: 0;
  left: 0;
  padding: 2px 8px;
  background: rgba(0, 0, 0, 0.6);
  color: white;
  font-size: 12px;
}

.item-info {
  flex: 1;
  min-width: 150px;
}

.item-name {
  font-size: 16px;
  font-weight: 500;
  color: #333;
  margin-bottom: 8px;
}

.item-meta {
  font-size: 13px;
  color: #999;
}

.visit-date {
  margin-right: 15px;
}

.item-price,
.item-quantity,
.item-subtotal {
  text-align: center;
  min-width: 100px;
}

.price-label,
.quantity-label,
.subtotal-label {
  display: block;
  font-size: 12px;
  color: #999;
  margin-bottom: 5px;
}

.price-value,
.subtotal-value {
  font-size: 16px;
  font-weight: 500;
  color: #333;
}

.subtotal-value {
  color: #ff6b6b;
}

.quantity-control {
  display: flex;
  align-items: center;
  border: 1px solid #ddd;
  border-radius: 4px;
  overflow: hidden;
}

.qty-btn {
  width: 30px;
  height: 30px;
  background: #f5f5f5;
  border: none;
  cursor: pointer;
  font-size: 16px;
  transition: background 0.3s;
}

.qty-btn:hover:not(:disabled) {
  background: #eee;
}

.qty-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.quantity-control input {
  width: 40px;
  height: 30px;
  border: none;
  text-align: center;
  font-size: 14px;
}

.quantity-control input::-webkit-inner-spin-button,
.quantity-control input::-webkit-outer-spin-button {
  -webkit-appearance: none;
}

.remove-btn {
  padding: 8px 16px;
  background: none;
  border: 1px solid #ddd;
  border-radius: 4px;
  color: #999;
  cursor: pointer;
  transition: all 0.3s;
}

.remove-btn:hover {
  border-color: #ff6b6b;
  color: #ff6b6b;
}

.cart-summary {
  width: 280px;
  padding: 20px;
  background: white;
  border: 1px solid #eee;
  border-radius: 8px;
  height: fit-content;
  position: sticky;
  top: 20px;
}

.summary-row {
  display: flex;
  justify-content: space-between;
  padding: 10px 0;
  font-size: 14px;
  color: #666;
}

.summary-row.total {
  border-top: 1px solid #eee;
  margin-top: 10px;
  padding-top: 15px;
}

.total-price {
  font-size: 24px;
  font-weight: 600;
  color: #ff6b6b;
}

.checkout-btn {
  width: 100%;
  padding: 14px;
  margin-top: 20px;
  background: #ff6b6b;
  color: white;
  border: none;
  border-radius: 25px;
  font-size: 16px;
  font-weight: 500;
  cursor: pointer;
  transition: background 0.3s;
}

.checkout-btn:hover:not(:disabled) {
  background: #ff5252;
}

.checkout-btn:disabled {
  background: #ccc;
  cursor: not-allowed;
}

@media (max-width: 768px) {
  .cart-content {
    flex-direction: column;
  }
  
  .cart-item {
    flex-wrap: wrap;
  }
  
  .item-price,
  .item-quantity,
  .item-subtotal {
    min-width: 80px;
  }
  
  .cart-summary {
    width: 100%;
    position: static;
  }
}
</style>
