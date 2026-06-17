<template>
  <div class="post-list-page">
    <!-- 全局动态背景 - 与首页一致 -->
    <FixedBackground />
    
    <div class="container">
      <!-- 页面标题 -->
      <div class="page-header">
        <h1 class="page-title">旅行游记</h1>
        <p class="page-subtitle">分享你的旅行故事，记录美好瞬间</p>
      </div>
      
      <!-- 筛选栏 -->
      <div class="filter-bar">
        <div class="filter-options">
          <button 
            v-for="category in categories" 
            :key="category"
            :class="['filter-btn', { active: selectedCategory === category }]"
            @click="selectedCategory = category; fetchPosts()"
          >
            {{ category }}
          </button>
        </div>
        <div class="action-buttons">
          <button class="publish-btn" @click="goToCreatePost" v-if="isLoggedIn">
            <span>发布游记</span>
          </button>
          <div class="sort-options">
            <select v-model="sortBy" @change="fetchPosts()">
              <option value="latest">最新发布</option>
              <option value="popular">最受欢迎</option>
              <option value="comments">评论最多</option>
            </select>
          </div>
        </div>
      </div>
      
      <!-- 发布游记组件 -->
      <PostCreate
        v-model:visible="showCreatePost"
        @post-created="handlePostCreated"
      />

      <!-- 游记列表 -->
      <div class="post-list">
        <div v-if="loading" class="loading-container">
          <div class="loading-text">加载中...</div>
        </div>
        <div v-else-if="posts.length === 0" class="empty-container">
          <div class="empty-icon">📝</div>
          <div class="empty-text">暂无游记，成为第一个分享者</div>
          <button class="publish-btn" @click="goToCreatePost" v-if="isLoggedIn">发布游记</button>
        </div>
        <div v-else class="posts-grid">
          <div 
            v-for="(post, index) in posts" 
            :key="post.id"
            class="post-card"
            :style="{ animationDelay: `${index * 0.08}s` }"
            @click="navigateToPost(post.id)"
          >
            <!-- 卡片四角装饰 -->
            <div class="card-corner top-left"></div>
            <div class="card-corner top-right"></div>
            <div class="card-corner bottom-left"></div>
            <div class="card-corner bottom-right"></div>
            
            <div class="card-image">
              <img :src="post.coverImage || getDefaultImage(post.id)" :alt="post.title" />
              <div class="post-stats-badge">
                <span>👁 {{ post.viewCount || 0 }}</span>
                <span>💬 {{ post.commentsCount || 0 }}</span>
              </div>
            </div>
            <div class="card-content">
              <h3 class="post-title">{{ post.title }}</h3>
              <p class="post-excerpt">{{ post.excerpt || post.content?.substring(0, 100) + '...' }}</p>
              <div class="post-meta">
                <span class="post-author">👤 {{ post.authorName || '匿名用户' }}</span>
                <span class="post-date">{{ formatDate(post.createdAt) }}</span>
              </div>
            </div>
            <div class="card-footer">
              <button class="read-btn">阅读更多</button>
            </div>
          </div>
        </div>
      </div>
      
      <!-- 分页 -->
      <div v-if="!loading && posts.length > 0" class="pagination-container">
        <div class="pagination">
          <button 
            class="page-btn" 
            :disabled="currentPage === 1"
            @click="handlePageChange(currentPage - 1)"
          >
            上一页
          </button>
          <span class="page-info">{{ currentPage }} / {{ totalPages }}</span>
          <button 
            class="page-btn" 
            :disabled="currentPage >= totalPages"
            @click="handlePageChange(currentPage + 1)"
          >
            下一页
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import PostCreate from '../../components/community/PostCreate.vue'
import FixedBackground from '../../components/FixedBackground.vue'
import { useCommunityStore } from '../../stores/communityStore'
import { useUserStore } from '../../stores/user'

const router = useRouter()
const communityStore = useCommunityStore()
const userStore = useUserStore()

const loading = ref(true)
const posts = ref([])
const totalPosts = ref(0)
const currentPage = ref(1)
const pageSize = ref(9)
const selectedCategory = ref('全部')
const sortBy = ref('latest')
const showCreatePost = ref(false)

const categories = ['全部', '国内游', '国外游', '周边游', '亲子游', '蜜月游']
const isLoggedIn = computed(() => userStore.isLoggedIn)
const totalPages = computed(() => Math.ceil(totalPosts.value / pageSize.value))

// 获取默认图片
const getDefaultImage = (id) => {
  return `https://picsum.photos/400/300?random=${id}`
}

// 格式化日期
const formatDate = (dateStr) => {
  if (!dateStr) return ''
  const date = new Date(dateStr)
  return date.toLocaleDateString('zh-CN', { year: 'numeric', month: 'short', day: 'numeric' })
}

