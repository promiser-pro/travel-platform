<template>
  <div class="review-form">
    <h3 class="form-title">发表评论</h3>
    <div v-if="!isLoggedIn" class="login-tip">
      <el-alert
        title="请先登录后再发表评论"
        type="info"
        show-icon
        :closable="false"
      />
      <el-button type="primary" @click="handleLogin">
        去登录
      </el-button>
    </div>
    <div v-else class="form-content">
      <div class="form-item">
        <label class="form-label">综合评分</label>
        <el-rate
          v-model="formData.scoreOverall"
          :max="5"
          show-score
          score-template="{{ value }}"
        />
      </div>
      <div class="form-item">
        <label class="form-label">分项评分</label>
        <div class="sub-scores">
          <div class="sub-score-item">
            <span>风景</span>
            <el-rate
              v-model="formData.scoreScenery"
              :max="5"
              show-score
              score-template="{{ value }}"
              size="small"
            />
          </div>
          <div class="sub-score-item">
            <span>趣味</span>
            <el-rate
              v-model="formData.scoreFun"
              :max="5"
              show-score
              score-template="{{ value }}"
              size="small"
            />
          </div>
          <div class="sub-score-item">
            <span>性价比</span>
            <el-rate
              v-model="formData.scoreValue"
              :max="5"
              show-score
              score-template="{{ value }}"
              size="small"
            />
          </div>
        </div>
      </div>
      <div class="form-item">
        <label class="form-label">评论内容</label>
        <el-input
          v-model="formData.content"
          type="textarea"
          :rows="4"
          placeholder="请输入您的评论内容"
          :maxlength="1000"
          show-word-limit
        />
      </div>
      <div class="form-actions">
        <el-button @click="resetForm">
          重置
        </el-button>
        <el-button type="primary" @click="handleSubmit" :loading="loading">
          提交评论
        </el-button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { ElMessage } from 'element-plus'
import reviewService from '../../services/reviewService'

const props = defineProps({
  scenicSpotId: {
    type: Number,
    required: true
  },
  review: {
    type: Object,
    default: null
  }
})

const emit = defineEmits(['review-submitted'])

const formData = ref({
  scoreOverall: 5,
  scoreScenery: 5,
  scoreFun: 5,
  scoreValue: 5,
  content: ''
})

const loading = ref(false)

const isLoggedIn = computed(() => {
  const userInfo = localStorage.getItem('userInfo') || localStorage.getItem('user')
  return !!userInfo
})

// 监听review属性，用于编辑评论
watch(() => props.review, (newReview) => {
  if (newReview) {
    formData.value = {
      scoreOverall: newReview.scoreOverall || 5,
      scoreScenery: newReview.scoreScenery || 5,
      scoreFun: newReview.scoreFun || 5,
      scoreValue: newReview.scoreValue || 5,
      content: newReview.content || ''
    }
  }
}, { immediate: true })

const handleLogin = () => {
  // 跳转到登录页面
  window.location.href = '/login'
}

const resetForm = () => {
  formData.value = {
    scoreOverall: 5,
    scoreScenery: 5,
    scoreFun: 5,
    scoreValue: 5,
    content: ''
  }
}

const handleSubmit = async () => {
  if (!isLoggedIn.value) {
    ElMessage.error('请先登录')
    return
  }
  
  if (!formData.value.content.trim()) {
    ElMessage.error('评论内容不能为空')
    return
  }
  
  if (formData.value.scoreOverall < 1 || formData.value.scoreOverall > 5) {
    ElMessage.error('评分必须在1-5之间')
    return
  }
  
  loading.value = true
  
  try {
    const userInfoStr = localStorage.getItem('userInfo') || localStorage.getItem('user')
    const user = JSON.parse(userInfoStr)
    
    const reviewData = {
      userId: user.id,
      username: user.username,
      scenicSpotId: props.scenicSpotId,
      content: formData.value.content,
      scoreOverall: formData.value.scoreOverall,
      scoreScenery: formData.value.scoreScenery,
      scoreFun: formData.value.scoreFun,
      scoreValue: formData.value.scoreValue
    }
    
    let result
    if (props.review) {
      // 编辑评论
      result = await reviewService.updateReview(props.review.id, reviewData)
    } else {
      // 提交新评论
      result = await reviewService.submitReview(reviewData)
    }
    
    if (result.success) {
      ElMessage.success(props.review ? '评论更新成功' : '评论提交成功')
      resetForm()
      emit('review-submitted')
    } else {
      ElMessage.error(result.message || (props.review ? '评论更新失败' : '评论提交失败'))
    }
  } catch (err) {
    ElMessage.error('操作失败，请稍后重试')
    console.error('提交评论失败:', err)
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.review-form {
  margin: 20px 0;
  padding: 20px;
  border: 1px solid #e4e7ed;
  border-radius: 8px;
  background-color: #fff;
}

.form-title {
  font-size: 18px;
  font-weight: bold;
  margin-bottom: 15px;
  color: #333;
}

.login-tip {
  display: flex;
  flex-direction: column;
  gap: 10px;
  align-items: center;
  padding: 20px 0;
}

.form-content {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.form-item {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.form-label {
  font-weight: bold;
  color: #333;
  font-size: 14px;
}

.sub-scores {
  display: flex;
  gap: 20px;
  flex-wrap: wrap;
}

.sub-score-item {
  display: flex;
  align-items: center;
  gap: 10px;
}

.sub-score-item span {
  font-size: 14px;
  color: #333;
}

.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 10px;
}
</style>