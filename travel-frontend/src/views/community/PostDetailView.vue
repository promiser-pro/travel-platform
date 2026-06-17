<template>
  <div class="post-detail-page">
    <!-- 全局动态背景 - 与首页一致 -->
    <FixedBackground />
    
    <div class="container">
      <!-- 加载状态 -->
      <div v-if="loading" class="loading-container">
        <div class="loading-text">加载中...</div>
      </div>
      
      <!-- 游记内容 -->
      <div v-else-if="post" class="detail-wrapper">
        <!-- 左侧主内容 -->
        <div class="detail-main">
          <!-- 头部信息 -->
          <div class="post-header">
            <h1 class="post-title">{{ post.title }}</h1>
            <div class="post-meta">
              <span class="meta-item">👤 {{ post.authorName || '匿名用户' }}</span>
              <span class="meta-item">📅 {{ formatDate(post.createdAt) }}</span>
              <span class="meta-item">👁 {{ post.viewCount || 0 }}</span>
              <span class="meta-item">💬 {{ post.commentsCount || 0 }}</span>
            </div>
          </div>
          
          <!-- 图片画廊 -->
          <div v-if="imageList.length > 0" class="image-gallery">
            <div class="main-image" @click="showImageViewer(0)">
              <img :src="imageList[0]" :alt="post.title" />
            </div>
            <div v-if="imageList.length > 1" class="thumbnail-list">
              <div 
                v-for="(img, index) in imageList.slice(1, 4)" 
                :key="index"
                class="thumbnail"
                @click="showImageViewer(index + 1)"
              >
                <img :src="img" :alt="`${post.title}-${index + 2}`" />
                <div v-if="index === 2 && imageList.length > 4" class="more-overlay">
                  +{{ imageList.length - 4 }}
                </div>
              </div>
            </div>
          </div>
          
          <!-- 正文内容 -->
          <div class="post-body" v-html="sanitizedContent"></div>
          
          <!-- 操作按钮 -->
          <div class="post-actions">
            <button 
              class="action-btn like-btn" 
              :class="{ active: post.isLiked }"
              @click="toggleLike"
            >
              <span>{{ post.isLiked ? '❤️' : '🤍' }} {{ post.likes || 0 }}</span>
            </button>
            <button class="action-btn share-btn" @click="sharePost">
              <span>📤 分享</span>
            </button>
          </div>
          
          <!-- 评论区 -->
          <div class="comments-section">
            <h3 class="section-title">评论 ({{ post.commentsCount || 0 }})</h3>
            
            <!-- 评论输入框 -->
            <div v-if="isLoggedIn" class="comment-input-wrapper">
              <div class="input-group">
                <input 
                  v-model="newComment"
                  type="text" 
                  class="comment-input"
                  placeholder="写下你的评论..."
                  @keyup.enter="submitComment"
                />
                <button class="submit-btn" @click="submitComment">发送</button>
              </div>
            </div>
            <div v-else class="login-tip">
              请 <router-link to="/login">登录</router-link> 后发表评论
            </div>
            
            <!-- 评论列表 -->
            <div class="comments-list">
              <div v-if="comments.length === 0" class="empty-comments">
                暂无评论，快来抢沙发吧！
              </div>
              <div 
                v-for="comment in comments" 
                :key="comment.id"
                class="comment-card"
              >
                <div class="comment-header">
                  <span class="comment-author">{{ comment.authorName || '匿名用户' }}</span>
                  <span class="comment-date">{{ formatDate(comment.createdAt) }}</span>
                </div>
                <p class="comment-content">{{ comment.content }}</p>
                <div class="comment-actions">
                  <button 
                    v-if="comment.userId === currentUserId"
                    class="delete-btn"
                    @click="deleteComment(comment.id)"
                  >
                    删除
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <!-- 右侧信息栏 -->
        <div class="detail-sidebar">
          <div class="info-card">
            <div class="author-section">
              <div class="author-avatar">{{ post.authorName?.charAt(0) || 'U' }}</div>
              <div class="author-name">{{ post.authorName || '匿名用户' }}</div>
            </div>
            <div class="stats-section">
              <div class="stat-item">
                <span class="stat-label">浏览</span>
                <span class="stat-value">{{ post.viewCount || 0 }}</span>
              </div>
              <div class="stat-item">
                <span class="stat-label">评论</span>
                <span class="stat-value">{{ post.commentsCount || 0 }}</span>
              </div>
              <div class="stat-item">
                <span class="stat-label">点赞</span>
                <span class="stat-value">{{ post.likes || 0 }}</span>
              </div>
            </div>
          </div>
          
          <button class="back-btn" @click="$router.push('/posts')">
            ← 返回列表
          </button>
        </div>
      </div>
      
      <!-- 未找到 -->
      <div v-else class="not-found">
        <div class="not-found-text">游记不存在或已被删除</div>
        <button class="back-btn" @click="$router.push('/posts')">返回列表</button>
      </div>
    </div>
    
    <!-- 图片查看器 -->
    <div v-if="showViewer" class="image-viewer" @click="closeImageViewer">
      <img :src="imageList[currentImageIndex]" :alt="post.title" />
      <button class="viewer-close" @click.stop="closeImageViewer">×</button>
      <button 
        v-if="currentImageIndex > 0" 
        class="viewer-nav prev" 
        @click.stop="prevImage"
      >‹</button>
      <button 
        v-if="currentImageIndex < imageList.length - 1" 
        class="viewer-nav next" 
        @click.stop="nextImage"
      >›</button>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useUserStore } from '../../stores/user'