const fetchPosts = async () => {
  loading.value = true
  try {
    const res = await fetch(`/api/posts?page=${currentPage.value}&size=${pageSize.value}&sortBy=${sortBy.value}`)
    const data = await res.json()
    if (data.code === 0) {
      posts.value = data.data.records || []
      totalPosts.value = data.data.total || 0
    }
  } catch (error) {
    console.error('获取游记列表失败:', error)
    // 使用模拟数据
    posts.value = generateMockPosts()
    totalPosts.value = 20
  } finally {
    loading.value = false
  }
}

// 生成模拟数据
const generateMockPosts = () => {
  return Array.from({ length: 9 }, (_, i) => ({
    id: i + 1,
    title: `精彩游记标题 ${i + 1}`,
    content: '这是一段游记内容摘要，描述了作者在旅途中的所见所闻和心得体会...',
    authorName: `用户${i + 1}`,
    createdAt: new Date(Date.now() - i * 86400000).toISOString(),
    viewCount: Math.floor(Math.random() * 1000),
    commentsCount: Math.floor(Math.random() * 100),
    likes: Math.floor(Math.random() * 500),
    coverImage: `https://picsum.photos/400/300?random=${i + 1}`
  }))
}

const handlePageChange = (page) => {
  currentPage.value = page
  fetchPosts()
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

const navigateToPost = (id) => {
  router.push(`/post/${id}`)
}

const goToCreatePost = () => {
  router.push('/post/create')
}

const handlePostCreated = () => {
  currentPage.value = 1
  fetchPosts()
}

onMounted(() => {
  fetchPosts()
})
</script>

<style scoped>
.post-list-page {
  padding: 60px 0;
  min-height: 100vh;
  position: relative;
}

.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 24px;
  position: relative;
  z-index: 1;
}

/* 页面标题 */
.page-header {
  text-align: center;
  margin-bottom: 40px;
}

.page-title {
  font-size: 36px;
  font-weight: 700;
  margin-bottom: 12px;
  background: linear-gradient(135deg, #f59e0b, #f97316);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.page-subtitle {
  font-size: 16px;
  color: #d4a373;
}

/* 筛选栏 - 与景点列表一致 */
.filter-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 32px;
  background: rgba(30, 20, 15, 0.75);
  backdrop-filter: blur(16px);
  border: 1px solid rgba(255, 200, 150, 0.25);
  border-radius: 24px;
  padding: 24px;
  box-shadow: 0 20px 35px -10px rgba(0, 0, 0, 0.4);
  transition: all 0.3s ease;
}

.filter-bar:hover {
  background: rgba(45, 30, 20, 0.85);
  backdrop-filter: blur(20px);
  box-shadow: 0 30px 45px -12px rgba(0, 0, 0, 0.5);
}

.filter-options {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
}

.filter-btn {
  padding: 10px 20px;
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 200, 150, 0.3);
  border-radius: 8px;
  font-size: 14px;
  color: #d4a373;
  cursor: pointer;
  transition: all 0.3s ease;
}

.filter-btn:hover {
  background: linear-gradient(135deg, #f59e0b, #f97316);
  border-color: #f59e0b;
  color: white;
  transform: translateY(-2px);
}

.filter-btn.active {
  background: linear-gradient(135deg, #f59e0b, #f97316);
  border-color: #f59e0b;
  color: white;
}

.action-buttons {
  display: flex;
  align-items: center;
  gap: 16px;
}

.publish-btn {
  padding: 10px 24px;
  background: linear-gradient(135deg, #f59e0b, #f97316);
  border: none;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 600;
  color: white;
  cursor: pointer;
  transition: all 0.3s ease;
}

.publish-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(245, 158, 11, 0.4);
}

.sort-options select {
  padding: 10px 16px;
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 200, 150, 0.3);
  border-radius: 8px;
  font-size: 14px;
  color: #ffffff;
  cursor: pointer;
  transition: all 0.3s ease;
}

.sort-options select:focus {
  outline: none;
  border-color: #f59e0b;
  box-shadow: 0 0 0 2px rgba(245, 158, 11, 0.2);
}

/* 游记网格 - 与景点列表一致 */
.posts-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 24px;
  margin-bottom: 32px;
}

/* 游记卡片 - 复用 ProductCard 样式 */
.post-card {
  background: rgba(30, 20, 15, 0.6);
  backdrop-filter: blur(16px);
  border: 1px solid rgba(255, 200, 150, 0.25);
  border-radius: 16px;
  overflow: hidden;
  cursor: pointer;
  position: relative;
  transition: all 0.3s ease;
  opacity: 0;
  transform: translateY(30px);
  animation: slideUp 0.6s ease-out forwards;
}

