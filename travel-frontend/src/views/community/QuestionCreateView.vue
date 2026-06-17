<template>
  <div class="question-create-container">
    <div class="container">
      <div class="page-header">
        <h1>我要提问</h1>
        <p>请详细描述你的问题，获取专业解答</p>
      </div>
      
      <div class="question-form">
        <el-form :model="questionForm" :rules="rules" ref="questionFormRef" label-width="80px">
          <el-form-item label="问题标题" prop="title">
            <el-input
              v-model="questionForm.title"
              placeholder="请输入问题标题"
              maxlength="100"
              show-word-limit
            />
          </el-form-item>
          
          <el-form-item label="问题描述" prop="content">
            <el-input
              v-model="questionForm.content"
              type="textarea"
              :rows="6"
              placeholder="请详细描述你的问题，包括旅行目的地、时间、预算等信息..."
              maxlength="2000"
              show-word-limit
            />
          </el-form-item>
          
          <el-form-item>
            <div class="form-actions">
              <el-button @click="goBack">取消</el-button>
              <el-button type="primary" @click="submitForm" :loading="submitting">
                发布问题
              </el-button>
            </div>
          </el-form-item>
        </el-form>
      </div>
      
      <!-- 智能助手 -->
      <div class="ai-assistant">
        <h3>智能助手</h3>
        <div class="assistant-content">
          <p>遇到问题？试试智能助手，快速获取答案</p>
          <el-button type="info" @click="showAssistant = true">
            <el-icon><ChatLineRound /></el-icon> 向智能助手提问
          </el-button>
        </div>
      </div>
    </div>
    
    <!-- 智能助手对话框 -->
    <el-dialog
      v-model="showAssistant"
      title="智能助手"
      width="600px"
      custom-class="assistant-dialog"
    >
      <div class="assistant-dialog-content">
        <div class="chat-history" ref="chatHistory">
          <div class="chat-message system">
            <div class="message-content">
              <p>你好！我是旅游智能助手，有什么可以帮助你的？</p>
            </div>
          </div>
          <div v-for="(message, index) in chatMessages" :key="index" :class="['chat-message', message.type]">
            <div class="message-content">
              <p>{{ message.content }}</p>
            </div>
          </div>
        </div>
        <div class="chat-input">
          <el-input
            v-model="assistantQuestion"
            placeholder="输入你的问题..."
            @keyup.enter="askAssistant"
          />
          <el-button type="primary" @click="askAssistant" :disabled="!assistantQuestion.trim()">
            发送
          </el-button>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, defineProps, defineEmits } from 'vue'
import { useRouter } from 'vue-router'
import { ChatLineRound } from '@element-plus/icons-vue'
import { useCommunityStore } from '../../stores/communityStore'
import { useUserStore } from '../../stores/user'
import { ElMessage } from 'element-plus'

const router = useRouter()
const communityStore = useCommunityStore()
const userStore = useUserStore()

const questionFormRef = ref(null)
const submitting = ref(false)
const showAssistant = ref(false)
const chatMessages = ref([])
const assistantQuestion = ref('')
const chatHistory = ref(null)

const questionForm = ref({
  title: '',
  content: ''
})

const rules = {
  title: [
    { required: true, message: '请输入问题标题', trigger: 'blur' },
    { min: 5, max: 100, message: '标题长度在5-100之间', trigger: 'blur' }
  ],
  content: [
    { required: true, message: '请输入问题描述', trigger: 'blur' },
    { min: 10, message: '描述至少10个字符', trigger: 'blur' }
  ]
}

const goBack = () => {
  router.push('/questions')
}

const submitForm = async () => {
  if (!questionFormRef.value) return
  
  await questionFormRef.value.validate(async (valid) => {
    if (valid) {
      submitting.value = true
      try {
        await communityStore.createQuestion({
          title: questionForm.value.title,
          content: questionForm.value.content
        })
        
        ElMessage.success('问题发布成功')
        router.push('/questions')
      } catch (error) {
        ElMessage.error('发布失败，请重试')
        console.error('发布问题失败:', error)
      } finally {
        submitting.value = false
      }
    }
  })
}

const askAssistant = async () => {
  if (!assistantQuestion.value.trim()) return
  
  // 添加用户问题到聊天记录
  chatMessages.value.push({
    type: 'user',
    content: assistantQuestion.value
  })
  
  const question = assistantQuestion.value
  assistantQuestion.value = ''
  
  // 滚动到底部
  scrollToBottom()
  
  // 模拟智能助手回答
  setTimeout(() => {
    let answer = ''
    
    // 关键词匹配
    if (question.includes('行程') || question.includes('推荐') || question.includes('攻略')) {
      answer = '根据你的需求，我推荐以下行程：\n1. 第一天：参观主要景点\n2. 第二天：体验当地文化\n3. 第三天：自由活动\n\n具体行程可以根据你的时间和预算进行调整。'
    } else if (question.includes('酒店') || question.includes('住宿')) {
      answer = '关于住宿，我建议：\n1. 市中心：交通便利，适合商务出行\n2. 景区附近：方便游览，适合休闲度假\n3. 郊区：环境安静，适合放松\n\n可以根据你的行程安排选择合适的住宿地点。'
    } else if (question.includes('美食') || question.includes('吃')) {
      answer = '当地特色美食推荐：\n1. 特色菜1\n2. 特色菜2\n3. 特色菜3\n\n建议到当地的美食街或老字号餐厅品尝。'
    } else {
      answer = '抱歉，我暂时无法回答这个问题，请尝试其他关键词或等待其他用户的回答。'
    }
    
    // 添加助手回答到聊天记录
    chatMessages.value.push({
      type: 'assistant',
      content: answer
    })
    
    // 滚动到底部
    scrollToBottom()
  }, 1000)
}

