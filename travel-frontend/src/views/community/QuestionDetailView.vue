<template>
  <div class="question-detail-container">
    <div class="container">
      <div class="back-link">
        <el-button type="primary" plain @click="goBack">
          <el-icon><ArrowLeft /></el-icon> 返回问答列表
        </el-button>
      </div>
      
      <div v-if="loading" class="loading-container">
        <el-skeleton :rows="10" animated />
      </div>
      <div v-else-if="!question" class="error-container">
        <el-empty description="问题不存在" />
      </div>
      <div v-else class="question-content">
        <div class="question-header">
          <h1 class="question-title">{{ question.title }}</h1>
          <div class="question-meta">
            <span class="author">
              <img :src="question.authorAvatar" :alt="question.author" class="author-avatar" />
              {{ question.author }}
            </span>
            <span class="date">{{ formatDate(question.createdAt) }}</span>
            <span class="views"><el-icon><View /></el-icon> {{ question.views }} 浏览</span>
          </div>
        </div>
        
        <div class="question-body">
          <p>{{ question.content }}</p>
        </div>
        
        <div class="answers-section">
          <h3>回答 ({{ question.answers }})</h3>
          
          <div class="answer-form" v-if="isLoggedIn">
            <el-input
              v-model="answerContent"
              type="textarea"
              :rows="4"
              placeholder="写下你的回答..."
            />
            <el-button type="primary" @click="submitAnswer" :disabled="!answerContent.trim()">
              发表回答
            </el-button>
          </div>
          
          <div class="answer-list">
            <div v-if="answers.length === 0" class="empty-answers">
              <el-empty description="暂无回答，快来抢沙发吧！" />
            </div>
            <div v-else class="answer-item" v-for="answer in answers" :key="answer.id">
              <div class="answer-header">
                <div class="answer-author">
                  <img :src="answer.avatar" :alt="answer.author" class="answer-avatar" />
                  <span class="author-name">{{ answer.author }}</span>
                  <span class="answer-date">{{ formatDate(answer.createdAt) }}</span>
                </div>
                <div v-if="isQuestionAuthor && !question.bestAnswerId" class="best-answer-btn">
                  <el-button type="success" size="small" @click="setBestAnswer(answer.id)">
                    <el-icon><Check /></el-icon> 设为最佳答案
                  </el-button>
                </div>
              </div>
              <div class="answer-content">
                <p>{{ answer.content }}</p>
              </div>
              <div class="answer-footer">
                <el-button 
                  :type="answer.isLiked ? 'danger' : 'default'" 
                  size="small" 
                  @click="toggleLike(answer.id)"
                >
                  <el-icon><Star /></el-icon> {{ answer.likes }} {{ answer.isLiked ? '已点赞' : '点赞' }}
                </el-button>
                <span v-if="answer.isBest" class="best-answer-badge">
                  <el-icon><Check /></el-icon> 最佳答案
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ArrowLeft, Star, View, Check } from '@element-plus/icons-vue'
import { formatDate } from '../../utils/dateUtils'
import { useCommunityStore } from '../../stores/communityStore'
import { useUserStore } from '../../stores/user'
import { ElMessage } from 'element-plus'

const router = useRouter()
const route = useRoute()
const communityStore = useCommunityStore()
const userStore = useUserStore()

const questionId = computed(() => route.params.id)
const loading = ref(true)
const question = ref(null)
const answers = ref([])
const answerContent = ref('')

const isLoggedIn = computed(() => userStore.isLoggedIn)
const isQuestionAuthor = computed(() => {
  if (!isLoggedIn.value || !question.value) return false
  return question.value.userId === userStore.user.id
})

const goBack = () => {
  router.push('/questions')
}

const fetchQuestionDetail = async () => {
  loading.value = true
  try {
    await communityStore.fetchQuestionDetail(questionId.value)
    question.value = communityStore.currentQuestion
    answers.value = communityStore.answers
  } catch (error) {
    console.error('获取问题详情失败:', error)
  } finally {
    loading.value = false
  }
}

const submitAnswer = async () => {
  if (!answerContent.value.trim()) return
  
  try {
    await communityStore.createAnswer({
      questionId: questionId.value,
      content: answerContent.value
    })
    
    ElMessage.success('回答成功')
    answerContent.value = ''
    await fetchQuestionDetail() // 重新获取回答列表
  } catch (error) {
    ElMessage.error('回答失败，请重试')
    console.error('发表回答失败:', error)
  }
}