@keyframes slideUp {
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.post-card:hover {
  background: rgba(45, 30, 20, 0.8);
  border-color: rgba(255, 200, 150, 0.4);
  transform: translateY(-8px);
  box-shadow: 0 20px 40px -12px rgba(0, 0, 0, 0.5);
}

/* 卡片四角装饰 */
.card-corner {
  position: absolute;
  width: 12px;
  height: 12px;
  border: 1.5px solid rgba(255, 200, 150, 0.4);
  transition: all 0.3s ease;
  z-index: 2;
}

.card-corner.top-left {
  top: 12px;
  left: 12px;
  border-right: none;
  border-bottom: none;
  border-radius: 4px 0 0 0;
}

.card-corner.top-right {
  top: 12px;
  right: 12px;
  border-left: none;
  border-bottom: none;
  border-radius: 0 4px 0 0;
}

.card-corner.bottom-left {
  bottom: 12px;
  left: 12px;
  border-right: none;
  border-top: none;
  border-radius: 0 0 0 4px;
}

.card-corner.bottom-right {
  bottom: 12px;
  right: 12px;
  border-left: none;
  border-top: none;
  border-radius: 0 0 4px 0;
}

.post-card:hover .card-corner {
  width: 16px;
  height: 16px;
  border-color: rgba(245, 158, 11, 0.8);
}

/* 卡片图片 */
.card-image {
  position: relative;
  height: 200px;
  overflow: hidden;
}

.card-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.5s ease;
}

.post-card:hover .card-image img {
  transform: scale(1.05);
}

.post-stats-badge {
  position: absolute;
  top: 12px;
  right: 12px;
  display: flex;
  gap: 8px;
  background: rgba(0, 0, 0, 0.6);
  backdrop-filter: blur(8px);
  padding: 6px 12px;
  border-radius: 20px;
  font-size: 12px;
  color: #ffffff;
}

/* 卡片内容 */
.card-content {
  padding: 20px;
}

.post-title {
  font-size: 18px;
  font-weight: 600;
  color: #ffffff;
  margin-bottom: 12px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  transition: color 0.3s ease;
}

.post-card:hover .post-title {
  color: #fbbf24;
}

.post-excerpt {
  font-size: 14px;
  color: rgba(255, 255, 255, 0.7);
  margin-bottom: 16px;
  line-height: 1.6;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.post-meta {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 13px;
  color: rgba(255, 255, 255, 0.6);
}

.post-author {
  display: flex;
  align-items: center;
  gap: 6px;
}

/* 卡片底部 */
.card-footer {
  padding: 0 20px 20px;
}

.read-btn {
  width: 100%;
  padding: 12px 0;
  background: transparent;
  border: 1px solid rgba(255, 200, 150, 0.4);
  border-radius: 8px;
  font-size: 14px;
  font-weight: 600;
  color: #d4a373;
  cursor: pointer;
  transition: all 0.3s ease;
}

.read-btn:hover {
  background: linear-gradient(135deg, #f59e0b, #f97316);
  border-color: #f59e0b;
  color: white;
  transform: translateY(-2px);
}

/* 分页 - 与景点列表一致 */
.pagination-container {
  display: flex;
  justify-content: center;
}

.pagination {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 16px;
  background: rgba(30, 20, 15, 0.75);
  backdrop-filter: blur(16px);
  border: 1px solid rgba(255, 200, 150, 0.25);
  border-radius: 24px;
  padding: 16px 24px;
  box-shadow: 0 20px 35px -10px rgba(0, 0, 0, 0.4);
  transition: all 0.3s ease;
}

.pagination:hover {
  background: rgba(45, 30, 20, 0.85);
  backdrop-filter: blur(20px);
  box-shadow: 0 30px 45px -12px rgba(0, 0, 0, 0.5);
}

.page-btn {
  padding: 10px 20px;
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 200, 150, 0.3);
  border-radius: 8px;
  color: #d4a373;
  cursor: pointer;
  transition: all 0.3s ease;
  font-size: 14px;
  font-weight: 500;
}

.page-btn:hover:not(:disabled) {
  background: linear-gradient(135deg, #f59e0b, #f97316);
  border-color: #f59e0b;
  color: white;
  transform: translateY(-2px);
  box-shadow: 0 4px 8px rgba(245, 158, 11, 0.3);
}

.page-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.page-info {
  font-size: 14px;
  color: #d4a373;
  font-weight: 500;
}

/* 加载和空状态 */
.loading-container,
.empty-container {
  min-height: 400px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 20px;
  background: rgba(30, 20, 15, 0.6);
  backdrop-filter: blur(16px);
  border: 1px solid rgba(255, 200, 150, 0.25);
  border-radius: 16px;
}

.loading-text,
.empty-text {
  font-size: 16px;
  color: #d4a373;
}

.empty-icon {
  font-size: 48px;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .post-list-page {
    padding: 40px 0;
  }
  
  .container {
    padding: 0 16px;
  }
  
  .page-title {
    font-size: 28px;
  }
  
  .filter-bar {
    flex-direction: column;
    gap: 16px;
    padding: 16px;
  }
  
  .filter-options {
    justify-content: center;
  }
  
  .action-buttons {
    width: 100%;
    justify-content: center;
  }
  
  .posts-grid {
    grid-template-columns: 1fr;
    gap: 16px;
  }
  
  .post-card:hover {
    transform: translateY(-6px);
  }
  
  .pagination {
    padding: 12px 16px;
  }
  
  .page-btn {
    padding: 8px 16px;
  }
}
</style>
