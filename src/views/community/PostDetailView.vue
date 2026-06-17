<template>
  <div class="post-detail-view">
    <BaseCard class="post-detail-card">
      <div v-if="isLoading" class="loading-state">
        <div class="loading-spinner"></div>
        <p>加载中...</p>
      </div>
      
      <div v-else-if="!post" class="error-state">
        <div class="error-icon">❌</div>
        <h3>游记不存在</h3>
        <p>该游记可能已被删除或不存在</p>
        <button @click="router.push('/posts')" class="back-btn">返回游记列表</button>
      </div>
      
      <div v-else class="post-content">
        <div class="post-header">
          <h1 class="post-title">{{ post.title }}</h1>
          <div class="post-meta">
            <div class="author-info">
              <span class="author-avatar">{{ post.author.username.charAt(0) }}</span>
              <span class="author-name">{{ post.author.username }}</span>
            </div>
            <span class="post-date">{{ formatDate(post.createdAt) }}</span>
            <span class="post-category">{{ getCategoryName(post.category) }}</span>
          </div>
        </div>
        
        <div class="post-images" v-if="post.images && post.images.length > 0">
          <img 
            v-for="(image, index) in post.images" 
            :key="index" 
            :src="image" 
            :alt="`${post.title} ${index + 1}`" 
            class="post-image"
            @click="showImageModal(image)"
          >
        </div>
        
        <div class="post-body">
          <div v-html="formattedContent" class="content"></div>
        </div>
        
        <div class="post-actions">
          <button @click="likePost" class="action-btn">
            <span class="action-icon">{{ post.liked ? '❤️' : '🤍' }}</span>
            <span class="action-text">{{ post.likes }} 点赞</span>
          </button>
          <button @click="sharePost" class="action-btn">
            <span class="action-icon">📤</span>
            <span class="action-text">分享</span>
          </button>
          <button @click="copyLink" class="action-btn">
            <span class="action-icon">🔗</span>
            <span class="action-text">复制链接</span>
          </button>
        </div>
        
        <div class="post-comments">
          <h3 class="comments-title">评论 ({{ post.commentsCount }})</h3>
          
          <div class="comment-form">
            <textarea 
              v-model="commentContent" 
              placeholder="写下你的评论..." 
              class="comment-input"
              rows="3"
            ></textarea>
            <button @click="submitComment" class="submit-comment-btn">提交评论</button>
          </div>
          
          <div class="comments-list">
            <div 
              v-for="comment in post.comments" 
              :key="comment.id"
              class="comment-item"
            >
              <div class="comment-author">
                <span class="author-avatar">{{ comment.author.username.charAt(0) }}</span>
                <span class="author-name">{{ comment.author.username }}</span>
                <span class="comment-date">{{ formatRelativeTime(comment.createdAt) }}</span>
              </div>
              <div class="comment-content">{{ comment.content }}</div>
              <div class="comment-actions">
                <button @click="likeComment(comment.id)" class="comment-action-btn">
                  {{ comment.liked ? '❤️' : '🤍' }} {{ comment.likes }}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </BaseCard>
    
    <!-- 图片预览模态框 -->
    <Modal 
      v-model:visible="showImagePreview" 
      title="图片预览"
      width="90%"
      :closeOnClickOverlay="true"
    >
      <div class="image-preview-container">
        <img :src="selectedImage" :alt="'预览图片'" class="preview-image-large">
      </div>
    </Modal>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useCommunityStore } from '@/stores/communityStore';
import { formatDate, formatRelativeTime } from '@/utils/dateUtils';
import BaseCard from '@/components/common/BaseCard.vue';
import Modal from '@/components/common/Modal.vue';

const route = useRoute();
const router = useRouter();
const communityStore = useCommunityStore();

const post = ref(null);
const isLoading = ref(false);
const commentContent = ref('');
const showImagePreview = ref(false);
const selectedImage = ref('');

const formattedContent = computed(() => {
  if (!post.value) return '';
  // 简单的Markdown解析（实际项目中可以使用Markdown库）
  return post.value.content
    .replace(/\n/g, '<br>')
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" target="_blank">$1</a>')
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.*?)\*/g, '<em>$1</em>');
});

const getCategoryName = (category) => {
  const categoryMap = {
    'travel': '旅行',
    'food': '美食',
    'culture': '文化',
    'adventure': '探险'
  };
  return categoryMap[category] || category;
};