const toggleLike = async (answerId) => {
  try {
    await communityStore.likeAnswer(answerId)
    // 更新本地回答的点赞状态和数量
    const updatedAnswer = answers.value.find(a => a.id === answerId)
    if (updatedAnswer) {
      updatedAnswer.isLiked = !updatedAnswer.isLiked
      updatedAnswer.likes += updatedAnswer.isLiked ? 1 : -1
    }
  } catch (error) {
    console.error('点赞失败:', error)
  }
}

const setBestAnswer = async (answerId) => {
  try {
    await communityStore.setBestAnswer(questionId.value, answerId)
    ElMessage.success('已设为最佳答案')
    await fetchQuestionDetail() // 重新获取问题详情
  } catch (error) {
    ElMessage.error('设置失败，请重试')
    console.error('设置最佳答案失败:', error)
  }
}

onMounted(() => {
  fetchQuestionDetail()
})
</script>

<style scoped>
.question-detail-container {
  min-height: 100vh;
  padding: 40px 0;
}

.container {
  max-width: 800px;
  margin: 0 auto;
  padding: 0 20px;
}

.back-link {
  margin-bottom: 30px;
}

.loading-container,
.error-container {
  min-height: 400px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.question-content {
  background: rgba(30, 20, 15, 0.75);
  backdrop-filter: blur(16px);
  border: 1px solid rgba(255, 200, 150, 0.25);
  border-radius: 24px;
  padding: 40px;
}

.question-header {
  margin-bottom: 30px;
}

.question-title {
  font-size: 24px;
  font-weight: 700;
  color: #fff;
  margin-bottom: 20px;
  line-height: 1.3;
}

.question-meta {
  display: flex;
  align-items: center;
  gap: 20px;
  font-size: 14px;
  color: rgba(255, 255, 255, 0.7);
}

.author {
  display: flex;
  align-items: center;
  gap: 10px;
  font-weight: 500;
}

.author-avatar {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  object-fit: cover;
}

.question-body {
  margin-bottom: 40px;
  padding: 20px;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 12px;
  color: rgba(255, 255, 255, 0.9);
  line-height: 1.8;
}

.answers-section {
  margin-top: 40px;
  padding-top: 30px;
  border-top: 1px solid rgba(255, 200, 150, 0.2);
}

.answers-section h3 {
  font-size: 20px;
  font-weight: 600;
  color: #fff;
  margin-bottom: 20px;
}

.answer-form {
  margin-bottom: 30px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.answer-form textarea {
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 200, 150, 0.3);
  border-radius: 12px;
  color: #fff;
  padding: 15px;
  resize: vertical;
}

.answer-form textarea::placeholder {
  color: rgba(255, 255, 255, 0.5);
}

.answer-list {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.answer-item {
  padding: 20px;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 16px;
  border-left: 4px solid transparent;
  transition: all 0.3s ease;
}

.answer-item:hover {
  border-left-color: rgba(255, 200, 150, 0.5);
  background: rgba(255, 200, 150, 0.05);
}

.answer-item.best-answer {
  border-left-color: #4ade80;
  background: rgba(74, 222, 128, 0.1);
}

.answer-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 15px;
}

.answer-author {
  display: flex;
  align-items: center;
  gap: 10px;
}

.answer-avatar {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  object-fit: cover;
}

.author-name {
  font-weight: 500;
  color: #fff;
  font-size: 14px;
}

.answer-date {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.5);
}

.best-answer-btn {
  margin-left: auto;
}

.answer-content {
  margin-bottom: 15px;
  color: rgba(255, 255, 255, 0.8);
  line-height: 1.6;
}

.answer-footer {
  display: flex;
  align-items: center;
  gap: 20px;
}

.best-answer-badge {
  background: #4ade80;
  color: #fff;
  padding: 4px 12px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 500;
  display: flex;
  align-items: center;
  gap: 5px;
}

.empty-answers {
  min-height: 200px;
  display: flex;
  align-items: center;
  justify-content: center;
}

@media (max-width: 768px) {
  .question-content {
    padding: 20px;
  }
  
  .question-title {
    font-size: 20px;
  }
  
  .question-meta {
    flex-direction: column;
    align-items: flex-start;
    gap: 10px;
  }
  
  .answer-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 10px;
  }
  
  .best-answer-btn {
    margin-left: 0;
  }
}
</style>