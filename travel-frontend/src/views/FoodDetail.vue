<template>
  <div class="food-detail">
    <div class="hero" :style="{ backgroundImage: `url(${product.coverImage || product.imageUrl})` }">
      <div class="hero-overlay"></div>
      <div class="hero-content">
        <h1>{{ product.name }}</h1>
        <div class="meta">
          <span class="rating">⭐ {{ product.rating || 4.5 }}</span>
          <span class="price">¥{{ product.price || product.avgPrice || 0 }}/人</span>
          <span class="region">{{ product.region || product.city }}</span>
        </div>
        <div class="tags" v-if="product.type">
          <span class="tag">{{ product.type }}</span>
        </div>
      </div>
    </div>

    <div class="container">
      <div class="content">
        <div class="main-content">
          <div class="image-gallery">
            <div class="main-image">
              <img :src="currentImage" :alt="product.name" @error="handleImageError">
            </div>
            <div class="thumbnail-list" v-if="productImages.length > 1">
              <div 
                v-for="(img, index) in productImages" 
                :key="index" 
                class="thumbnail"
                :class="{ active: currentImageIndex === index }"
                @click="currentImageIndex = index"
              >
                <img :src="img" :alt="`${product.name} 图片${index + 1}`">
              </div>
            </div>
          </div>

          <div class="section">
            <h2>核心信息</h2>
            <div class="core-info-grid">
              <div class="core-info-item">
                <div class="core-info-icon">🍽️</div>
                <div class="core-info-content">
                  <h3>餐厅类型</h3>
                  <p>{{ product.type || product.cuisineType || '特色美食' }}</p>
                </div>
              </div>
              <div class="core-info-item">
                <div class="core-info-icon">🕐</div>
                <div class="core-info-content">
                  <h3>营业时间</h3>
                  <p>{{ product.businessHours || product.openingHours || '10:00 - 22:00' }}</p>
                </div>
              </div>
              <div class="core-info-item">
                <div class="core-info-icon">📍</div>
                <div class="core-info-content">
                  <h3>地址</h3>
                  <p>{{ product.address || '暂无地址信息' }}</p>
                  <button class="action-small" @click="openMap">查看地图</button>
                </div>
              </div>
              <div class="core-info-item">
                <div class="core-info-icon">📞</div>
                <div class="core-info-content">
                  <h3>联系电话</h3>
                  <p>{{ product.phone || product.contactPhone || '暂无电话' }}</p>
                  <button class="action-small" v-if="product.phone || product.contactPhone" @click="callPhone">一键拨打</button>
                </div>
              </div>
              <div class="core-info-item">
                <div class="core-info-icon">💰</div>
                <div class="core-info-content">
                  <h3>人均消费</h3>
                  <p>¥{{ product.price || product.avgPrice || 0 }}/人</p>
                </div>
              </div>
              <div class="core-info-item">
                <div class="core-info-icon">⭐</div>
                <div class="core-info-content">
                  <h3>评分</h3>
                  <p>{{ product.rating || 4.5 }} 分</p>
                </div>
              </div>
            </div>
          </div>

          <div class="section">
            <h2>餐厅介绍</h2>
            <p class="description">{{ product.description || '暂无介绍' }}</p>
          </div>

          <div class="section" v-if="product.specialDish || product.signatureDishes">
            <h2>招牌菜品</h2>
            <div class="special-dishes">
              <div class="dish-item" v-for="(dish, index) in specialDishList" :key="index">
                <span class="dish-icon">🍳</span>
                <span>{{ dish }}</span>
              </div>
            </div>
          </div>

          <div class="section">
            <h2>实用信息</h2>
            <div class="accordion">
              <div class="accordion-item" v-for="(info, index) in practicalInfoList" :key="index">
                <button class="accordion-header" @click="toggleAccordion(info.title)">
                  <span>{{ info.title }}</span>
                  <span :class="['accordion-icon', { active: accordionOpen === info.title }]">+</span>
                </button>
                <div class="accordion-content" v-show="accordionOpen === info.title">
                  <p>{{ info.content }}</p>
                </div>
              </div>
            </div>
          </div>

          <div class="section">
            <h2>地图位置</h2>
            <div class="map-container">
              <div class="map-placeholder" @click="openMap">
                <div class="map-marker">
                  <div class="marker-pin"></div>
                  <div class="marker-pulse"></div>
                </div>
                <div class="map-info">
                  <p class="map-address">{{ product.address || '暂无地址信息' }}</p>
                  <p class="map-coords" v-if="product.latitude && product.longitude">
                    经度: {{ product.longitude }} | 纬度: {{ product.latitude }}
                  </p>
                </div>
                <button class="view-map-btn">查看地图</button>
              </div>
            </div>
          </div>
        </div>

        <div class="booking-card">
          <div class="price-section">
            <span class="price-label">人均消费</span>
            <div class="price">
              <span class="currency">¥</span>
              <span class="amount">{{ product.price || product.avgPrice || 0 }}</span>
              <span class="unit">/人</span>
            </div>
          </div>

          <div class="booking-form">
            <div class="form-group">
              <label>用餐日期</label>
              <input type="date" v-model="bookingForm.orderDate" :min="minDate">
            </div>
            <div class="form-group">
              <label>用餐人数</label>
              <div class="quantity-selector">
                <button @click="decreaseGuests">-</button>
                <span>{{ bookingForm.guests }}</span>
                <button @click="increaseGuests">+</button>
              </div>
            </div>
            <div class="form-group">
              <label>联系人</label>
              <input type="text" v-model="bookingForm.contactName" placeholder="请输入联系人姓名">
            </div>
            <div class="form-group">
              <label>联系电话</label>
              <input type="tel" v-model="bookingForm.contactPhone" placeholder="请输入联系电话">
            </div>
          </div>

          <div class="booking-info">
            <div class="info-row">
              <span class="icon">✓</span>
              <span>在线订座</span>
            </div>
            <div class="info-row">
              <span class="icon">✓</span>
              <span>免费取消</span>
            </div>
            <div class="info-row">
              <span class="icon">✓</span>
              <span>到店付款</span>
            </div>
          </div>

          <button class="book-button" @click="bookNow" :disabled="booking">
            {{ booking ? '预订中...' : '立即预订' }}
          </button>

          <div class="total-price" v-if="totalPrice > 0">
            <span>预估总价：</span>
            <span class="price">¥{{ totalPrice }}</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import api from '../services/api'