const fetchPostDetail = async () => {
  const postId = route.params.id;
  isLoading.value = true;
  try {
    const result = await communityStore.fetchPostDetail(postId);
    if (result) {
      post.value = result;
    }
  } catch (error) {
    console.error('获取游记详情失败:', error);
  } finally {
    isLoading.value = false;
  }
};

const likePost = async () => {
  if (!post.value) return;
  try {
    const result = await communityStore.likePost(post.value.id);
    if (result) {
      post.value.liked = !post.value.liked;
      post.value.likes = post.value.liked ? post.value.likes + 1 : post.value.likes - 1;
    }
  } catch (error) {
    console.error('点赞失败:', error);
  }
};

const submitComment = async () => {
  if (!post.value || !commentContent.value.trim()) return;
  try {
    const result = await communityStore.commentPost(post.value.id, commentContent.value);
    if (result) {
      post.value.comments.unshift(result);
      post.value.commentsCount += 1;
      commentContent.value = '';
    }
  } catch (error) {
    console.error('评论失败:', error);
  }
};

const likeComment = async (commentId) => {
  if (!post.value) return;
  try {
    const result = await communityStore.likeComment(commentId);
    if (result) {
      const comment = post.value.comments.find(c => c.id === commentId);
      if (comment) {
        comment.liked = !comment.liked;
        comment.likes = comment.liked ? comment.likes + 1 : comment.likes - 1;
      }
    }
  } catch (error) {
    console.error('点赞评论失败:', error);
  }
};

const sharePost = () => {
  if (!post.value) return;
  if (navigator.share) {
    navigator.share({
      title: post.value.title,
      text: post.value.content.substring(0, 100) + '...',
      url: window.location.href
    });
  } else {
    // 复制链接到剪贴板
    copyLink();
  }
};

const copyLink = async () => {
  try {
    await navigator.clipboard.writeText(window.location.href);
    alert('链接已复制到剪贴板');
  } catch (error) {
    console.error('复制链接失败:', error);
    alert('复制失败，请手动复制');
  }
};

const showImageModal = (image) => {
  selectedImage.value = image;
  showImagePreview.value = true;
};

onMounted(() => {
  fetchPostDetail();
});
</script>

<style scoped>
.post-detail-view {
  padding: 2rem;
}

.post-detail-card {
  padding: 2rem;
}

.loading-state, .error-state {
  text-align: center;
  padding: 4rem 2rem;
}

.loading-spinner {
  width: 40px;
  height: 40px;
  border: 3px solid rgba(255, 255, 255, 0.3);
  border-top: 3px solid #ff7e5f;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin: 0 auto 1rem;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.loading-state p, .error-state p {
  color: rgba(255, 255, 255, 0.7);
}

.error-icon {
  font-size: 4rem;
  margin-bottom: 1rem;
  opacity: 0.5;
}

.error-state h3 {
  font-size: 1.2rem;
  font-weight: bold;
  color: rgba(255, 255, 255, 0.8);
  margin-bottom: 0.5rem;
}

