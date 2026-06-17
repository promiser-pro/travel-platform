<template>
  <div class="my-posts-view">
    <!-- 我的游记卡片 -->
    <div class="line-card">
      <div class="corner-decoration top-left"></div>
      <div class="corner-decoration top-right"></div>
      <div class="corner-decoration bottom-left"></div>
      <div class="corner-decoration bottom-right"></div>
      
      <h2 class="section-title">
        <span class="title-line"></span>
        我的游记
        <span class="title-line"></span>
      </h2>
      
      <div class="posts-content">
        <!-- 操作栏 -->
        <div class="posts-actions">
          <router-link to="/post/create" class="grid-btn create-btn">
            <span class="btn-text">撰写游记</span>
          </router-link>
        </div>
        
        <!-- 游记列表 -->
        <div class="posts-list" v-if="posts.length > 0">
          <div v-for="post in posts" :key="post.id" class="post-item">
            <div class="post-image">
              <img :src="post.image" :alt="post.title" />
            </div>
            <div class="post-info">
              <h3 class="post-title">{{ post.title }}</h3>
              <p class="post-excerpt">{{ post.excerpt }}</p>
              <div class="post-meta">
                <span class="post-date">{{ post.date }}</span>
                <span class="post-views">{{ post.views }} 浏览</span>
                <span class="post-likes">{{ post.likes }} 点赞</span>
              </div>
              <div class="post-actions">
                <router-link :to="`/post/${post.id}`" class="grid-btn view-btn">
                  <span class="btn-text">查看</span>
                </router-link>
                <button class="grid-btn edit-btn" @click="editPost(post.id)">
                  <span class="btn-text">编辑</span>
                </button>
                <button class="grid-btn delete-btn" @click="deletePost(post.id)">
                  <span class="btn-text">删除</span>
                </button>
              </div>
            </div>
          </div>
        </div>
        
        <!-- 空状态 -->
        <div class="empty-state" v-else>
          <div class="empty-icon">📝</div>
          <h3>还没有游记</h3>
          <p>开始撰写你的第一篇游记吧！</p>
          <router-link to="/post/create" class="grid-btn create-btn">
            <span class="btn-text">撰写游记</span>
          </router-link>
        </div>
      </div>
    </div>
    
    <!-- Toast提示 -->
    <div v-if="toast.show" class="line-toast" :class="toast.type">
      <div class="toast-border"></div>
      <span class="toast-text">{{ toast.message }}</span>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { usePostStore } from '../../stores/postStore'

const router = useRouter()
const postStore = usePostStore()

// 状态
const posts = ref([])

// Toast
const toast = ref({
  show: false,
  message: '',
  type: 'success'
})

// 显示Toast
const showToast = (message, type = 'success') => {
  toast.value = { show: true, message, type }
  setTimeout(() => {
    toast.value.show = false
  }, 3000)
}

// 加载我的游记
const loadMyPosts = async () => {
  try {
    // 模拟加载数据
    await new Promise(resolve => setTimeout(resolve, 500))
    
    // 模拟数据
    posts.value = [
      {
        id: 1,
        title: '东京之旅',
        excerpt: '这是我的第一次日本之行，东京的繁华和传统让我流连忘返...',
        image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=tokyo%20travel%20photography&image_size=landscape_4_3',
        date: '2024-03-15',
        views: 1234,
        likes: 56
      },
      {
        id: 2,
        title: '巴黎的浪漫',
        excerpt: '巴黎真的是一座浪漫的城市，埃菲尔铁塔、卢浮宫、塞纳河...',
        image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=paris%20travel%20photography&image_size=landscape_4_3',
        date: '2024-02-20',
        views: 987,
        likes: 42
      },
      {
        id: 3,
        title: '纽约的活力',
        excerpt: '纽约是一座充满活力的城市，时代广场、自由女神像、中央公园...',
        image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=new%20york%20travel%20photography&image_size=landscape_4_3',
        date: '2024-01-10',
        views: 1567,
        likes: 78
      }
    ]
  } catch (error) {
    showToast('加载游记失败', 'error')
  }
}

// 编辑游记
const editPost = (id) => {
  router.push(`/post/edit/${id}`)
}

// 删除游记
const deletePost = (id) => {
  if (confirm('确定要删除这篇游记吗？')) {
    // 模拟删除
    setTimeout(() => {
      posts.value = posts.value.filter(post => post.id !== id)
      showToast('游记删除成功')
    }, 500)
  }
}

