<template>
  <div class="question-list-container">
    <div class="container">
      <div class="page-header">
        <h1>旅游问答</h1>
        <p>分享你的旅行问题，获取专业解答</p>
      </div>
      
      <div class="filter-bar">
        <div class="filter-options">
          <button 
            v-for="status in statuses" 
            :key="status.value"
            :class="['filter-btn', { active: selectedStatus === status.value }]"
            @click="selectedStatus = status.value"
          >
            {{ status.label }}
          </button>
        </div>
        <div class="sort-options">
          <select v-model="sortBy" @change="sortQuestions">
            <option value="latest">最新发布</option>
            <option value="unanswered">未回答</option>
            <option value="popular">最受欢迎</option>
          </select>
        </div>
      </div>
      
      <div v-if="isLoggedIn" class="ask-question-btn">
        <el-button type="primary" size="large" @click="askQuestion">
          <el-icon><Message /></el-icon> 我要提问
        </el-button>
      </div>
      
      <div class="question-list">
        <div v-if="loading" class="loading-container">
          <el-skeleton :rows="5" animated />
        </div>
        <div v-else-if="questions.length === 0" class="empty-container">
          <el-empty description="暂无问题" />
        </div>
        <div v-else class="question-grid">
          <div 
            v-for="question in questions" 
            :key="question.id"
            class="question-card"
            @click="navigateToQuestion(question.id)"
          >
            <div class="question-content">
              <h3 class="question-title">{{ question.title }}</h3>
              <p class="question-excerpt">{{ question.content }}</p>
              <div class="question-meta">
                <span class="question-author">{{ question.author }}</span>
                <span class="question-date">{{ formatDate(question.createdAt) }}</span>
                <div class="question-stats">
                  <span class="stat-item">
                    <el-icon><View /></el-icon> {{ question.views }}
                  </span>
                  <span class="stat-item">
                    <el-icon><ChatLineRound /></el-icon> {{ question.answers }}
                  </span>
                  <span class="stat-item">
                    <el-icon><Star /></el-icon> {{ question.likes }}
                  </span>
                </div>
              </div>
            </div>
            <div v-if="question.answers > 0" class="answer-preview">
              <div class="answer-count">{{ question.answers }} 回答</div>
              <div v-if="question.bestAnswer" class="best-answer">
                <span class="best-answer-label">最佳回答:</span>
                <p class="best-answer-content">{{ question.bestAnswer }}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <div v-if="!loading && questions.length > 0" class="pagination-container">
        <Pagination 
          :total="totalQuestions" 
          :currentPage="currentPage" 
          :pageSize="pageSize"
          @page-change="handlePageChange"
        />
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import Pagination from '../../components/common/Pagination.vue'
import { Message, View, ChatLineRound, Star } from '@element-plus/icons-vue'
import { formatDate } from '../../utils/dateUtils'
import { useCommunityStore } from '../../stores/communityStore'
import { useUserStore } from '../../stores/user'

const router = useRouter()
const communityStore = useCommunityStore()
const userStore = useUserStore()

const loading = ref(true)
const questions = ref([])
const totalQuestions = ref(0)
const currentPage = ref(1)
const pageSize = ref(10)
const selectedStatus = ref('all')
const sortBy = ref('latest')

const statuses = [
  { value: 'all', label: '全部' },
  { value: 'unanswered', label: '未回答' },
  { value: 'answered', label: '已回答' }
]

const isLoggedIn = ref(false)

const sortQuestions = () => {
  fetchQuestions()
}

const fetchQuestions = async () => {
  loading.value = true
  try {
    await communityStore.fetchQuestions({
      page: currentPage.value,
      pageSize: pageSize.value,
      status: selectedStatus.value,
      sort: sortBy.value
    })
    questions.value = communityStore.questions
    totalQuestions.value = communityStore.totalQuestions
  } catch (error) {
    console.error('获取问答列表失败:', error)
  } finally {
    loading.value = false
  }
}

const handlePageChange = (page) => {
  currentPage.value = page
  fetchQuestions()
}

