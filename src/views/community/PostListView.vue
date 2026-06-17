<template>
  <div class="post-list-view">
    <BaseCard class="post-list-card">
      <div class="card-header">
        <h2 class="card-title">游记列表</h2>
        <button @click="showCreateModal = true" class="create-btn">发布游记</button>
      </div>
      
      <div class="post-filter">
        <select v-model="category" @change="fetchPosts" class="filter-select">
          <option value="">全部分类</option>
          <option value="travel">旅行</option>
          <option value="food">美食</option>
          <option value="culture">文化</option>
          <option value="adventure">探险</option>
        </select>
      </div>
      
      <div v-if="isLoading" class="loading-state">
        <div class="loading-spinner"></div>
        <p>加载中...</p>
      </div>
      
      <div v-else-if="posts.length === 0" class="empty-state">
        <div class="empty-icon">📝</div>
        <h3 class="empty-title">还没有游记</h3>
        <p class="empty-text">成为第一个分享游记的人吧！</p>
        <button @click="showCreateModal = true" class="create-btn">发布游记</button>
      </div>
      
      <div v-else class="post-grid">
        <div 
          v-for="post in posts" 
          :key="post.id"
          class="post-card"
          @click="navigateToPost(post.id)"
        >
          <div class="post-image">
            <img v-if="post.images && post.images.length > 0" :src="post.images[0]" :alt="post.title" class="image">
            <div v-else class="image-placeholder">📷</div>
          </div>
          <div class="post-content">
            <h3 class="post-title">{{ post.title }}</h3>
            <p class="post-excerpt">{{ post.content.substring(0, 100) }}...</p>
            <div class="post-meta">
              <div class="author-info">
                <span class="author-avatar">{{ post.author.username.charAt(0) }}</span>
                <span class="author-name">{{ post.author.username }}</span>
              </div>
              <div class="post-stats">
                <span class="stat-item">{{ post.views }} 浏览</span>
                <span class="stat-item">{{ post.likes }} 点赞</span>
                <span class="stat-item">{{ post.comments }} 评论</span>
              </div>
              <span class="post-date">{{ formatRelativeTime(post.createdAt) }}</span>
            </div>
          </div>
        </div>
      </div>
      
      <Pagination 
        v-if="!isLoading && posts.length > 0"
        :total="pagination.total"
        :current-page="pagination.currentPage"
        :page-size="pagination.pageSize"
        @page-change="handlePageChange"
      />
    </BaseCard>
    
    <!-- 发布游记模态框 -->
    <Modal 
      v-model:visible="showCreateModal" 
      title="发布游记"
      width="800px"
    >
      <form @submit.prevent="createPost" class="post-form">
        <div class="form-group">
          <label for="title" class="form-label">标题</label>
          <input 
            type="text" 
            id="title" 
            v-model="formData.title" 
            class="form-input"
            placeholder="请输入游记标题"
            required
          >
        </div>
        
        <div class="form-group">
          <label for="category" class="form-label">分类</label>
          <select id="category" v-model="formData.category" class="form-input">
            <option value="travel">旅行</option>
            <option value="food">美食</option>
            <option value="culture">文化</option>
            <option value="adventure">探险</option>
          </select>
        </div>
        
        <div class="form-group">
          <label for="content" class="form-label">内容</label>
          <textarea 
            id="content" 
            v-model="formData.content" 
            class="form-textarea"
            placeholder="请输入游记内容"
            rows="10"
            required
          ></textarea>
        </div>
        
        <div class="form-group">
          <label class="form-label">图片</label>
          <input 
            type="file" 
            accept="image/*"
            multiple
            @change="handleImageUpload"
            class="form-file"
          >
          <div class="image-preview" v-if="formData.images.length > 0">
            <div 
              v-for="(image, index) in formData.images" 
              :key="index"
              class="preview-item"
            >
              <img :src="image" :alt="`图片 ${index + 1}`" class="preview-image">
              <button 
                type="button" 
                @click="removeImage(index)"
                class="remove-image-btn"
              >
                ×
              </button>
            </div>
          </div>
        </div>
        
        <div class="form-actions">
          <button type="button" @click="showCreateModal = false" class="cancel-btn">取消</button>
          <button type="submit" class="submit-btn">发布</button>
        </div>
      </form>
    </Modal>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { useCommunityStore } from '@/stores/communityStore';