// 初始化
onMounted(() => {
  loadMyPosts()
})
</script>

<style scoped>
/* 基础变量 */
:root {
  --line-primary: #e67e22;
  --line-hover: #d35400;
  --line-light: #f39c12;
  --text-dark: #333;
  --text-mid: #666;
  --text-light: #999;
  --bg-body: #fef7e8;
}

.my-posts-view {
  color: var(--text-dark);
}

/* 线条卡片 - 三重边框 */
.line-card {
  position: relative;
  background: transparent;
  border: 1.5px solid var(--line-primary);
  border-radius: 16px;
  padding: 32px;
  margin-bottom: 32px;
}

.line-card::before {
  content: '';
  position: absolute;
  top: 6px;
  left: 6px;
  right: 6px;
  bottom: 6px;
  border: 1px dashed var(--line-light);
  border-radius: 12px;
  pointer-events: none;
}

.line-card::after {
  content: '';
  position: absolute;
  top: 10px;
  left: 10px;
  right: 10px;
  bottom: 10px;
  border: 1px dotted var(--line-primary);
  border-radius: 10px;
  pointer-events: none;
}

/* 四角装饰 */
.corner-decoration {
  position: absolute;
  width: 20px;
  height: 20px;
  border-color: var(--line-primary);
  border-style: solid;
  border-width: 0;
  z-index: 1;
}

.corner-decoration.top-left {
  top: -1px;
  left: -1px;
  border-top-width: 2px;
  border-left-width: 2px;
  border-radius: 16px 0 0 0;
}

.corner-decoration.top-right {
  top: -1px;
  right: -1px;
  border-top-width: 2px;
  border-right-width: 2px;
  border-radius: 0 16px 0 0;
}

.corner-decoration.bottom-left {
  bottom: -1px;
  left: -1px;
  border-bottom-width: 2px;
  border-left-width: 2px;
  border-radius: 0 0 0 16px;
}

.corner-decoration.bottom-right {
  bottom: -1px;
  right: -1px;
  border-bottom-width: 2px;
  border-right-width: 2px;
  border-radius: 0 0 16px 0;
}

/* 标题 */
.section-title {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 16px;
  font-size: 24px;
  font-weight: 600;
  color: var(--text-dark);
  margin-bottom: 32px;
}

.title-line {
  flex: 1;
  height: 1px;
  background: repeating-linear-gradient(90deg, var(--line-primary), var(--line-primary) 8px, transparent 8px, transparent 16px);
  max-width: 100px;
}

/* 游记内容 */
.posts-content {
  max-width: 1000px;
  margin: 0 auto;
}

/* 操作栏 */
.posts-actions {
  margin-bottom: 32px;
  text-align: right;
}

/* 网格按钮 - 交叉斜线 */
.grid-btn {
  position: relative;
  padding: 12px 32px;
  font-size: 15px;
  font-weight: 500;
  color: var(--line-primary);
  background: 
    repeating-linear-gradient(45deg, transparent, transparent 4px, rgba(230, 126, 34, 0.1) 4px, rgba(230, 126, 34, 0.1) 8px),
    repeating-linear-gradient(-45deg, transparent, transparent 4px, rgba(230, 126, 34, 0.05) 4px, rgba(230, 126, 34, 0.05) 8px);
  border: 1.5px solid var(--line-primary);
  cursor: pointer;
  transition: all 0.3s ease;
  overflow: hidden;
  text-decoration: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.grid-btn::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  border: 1px dashed var(--line-light);
  margin: 3px;
  pointer-events: none;
}

.grid-btn:hover {
  background: 
    repeating-linear-gradient(45deg, transparent, transparent 3px, rgba(230, 126, 34, 0.2) 3px, rgba(230, 126, 34, 0.2) 6px),
    repeating-linear-gradient(-45deg, transparent, transparent 3px, rgba(230, 126, 34, 0.1) 3px, rgba(230, 126, 34, 0.1) 6px);
  transform: rotate(1deg);
}

.grid-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.btn-text {
  position: relative;
  z-index: 1;
}

.create-btn {
  color: #fff;
  background: 
    repeating-linear-gradient(45deg, var(--line-primary), var(--line-primary) 4px, var(--line-hover) 4px, var(--line-hover) 8px),
    repeating-linear-gradient(-45deg, transparent, transparent 4px, rgba(255, 255, 255, 0.1) 4px, rgba(255, 255, 255, 0.1) 8px);
}

