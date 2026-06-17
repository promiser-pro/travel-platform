<template>
  <section class="reviews-section">
    <div class="section-header">
      <h2 class="section-title">
        <span class="quote-icon left">"</span>
        用户真实评价
        <span class="quote-icon right">"</span>
      </h2>
      <p class="section-subtitle">来自旅行者的真实体验分享</p>
    </div>

    <div class="reviews-scroll">
      <div
        v-for="review in reviews"
        :key="review.id"
        class="review-card"
        @click="goToDetail(review)"
      >
        <div class="card-frame">
          <div class="corner top-left"></div>
          <div class="corner top-right"></div>
          <div class="corner bottom-left"></div>
          <div class="corner bottom-right"></div>

          <div class="review-header">
            <div class="user-avatar">
              <img :src="review.avatar" :alt="review.username" v-if="review.avatar">
              <div class="avatar-placeholder" v-else>{{ review.username.charAt(0) }}</div>
            </div>
            <div class="user-info">
              <h4 class="username">{{ review.username }}</h4>
              <div class="review-meta">
                <span class="location">📍 {{ review.location }}</span>
                <span class="date">{{ review.date }}</span>
              </div>
            </div>
          </div>

          <div class="review-content">
            <div class="quote-mark">"</div>
            <p class="review-text">{{ review.content }}</p>
            <div class="quote-mark closing">"</div>
          </div>

          <div class="review-footer">
            <div class="rating">
              <span v-for="n in 5" :key="n" class="star" :class="{ active: n <= review.rating }">★</span>
            </div>
            <span class="product-name">{{ review.productName }}</span>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup>
import { useRouter } from 'vue-router'

const router = useRouter()

const reviews = [
  {
    id: 1,
    username: '旅行家小王',
    avatar: '',
    location: '北京',
    date: '2024-01-15',
    content: '黄山的云海真的太震撼了！清晨5点起床看日出，虽然有点冷，但当太阳从云层中升起的那一刻，一切都值得。强烈推荐大家住山顶酒店，可以避开人流。',
    rating: 5,
    productName: '黄山风景区',
    productType: 'attraction',
    slug: 'huangshan'
  },
  {
    id: 2,
    username: '美食探索者',
    avatar: '',
    location: '上海',
    date: '2024-01-12',
    content: '成都宽窄巷子的火锅真的名不虚传！麻辣鲜香，食材新鲜。店家服务也很好，还送了冰粉解辣。下次来成都一定还要再来！',
    rating: 5,
    productName: '宽窄巷子火锅',
    productType: 'restaurant',
    slug: 'kuanzhaixiangzi-hotpot'
  },
  {
    id: 3,
    username: '摄影师阿明',
    avatar: '',
    location: '杭州',
    date: '2024-01-10',
    content: '九寨沟的秋天简直是摄影师的天堂！彩林倒映在湖水中，色彩层次丰富。建议大家早上8点前入园，光线最好，人也少。',
    rating: 5,
    productName: '九寨沟',
    productType: 'attraction',
    slug: 'jiuzhaigou'
  },
  {
    id: 4,
    username: '亲子游达人',
    avatar: '',
    location: '深圳',
    date: '2024-01-08',
    content: '三亚亚特兰蒂斯酒店太适合带孩子了！水族馆、水世界，孩子玩得不亦乐乎。房间也很宽敞，海景绝美。虽然价格不菲，但体验超值！',
    rating: 4,
    productName: '三亚亚特兰蒂斯',
    productType: 'hotel',
    slug: 'atlantis-sanya'
  },
  {
    id: 5,
    username: '背包客小李',
    avatar: '',
    location: '成都',
    date: '2024-01-05',
    content: '北京5日游安排得很合理，导游专业，行程安排紧凑但不累。故宫、长城、颐和园都去了，还体验了胡同游。强烈推荐！',
    rating: 5,
    productName: '北京5日经典游',
    productType: 'tour',
    slug: 'beijing-5days'
  }
]

const goToDetail = (review) => {
  const typeMap = {
    attraction: 'attraction',
    hotel: 'hotel',
    restaurant: 'restaurant',
    tour: 'tour'
  }
  const typePath = typeMap[review.productType]
  if (typePath && review.slug) {
    router.push(`/${typePath}/${review.slug}`)
  }
}
</script>