const scrollToBottom = () => {
  setTimeout(() => {
    if (chatHistory.value) {
      chatHistory.value.scrollTop = chatHistory.value.scrollHeight
    }
  }, 100)
}

// 检查登录状态
if (!userStore.isLoggedIn) {
  ElMessage.warning('请先登录')
  router.push('/login')
}

</script>

<style scoped>
.question-create-container {
  min-height: 100vh;
  padding: 40px 0;
}

.container {
  max-width: 800px;
  margin: 0 auto;
  padding: 0 20px;
}

.page-header {
  text-align: center;
  margin-bottom: 40px;
}

.page-header h1 {
  font-size: 32px;
  font-weight: 700;
  color: #fff;
  margin-bottom: 10px;
}

.page-header p {
  font-size: 16px;
  color: rgba(255, 255, 255, 0.8);
}

.question-form {
  background: rgba(30, 20, 15, 0.75);
  backdrop-filter: blur(16px);
  border: 1px solid rgba(255, 200, 150, 0.25);
  border-radius: 24px;
  padding: 40px;
  margin-bottom: 40px;
}

.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 20px;
}

.ai-assistant {
  background: rgba(30, 20, 15, 0.75);
  backdrop-filter: blur(16px);
  border: 1px solid rgba(255, 200, 150, 0.25);
  border-radius: 24px;
  padding: 30px;
  text-align: center;
}

.ai-assistant h3 {
  font-size: 18px;
  font-weight: 600;
  color: #fff;
  margin-bottom: 20px;
}

.assistant-content p {
  color: rgba(255, 255, 255, 0.8);
  margin-bottom: 20px;
}

.assistant-dialog {
  background: rgba(30, 20, 15, 0.9);
  backdrop-filter: blur(16px);
  border: 1px solid rgba(255, 200, 150, 0.25);
  border-radius: 24px;
}

.assistant-dialog .el-dialog__title {
  color: #fff;
  font-size: 18px;
  font-weight: 600;
}

.assistant-dialog-content {
  display: flex;
  flex-direction: column;
  height: 400px;
}

.chat-history {
  flex: 1;
  overflow-y: auto;
  margin-bottom: 20px;
  padding: 20px;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 12px;
}

.chat-message {
  margin-bottom: 15px;
  max-width: 80%;
}

.chat-message.system {
  align-self: flex-start;
}

.chat-message.user {
  align-self: flex-end;
  margin-left: auto;
}

.chat-message.assistant {
  align-self: flex-start;
}

.message-content {
  padding: 12px 16px;
  border-radius: 16px;
  line-height: 1.5;
}

.chat-message.system .message-content {
  background: rgba(255, 200, 150, 0.2);
  color: #fff;
  border-top-left-radius: 4px;
}

.chat-message.user .message-content {
  background: linear-gradient(135deg, #ff9a9e 0%, #fecfef 50%, #fecfef 100%);
  color: #333;
  border-top-right-radius: 4px;
}

.chat-message.assistant .message-content {
  background: rgba(255, 255, 255, 0.1);
  color: #fff;
  border-top-left-radius: 4px;
}

.chat-input {
  display: flex;
  gap: 10px;
}

.chat-input .el-input {
  flex: 1;
}

.chat-input .el-input__wrapper {
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 200, 150, 0.3);
  border-radius: 8px;
}

.chat-input .el-input__wrapper input {
  color: #fff;
}

/* 自定义滚动条 */
.chat-history::-webkit-scrollbar {
  width: 8px;
}

.chat-history::-webkit-scrollbar-track {
  background: rgba(255, 255, 255, 0.1);
  border-radius: 4px;
}

.chat-history::-webkit-scrollbar-thumb {
  background: rgba(255, 200, 150, 0.5);
  border-radius: 4px;
}

.chat-history::-webkit-scrollbar-thumb:hover {
  background: rgba(255, 200, 150, 0.8);
}

@media (max-width: 768px) {
  .question-form {
    padding: 20px;
  }
  
  .page-header h1 {
    font-size: 24px;
  }
  
  .form-actions {
    flex-direction: column;
  }
  
  .assistant-dialog-content {
    height: 300px;
  }
}
</style>