.create-btn:hover {
  background: 
    repeating-linear-gradient(45deg, var(--line-hover), var(--line-hover) 3px, var(--line-primary) 3px, var(--line-primary) 6px),
    repeating-linear-gradient(-45deg, transparent, transparent 3px, rgba(255, 255, 255, 0.15) 3px, rgba(255, 255, 255, 0.15) 6px);
}

/* 游记列表 */
.posts-list {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.post-item {
  display: flex;
  gap: 24px;
  padding: 24px;
  background: transparent;
  border: 1px solid var(--line-primary);
  border-radius: 12px;
  transition: all 0.3s ease;
}

.post-item:hover {
  border-color: var(--line-hover);
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(230, 126, 34, 0.1);
}

.post-image {
  width: 200px;
  height: 150px;
  flex-shrink: 0;
  overflow: hidden;
  border-radius: 8px;
  border: 1px solid var(--line-primary);
}

.post-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.3s ease;
}

.post-item:hover .post-image img {
  transform: scale(1.05);
}

.post-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

.post-title {
  font-size: 18px;
  font-weight: 600;
  color: var(--text-dark);
  margin-bottom: 12px;
  line-height: 1.4;
}

.post-excerpt {
  font-size: 14px;
  color: var(--text-mid);
  margin-bottom: 16px;
  line-height: 1.6;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.post-meta {
  display: flex;
  gap: 24px;
  font-size: 12px;
  color: var(--text-light);
  margin-bottom: 16px;
}

.post-actions {
  display: flex;
  gap: 12px;
  justify-content: flex-end;
}

.view-btn,
.edit-btn {
  padding: 8px 16px;
  font-size: 14px;
}

.delete-btn {
  padding: 8px 16px;
  font-size: 14px;
  color: #e74c3c;
  border-color: #e74c3c;
  background: 
    repeating-linear-gradient(45deg, transparent, transparent 4px, rgba(231, 76, 60, 0.1) 4px, rgba(231, 76, 60, 0.1) 8px),
    repeating-linear-gradient(-45deg, transparent, transparent 4px, rgba(231, 76, 60, 0.05) 4px, rgba(231, 76, 60, 0.05) 8px);
}

.delete-btn:hover {
  background: 
    repeating-linear-gradient(45deg, transparent, transparent 3px, rgba(231, 76, 60, 0.2) 3px, rgba(231, 76, 60, 0.2) 6px),
    repeating-linear-gradient(-45deg, transparent, transparent 3px, rgba(231, 76, 60, 0.1) 3px, rgba(231, 76, 60, 0.1) 6px);
}

/* 空状态 */
.empty-state {
  text-align: center;
  padding: 64px 24px;
}

.empty-icon {
  font-size: 64px;
  margin-bottom: 24px;
}

.empty-state h3 {
  font-size: 20px;
  font-weight: 600;
  color: var(--text-dark);
  margin-bottom: 12px;
}

.empty-state p {
  font-size: 14px;
  color: var(--text-mid);
  margin-bottom: 32px;
}

/* Toast */
.line-toast {
  position: fixed;
  top: 20px;
  left: 50%;
  transform: translateX(-50%);
  padding: 16px 32px;
  background: var(--bg-body);
  border: 1.5px solid var(--line-primary);
  border-radius: 8px;
  z-index: 2000;
  animation: slideDown 0.3s ease;
}

.line-toast.error {
  border-color: #e74c3c;
}

.toast-border {
  position: absolute;
  top: 3px;
  left: 3px;
  right: 3px;
  bottom: 3px;
  border: 1px dashed var(--line-light);
  border-radius: 5px;
  pointer-events: none;
}

.line-toast.error .toast-border {
  border-color: rgba(231, 76, 60, 0.5);
}

.toast-text {
  font-size: 14px;
  color: var(--text-dark);
}

@keyframes slideDown {
  from {
    opacity: 0;
    transform: translateX(-50%) translateY(-20px);
  }
  to {
    opacity: 1;
    transform: translateX(-50%) translateY(0);
  }
}

/* 响应式 */
@media (max-width: 768px) {
  .line-card {
    padding: 20px;
  }
  
  .post-item {
    flex-direction: column;
  }
  
  .post-image {
    width: 100%;
    height: 200px;
  }
  
  .post-actions {
    flex-direction: column;
  }
  
  .grid-btn {
    width: 100%;
  }
  
  .posts-actions {
    text-align: center;
  }
}
</style>