const navigateToQuestion = (id) => {
  router.push(`/question/${id}`)
}

const askQuestion = () => {
  router.push('/question/create')
}

onMounted(() => {
  isLoggedIn.value = userStore.isLoggedIn
  fetchQuestions()
})
</script>

<style scoped>
.question-list-container {
  min-height: 100vh;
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
  font-size: 36px;
  font-weight: 700;
  color: #fff;
  margin-bottom: 10px;
}

.page-header p {
  font-size: 18px;
  color: rgba(255, 255, 255, 0.8);
}

.filter-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 30px;
  padding: 20px;
  background: rgba(30, 20, 15, 0.75);
  backdrop-filter: blur(16px);
  border: 1px solid rgba(255, 200, 150, 0.25);
  border-radius: 24px;
}

.filter-options {
  display: flex;
  gap: 10px;
}

.filter-btn {
  padding: 8px 16px;
  border: 1px solid rgba(255, 200, 150, 0.3);
  background: rgba(255, 200, 150, 0.1);
  color: #fff;
  border-radius: 20px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.filter-btn:hover {
  background: rgba(255, 200, 150, 0.2);
  transform: translateY(-2px);
}

.filter-btn.active {
  background: linear-gradient(135deg, #ff9a9e 0%, #fecfef 50%, #fecfef 100%);
  color: #333;
  font-weight: 500;
}

.sort-options select {
  padding: 8px 16px;
  border: 1px solid rgba(255, 200, 150, 0.3);
  background: rgba(30, 20, 15, 0.9);
  color: #fff;
  border-radius: 20px;
  cursor: pointer;
}

.ask-question-btn {
  margin-bottom: 30px;
  text-align: right;
}

.question-grid {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.question-card {
  background: rgba(30, 20, 15, 0.75);
  backdrop-filter: blur(16px);
  border: 1px solid rgba(255, 200, 150, 0.25);
  border-radius: 24px;
  padding: 20px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.question-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 10px 30px rgba(255, 150, 100, 0.3);
}

.question-content {
  margin-bottom: 20px;
}

.question-title {
  font-size: 18px;
  font-weight: 600;
  color: #fff;
  margin-bottom: 10px;
  line-height: 1.4;
}

.question-excerpt {
  font-size: 14px;
  color: rgba(255, 255, 255, 0.7);
  margin-bottom: 15px;
  line-height: 1.5;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.question-meta {
  display: flex;
  flex-direction: column;
  gap: 8px;
  font-size: 12px;
  color: rgba(255, 255, 255, 0.6);
}

.question-author {
  font-weight: 500;
}

.question-stats {
  display: flex;
  gap: 15px;
  margin-top: 5px;
}

.stat-item {
  display: flex;
  align-items: center;
  gap: 5px;
}

.answer-preview {
  padding-top: 20px;
  border-top: 1px solid rgba(255, 200, 150, 0.2);
}

.answer-count {
  font-size: 14px;
  font-weight: 600;
  color: #ff9a9e;
  margin-bottom: 10px;
}

.best-answer {
  background: rgba(255, 200, 150, 0.1);
  padding: 15px;
  border-radius: 12px;
  border-left: 4px solid #ff9a9e;
}

.best-answer-label {
  font-size: 12px;
  font-weight: 600;
  color: #ff9a9e;
  margin-right: 10px;
}

.best-answer-content {
  font-size: 14px;
  color: rgba(255, 255, 255, 0.8);
  line-height: 1.5;
  margin-top: 5px;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.pagination-container {
  margin-top: 40px;
  display: flex;
  justify-content: center;
}

.loading-container,
.empty-container {
  min-height: 400px;
  display: flex;
  align-items: center;
  justify-content: center;
}

@media (max-width: 768px) {
  .filter-bar {
    flex-direction: column;
    align-items: flex-start;
    gap: 15px;
  }
  
  .filter-options {
    flex-wrap: wrap;
  }
  
  .ask-question-btn {
    text-align: center;
  }
}
</style>