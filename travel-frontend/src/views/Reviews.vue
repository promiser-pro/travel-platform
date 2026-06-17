<template>
  <div class="reviews-page">
    <div class="container">
      <div class="page-header">
        <h1>我的评价</h1>
        <p>查看和管理您的评价</p>
      </div>
      
      <!-- 评价列表 -->
      <div class="reviews-list">
        <div class="review-item" v-for="review in reviews" :key="review.id">
          <div class="review-item-image">
            <img :src="review.image" alt="评价项目图片">
          </div>
          <div class="review-item-info">
            <div class="review-item-header">
              <h3>{{ review.title }}</h3>
              <span class="review-item-category">{{ getCategoryName(review.category) }}</span>
            </div>
            <div class="review-item-rating">
              <div class="rating-stars">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="star-icon" v-for="i in 5" :key="i">
                  <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon>
                </svg>
              </div>
              <span class="rating-value">{{ review.rating }}</span>
            </div>
            <p class="review-item-content">{{ review.content }}</p>
            <div class="review-item-meta">
              <span class="review-item-time">{{ review.time }}</span>
              <span class="review-item-status" :class="review.status">{{ getStatusName(review.status) }}</span>
            </div>
            <div class="review-item-actions">
              <button class="view-btn" @click="viewItem(review.id, review.category)">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M21 12a9 9 0 1 1-9-9 9.75 9.75 0 0 1 9 9z"></path>
                  <path d="m21 12-3.75 3.75L12 21"></path>
                </svg>
                查看详情
              </button>
              <button class="edit-btn" @click="editReview(review.id)">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                  <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                </svg>
                编辑评价
              </button>
              <button class="delete-btn" @click="deleteReview(review.id)">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <polyline points="3 6 5 6 21 6"></polyline>
                  <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                  <line x1="10" y1="11" x2="10" y2="17"></line>
                  <line x1="14" y1="11" x2="14" y2="17"></line>
                </svg>
                删除评价
              </button>
            </div>
          </div>
        </div>
      </div>
      
      <!-- 空状态 -->
      <div class="empty-reviews" v-if="reviews.length === 0">
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="empty-icon">
          <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"></path>
        </svg>
        <p>暂无评价内容</p>
        <button class="browse-btn" @click="browseContent">去浏览内容</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()

// 评价数据
const reviews = ref([
  {
    id: 1,
    title: '三亚海景度假酒店',
    category: 'hotels',
    image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=tropical%20beach%20hotel%20with%20ocean%20view&image_size=landscape_16_9',
    rating: 5,
    content: '酒店环境非常好，海景房视野开阔，服务态度也很棒，下次还会再来！',
    time: '2024-01-15 14:30',
    status: 'published'
  },
  {
    id: 2,
    title: '丽江古城一日游',
    category: 'attractions',
    image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=ancient%20chinese%20town%20with%20traditional%20architecture&image_size=landscape_16_9',
    rating: 4,
    content: '古城很有特色，商业化程度有点高，不过还是值得一游的。',
    time: '2024-01-10 10:15',
    status: 'published'
  },
  {
    id: 3,
    title: '北京烤鸭美食之旅',
    category: 'food',
    image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=beijing%20roast%20duck%20traditional%20chinese%20food&image_size=landscape_16_9',
    rating: 5,
    content: '烤鸭非常正宗，皮脆肉嫩，服务也很周到，强烈推荐！',
    time: '2024-01-05 18:45',
    status: 'published'
  }
])

// 获取分类名称
const getCategoryName = (category) => {
  const categoryMap = {
    hotels: '酒店',
    attractions: '景点',
    food: '美食'
  }
  return categoryMap[category] || category
}

// 获取状态名称
const getStatusName = (status) => {
  const statusMap = {
    published: '已发布',
    pending: '待审核',
    draft: '草稿'
  }
  return statusMap[status] || status
}

// 查看详情
const viewItem = (id, category) => {
  console.log('查看评价项:', id, category)
  // 这里可以根据分类跳转到相应的详情页
}

// 编辑评价
const editReview = (id) => {
  console.log('编辑评价:', id)
  // 这里可以跳转到编辑评价页面
}

// 删除评价
const deleteReview = (id) => {
  const index = reviews.value.findIndex(item => item.id === id)
  if (index !== -1) {
    reviews.value.splice(index, 1)
    console.log('删除评价成功')
  }
}

// 去浏览内容
const browseContent = () => {
  router.push('/')
}
</script>

<style scoped>
.reviews-page {
  min-height: 100vh;
  background-color: #f5f5f5;
  padding: 40px 0;
}

