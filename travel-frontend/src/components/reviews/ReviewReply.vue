<template>
  <div class="review-reply">
    <div class="reply-form">
      <el-input
        v-model="replyContent"
        type="textarea"
        :rows="3"
        placeholder="请输入回复内容"
        :maxlength="500"
        show-word-limit
      />
      <div class="reply-actions">
        <el-button @click="handleCancel">
          取消
        </el-button>
        <el-button type="primary" @click="handleSubmit" :loading="loading">
          提交回复
        </el-button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { ElMessage } from 'element-plus'
import reviewService from '../../services/reviewService'

const props = defineProps({
  review: {
    type: Object,
    required: true
  }
})

const emit = defineEmits(['reply-submitted', 'reply-canceled'])

const replyContent = ref('')
const loading = ref(false)

const isLoggedIn = computed(() => {
  const userInfo = localStorage.getItem('userInfo') || localStorage.getItem('user')
  return !!userInfo
})

const handleSubmit = async () => {
  if (!isLoggedIn.value) {
    ElMessage.error('请先登录')
    return
  }
  
  if (!replyContent.value.trim()) {
    ElMessage.error('回复内容不能为空')
    return
  }
  
  loading.value = true
  
  try {
    const userInfoStr = localStorage.getItem('userInfo') || localStorage.getItem('user')
    const user = JSON.parse(userInfoStr)
    
    const replyData = {
      userId: user.id,
      username: user.username,
      scenicSpotId: props.review.scenicSpotId,
      parentId: props.review.id,
      content: replyContent.value,
      scoreOverall: 0, // 回复不需要评分
      scoreScenery: 0,
      scoreFun: 0,
      scoreValue: 0
    }
    
    const result = await reviewService.submitReview(replyData)
    
    if (result.success) {
      ElMessage.success('回复成功')
      replyContent.value = ''
      emit('reply-submitted')
    } else {
      ElMessage.error(result.message || '回复失败')
    }
  } catch (err) {
    ElMessage.error('回复失败，请稍后重试')
    console.error('提交回复失败:', err)
  } finally {
    loading.value = false
  }
}

const handleCancel = () => {
  replyContent.value = ''
  emit('reply-canceled')
}
</script>

<style scoped>
.review-reply {
  margin-top: 15px;
  padding: 15px;
  background-color: #f9f9f9;
  border-radius: 8px;
}

.reply-form {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.reply-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 5px;
}
</style>