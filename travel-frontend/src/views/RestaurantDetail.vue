<template>
  <div class="restaurant-detail">
    <div class="hero" :style="{ backgroundImage: `url(${product.cover_image})` }">
      <div class="hero-content">
        <h1>{{ product.name }}</h1>
        <div class="meta">
          <span class="city">{{ product.city }}</span>
          <span class="rating">⭐ {{ product.rating }}</span>
          <span class="review-count">{{ product.review_count }} 条评价</span>
        </div>
        <div class="tags">
          <span v-for="tag in product.tags" :key="tag" class="tag">{{ tag }}</span>
        </div>
      </div>
    </div>
    <div class="container">
      <div class="content">
        <div class="main-info">
          <h2>餐厅介绍</h2>
          <p>{{ product.description }}</p>
          <div class="info-grid">
            <div class="info-item">
              <h3>菜系</h3>
              <p>{{ product.cuisine_type }}</p>
            </div>
            <div class="info-item">
              <h3>人均消费</h3>
              <p>¥{{ product.average_price }}</p>
            </div>
            <div class="info-item">
              <h3>营业时间</h3>
              <p>{{ product.opening_hours }}</p>
            </div>
          </div>
          <h2>餐厅图片</h2>
          <div class="image-gallery">
            <img v-for="(image, index) in product.images" :key="index" :src="image" :alt="product.name + '图片'">
          </div>
          <h2>相关推荐</h2>
          <div class="related-products">
            <ProductCard
              v-for="relatedProduct in relatedProducts"
              :key="relatedProduct.id"
              :product="relatedProduct"
            />
          </div>
        </div>
        <div class="booking-card">
          <div class="price">
            <span class="price-start">¥{{ product.price_start }}</span>
            <span class="price-label">起</span>
          </div>
          <button class="book-button">立即预订</button>
          <div class="booking-info">
            <div class="info-row">
              <span class="icon">📅</span>
              <span>在线预订</span>
            </div>
            <div class="info-row">
              <span class="icon">🍽️</span>
              <span>无需排队</span>
            </div>
            <div class="info-row">
              <span class="icon">⏰</span>
              <span>准时用餐</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import api from '../services/api'

const route = useRoute()
const product = ref({})
const relatedProducts = ref([])

const fetchProductDetail = async () => {
  try {
    const response = await api.get(`/api/products/${route.params.slug}`)
    product.value = response.data.data
    fetchRelatedProducts(product.value.id)
  } catch (error) {
    console.error('获取餐饮详情失败:', error)
  }
}

const fetchRelatedProducts = async (id) => {
  try {
    const response = await api.get(`/api/products/${id}/related`)
    relatedProducts.value = response.data.data
  } catch (error) {
    console.error('获取相关推荐失败:', error)
  }
}

onMounted(() => {
  fetchProductDetail()
})
</script>

<style scoped>
.restaurant-detail {
  min-height: 100vh;
}

.hero {
  height: 500px;
  background-size: cover;
  background-position: center;
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  text-align: center;
}

.hero::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  z-index: 1;
}

.hero-content {
  position: relative;
  z-index: 2;
  max-width: 800px;
  padding: 0 20px;
}

.hero h1 {
  font-size: 36px;
  font-weight: 600;
  margin-bottom: 16px;
}

.meta {
  display: flex;
  justify-content: center;
  gap: 16px;
  margin-bottom: 16px;
  font-size: 14px;
}

.tags {
  display: flex;
  justify-content: center;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 16px;
}

.tag {
  background: rgba(255, 255, 255, 0.2);
  padding: 4px 12px;
  border-radius: 16px;
  font-size: 12px;
}

.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 40px 20px;
}

.content {
  display: grid;
  grid-template-columns: 1fr 300px;
  gap: 40px;
}

.main-info h2 {
  font-size: 24px;
  font-weight: 600;
  margin-bottom: 16px;
  color: #333;
}

.main-info p {
  font-size: 16px;
  line-height: 1.6;
  margin-bottom: 24px;
  color: #666;
}

.info-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 20px;
  margin-bottom: 32px;
}

.info-item h3 {
  font-size: 14px;
  font-weight: 600;
  margin-bottom: 8px;
  color: #333;
}

.info-item p {
  font-size: 14px;
  color: #666;
  margin-bottom: 0;
}

.image-gallery {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 16px;
  margin-bottom: 32px;
}

.image-gallery img {
  width: 100%;
  height: 150px;
  object-fit: cover;
  border-radius: 8px;
}

.related-products {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 16px;
}

.booking-card {
  background: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  padding: 24px;
  position: sticky;
  top: 20px;
}

.price {
  margin-bottom: 24px;
}

.price-start {
  font-size: 32px;
  font-weight: 600;
  color: #ff4d4f;
}

.price-label {
  font-size: 16px;
  color: #666;
  margin-left: 4px;
}

.book-button {
  width: 100%;
  padding: 16px;
  background: #ff4d4f;
  color: white;
  border: none;
  border-radius: 4px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 0.3s;
  margin-bottom: 24px;
}

.book-button:hover {
  background: #ff7875;
}

.booking-info {
  border-top: 1px solid #f0f0f0;
  padding-top: 16px;
}

.info-row {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 12px;
  font-size: 14px;
  color: #666;
}

.icon {
  font-size: 16px;
}

@media (max-width: 768px) {
  .content {
    grid-template-columns: 1fr;
  }
  
  .booking-card {
    position: relative;
    top: 0;
  }
  
  .info-grid {
    grid-template-columns: 1fr;
  }
}
</style>