.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 20px;
}

.page-header {
  text-align: center;
  margin-bottom: 40px;
}

.page-header h1 {
  font-size: 32px;
  color: #333;
  margin-bottom: 10px;
  font-weight: 600;
}

.page-header p {
  font-size: 16px;
  color: #666;
}

/* 评价列表 */
.reviews-list {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.review-item {
  display: flex;
  background-color: white;
  border-radius: 12px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
  overflow: hidden;
  transition: all 0.3s ease;
}

.review-item:hover {
  transform: translateY(-5px);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15);
}

.review-item-image {
  width: 200px;
  height: 150px;
  flex-shrink: 0;
}

.review-item-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.review-item-info {
  flex: 1;
  padding: 20px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

.review-item-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 12px;
}

.review-item-header h3 {
  font-size: 18px;
  color: #333;
  font-weight: 600;
  margin: 0;
}

.review-item-category {
  padding: 4px 12px;
  background-color: #f0f0f0;
  border-radius: 12px;
  font-size: 12px;
  color: #666;
}

/* 评分 */
.review-item-rating {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 12px;
}

.rating-stars {
  display: flex;
  gap: 2px;
}

.star-icon {
  width: 16px;
  height: 16px;
  fill: #ff9800;
  color: #ff9800;
}

.rating-value {
  font-size: 14px;
  font-weight: 600;
  color: #ff9800;
}

.review-item-content {
  font-size: 14px;
  color: #666;
  line-height: 1.5;
  margin: 0 0 12px 0;
}

.review-item-meta {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.review-item-time {
  font-size: 12px;
  color: #999;
}

.review-item-status {
  padding: 2px 8px;
  border-radius: 10px;
  font-size: 12px;
  font-weight: 500;
}

.review-item-status.published {
  background-color: #e8f5e8;
  color: #2e7d32;
}

.review-item-status.pending {
  background-color: #fff3e0;
  color: #ef6c00;
}

.review-item-status.draft {
  background-color: #e3f2fd;
  color: #1976d2;
}

.review-item-actions {
  display: flex;
  gap: 12px;
}

.view-btn, .edit-btn, .delete-btn {
  padding: 6px 12px;
  border: 1px solid #e0e0e0;
  border-radius: 6px;
  font-size: 13px;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  gap: 4px;
}

.view-btn {
  background-color: #4CAF50;
  color: white;
  border-color: #4CAF50;
}

.view-btn:hover {
  background-color: #45a049;
  transform: translateY(-2px);
  box-shadow: 0 2px 8px rgba(76, 175, 80, 0.3);
}

.edit-btn {
  background-color: white;
  color: #666;
}

.edit-btn:hover {
  background-color: #f5f5f5;
  color: #1976d2;
  border-color: #1976d2;
  transform: translateY(-2px);
  box-shadow: 0 2px 8px rgba(25, 118, 210, 0.2);
}

.delete-btn {
  background-color: white;
  color: #666;
}

.delete-btn:hover {
  background-color: #f5f5f5;
  color: #f44336;
  border-color: #f44336;
  transform: translateY(-2px);
  box-shadow: 0 2px 8px rgba(244, 67, 54, 0.2);
}

/* 空状态 */
.empty-reviews {
  text-align: center;
  padding: 80px 20px;
  background-color: white;
  border-radius: 12px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
}

.empty-icon {
  width: 80px;
  height: 80px;
  margin: 0 auto 20px;
  opacity: 0.5;
  color: #999;
}

.empty-reviews p {
  font-size: 16px;
  color: #999;
  margin-bottom: 24px;
}

.browse-btn {
  padding: 12px 24px;
  background-color: #4CAF50;
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 16px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
}

.browse-btn:hover {
  background-color: #45a049;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(76, 175, 80, 0.3);
}

/* 响应式设计 */
@media (max-width: 768px) {
  .review-item {
    flex-direction: column;
  }
  
  .review-item-image {
    width: 100%;
    height: 200px;
  }
  
  .review-item-info {
    padding: 16px;
  }
  
  .review-item-actions {
    justify-content: center;
    flex-wrap: wrap;
  }
}

@media (max-width: 480px) {
  .page-header h1 {
    font-size: 24px;
  }
  
  .review-item-image {
    height: 150px;
  }
  
  .review-item-header h3 {
    font-size: 16px;
  }
  
  .review-item-actions {
    flex-direction: column;
    gap: 8px;
  }
  
  .view-btn, .edit-btn, .delete-btn {
    justify-content: center;
  }
}
</style>