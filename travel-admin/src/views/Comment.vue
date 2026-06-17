<template>
  <div class="comment-container">
    <el-card class="box-card">
      <template #header>
        <div class="card-header">
          <span>评论管理</span>
        </div>
      </template>
      <el-table v-loading="loading" :data="comments" style="width: 100%">
        <el-table-column prop="id" label="ID" width="80"></el-table-column>
        <el-table-column prop="userId" label="用户ID" width="100"></el-table-column>
        <el-table-column prop="scenicSpotId" label="景点ID" width="100"></el-table-column>
        <el-table-column prop="content" label="评论内容"></el-table-column>
        <el-table-column prop="rating" label="评分" width="80">
          <template #default="scope">
            <el-rate v-model="scope.row.rating" disabled show-score :max="5" />
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="scope">
            <el-select v-model="scope.row.status" @change="auditComment(scope.row.id, scope.row.status)" :disabled="auditing.includes(scope.row.id)">
              <el-option label="待审核" value="待审核"></el-option>
              <el-option label="已审核" value="已审核"></el-option>
              <el-option label="已拒绝" value="已拒绝"></el-option>
            </el-select>
          </template>
        </el-table-column>
        <el-table-column prop="createdAt" label="创建时间" width="180"></el-table-column>
      </el-table>
      <div v-if="error" class="error-message">
        <el-alert
          title="获取评论列表失败"
          type="error"
          :closable="false"
          show-icon
        />
        <el-button type="primary" @click="loadComments" style="margin-top: 10px">重试</el-button>
      </div>
      <div class="pagination" style="margin-top: 20px; display: flex; justify-content: flex-end;">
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
    </el-card>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import axios from 'axios'
import { ElMessage } from 'element-plus'

const comments = ref([])
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)
const loading = ref(false)
const error = ref(false)
const auditing = ref([])

const loadComments = async () => {
  loading.value = true
  error.value = false
  try {
    const response = await axios.get('/api/comment/admin/list')
    comments.value = response.data
    total.value = comments.value.length
  } catch (err) {
    console.error('获取评论列表失败:', err)
    error.value = true
  } finally {
    loading.value = false
  }
}

const auditComment = async (commentId, status) => {
  auditing.value.push(commentId)
  try {
    await axios.put('/api/comment/admin/audit', {
      commentId: commentId,
      status: status
    })
    ElMessage.success('评论审核成功')
  } catch (err) {
    console.error('审核评论失败:', err)
    ElMessage.error('评论审核失败')
  } finally {
    auditing.value = auditing.value.filter(id => id !== commentId)
  }
}

const handleSizeChange = (size) => {
  pageSize.value = size
  loadComments()
}

const handleCurrentChange = (current) => {
  currentPage.value = current
  loadComments()
}

onMounted(() => {
  loadComments()
})
</script>

<style scoped>
.comment-container {
  width: 100%;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.pagination {
  margin-top: 20px;
}
</style>