import { useOrderStore } from '../stores/order'

const route = useRoute()
const router = useRouter()
const orderStore = useOrderStore()

const product = ref({})
const loading = ref(true)
const booking = ref(false)
const accordionOpen = ref('')
const currentImageIndex = ref(0)

const bookingForm = ref({
  orderDate: '',
  guests: 2,
  contactName: '',
  contactPhone: ''
})

const minDate = computed(() => {
  const today = new Date()
  return today.toISOString().split('T')[0]
})

const productImages = computed(() => {
  if (product.value.images && Array.isArray(product.value.images)) {
    return product.value.images
  }
  if (product.value.coverImage || product.value.imageUrl) {
    return [product.value.coverImage || product.value.imageUrl]
  }
  return ['https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=chinese%20restaurant%20interior%2C%20traditional%20cuisine%2C%20elegant%20dining&image_size=landscape_16_9']
})

const currentImage = computed(() => {
  return productImages.value[currentImageIndex.value] || productImages.value[0]
})

const specialDishList = computed(() => {
  const dishes = product.value.specialDish || product.value.signatureDishes || []
  if (typeof dishes === 'string') {
    return dishes.split(',').map(d => d.trim()).filter(d => d)
  }
  return dishes
})

const practicalInfoList = computed(() => {
  const p = product.value
  return [
    { title: '停车信息', content: p.parkingInfo || '附近有公共停车场，建议提前了解' },
    { title: '订座服务', content: p.reservationInfo || '支持电话预约，高峰期建议提前订座' },
    { title: '招牌菜品', content: specialDishList.value.length > 0 ? specialDishList.value.join('、') : '本店特色菜品，欢迎品尝' },
    { title: '支付方式', content: p.paymentMethod || '支持现金、微信、支付宝等多种支付方式' }
  ]
})

const totalPrice = computed(() => {
  const price = product.value.price || product.value.avgPrice || 0
  return price * bookingForm.value.guests
})

const fetchProductDetail = async () => {
  loading.value = true
  try {
    const slug = route.params.slug || route.params.id
    const response = await api.get(`/api/foods/${slug}`)
    if (response.data && response.data.data) {
      product.value = response.data.data
    } else if (response.data) {
      product.value = response.data
    }
  } catch (error) {
    console.error('获取美食详情失败:', error)
  } finally {
    loading.value = false
  }
}

const toggleAccordion = (title) => {
  accordionOpen.value = accordionOpen.value === title ? '' : title
}

const handleImageError = (event) => {
  event.target.src = 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=chinese%20restaurant%20interior%2C%20traditional%20cuisine%2C%20elegant%20dining&image_size=landscape_16_9'
}