.back-btn {
  background: linear-gradient(45deg, #ff7e5f, #feb47b);
  border: none;
  border-radius: 8px;
  padding: 0.75rem 1.5rem;
  color: #fff;
  font-size: 0.9rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
  margin-top: 2rem;
}

.back-btn:hover {
  background: linear-gradient(45deg, #feb47b, #ff7e5f);
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(255, 126, 95, 0.3);
}

.post-header {
  margin-bottom: 2rem;
}

.post-title {
  font-size: 2rem;
  font-weight: bold;
  color: #fff;
  margin-bottom: 1rem;
  line-height: 1.3;
}

.post-meta {
  display: flex;
  align-items: center;
  gap: 1rem;
  flex-wrap: wrap;
}

.author-info {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.author-avatar {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: linear-gradient(45deg, #ff7e5f, #feb47b);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.9rem;
  font-weight: bold;
  color: #fff;
}

.author-name {
  font-size: 0.9rem;
  color: rgba(255, 255, 255, 0.8);
}

.post-date {
  font-size: 0.8rem;
  color: rgba(255, 255, 255, 0.6);
}

.post-category {
  background: rgba(255, 126, 95, 0.2);
  border: 1px solid rgba(255, 126, 95, 0.3);
  border-radius: 12px;
  padding: 0.25rem 0.75rem;
  font-size: 0.75rem;
  color: #ff7e5f;
}

.post-images {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 1rem;
  margin-bottom: 2rem;
}

.post-image {
  width: 100%;
  height: 200px;
  object-fit: cover;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.post-image:hover {
  transform: scale(1.02);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
}

.post-body {
  margin-bottom: 2rem;
}

.content {
  font-size: 1rem;
  line-height: 1.6;
  color: rgba(255, 255, 255, 0.9);
}

.content p {
  margin-bottom: 1rem;
}

.content a {
  color: #ff7e5f;
  text-decoration: none;
  transition: color 0.3s ease;
}

.content a:hover {
  color: #feb47b;
  text-decoration: underline;
}

.content strong {
  font-weight: bold;
  color: #fff;
}

.content em {
  font-style: italic;
  color: rgba(255, 255, 255, 0.8);
}

.post-actions {
  display: flex;
  gap: 1rem;
  margin-bottom: 2rem;
  padding: 1rem;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 8px;
}

.action-btn {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  background: transparent;
  border: 1px solid rgba(255, 200, 150, 0.25);
  border-radius: 8px;
  padding: 0.5rem 1rem;
  color: #fff;
  font-size: 0.9rem;
  cursor: pointer;
  transition: all 0.3s ease;
}

.action-btn:hover {
  background: rgba(255, 255, 255, 0.1);
  transform: translateY(-2px);
}

.action-icon {
  font-size: 1.1rem;
}

.post-comments {
  margin-top: 3rem;
}

.comments-title {
  font-size: 1.2rem;
  font-weight: bold;
  color: #fff;
  margin-bottom: 1.5rem;
}

.comment-form {
  display: flex;
  gap: 1rem;
  margin-bottom: 2rem;
}

.comment-input {
  flex: 1;
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 200, 150, 0.25);
  border-radius: 8px;
  padding: 1rem;
  color: #fff;
  font-size: 1rem;
  resize: vertical;
  min-height: 100px;
  transition: all 0.3s ease;
}

.comment-input:focus {
  outline: none;
  border-color: #ff7e5f;
  box-shadow: 0 0 0 2px rgba(255, 126, 95, 0.2);
}

.submit-comment-btn {
  background: linear-gradient(45deg, #ff7e5f, #feb47b);
  border: none;
  border-radius: 8px;
  padding: 0.75rem 1.5rem;
  color: #fff;
  font-size: 0.9rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
  align-self: flex-end;
}

.submit-comment-btn:hover {
  background: linear-gradient(45deg, #feb47b, #ff7e5f);
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(255, 126, 95, 0.3);
}

.comments-list {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.comment-item {
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 200, 150, 0.1);
  border-radius: 8px;
  padding: 1rem;
  transition: all 0.3s ease;
}

.comment-item:hover {
  background: rgba(255, 255, 255, 0.08);
  box-shadow: 0 2px 8px rgba(255, 126, 95, 0.1);
}

.comment-author {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  margin-bottom: 0.75rem;
}

.comment-author .author-avatar {
  width: 24px;
  height: 24px;
  font-size: 0.8rem;
}

.comment-author .author-name {
  font-size: 0.8rem;
}

.comment-date {
  font-size: 0.75rem;
  color: rgba(255, 255, 255, 0.6);
}

.comment-content {
  font-size: 0.9rem;
  line-height: 1.4;
  color: rgba(255, 255, 255, 0.9);
  margin-bottom: 0.75rem;
}

.comment-actions {
  display: flex;
  gap: 1rem;
}

.comment-action-btn {
  background: transparent;
  border: none;
  color: rgba(255, 255, 255, 0.7);
  font-size: 0.8rem;
  cursor: pointer;
  transition: all 0.3s ease;
}

.comment-action-btn:hover {
  color: #ff7e5f;
  transform: scale(1.05);
}

.image-preview-container {
  text-align: center;
}

.preview-image-large {
  max-width: 100%;
  max-height: 80vh;
  border-radius: 8px;
  object-fit: contain;
}

@media (max-width: 768px) {
  .post-detail-view {
    padding: 1rem;
  }
  
  .post-detail-card {
    padding: 1.5rem;
  }
  
  .post-title {
    font-size: 1.5rem;
  }
  
  .post-meta {
    flex-direction: column;
    align-items: flex-start;
    gap: 0.5rem;
  }
  
  .post-images {
    grid-template-columns: 1fr;
  }
  
  .post-actions {
    flex-direction: column;
  }
  
  .action-btn {
    justify-content: center;
  }
  
  .comment-form {
    flex-direction: column;
  }
  
  .submit-comment-btn {
    align-self: stretch;
  }
}
</style>