import { formatRelativeTime } from '@/utils/dateUtils';
import BaseCard from '@/components/common/BaseCard.vue';
import Pagination from '@/components/common/Pagination.vue';
import Modal from '@/components/common/Modal.vue';

const router = useRouter();
const communityStore = useCommunityStore();

const posts = ref([]);
const pagination = ref({
  currentPage: 1,
  pageSize: 10,
  total: 0
});
const category = ref('');
const isLoading = ref(false);
const showCreateModal = ref(false);

const formData = ref({
  title: '',
  content: '',
  images: [],
  category: 'travel'
});

const fetchPosts = async () => {
  isLoading.value = true;
  try {
    const result = await communityStore.fetchPosts(pagination.value.currentPage, pagination.value.pageSize, category.value);
    if (result) {
      posts.value = result.items;
      pagination.value.total = result.total;
    }
  } catch (error) {
    console.error('获取游记列表失败:', error);
  } finally {
    isLoading.value = false;
  }
};

const handlePageChange = (page) => {
  pagination.value.currentPage = page;
  fetchPosts();
};

const navigateToPost = (postId) => {
  router.push(`/post/${postId}`);
};

const handleImageUpload = (event) => {
  const files = event.target.files;
  for (let i = 0; i < files.length; i++) {
    const reader = new FileReader();
    reader.onload = (e) => {
      formData.value.images.push(e.target.result);
    };
    reader.readAsDataURL(files[i]);
  }
};

const removeImage = (index) => {
  formData.value.images.splice(index, 1);
};

const createPost = async () => {
  try {
    const result = await communityStore.createPost(
      formData.value.title,
      formData.value.content,
      formData.value.images,
      formData.value.category
    );
    if (result) {
      showCreateModal.value = false;
      formData.value = {
        title: '',
        content: '',
        images: [],
        category: 'travel'
      };
      fetchPosts();
    }
  } catch (error) {
    console.error('发布游记失败:', error);
  }
};

onMounted(() => {
  fetchPosts();
});
</script>

<style scoped>
.post-list-view {
  padding: 2rem;
}

.post-list-card {
  padding: 2rem;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;
}

.card-title {
  font-size: 1.5rem;
  font-weight: bold;
  color: #fff;
  margin: 0;
}

.create-btn {
  background: linear-gradient(45deg, #ff7e5f, #feb47b);
  border: none;
  border-radius: 8px;
  padding: 0.75rem 1.5rem;
  color: #fff;
  font-size: 0.9rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
}

.create-btn:hover {
  background: linear-gradient(45deg, #feb47b, #ff7e5f);
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(255, 126, 95, 0.3);
}

.post-filter {
  margin-bottom: 1.5rem;
}

.filter-select {
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 200, 150, 0.25);
  border-radius: 8px;
  padding: 0.75rem;
  color: #fff;
  font-size: 0.9rem;
  width: 200px;
  transition: all 0.3s ease;
}

.filter-select:focus {
  outline: none;
  border-color: #ff7e5f;
  box-shadow: 0 0 0 2px rgba(255, 126, 95, 0.2);
}

.loading-state, .empty-state {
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

.loading-state p {
  color: rgba(255, 255, 255, 0.7);
}

.empty-icon {
  font-size: 4rem;
  margin-bottom: 1rem;
  opacity: 0.5;
}

.empty-title {
  font-size: 1.2rem;
  font-weight: bold;
  color: rgba(255, 255, 255, 0.8);
  margin-bottom: 0.5rem;
}

.empty-text {
  font-size: 1rem;
  color: rgba(255, 255, 255, 0.6);
  margin-bottom: 2rem;
  max-width: 400px;
  margin-left: auto;
  margin-right: auto;
}

.post-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
  gap: 1.5rem;
  margin-bottom: 2rem;
}

.post-card {
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 200, 150, 0.1);
  border-radius: 12px;
  overflow: hidden;
  transition: all 0.3s ease;
  cursor: pointer;
}