const decreaseGuests = () => {
  if (bookingForm.value.guests > 1) {
    bookingForm.value.guests--
  }
}

const increaseGuests = () => {
  if (bookingForm.value.guests < 20) {
    bookingForm.value.guests++
  }
}

const openMap = () => {
  if (product.value.latitude && product.value.longitude) {
    window.open(`https://uri.amap.com/marker?position=${product.value.longitude},${product.value.latitude}&name=${encodeURIComponent(product.value.name)}`, '_blank')
  } else if (product.value.address) {
    window.open(`https://uri.amap.com/search?keyword=${encodeURIComponent(product.value.address)}`, '_blank')
  }
}

const callPhone = () => {
  const phone = product.value.phone || product.value.contactPhone
  if (phone) {
    window.location.href = `tel:${phone}`
  }
}

const bookNow = async () => {
  const token = localStorage.getItem('accessToken')
  if (!token) {
    alert('请先登录后再进行预订')
    localStorage.setItem('redirectAfterLogin', window.location.hash)
    router.push('/login')
    return
  }

  if (!bookingForm.value.orderDate) {
    alert('请选择用餐日期')
    return
  }

  if (!bookingForm.value.contactName) {
    alert('请输入联系人姓名')
    return
  }

  if (!bookingForm.value.contactPhone) {
    alert('请输入联系电话')
    return
  }

  booking.value = true
  try {
    const orderData = {
      productId: product.value.id,
      productType: 'food',
      num: bookingForm.value.guests,
      orderDate: bookingForm.value.orderDate,
      contactName: bookingForm.value.contactName,
      contactPhone: bookingForm.value.contactPhone
    }

    const result = await orderStore.createOrder(orderData)
    if (result) {
      alert('预订成功！')
      router.push('/orders')
    }
  } catch (error) {
    const message = error.response?.status === 401 
      ? '登录已过期，请重新登录' 
      : (error.userMessage || error.message || '预订失败，请稍后重试')
    alert(message)
  } finally {
    booking.value = false
  }
}

onMounted(() => {
  fetchProductDetail()
})
</script>

<style scoped>
.food-detail {
  min-height: 100vh;
  background: #f5f5f5;
}

.hero {
  height: 400px;
  background-size: cover;
  background-position: center;
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
}

.hero-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: linear-gradient(to bottom, rgba(0,0,0,0.3), rgba(0,0,0,0.6));
}

.hero-content {
  position: relative;
  z-index: 2;
  text-align: center;
  color: white;
}

.hero-content h1 {
  font-size: 36px;
  font-weight: 600;
  margin-bottom: 16px;
}

.meta {
  display: flex;
  justify-content: center;
  gap: 20px;
  font-size: 16px;
}

.tags {
  display: flex;
  justify-content: center;
  gap: 10px;
  margin-top: 15px;
}

.tag {
  background: rgba(255, 255, 255, 0.2);
  padding: 6px 16px;
  border-radius: 20px;
  font-size: 14px;
}

.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 40px 20px;
}

.content {
  display: grid;
  grid-template-columns: 1fr 360px;
  gap: 30px;
}

.main-content {
  background: white;
  border-radius: 12px;
  padding: 30px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.08);
}

.section {
  margin-bottom: 30px;
}

.section h2 {
  font-size: 20px;
  font-weight: 600;
  color: #333;
  margin-bottom: 20px;
  padding-bottom: 10px;
  border-bottom: 2px solid #4CAF50;
}

.image-gallery {
  margin-bottom: 30px;
}

.main-image {
  width: 100%;
  height: 400px;
  border-radius: 12px;
  overflow: hidden;
  margin-bottom: 15px;
}

.main-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.thumbnail-list {
  display: flex;
  gap: 10px;
  overflow-x: auto;
}

.thumbnail {
  width: 80px;
  height: 60px;
  border-radius: 8px;
  overflow: hidden;
  cursor: pointer;
  opacity: 0.6;
  transition: all 0.3s;
  flex-shrink: 0;
}

.thumbnail.active,
.thumbnail:hover {
  opacity: 1;
  border: 2px solid #4CAF50;
}

.thumbnail img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.core-info-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 20px;
}

.core-info-item {
  display: flex;
  gap: 15px;
  padding: 15px;
  background: #f9f9f9;
  border-radius: 8px;
}

.core-info-icon {
  font-size: 24px;
}

.core-info-content h3 {
  font-size: 14px;
  color: #666;
  margin-bottom: 5px;
}

.core-info-content p {
  font-size: 16px;
  color: #333;
  margin: 0;
}

