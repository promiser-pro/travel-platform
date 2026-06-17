<template>
  <div class="review-audit">
    <h3 class="audit-title">评论审核</h3>
    <div class="audit-controls">
      <el-button
        type="primary"
        @click="handleBatchApprove"
        :disabled="selectedReviews.length === 0"
      >
        <el-icon><Check /></el-icon>
        批量通过
      </el-button>
      <el-button
        type="danger"
        @click="handleBatchReject"
        :disabled="selectedReviews.length === 0"
      >
        <el-icon><Close /></el-icon>
        批量拒绝
      </el-button>
      <el-button @click="loadPendingReviews">
        <el-icon><Refresh /></el-icon>
        刷新
      </el-button>
    </div>
    <div v-if="loading" class="loading">
      <el-skeleton :rows="5" animated />
    </div>
    <div v-else-if="error" class="error">
      <el-alert
        :title="error"
        type="error"
        show-icon
        :closable="false"
      />
      <el-button type="primary" @click="loadPendingReviews" style="margin-top: 10px">
        重试
      </el-button>
    </div>
    <div v-else-if="pendingReviews.length === 0" class="no-reviews">
      <el-empty description="暂无待审核评论" />
    </div>
    <div v-else class="review-list">
      <el-table
        :data="pendingReviews"
        style="width: 100%"
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="50" />
        <el-table-column prop="id" label="评论ID" width="80" />
        <el-table-column prop="username" label="用户名" width="120" />
        <el-table-column prop="content" label="评论内容">
          <template #default="{ row }">
            <div class="review-content">{{ row.content }}</div>
          </template>
        </el-table-column>
        <el-table-column prop="scoreOverall" label="评分" width="80">
          <template #default="{ row }">
            <el-rate
              v-model="row.scoreOverall"
              :max="5"
              disabled
              show-score
              score-template="{{ value }}"
              size="small"
            />
          </template>
        </el-table-column>
        <el-table-column prop="createdAt" label="创建时间" width="180">
          <template #default="{ row }">
            {{ formatDate(row.createdAt) }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="180">
          <template #default="{ row }">
            <el-button
              type="primary"
              size="small"
              @click="handleApprove(row)"
            >
              通过
            </el-button>
            <el-button
              type="danger"
              size="small"
              @click="handleReject(row)"
            >
              拒绝
            </el-button>
          </template>
        </el-table-column>
      </el-table>
      <div class="pagination">
        <el-pagination
          v-model:current-page="currentPage"
          v-model:page-size="pageSize"
          :page-sizes="[10, 20, 50, 100]"
          layout="total, sizes, prev, pager, next, jumper"
          :total="total"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Check, Close, Refresh } from '@element-plus/icons-vue'
import reviewAuditService from '../../services/reviewAuditService'

const pendingReviews = ref([])
const loading = ref(false)
const error = ref('')
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)
const selectedReviews = ref([])

const formatDate = (dateString) => {
  if (!dateString) return ''
  const date = new Date(dateString)
  return date.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  })
}

const loadPendingReviews = async () => {
  loading.value = true
  error.value = ''
  
  try {
    const result = await reviewAuditService.getPendingReviews(currentPage.value, pageSize.value)
    
    if (result.success) {
      pendingReviews.value = result.data || []
      // 这里假设后端会返回total字段，实际实现中可能需要调整
      total.value = result.total || pendingReviews.value.length
    } else {
      error.value = result.message || '获取待审核评论失败'
    }
  } catch (err) {
    error.value = '获取待审核评论失败，请稍后重试'
    console.error('获取待审核评论失败:', err)
  } finally {
    loading.value = false
  }
}

const handleSelectionChange = (val) => {
  selectedReviews.value = val
}

const handleSizeChange = (size) => {
  pageSize.value = size
  currentPage.value = 1
  loadPendingReviews()
}

const handleCurrentChange = (current) => {
  currentPage.value = current
  loadPendingReviews()
}

const handleApprove = async (review) => {
  try {
    await ElMessageBox.confirm(
      '确定要通过这条评论吗？',
      '审核确认',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'success'
      }
    )
    
    const result = await reviewAuditService.updateReviewStatus(review.id, 'approved')
    if (result.success) {
      ElMessage.success('审核通过成功')
      loadPendingReviews()
    } else {
      ElMessage.error(result.message || '审核通过失败')
    }
  } catch (err) {
    if (err !== 'cancel') {
      ElMessage.error('审核操作失败，请稍后重试')
      console.error('审核操作失败:', err)
    }
  }
}

const handleReject = async (review) => {
  try {
    const { value: reason } = await ElMessageBox.prompt(
      '请输入拒绝原因',
      '审核确认',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        inputPlaceholder: '请输入拒绝原因',
        type: 'warning'
      }
    )
    
    const result = await reviewAuditService.updateReviewStatus(review.id, 'rejected', reason)
    if (result.success) {
      ElMessage.success('审核拒绝成功')
      loadPendingReviews()
    } else {
      ElMessage.error(result.message || '审核拒绝失败')
    }
  } catch (err) {
    if (err !== 'cancel') {
      ElMessage.error('审核操作失败，请稍后重试')
      console.error('审核操作失败:', err)
    }
  }
}

const handleBatchApprove = async () => {
  try {
    await ElMessageBox.confirm(
      `确定要通过选中的 ${selectedReviews.value.length} 条评论吗？`,
      '批量审核确认',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'success'
      }
    )
    
    const reviewIds = selectedReviews.value.map(review => review.id)
    const result = await reviewAuditService.batchUpdateReviewStatus(reviewIds, 'approved')
    if (result.success) {
      ElMessage.success('批量审核通过成功')
      loadPendingReviews()
    } else {
      ElMessage.error(result.message || '批量审核通过失败')
    }
  } catch (err) {
    if (err !== 'cancel') {
      ElMessage.error('批量审核操作失败，请稍后重试')
      console.error('批量审核操作失败:', err)
    }
  }
}

const handleBatchReject = async () => {
  try {
    const { value: reason } = await ElMessageBox.prompt(
      `请输入拒绝原因，将应用于选中的 ${selectedReviews.value.length} 条评论`,
      '批量审核确认',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        inputPlaceholder: '请输入拒绝原因',
        type: 'warning'
      }
    )
    
    const reviewIds = selectedReviews.value.map(review => review.id)
    const result = await reviewAuditService.batchUpdateReviewStatus(reviewIds, 'rejected', reason)
    if (result.success) {
      ElMessage.success('批量审核拒绝成功')
      loadPendingReviews()
    } else {
      ElMessage.error(result.message || '批量审核拒绝失败')
    }
  } catch (err) {
    if (err !== 'cancel') {
      ElMessage.error('批量审核操作失败，请稍后重试')
      console.error('批量审核操作失败:', err)
    }
  }
}

onMounted(() => {
  loadPendingReviews()
})
</script>

<style scoped>
.review-audit {
  margin: 20px 0;
}

.audit-title {
  font-size: 18px;
  font-weight: bold;
  margin-bottom: 15px;
  color: #333;
}

.audit-controls {
  display: flex;
  gap: 10px;
  margin-bottom: 15px;
}

.loading,
.error,
.no-reviews {
  padding: 20px 0;
}

.review-list {
  margin-top: 15px;
}

.review-content {
  max-width: 400px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.pagination {
  margin-top: 20px;
  text-align: right;
}
</style>