<template>
  <div class="review-list">
    <h3 class="review-list-title">用户评论</h3>
    <div v-if="loading" class="loading">
      <el-skeleton :rows="3" animated />
    </div>
    <div v-else-if="error" class="error">
      <el-alert
        :title="error"
        type="error"
        show-icon
        :closable="false"
      />
      <el-button type="primary" @click="loadReviews" style="margin-top: 10px">
        重试
      </el-button>
    </div>
    <div v-else-if="reviews.length === 0" class="no-reviews">
      <el-empty description="暂无评论" />
    </div>
    <div v-else class="reviews">
      <el-scrollbar height="600px">
        <div v-for="review in reviews" :key="review.id" class="review-item">
          <div class="review-header">
            <div class="review-user">
              <el-avatar :size="40" :src="getUserAvatar(review.username)">
                {{ review.username.charAt(0) }}
              </el-avatar>
              <div class="user-info">
                <div class="username">{{ review.username }}</div>
                <div class="review-time">{{ formatDate(review.createdAt) }}</div>
              </div>
            </div>
            <div class="review-score">
              <el-rate
                v-model="review.scoreOverall"
                :max="5"
                disabled
                show-score
                score-template="{{ value }}"
              />
            </div>
          </div>
          <div class="review-content">{{ review.content }}</div>
          <div class="review-actions">
            <el-button
              type="text"
              size="small"
              @click="handleReply(review)"
              :disabled="!isLoggedIn"
            >
              <el-icon><ChatDotRound /></el-icon>
              回复 ({{ review.replyCount || 0 }})
            </el-button>
            <el-button
              type="text"
              size="small"
              @click="handleLike(review)"
              :disabled="!isLoggedIn"
            >
              <el-icon :class="{ 'is-active': review.isLiked }">
                <HeartFilled v-if="review.isLiked" />
                <Heart v-else />
              </el-icon>
              点赞 ({{ review.likeCount || 0 }})
            </el-button>
            <template v-if="isReviewOwner(review)">
              <el-button
                type="text"
                size="small"
                @click="handleEdit(review)"
              >
                <el-icon><Edit /></el-icon>
                编辑
              </el-button>
              <el-button
                type="text"
                size="small"
                @click="handleDelete(review)"
              >
                <el-icon><Delete /></el-icon>
                删除
              </el-button>
            </template>
          </div>
          <review-reply
            v-if="review.showReply"
            :review="review"
            @reply-submitted="loadReviews"
            @reply-canceled="review.showReply = false"
          />
          <div v-if="review.replies && review.replies.length > 0" class="review-replies">
            <div
              v-for="reply in review.replies"
              :key="reply.id"
              class="reply-item"
            >
              <div class="reply-header">
                <div class="reply-user">{{ reply.username }}</div>
                <div class="reply-time">{{ formatDate(reply.createdAt) }}</div>
              </div>
              <div class="reply-content">{{ reply.content }}</div>
              <div class="reply-actions">
                <el-button
                  type="text"
                  size="small"
                  @click="handleReply(reply)"
                  :disabled="!isLoggedIn"
                >
                  <el-icon><ChatDotRound /></el-icon>
                  回复
                </el-button>
                <el-button
                  type="text"
                  size="small"
                  @click="handleLike(reply)"
                  :disabled="!isLoggedIn"
                >
                  <el-icon :class="{ 'is-active': reply.isLiked }">
                    <HeartFilled v-if="reply.isLiked" />
                    <Heart v-else />
                  </el-icon>
                  点赞 ({{ reply.likeCount || 0 }})
                </el-button>
                <template v-if="isReviewOwner(reply)">
                  <el-button
                    type="text"
                    size="small"
                    @click="handleDelete(reply)"
                  >
                    <el-icon><Delete /></el-icon>
                    删除
                  </el-button>
                </template>
              </div>
            </div>
          </div>
          <div v-else-if="review.replyCount > 0" class="review-replies">
            <el-button
              type="text"
              size="small"
              @click="loadReplies(review)"
            >
              <el-icon><ChatDotRound /></el-icon>
              查看 {{ review.replyCount }} 条回复
            </el-button>
          </div>
        </div>
        <div v-if="hasMore" class="load-more">
          <el-button type="primary" @click="loadMoreReviews">
            加载更多
          </el-button>
        </div>
      </el-scrollbar>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Heart, HeartFilled, Edit, Delete, ChatDotRound } from '@element-plus/icons-vue'