<style scoped>
.reviews-section {
  margin-bottom: 80px;
  padding: 0 20px;
}

.section-header {
  text-align: center;
  margin-bottom: 40px;
}

.section-title {
  font-size: 2rem;
  font-weight: 600;
  color: #333;
  margin: 0 0 12px 0;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 16px;
}

.quote-icon {
  font-size: 3rem;
  color: #e67e22;
  font-family: Georgia, serif;
  line-height: 1;
  opacity: 0.6;
}

.quote-icon.left {
  transform: rotate(-10deg);
}

.quote-icon.right {
  transform: rotate(10deg);
}

.section-subtitle {
  font-size: 1rem;
  color: #666;
  margin: 0;
}

.reviews-scroll {
  display: flex;
  gap: 24px;
  overflow-x: auto;
  padding: 10px 0 20px;
  scrollbar-width: thin;
  scrollbar-color: #e67e22 transparent;
}

.reviews-scroll::-webkit-scrollbar {
  height: 6px;
}

.reviews-scroll::-webkit-scrollbar-track {
  background: transparent;
}

.reviews-scroll::-webkit-scrollbar-thumb {
  background: #e67e22;
  border-radius: 3px;
}

.review-card {
  flex: 0 0 380px;
  cursor: pointer;
  transition: transform 0.3s ease;
}

.review-card:hover {
  transform: translateY(-8px);
}

.card-frame {
  position: relative;
  border: 1.5px solid #e67e22;
  background: transparent;
  padding: 24px;
  height: 100%;
}

/* 四角装饰线 */
.corner {
  position: absolute;
  width: 16px;
  height: 16px;
  border-color: #e67e22;
  border-style: solid;
  border-width: 0;
}

.top-left {
  top: 0;
  left: 0;
  border-top-width: 2px;
  border-left-width: 2px;
}

.top-right {
  top: 0;
  right: 0;
  border-top-width: 2px;
  border-right-width: 2px;
}

.bottom-left {
  bottom: 0;
  left: 0;
  border-bottom-width: 2px;
  border-left-width: 2px;
}

.bottom-right {
  bottom: 0;
  right: 0;
  border-bottom-width: 2px;
  border-right-width: 2px;
}

.review-header {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 20px;
}

.user-avatar {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  overflow: hidden;
  border: 2px solid #e67e22;
}

.user-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.avatar-placeholder {
  width: 100%;
  height: 100%;
  background: #e67e22;
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
  font-weight: 600;
}

.user-info {
  flex: 1;
}

.username {
  font-size: 16px;
  font-weight: 600;
  color: #333;
  margin: 0 0 4px 0;
}

.review-meta {
  display: flex;
  gap: 16px;
  font-size: 12px;
  color: #666;
}

.review-content {
  position: relative;
  margin-bottom: 20px;
  padding: 16px 0;
  border-top: 1px dashed #e67e22;
  border-bottom: 1px dashed #e67e22;
}

.quote-mark {
  position: absolute;
  font-size: 48px;
  color: #e67e22;
  font-family: Georgia, serif;
  line-height: 1;
  opacity: 0.3;
}

.quote-mark.closing {
  bottom: -20px;
  right: 0;
  transform: rotate(180deg);
}

.review-text {
  font-size: 14px;
  line-height: 1.6;
  color: #333;
  margin: 0;
  padding: 0 16px;
  font-style: italic;
}

.review-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.rating {
  display: flex;
  gap: 4px;
}

.star {
  color: #999;
  font-size: 16px;
}

.star.active {
  color: #e67e22;
}

.product-name {
  font-size: 12px;
  color: #666;
  font-weight: 500;
  border: 1px solid #e67e22;
  padding: 2px 8px;
  border-radius: 12px;
  background: transparent;
}

/* 悬停效果 */
.review-card:hover .card-frame {
  border-color: #d35400;
  background-image: repeating-linear-gradient(
    45deg,
    rgba(230, 126, 34, 0.03) 0px,
    rgba(230, 126, 34, 0.03) 2px,
    transparent 2px,
    transparent 6px
  );
}

/* 响应式 */
@media (max-width: 768px) {
  .section-title {
    font-size: 1.5rem;
  }
  
  .review-card {
    flex: 0 0 300px;
  }
  
  .card-frame {
    padding: 16px;
  }
}
</style>