import FixedBackground from '../../components/FixedBackground.vue'
import DOMPurify from 'dompurify'

const route = useRoute()
const router = useRouter()
const userStore = useUserStore()

const loading = ref(true)
const post = ref(null)
const comments = ref([])
const newComment = ref('')
const showViewer = ref(false)
const currentImageIndex = ref(0)

const isLoggedIn = computed(() => userStore.isLoggedIn)
const currentUserId = computed(() => userStore.userInfo?.id)

// 图片列表
const imageList = computed(() => {
  if (!post.value?.images) return []
  try {
    return JSON.parse(post.value.images)
  } catch {
    return []
  }
})

// 净化后的内容
const sanitizedContent = computed(() => {
  if (!post.value?.content) return ''
  return DOMPurify.sanitize(post.value.content)
})

// 格式化日期
const formatDate = (dateStr) => {
  if (!dateStr) return ''
  const date = new Date(dateStr)
  return date.toLocaleDateString('zh-CN', { 
    year: 'numeric', 
    month: 'short', 
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

// 获取游记详情
const fetchPostDetail = async () => {
  loading.value = true
  const postId = route.params.id
  
  try {
    const res = await fetch(`/api/posts/${postId}`)
    const data = await res.json()
    if (data.code === 0) {
      post.value = data.data
      fetchComments()
    } else {
      post.value = null
    }
  } catch (error) {
    console.error('获取游记详情失败:', error)
    // 使用模拟数据
    post.value = generateMockPost(postId)
    comments.value = generateMockComments()
  } finally {
    loading.value = false
  }
}

// 获取评论列表
const fetchComments = async () => {
  const postId = route.params.id
  
  try {
    const res = await fetch(`/api/posts/${postId}/comments`)
    const data = await res.json()
    if (data.code === 0) {
      comments.value = data.data || []
    }
  } catch (error) {
    console.error('获取评论失败:', error)
    comments.value = generateMockComments()
  }
}

// 生成模拟游记数据
const generateMockPost = (id) => {
  return {
    id: parseInt(id),
    title: `精彩游记标题 ${id}`,
    content: '<p>这是一段精彩的游记内容...</p><p>描述了作者在旅途中的所见所闻。</p>',
    authorName: '旅行者',
    createdAt: new Date().toISOString(),
    viewCount: 1234,
    commentsCount: 56,
    likes: 789,
    isLiked: false,
    images: JSON.stringify([
      `https://picsum.photos/800/600?random=${id}`,
      `https://picsum.photos/800/600?random=${id + 1}`,
      `https://picsum.photos/800/600?random=${id + 2}`
    ])
  }
}

// 生成模拟评论数据
const generateMockComments = () => {
  return [
    {
      id: 1,
      authorName: '用户A',
      content: '写得真好，收藏了！',
      createdAt: new Date(Date.now() - 3600000).toISOString(),
      userId: 2
    },
    {
      id: 2,
      authorName: '用户B',
      content: '照片拍得很美，请问是用什么相机拍的？',
      createdAt: new Date(Date.now() - 7200000).toISOString(),
      userId: 3
    }
  ]
}

// 点赞/取消点赞
const toggleLike = async () => {
  if (!isLoggedIn.value) {
    router.push('/login')
    return
  }
  
  try {
    const res = await fetch(`/api/posts/${post.value.id}/like`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' }
    })
    const data = await res.json()
    if (data.code === 0) {
      post.value.isLiked = data.data
      post.value.likes += data.data ? 1 : -1
    }
  } catch (error) {
    console.error('点赞失败:', error)
    // 模拟切换
    post.value.isLiked = !post.value.isLiked
    post.value.likes += post.value.isLiked ? 1 : -1
  }
}

// 提交评论
const submitComment = async () => {
  if (!newComment.value.trim()) return
  
  try {
    const res = await fetch(`/api/posts/${post.value.id}/comments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ content: newComment.value })
    })
    const data = await res.json()
    if (data.code === 0) {
      comments.value.unshift(data.data)
      post.value.commentsCount++
      newComment.value = ''
    }
  } catch (error) {
    console.error('发表评论失败:', error)
    // 模拟添加评论
    comments.value.unshift({
      id: Date.now(),
      authorName: userStore.userInfo?.username || '我',
      content: newComment.value,
      createdAt: new Date().toISOString(),
      userId: currentUserId.value
    })
    post.value.commentsCount++
    newComment.value = ''
  }
}

// 删除评论
const deleteComment = async (commentId) => {
  if (!confirm('确定要删除这条评论吗？')) return
  
  try {
    const res = await fetch(`/api/posts/comments/${commentId}`, {
      method: 'DELETE'
    })
    const data = await res.json()
    if (data.code === 0) {
      comments.value = comments.value.filter(c => c.id !== commentId)
      post.value.commentsCount--
    }
  } catch (error) {
    console.error('删除评论失败:', error)
    comments.value = comments.value.filter(c => c.id !== commentId)
    post.value.commentsCount--
  }
}

// 分享
const sharePost = () => {
  if (navigator.share) {
    navigator.share({
      title: post.value.title,
      url: window.location.href
    })
  } else {
    // 复制链接
    navigator.clipboard.writeText(window.location.href)
    alert('链接已复制到剪贴板')
  }
}

// 图片查看器
const showImageViewer = (index) => {
  currentImageIndex.value = index
  showViewer.value = true
  document.body.style.overflow = 'hidden'
}

const closeImageViewer = () => {
  showViewer.value = false
  document.body.style.overflow = ''
}

const prevImage = () => {
  if (currentImageIndex.value > 0) {
    currentImageIndex.value--
  }
}

const nextImage = () => {
  if (currentImageIndex.value < imageList.value.length - 1) {
    currentImageIndex.value++
  }
}

onMounted(() => {
  fetchPostDetail()
})
</script>

<style scoped>
.post-detail-page {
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

/* 详情布局 */
.detail-wrapper {
  display: grid;
  grid-template-columns: 1fr 300px;
  gap: 32px;
}

/* 左侧主内容 */
.detail-main {
  background: rgba(30, 20, 15, 0.6);
  backdrop-filter: blur(16px);
  border: 1px solid rgba(255, 200, 150, 0.25);
  border-radius: 24px;
  padding: 32px;
  box-shadow: 0 20px 40px -12px rgba(0, 0, 0, 0.4);
}

/* 头部信息 */
.post-header {
  margin-bottom: 32px;
  padding-bottom: 24px;
  border-bottom: 1px solid rgba(255, 200, 150, 0.2);
}

.post-title {
  font-size: 32px;
  font-weight: 700;
  color: #ffffff;
  margin-bottom: 16px;
  line-height: 1.4;
}

.post-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  font-size: 14px;
  color: rgba(255, 255, 255, 0.7);
}

.meta-item {
  display: flex;
  align-items: center;
  gap: 6px;
}

/* 图片画廊 */
.image-gallery {
  margin-bottom: 32px;
}

.main-image {
  width: 100%;
  height: 400px;
  border-radius: 16px;
  overflow: hidden;
  margin-bottom: 16px;
  cursor: pointer;
}

.main-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.5s ease;
}

.main-image:hover img {
  transform: scale(1.02);
}

.thumbnail-list {
  display: flex;
  gap: 12px;
}

.thumbnail {
  position: relative;
  width: 120px;
  height: 80px;
  border-radius: 8px;
  overflow: hidden;
  cursor: pointer;
  border: 2px solid transparent;
  transition: all 0.3s ease;
}

.thumbnail:hover {
  border-color: #f59e0b;
  transform: translateY(-2px);
}

.thumbnail img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.more-overlay {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.7);
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 18px;
  font-weight: 600;
}

/* 正文内容 */
.post-body {
  font-size: 16px;
  line-height: 1.8;
  color: rgba(255, 255, 255, 0.9);
  margin-bottom: 32px;
}

.post-body :deep(p) {
  margin-bottom: 16px;
}

.post-body :deep(img) {
  max-width: 100%;
  border-radius: 12px;
  margin: 20px 0;
}

/* 操作按钮 */
.post-actions {
  display: flex;
  gap: 16px;
  margin-bottom: 32px;
  padding-bottom: 32px;
  border-bottom: 1px solid rgba(255, 200, 150, 0.2);
}

.action-btn {
  padding: 12px 24px;
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 200, 150, 0.3);
  border-radius: 8px;
  font-size: 14px;
  color: #d4a373;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  gap: 8px;
}

.action-btn:hover {
  background: linear-gradient(135deg, #f59e0b, #f97316);
  border-color: #f59e0b;
  color: white;
  transform: translateY(-2px);
}

.action-btn.active {
  background: linear-gradient(135deg, #f59e0b, #f97316);
  border-color: #f59e0b;
  color: white;
}

/* 评论区 */
.comments-section {
  margin-top: 32px;
}

.section-title {
  font-size: 20px;
  font-weight: 600;
  color: #ffffff;
  margin-bottom: 24px;
}

/* 评论输入 */
.comment-input-wrapper {
  margin-bottom: 24px;
}

.input-group {
  display: flex;
  gap: 12px;
}

.comment-input {
  flex: 1;
  padding: 14px 18px;
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 200, 150, 0.3);
  border-radius: 12px;
  font-size: 15px;
  color: #ffffff;
  outline: none;
  transition: all 0.3s ease;
}

.comment-input:focus {
  border-color: #f59e0b;
  box-shadow: 0 0 0 3px rgba(245, 158, 11, 0.2);
}

.comment-input::placeholder {
  color: rgba(255, 255, 255, 0.5);
}

.submit-btn {
  padding: 14px 28px;
  background: linear-gradient(135deg, #f59e0b, #f97316);
  border: none;
  border-radius: 12px;
  font-size: 14px;
  font-weight: 600;
  color: white;
  cursor: pointer;
  transition: all 0.3s ease;
}

.submit-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(245, 158, 11, 0.4);
}

.login-tip {
  padding: 20px;
  background: rgba(255, 255, 255, 0.05);
  border: 1px dashed rgba(255, 200, 150, 0.3);
  border-radius: 12px;
  text-align: center;
  color: rgba(255, 255, 255, 0.7);
  margin-bottom: 24px;
}

.login-tip a {
  color: #f59e0b;
  text-decoration: none;
}

.login-tip a:hover {
  text-decoration: underline;
}

/* 评论列表 */
.comments-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.empty-comments {
  padding: 40px;
  text-align: center;
  color: rgba(255, 255, 255, 0.5);
  background: rgba(255, 255, 255, 0.05);
  border-radius: 12px;
}

.comment-card {
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 200, 150, 0.15);
  border-radius: 12px;
  padding: 20px;
  transition: all 0.3s ease;
}

.comment-card:hover {
  background: rgba(255, 255, 255, 0.08);
  border-color: rgba(255, 200, 150, 0.25);
}

.comment-header {
  display: flex;
  justify-content: space-between;
  margin-bottom: 12px;
}

.comment-author {
  font-weight: 600;
  color: #fbbf24;
}

.comment-date {
  font-size: 13px;
  color: rgba(255, 255, 255, 0.5);
}

.comment-content {
  color: rgba(255, 255, 255, 0.9);
  line-height: 1.6;
  margin-bottom: 12px;
}

.comment-actions {
  display: flex;
  justify-content: flex-end;
}

.delete-btn {
  padding: 6px 14px;
  background: transparent;
  border: 1px solid rgba(239, 68, 68, 0.5);
  border-radius: 6px;
  font-size: 12px;
  color: #ef4444;
  cursor: pointer;
  transition: all 0.3s ease;
}

.delete-btn:hover {
  background: rgba(239, 68, 68, 0.2);
}

/* 右侧信息栏 */
.detail-sidebar {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.info-card {
  background: rgba(30, 20, 15, 0.6);
  backdrop-filter: blur(16px);
  border: 1px solid rgba(255, 200, 150, 0.25);
  border-radius: 24px;
  padding: 24px;
  box-shadow: 0 20px 40px -12px rgba(0, 0, 0, 0.4);
}

.author-section {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  margin-bottom: 24px;
  padding-bottom: 24px;
  border-bottom: 1px solid rgba(255, 200, 150, 0.2);
}

.author-avatar {
  width: 80px;
  height: 80px;
  border-radius: 50%;
  background: linear-gradient(135deg, #f59e0b, #f97316);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 32px;
  font-weight: 700;
  color: white;
}

.author-name {
  font-size: 18px;
  font-weight: 600;
  color: #ffffff;
}

.stats-section {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.stat-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 0;
  border-bottom: 1px solid rgba(255, 200, 150, 0.1);
}

.stat-item:last-child {
  border-bottom: none;
}

.stat-label {
  font-size: 14px;
  color: rgba(255, 255, 255, 0.6);
}

.stat-value {
  font-size: 18px;
  font-weight: 600;
  color: #fbbf24;
}

.back-btn {
  width: 100%;
  padding: 16px;
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 200, 150, 0.3);
  border-radius: 12px;
  font-size: 15px;
  font-weight: 600;
  color: #d4a373;
  cursor: pointer;
  transition: all 0.3s ease;
}

.back-btn:hover {
  background: linear-gradient(135deg, #f59e0b, #f97316);
  border-color: #f59e0b;
  color: white;
  transform: translateY(-2px);
}

/* 加载和未找到状态 */
.loading-container,
.not-found {
  min-height: 400px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 20px;
  background: rgba(30, 20, 15, 0.6);
  backdrop-filter: blur(16px);
  border: 1px solid rgba(255, 200, 150, 0.25);
  border-radius: 24px;
  padding: 40px;
}

.loading-text,
.not-found-text {
  font-size: 18px;
  color: #d4a373;
}

/* 图片查看器 */
.image-viewer {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.95);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.image-viewer img {
  max-width: 90%;
  max-height: 90%;
  object-fit: contain;
  border-radius: 8px;
}

.viewer-close {
  position: absolute;
  top: 20px;
  right: 20px;
  width: 50px;
  height: 50px;
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.3);
  border-radius: 50%;
  color: white;
  font-size: 28px;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  justify-content: center;
}

.viewer-close:hover {
  background: rgba(255, 255, 255, 0.2);
  transform: scale(1.1);
}

.viewer-nav {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  width: 60px;
  height: 60px;
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.3);
  border-radius: 50%;
  color: white;
  font-size: 32px;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  justify-content: center;
}

.viewer-nav:hover {
  background: rgba(255, 255, 255, 0.2);
}

.viewer-nav.prev {
  left: 30px;
}

.viewer-nav.next {
  right: 30px;
}

/* 响应式设计 */
@media (max-width: 968px) {
  .detail-wrapper {
    grid-template-columns: 1fr;
  }
  
  .detail-sidebar {
    order: -1;
    flex-direction: row;
    flex-wrap: wrap;
  }
  
  .info-card {
    flex: 1;
    min-width: 280px;
  }
  
  .back-btn {
    width: auto;
    min-width: 140px;
  }
}

@media (max-width: 768px) {
  .post-detail-page {
    padding: 40px 0;
  }
  
  .container {
    padding: 0 16px;
  }
  
  .detail-main {
    padding: 24px;
  }
  
  .post-title {
    font-size: 24px;
  }
  
  .main-image {
    height: 250px;
  }
  
  .thumbnail {
    width: 80px;
    height: 60px;
  }
  
  .post-actions {
    flex-wrap: wrap;
  }
  
  .input-group {
    flex-direction: column;
  }
  
  .submit-btn {
    width: 100%;
  }
  
  .viewer-nav {
    width: 45px;
    height: 45px;
    font-size: 24px;
  }
  
  .viewer-nav.prev {
    left: 15px;
  }
  
  .viewer-nav.next {
    right: 15px;
  }
}
</style>