import ReviewReply from './ReviewReply.vue'
import reviewService from '../../services/reviewService'
import reviewLikeService from '../../services/reviewLikeService'

const props = defineProps({
  scenicSpotId: {
    type: Number,
    required: true
  }
})

const emit = defineEmits(['review-updated'])

const reviews = ref([])
const loading = ref(false)
const error = ref('')
const page = ref(1)
const pageSize = ref(10)
const hasMore = ref(true)
const replyLoading = ref(new Set())

const isLoggedIn = computed(() => {
  const userInfo = localStorage.getItem('userInfo') || localStorage.getItem('user')
  return !!userInfo
})

const getUserAvatar = (username) => {
  // 生成基于用户名的头像
  return `https://ui-avatars.com/api/?name=${encodeURIComponent(username)}&background=random&color=fff`
}

const formatDate = (dateString) => {
  if (!dateString) return ''
  const date = new Date(dateString)
  return date.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
}

const isReviewOwner = (review) => {
  const userInfoStr = localStorage.getItem('userInfo') || localStorage.getItem('user')
  if (!userInfoStr) return false
  const user = JSON.parse(userInfoStr)
  return user.id === review.userId
}

const loadReviews = async (reset = true) => {
  if (reset) {
    page.value = 1
    reviews.value = []
    hasMore.value = true
  }
  
  if (!hasMore.value) return
  
  loading.value = true
  error.value = ''
  
  try {
    const result = await reviewService.getReviewsByScenicSpotId(
      props.scenicSpotId,
      page.value,
      pageSize.value
    )
    
    if (result.success) {
      const reviewData = result.data || []
      
      // 检查是否有更多数据
      if (reviewData.length < pageSize.value) {
        hasMore.value = false
      }
      
      // 批量加载点赞状态
      if (reviewData.length > 0) {
        const reviewIds = reviewData.map(review => review.id)
        const likeResult = await reviewLikeService.getLikeStatuses(reviewIds)
        if (likeResult.success) {
          const likedIds = likeResult.data || []
          reviewData.forEach(review => {
            review.isLiked = likedIds.includes(review.id)
          })
        }
      }
      
      if (reset) {
        reviews.value = reviewData
      } else {
        reviews.value = [...reviews.value, ...reviewData]
      }
      
      page.value++
    } else {
      error.value = result.message || '获取评论列表失败'
    }
  } catch (err) {
    error.value = '获取评论列表失败，请稍后重试'
    console.error('获取评论列表失败:', err)
  } finally {
    loading.value = false
  }
}

const loadMoreReviews = () => {
  loadReviews(false)
}

const loadReplies = async (review) => {
  if (review.replies || replyLoading.value.has(review.id)) return
  
  replyLoading.value.add(review.id)
  
  try {
    const result = await reviewService.getReplies(review.id)
    if (result.success) {
      review.replies = result.data || []
      
      // 批量加载回复的点赞状态
      if (review.replies.length > 0) {
        const replyIds = review.replies.map(reply => reply.id)
        const likeResult = await reviewLikeService.getLikeStatuses(replyIds)
        if (likeResult.success) {
          const likedIds = likeResult.data || []
          review.replies.forEach(reply => {
            reply.isLiked = likedIds.includes(reply.id)
          })
        }
      }
    } else {
      ElMessage.error(result.message || '获取回复列表失败')
    }
  } catch (err) {
    ElMessage.error('获取回复列表失败，请稍后重试')
    console.error('获取回复列表失败:', err)
  } finally {
    replyLoading.value.delete(review.id)
  }
}