.post-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 24px rgba(255, 126, 95, 0.2);
  background: rgba(255, 255, 255, 0.08);
}

.post-image {
  height: 200px;
  overflow: hidden;
  position: relative;
}

.image {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.3s ease;
}

.post-card:hover .image {
  transform: scale(1.05);
}

.image-placeholder {
  width: 100%;
  height: 100%;
  background: rgba(255, 255, 255, 0.1);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 3rem;
  color: rgba(255, 255, 255, 0.3);
}

.post-content {
  padding: 1.5rem;
}

.post-title {
  font-size: 1.1rem;
  font-weight: bold;
  color: #fff;
  margin-bottom: 0.75rem;
  line-height: 1.3;
}

.post-excerpt {
  font-size: 0.9rem;
  color: rgba(255, 255, 255, 0.7);
  line-height: 1.4;
  margin-bottom: 1rem;
  overflow: hidden;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
}

.post-meta {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.author-info {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.author-avatar {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background: linear-gradient(45deg, #ff7e5f, #feb47b);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.8rem;
  font-weight: bold;
  color: #fff;
}

.author-name {
  font-size: 0.8rem;
  color: rgba(255, 255, 255, 0.8);
}

.post-stats {
  display: flex;
  gap: 1rem;
}

.stat-item {
  font-size: 0.8rem;
  color: rgba(255, 255, 255, 0.6);
}

.post-date {
  font-size: 0.75rem;
  color: rgba(255, 126, 95, 0.8);
}

.post-form {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.form-label {
  font-size: 0.9rem;
  font-weight: 500;
  color: rgba(255, 255, 255, 0.8);
}

.form-input, .form-textarea {
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 200, 150, 0.25);
  border-radius: 8px;
  padding: 0.75rem;
  color: #fff;
  font-size: 1rem;
  transition: all 0.3s ease;
}

.form-input:focus, .form-textarea:focus {
  outline: none;
  border-color: #ff7e5f;
  box-shadow: 0 0 0 2px rgba(255, 126, 95, 0.2);
}

.form-textarea {
  resize: vertical;
  min-height: 200px;
}

.form-file {
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 200, 150, 0.25);
  border-radius: 8px;
  padding: 0.75rem;
  color: rgba(255, 255, 255, 0.7);
  transition: all 0.3s ease;
}

.form-file:focus {
  outline: none;
  border-color: #ff7e5f;
  box-shadow: 0 0 0 2px rgba(255, 126, 95, 0.2);
}

.image-preview {
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;
  margin-top: 0.5rem;
}

.preview-item {
  position: relative;
  width: 100px;
  height: 100px;
}

.preview-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
  border-radius: 8px;
}

.remove-image-btn {
  position: absolute;
  top: -8px;
  right: -8px;
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background: rgba(255, 87, 87, 0.8);
  border: none;
  color: #fff;
  font-size: 1.2rem;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.3s ease;
}

.remove-image-btn:hover {
  background: rgba(255, 87, 87, 1);
  transform: scale(1.1);
}

.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 1rem;
  margin-top: 1rem;
}

.cancel-btn, .submit-btn {
  padding: 0.75rem 1.5rem;
  border-radius: 8px;
  font-size: 0.9rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
}

.cancel-btn {
  background: transparent;
  border: 1px solid rgba(255, 200, 150, 0.25);
  color: #fff;
}

.cancel-btn:hover {
  background: rgba(255, 255, 255, 0.1);
  transform: translateY(-2px);
}

.submit-btn {
  background: linear-gradient(45deg, #ff7e5f, #feb47b);
  border: none;
  color: #fff;
}

.submit-btn:hover {
  background: linear-gradient(45deg, #feb47b, #ff7e5f);
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(255, 126, 95, 0.3);
}

@media (max-width: 768px) {
  .post-list-view {
    padding: 1rem;
  }
  
  .post-list-card {
    padding: 1.5rem;
  }
  
  .post-grid {
    grid-template-columns: 1fr;
  }
  
  .card-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 1rem;
  }
}
</style>