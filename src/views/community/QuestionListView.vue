<template>
  <div class="question-list-view">
    <BaseCard class="question-list-card">
      <div class="card-header">
        <h2 class="card-title">问答列表</h2>
        <button @click="showCreateModal = true" class="create-btn">发布问题</button>
      </div>
      
      <div class="question-filter">
        <select v-model="status" @change="fetchQuestions" class="filter-select">
          <option value="">全部状态</option>
          <option value="unanswered">未回答</option>
          <option value="answered">已回答</option>
        </select>
      </div>
      
      <div v-if="isLoading" class="loading-state">
        <div class="loading-spinner"></div>
        <p>加载中...</p>
      </div>
      
      <div v-else-if="questions.length === 0" class="empty-state">
        <div class="empty-icon">❓</div>
        <h3 class="empty-title">还没有问题</h3>
        <p class="empty-text">成为第一个提出问题的人吧！</p>
        <button @click="showCreateModal = true" class="create-btn">发布问题</button>
      </div>
      
      <div v-else class="question-list">
        <div 
          v-for="question in questions" 
          :key="question.id"
          class="question-item"
          @click="navigateToQuestion(question.id)"
        >
          <div class="question-content">
            <h3 class="question-title">{{ question.title }}</h3>
            <p class="question-excerpt">{{ question.content.substring(0, 100) }}...</p>
            <div class="question-meta">
              <div class="author-info">
                <span class="author-avatar">{{ question.author.username.charAt(0) }}</span>
                <span class="author-name">{{ question.author.username }}</span>
              </div>
              <div class="question-stats">
                <span class="stat-item">{{ question.views }} 浏览</span>
                <span class="stat-item">{{ question.answers }} 回答</span>
                <span class="stat-item">{{ question.likes }} 点赞</span>
              </div>
              <span class="question-date">{{ formatRelativeTime(question.createdAt) }}</span>
              <span v-if="question.answers === 0" class="unanswered-tag">未回答</span>
              <span v-else class="answered-tag">已回答</span>
            </div>
          </div>
        </div>
      </div>
      
      <Pagination 
        v-if="!isLoading && questions.length > 0"
        :total="pagination.total"
        :current-page="pagination.currentPage"
        :page-size="pagination.pageSize"
        @page-change="handlePageChange"
      />
    </BaseCard>
    
    <!-- 发布问题模态框 -->
    <Modal 
      v-model:visible="showCreateModal" 
      title="发布问题"
      width="800px"
    >
      <form @submit.prevent="createQuestion" class="question-form">
        <div class="form-group">
          <label for="title" class="form-label">标题</label>
          <input 
            type="text" 
            id="title" 
            v-model="formData.title" 
            class="form-input"
            placeholder="请输入问题标题"
            required
          >
        </div>
        
        <div class="form-group">
          <label for="content" class="form-label">问题描述</label>
          <textarea 
            id="content" 
            v-model="formData.content" 
            class="form-textarea"
            placeholder="请详细描述你的问题"
            rows="10"
            required
          ></textarea>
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

const questions = ref([]);
const pagination = ref({
  currentPage: 1,
  pageSize: 10,
  total: 0
});
const status = ref('');
const isLoading = ref(false);
const showCreateModal = ref(false);

const formData = ref({
  title: '',
  content: ''
});

const fetchQuestions = async () => {
  isLoading.value = true;
  try {
    const result = await communityStore.fetchQuestions(pagination.value.currentPage, pagination.value.pageSize, status.value);
    if (result) {
      questions.value = result.items;
      pagination.value.total = result.total;
    }
  } catch (error) {
    console.error('获取问答列表失败:', error);
  } finally {
    isLoading.value = false;
  }
};

const handlePageChange = (page) => {
  pagination.value.currentPage = page;
  fetchQuestions();
};

const navigateToQuestion = (questionId) => {
  router.push(`/question/${questionId}`);
};

const createQuestion = async () => {
  try {
    const result = await communityStore.createQuestion(
      formData.value.title,
      formData.value.content
    );
    if (result) {
      showCreateModal.value = false;
      formData.value = {
        title: '',
        content: ''
      };
      fetchQuestions();
    }
  } catch (error) {
    console.error('发布问题失败:', error);
  }
};

onMounted(() => {
  fetchQuestions();
});
</script>

<style scoped>
.question-list-view {
  padding: 2rem;
}

.question-list-card {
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

.question-filter {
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

.question-list {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
  margin-bottom: 2rem;
}

.question-item {
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 200, 150, 0.1);
  border-radius: 12px;
  padding: 1.5rem;
  transition: all 0.3s ease;
  cursor: pointer;
}

.question-item:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 24px rgba(255, 126, 95, 0.2);
  background: rgba(255, 255, 255, 0.08);
}

.question-content {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.question-title {
  font-size: 1.1rem;
  font-weight: bold;
  color: #fff;
  line-height: 1.3;
  margin: 0;
}

.question-excerpt {
  font-size: 0.9rem;
  color: rgba(255, 255, 255, 0.7);
  line-height: 1.4;
  margin: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
}

.question-meta {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 1rem;
  margin-top: 0.5rem;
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

.question-stats {
  display: flex;
  gap: 1rem;
}

.stat-item {
  font-size: 0.8rem;
  color: rgba(255, 255, 255, 0.6);
}

.question-date {
  font-size: 0.75rem;
  color: rgba(255, 126, 95, 0.8);
}

.unanswered-tag {
  background: rgba(255, 87, 87, 0.2);
  border: 1px solid rgba(255, 87, 87, 0.3);
  border-radius: 12px;
  padding: 0.25rem 0.75rem;
  font-size: 0.75rem;
  color: #ff5757;
}

.answered-tag {
  background: rgba(76, 175, 80, 0.2);
  border: 1px solid rgba(76, 175, 80, 0.3);
  border-radius: 12px;
  padding: 0.25rem 0.75rem;
  font-size: 0.75rem;
  color: #4caf50;
}

.question-form {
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
  .question-list-view {
    padding: 1rem;
  }
  
  .question-list-card {
    padding: 1.5rem;
  }
  
  .card-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 1rem;
  }
  
  .question-meta {
    flex-direction: column;
    align-items: flex-start;
    gap: 0.5rem;
  }
}
</style>