const handleReply = (review) => {
  review.showReply = true
}

const handleLike = async (review) => {
  try {
    if (review.isLiked) {
      // 取消点赞
      const result = await reviewLikeService.unlikeReview(review.id)
      if (result.success) {
        review.isLiked = false
        review.likeCount = Math.max(0, (review.likeCount || 0) - 1)
        ElMessage.success('取消点赞成功')
      } else {
        ElMessage.error(result.message || '取消点赞失败')
      }
    } else {
      // 点赞
      const result = await reviewLikeService.likeReview(review.id)
      if (result.success) {
        review.isLiked = true
        review.likeCount = (review.likeCount || 0) + 1
        ElMessage.success('点赞成功')
      } else {
        ElMessage.error(result.message || '点赞失败')
      }
    }
  } catch (err) {
    ElMessage.error('操作失败，请稍后重试')
    console.error('点赞操作失败:', err)
  }
}

const handleEdit = (review) => {
  emit('review-updated', review)
}

const handleDelete = async (review) => {
  try {
    await ElMessageBox.confirm(
      '确定要删除这条评论吗？',
      '删除确认',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    const result = await reviewService.deleteReview(review.id)
    if (result.success) {
      ElMessage.success('删除成功')
      loadReviews()
    } else {
      ElMessage.error(result.message || '删除失败')
    }
  } catch (err) {
    if (err !== 'cancel') {
      ElMessage.error('删除失败，请稍后重试')
      console.error('删除评论失败:', err)
    }
  }
}

// 监听景点ID变化，重新加载评论
watch(() => props.scenicSpotId, () => {
  loadReviews()
})

onMounted(() => {
  loadReviews()
})
</script>

<style scoped>
.review-list {
  margin: 20px 0;
}

.review-list-title {
  font-size: 18px;
  font-weight: bold;
  margin-bottom: 15px;
  color: #333;
}

.loading,
.error,
.no-reviews {
  padding: 20px 0;
}

.reviews {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.review-item {
  border: 1px solid #e4e7ed;
  border-radius: 8px;
  padding: 15px;
  background-color: #fff;
  transition: all 0.3s ease;
}

.review-item:hover {
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
}

.review-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 10px;
}

.review-user {
  display: flex;
  align-items: center;
  gap: 10px;
}

.user-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.username {
  font-weight: bold;
  color: #333;
}

.review-time {
  font-size: 12px;
  color: #909399;
}

.review-score {
  display: flex;
  align-items: center;
}

.review-content {
  margin-bottom: 10px;
  line-height: 1.5;
  color: #333;
}

.review-actions {
  display: flex;
  gap: 15px;
  margin-top: 10px;
  padding-top: 10px;
  border-top: 1px solid #f0f0f0;
}

.review-replies {
  margin-top: 15px;
  padding-top: 15px;
  border-top: 1px solid #f0f0f0;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.reply-item {
  padding: 10px;
  background-color: #f9f9f9;
  border-radius: 6px;
}

.reply-header {
  display: flex;
  justify-content: space-between;
  margin-bottom: 5px;
}

.reply-user {
  font-weight: bold;
  font-size: 14px;
  color: #333;
}

.reply-time {
  font-size: 12px;
  color: #909399;
}

.reply-content {
  margin-bottom: 8px;
  font-size: 14px;
  line-height: 1.4;
  color: #333;
}

.reply-actions {
  display: flex;
  gap: 10px;
  margin-top: 5px;
  padding-top: 5px;
  border-top: 1px solid #f0f0f0;
}

.reply-actions .el-button {
  font-size: 12px;
}

.load-more {
  margin-top: 20px;
  text-align: center;
}

.is-active {
  color: #f56c6c;
}
</style>