.action-small {
  margin-top: 8px;
  padding: 4px 12px;
  background: #4CAF50;
  color: white;
  border: none;
  border-radius: 4px;
  font-size: 12px;
  cursor: pointer;
}

.description {
  font-size: 16px;
  line-height: 1.8;
  color: #666;
}

.special-dishes {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 15px;
}

.dish-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px;
  background: #f9f9f9;
  border-radius: 8px;
}

.dish-icon {
  font-size: 20px;
}

.accordion-item {
  border-bottom: 1px solid #eee;
}

.accordion-header {
  width: 100%;
  padding: 15px 0;
  background: none;
  border: none;
  display: flex;
  justify-content: space-between;
  align-items: center;
  cursor: pointer;
  font-size: 16px;
  color: #333;
}

.accordion-icon {
  font-size: 20px;
  transition: transform 0.3s;
}

.accordion-icon.active {
  transform: rotate(45deg);
}

.accordion-content {
  padding: 0 0 15px 0;
  color: #666;
  line-height: 1.6;
}

.map-container {
  border-radius: 12px;
  overflow: hidden;
}

.map-placeholder {
  height: 250px;
  background: linear-gradient(135deg, #e8f5e9 0%, #c8e6c9 100%);
  border-radius: 12px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  position: relative;
}

.map-marker {
  position: relative;
  margin-bottom: 15px;
}

.marker-pin {
  width: 30px;
  height: 30px;
  background: #4CAF50;
  border-radius: 50% 50% 50% 0;
  transform: rotate(-45deg);
}

.marker-pulse {
  position: absolute;
  top: 50%;
  left: 50%;
  width: 60px;
  height: 60px;
  background: rgba(76, 175, 80, 0.3);
  border-radius: 50%;
  transform: translate(-50%, -50%);
  animation: pulse 2s infinite;
}

@keyframes pulse {
  0% { transform: translate(-50%, -50%) scale(1); opacity: 1; }
  100% { transform: translate(-50%, -50%) scale(1.5); opacity: 0; }
}

.map-info {
  text-align: center;
}

.map-address {
  font-size: 14px;
  color: #333;
  margin-bottom: 5px;
}

.map-coords {
  font-size: 12px;
  color: #666;
}

.view-map-btn {
  margin-top: 15px;
  padding: 8px 20px;
  background: #4CAF50;
  color: white;
  border: none;
  border-radius: 20px;
  cursor: pointer;
}

.booking-card {
  background: white;
  border-radius: 12px;
  padding: 25px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.08);
  position: sticky;
  top: 20px;
}

.price-section {
  text-align: center;
  margin-bottom: 20px;
}

.price-label {
  font-size: 14px;
  color: #666;
}

.price {
  display: flex;
  align-items: baseline;
  justify-content: center;
  margin-top: 5px;
}

.currency {
  font-size: 16px;
  color: #4CAF50;
}

.amount {
  font-size: 36px;
  font-weight: 600;
  color: #4CAF50;
}

.unit {
  font-size: 14px;
  color: #666;
}

.booking-form {
  margin-bottom: 20px;
}

.form-group {
  margin-bottom: 15px;
}

.form-group label {
  display: block;
  font-size: 14px;
  color: #666;
  margin-bottom: 5px;
}

.form-group input {
  width: 100%;
  padding: 10px;
  border: 1px solid #ddd;
  border-radius: 8px;
  font-size: 14px;
}

.quantity-selector {
  display: flex;
  align-items: center;
  gap: 15px;
}

.quantity-selector button {
  width: 32px;
  height: 32px;
  border: 1px solid #ddd;
  background: white;
  border-radius: 50%;
  cursor: pointer;
  font-size: 18px;
}

.quantity-selector span {
  font-size: 18px;
  font-weight: 600;
}

.booking-info {
  margin-bottom: 20px;
}

.info-row {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 10px;
  font-size: 14px;
  color: #666;
}

.info-row .icon {
  color: #4CAF50;
}

.book-button {
  width: 100%;
  padding: 15px;
  background: linear-gradient(135deg, #4CAF50, #45a049);
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s;
}

.book-button:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(76, 175, 80, 0.3);
}

.book-button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.total-price {
  margin-top: 15px;
  padding-top: 15px;
  border-top: 1px solid #eee;
  text-align: center;
}

.total-price .price {
  font-size: 24px;
  font-weight: 600;
  color: #4CAF50;
}

@media (max-width: 768px) {
  .content {
    grid-template-columns: 1fr;
  }

  .booking-card {
    position: relative;
    top: 0;
  }

  .core-info-grid {
    grid-template-columns: 1fr;
  }
}
</style>
