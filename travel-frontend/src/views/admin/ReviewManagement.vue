<template>
  <div class="review-management">
    <h2 class="page-title">评论管理</h2>
    <el-tabs v-model="activeTab">
      <el-tab-pane label="评论审核" name="audit">
        <ReviewAudit />
      </el-tab-pane>
      <el-tab-pane label="数据统计" name="stats">
        <ReviewStats />
      </el-tab-pane>
      <el-tab-pane label="评论列表" name="list">
        <div class="review-list-section">
          <div class="list-controls">
            <el-input
              v-model="searchQuery"
              placeholder="搜索评论内容或用户名"
              prefix-icon="el-icon-search"
              style="width: 300px"
            />
            <el-select v-model="statusFilter" placeholder="筛选状态">
              <el-option label="全部" value="" />
              <el-option label="待审核" value="pending" />
              <el-option label="已通过" value="approved" />
              <el-option label="已拒绝" value="rejected" />
            </el-select>
            <el-button type="primary" @click="loadReviews">
              <el-icon><Search /></el-icon>
              搜索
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
            <el-button type="primary" @click="loadReviews" style="margin-top: 10px">
              重试
            </el-button>
          </div>
          <div v-else-if="reviews.length === 0" class="no-reviews">
            <el-empty description="暂无评论" />
          </div>
          <div v-else class="reviews-table">
            <el-table :data="reviews" style="width: 100%">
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
              <el-table-column prop="status" label="状态" width="100">
                <template #default="{ row }">
                  <el-tag :type="getStatusType(row.status)">
                    {{ getStatusText(row.status) }}
                  </el-tag>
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
                    @click="handleEdit(row)"
                  >
                    编辑
                  </el-button>
                  <el-button
                    type="danger"
                    size="small"
                    @click="handleDelete(row)"
                  >
                    删除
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
      </el-tab-pane>
    </el-tabs>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Search } from '@element-plus/icons-vue'
import ReviewAudit from '../../components/reviews/ReviewAudit.vue'
import ReviewStats from '../../components/reviews/ReviewStats.vue'
import reviewService from '../../services/reviewService'

const activeTab = ref('audit')
const reviews = ref([])
const loading = ref(false)
const error = ref('')
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)
const searchQuery = ref('')
const statusFilter = ref('')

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

const getStatusType = (status) => {
  switch (status) {
    case 'pending':
      return 'warning'
    case 'approved':
      return 'success'
    case 'rejected':
      return 'danger'
    default:
      return ''
  }
}

const getStatusText = (status) => {
  switch (status) {
    case 'pending':
      return '待审核'
    case 'approved':
      return '已通过'
    case 'rejected':
      return '已拒绝'
    default:
      return status
  }
}

const loadReviews = async () => {
  loading.value = true
  error.value = ''
  
  try {
    const result = await reviewService.getReviewsWithFilters({
      page: currentPage.value,
      pageSize: pageSize.value,
      search: searchQuery.value,
      status: statusFilter.value
    })
    
    if (result.success) {
      reviews.value = result.data || []
      total.value = result.total || reviews.value.length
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

const handleSizeChange = (size) => {
  pageSize.value = size
  currentPage.value = 1
  loadReviews()
}

const handleCurrentChange = (current) => {
  currentPage.value = current
  loadReviews()
}

const handleEdit = (review) => {
  ElMessage.info('编辑功能待实现')
}

const handleDelete = async (review) => {
  try {
    await ElMessageBox.confirm(
      '确定要删除这条评论吗？',
      '删除确认',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'danger'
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
      ElMessage.error('删除操作失败，请稍后重试')
      console.error('删除操作失败:', err)
    }
  }
}

onMounted(() => {
  if (activeTab.value === 'list') {
    loadReviews()
  }
})
</script>

<style scoped>
.review-management {
  margin: 20px 0;
}

.page-title {
  font-size: 24px;
  font-weight: bold;
  margin-bottom: 20px;
  color: #333;
}

.review-list-section {
  margin-top: 20px;
}

.list-controls {
  display: flex;
  gap: 10px;
  margin-bottom: 15px;
  align-items: center;
}

.loading,
.error,
.no-reviews {
  padding: 20px 0;
}

.reviews-table {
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

@media (max-width: 768px) {
  .list-controls {
    flex-direction: column;
    align-items: flex-start;
  }
  
  .list-controls el-input {
    width: 100%;
  }
}
</style>