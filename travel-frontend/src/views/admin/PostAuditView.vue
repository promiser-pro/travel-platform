<template>
  <div class="post-audit-container">
    <div class="page-header">
      <h1 class="page-title" data-text="游记审核">游记审核</h1>
      <p class="page-subtitle">管理平台用户发布的游记内容</p>
    </div>
    
    <!-- 统计卡片 -->
    <div class="stats-cards">
      <div class="stat-card">
        <div class="stat-icon pending">⏳</div>
        <div class="stat-info">
          <span class="stat-value">{{ stats.pending }}</span>
          <span class="stat-label">待审核</span>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon approved">✓</div>
        <div class="stat-info">
          <span class="stat-value">{{ stats.approved }}</span>
          <span class="stat-label">已通过</span>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon rejected">✕</div>
        <div class="stat-info">
          <span class="stat-value">{{ stats.rejected }}</span>
          <span class="stat-label">已拒绝</span>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon total">📝</div>
        <div class="stat-info">
          <span class="stat-value">{{ stats.total }}</span>
          <span class="stat-label">总计</span>
        </div>
      </div>
    </div>
    
    <!-- 筛选栏 -->
    <div class="filter-bar">
      <div class="filter-tabs">
        <button
          v-for="tab in filterTabs"
          :key="tab.value"
          class="tab-btn"
          :class="{ active: currentFilter === tab.value }"
          @click="currentFilter = tab.value; fetchPosts()"
        >
          {{ tab.label }}
        </button>
      </div>
      <div class="search-box">
        <input
          v-model="searchKeyword"
          type="text"
          class="search-input"
          placeholder="搜索标题或作者..."
          @keyup.enter="fetchPosts"
        />
        <button class="search-btn" @click="fetchPosts">
          <span>🔍</span>
        </button>
      </div>
    </div>
    
    <!-- 游记列表 -->
    <div class="posts-list">
      <div v-if="loading" class="loading-state">
        <div class="loading-spinner"></div>
        <span>加载中...</span>
      </div>
      
      <div v-else-if="posts.length === 0" class="empty-state">
        <div class="empty-icon">📋</div>
        <h3>暂无游记</h3>
        <p>当前条件下没有需要审核的游记</p>
      </div>
      
      <div v-else class="posts-table-wrapper">
        <table class="posts-table">
          <thead>
            <tr>
              <th class="col-id">ID</th>
              <th class="col-cover">封面</th>
              <th class="col-title">标题</th>
              <th class="col-author">作者</th>
              <th class="col-category">分类</th>
              <th class="col-date">发布时间</th>
              <th class="col-status">状态</th>
              <th class="col-actions">操作</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="post in posts" :key="post.id" class="post-row">
              <td class="col-id">{{ post.id }}</td>
              <td class="col-cover">
                <img 
                  :src="post.coverImage || getDefaultImage(post.id)" 
                  :alt="post.title"
                  class="cover-thumb"
                  @click="previewPost(post)"
                />
              </td>
              <td class="col-title">
                <div class="title-text" @click="previewPost(post)">
                  {{ post.title }}
                </div>
              </td>
              <td class="col-author">
                <div class="author-info">
                  <span class="author-avatar">{{ post.authorName?.charAt(0) || 'U' }}</span>
                  <span class="author-name">{{ post.authorName || '匿名用户' }}</span>
                </div>
              </td>
              <td class="col-category">
                <span class="category-tag">{{ post.category || '未分类' }}</span>
              </td>
              <td class="col-date">{{ formatDate(post.createdAt) }}</td>
              <td class="col-status">
                <span class="status-badge" :class="`status-${post.status}`">
                  {{ getStatusText(post.status) }}
                </span>
              </td>
              <td class="col-actions">
                <div class="action-btns">
                  <button 
                    v-if="post.status === 'pending'"
                    class="action-btn approve"
                    @click="approvePost(post)"
                    title="通过"
                  >
                    ✓
                  </button>
                  <button 
                    v-if="post.status === 'pending'"
                    class="action-btn reject"
                    @click="rejectPost(post)"
                    title="拒绝"
                  >
                    ✕
                  </button>
                  <button 
                    class="action-btn view"
                    @click="previewPost(post)"
                    title="预览"
                  >
                    👁
                  </button>
                  <button 
                    class="action-btn delete"
                    @click="confirmDelete(post)"
                    title="删除"
                  >
                    🗑
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
    
    <!-- 分页 -->
    <div v-if="posts.length > 0 && totalPages > 1" class="pagination">
      <button
        class="page-btn"
        :disabled="currentPage === 1"
        @click="changePage(currentPage - 1)"
      >
        上一页
      </button>
      <div class="page-numbers">
        <button
          v-for="page in displayedPages"
          :key="page"
          class="page-number"
          :class="{ active: currentPage === page }"
          @click="changePage(page)"
        >
          {{ page }}
        </button>
      </div>
      <button
        class="page-btn"
        :disabled="currentPage === totalPages"
        @click="changePage(currentPage + 1)"
      >
        下一页
      </button>
    </div>
    
    <!-- 预览弹窗 -->
    <div v-if="showPreview" class="modal-overlay" @click.self="closePreview">
      <div class="preview-modal">
        <div class="modal-header">
          <h3>游记预览</h3>
          <button class="close-btn" @click="closePreview">✕</button>
        </div>
        <div class="modal-body" v-if="previewData">
          <div class="preview-cover" v-if="previewData.images && previewData.images.length > 0">
            <img :src="previewData.images[0]" :alt="previewData.title" />
          </div>
          <h2 class="preview-title">{{ previewData.title }}</h2>
          <div class="preview-meta">
            <span class="meta-item">
              <span class="meta-label">作者：</span>
              {{ previewData.authorName || '匿名用户' }}
            </span>
            <span class="meta-item">
              <span class="meta-label">分类：</span>
              {{ previewData.category || '未分类' }}
            </span>
            <span class="meta-item">
              <span class="meta-label">发布时间：</span>
              {{ formatDate(previewData.createdAt) }}
            </span>
          </div>
          <div class="preview-content" v-html="formatContent(previewData.content)"></div>
        </div>
        <div class="modal-footer" v-if="previewData && previewData.status === 'pending'">
          <button class="btn btn-reject" @click="rejectFromPreview">
            <span>拒绝</span>
          </button>
          <button class="btn btn-approve" @click="approveFromPreview">
            <span>通过</span>
          </button>
        </div>
      </div>
    </div>
    
    <!-- 拒绝原因弹窗 -->
    <div v-if="showRejectModal" class="modal-overlay" @click.self="closeRejectModal">
      <div class="reject-modal">
        <div class="modal-header">
          <h3>拒绝原因</h3>
          <button class="close-btn" @click="closeRejectModal">✕</button>
        </div>
        <div class="modal-body">
          <p class="hint-text">请选择或输入拒绝原因：</p>
          <div class="reason-options">
            <button
              v-for="reason in rejectReasons"
              :key="reason"
              class="reason-btn"
              :class="{ active: rejectReason === reason }"
              @click="rejectReason = reason"
            >
              {{ reason }}
            </button>
          </div>
          <textarea
            v-model="rejectReason"
            class="reason-input"
            placeholder="请输入拒绝原因..."
            rows="4"
          ></textarea>
        </div>
        <div class="modal-footer">
          <button class="btn btn-secondary" @click="closeRejectModal">取消</button>
          <button class="btn btn-danger" @click="confirmReject" :disabled="!rejectReason.trim()">
            确认拒绝
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { usePostStore } from '../../stores/postStore'
import { ElMessage, ElMessageBox } from 'element-plus'
import DOMPurify from 'dompurify'

const router = useRouter()
const postStore = usePostStore()

// 状态
const posts = ref([])
const loading = ref(false)
const currentPage = ref(1)
const pageSize = ref(10)
const totalPosts = ref(0)
const currentFilter = ref('pending')
const searchKeyword = ref('')
const showPreview = ref(false)
const showRejectModal = ref(false)
const previewData = ref(null)
const currentPost = ref(null)
const rejectReason = ref('')

// 统计数据
const stats = reactive({
  pending: 0,
  approved: 0,
  rejected: 0,
  total: 0
})

// 筛选选项
const filterTabs = [
  { label: '待审核', value: 'pending' },
  { label: '已通过', value: 'published' },
  { label: '已拒绝', value: 'rejected' },
  { label: '全部', value: 'all' }
]

// 拒绝原因选项
const rejectReasons = [
  '内容涉及敏感信息',
  '图片质量不佳',
  '内容与旅游无关',
  '存在广告嫌疑',
  '内容重复或抄袭'
]

// 计算总页数
const totalPages = computed(() => Math.ceil(totalPosts.value / pageSize.value))

// 显示的页码
const displayedPages = computed(() => {
  const pages = []
  const maxDisplay = 5
  let start = Math.max(1, currentPage.value - Math.floor(maxDisplay / 2))
  let end = Math.min(totalPages.value, start + maxDisplay - 1)
  
  if (end - start < maxDisplay - 1) {
    start = Math.max(1, end - maxDisplay + 1)
  }
  
  for (let i = start; i <= end; i++) {
    pages.push(i)
  }
  return pages
})

// 获取状态文本
const getStatusText = (status) => {
  const statusMap = {
    'published': '已通过',
    'pending': '待审核',
    'rejected': '已拒绝'
  }
  return statusMap[status] || status
}

// 获取默认图片
const getDefaultImage = (id) => {
  return `https://picsum.photos/100/75?random=${id}`
}

// 格式化日期
const formatDate = (dateStr) => {
  if (!dateStr) return ''
  const date = new Date(dateStr)
  return date.toLocaleDateString('zh-CN', { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })
}

// 格式化内容（简单处理换行）
const formatContent = (content) => {
  if (!content) return ''
  const formatted = content.replace(/\n/g, '<br>')
  return DOMPurify.sanitize(formatted)
}

// 获取游记列表
const fetchPosts = async () => {
  loading.value = true
  try {
    // 这里应该调用管理后台API
    const result = await postStore.getPostList({
      page: currentPage.value,
      size: pageSize.value,
      status: currentFilter.value === 'all' ? '' : currentFilter.value,
      keyword: searchKeyword.value
    })
    
    posts.value = result.records || []
    totalPosts.value = result.total || 0
    
    // 更新统计
    updateStats()
  } catch (error) {
    console.error('获取游记列表失败:', error)
    // 使用模拟数据
    posts.value = generateMockPosts()
    totalPosts.value = 15
    updateStats()
  } finally {
    loading.value = false
  }
}

// 生成模拟数据
const generateMockPosts = () => {
  const statuses = ['pending', 'published', 'rejected']
  return Array.from({ length: 10 }, (_, i) => ({
    id: i + 1,
    title: `游记标题示例 ${i + 1}`,
    content: '这是一段游记内容示例，描述了作者在旅途中的所见所闻和心得体会...',
    authorName: `用户${i + 1}`,
    category: ['国内游', '国外游', '周边游'][i % 3],
    status: currentFilter.value === 'all' ? statuses[i % 3] : currentFilter.value,
    createdAt: new Date(Date.now() - i * 86400000).toISOString(),
    images: [`https://picsum.photos/400/300?random=${i + 1}`]
  }))
}

// 更新统计
const updateStats = () => {
  // 这里应该从API获取统计数据
  stats.pending = posts.value.filter(p => p.status === 'pending').length
  stats.approved = posts.value.filter(p => p.status === 'published').length
  stats.rejected = posts.value.filter(p => p.status === 'rejected').length
  stats.total = posts.value.length
}

// 预览游记
const previewPost = (post) => {
  previewData.value = post
  currentPost.value = post
  showPreview.value = true
}

// 关闭预览
const closePreview = () => {
  showPreview.value = false
  previewData.value = null
}

// 通过游记
const approvePost = async (post) => {
  try {
    await ElMessageBox.confirm(
      `确定要通过游记 "${post.title}" 吗？`,
      '确认通过',
      { confirmButtonText: '通过', cancelButtonText: '取消', type: 'success' }
    )
    
    // 调用API
    await postStore.auditPost?.(post.id, { status: 'published' })
    
    ElMessage.success('已通过')
    fetchPosts()
  } catch (error) {
    if (error !== 'cancel') {
      console.error('操作失败:', error)
      ElMessage.error('操作失败')
    }
  }
}

// 从预览通过
const approveFromPreview = async () => {
  if (currentPost.value) {
    await approvePost(currentPost.value)
    closePreview()
  }
}

// 拒绝游记
const rejectPost = (post) => {
  currentPost.value = post
  rejectReason.value = ''
  showRejectModal.value = true
}

// 从预览拒绝
const rejectFromPreview = () => {
  showPreview.value = false
  showRejectModal.value = true
}

// 关闭拒绝弹窗
const closeRejectModal = () => {
  showRejectModal.value = false
  rejectReason.value = ''
  currentPost.value = null
}

// 确认拒绝
const confirmReject = async () => {
  if (!currentPost.value || !rejectReason.value.trim()) return
  
  try {
    // 调用API
    await postStore.auditPost?.(currentPost.value.id, { 
      status: 'rejected',
      reason: rejectReason.value 
    })
    
    ElMessage.success('已拒绝')
    closeRejectModal()
    fetchPosts()
  } catch (error) {
    console.error('操作失败:', error)
    ElMessage.error('操作失败')
  }
}

// 确认删除
const confirmDelete = (post) => {
  ElMessageBox.confirm(
    `确定要删除游记 "${post.title}" 吗？此操作不可恢复。`,
    '确认删除',
    { confirmButtonText: '删除', cancelButtonText: '取消', type: 'warning' }
  ).then(() => {
    deletePost(post.id)
  }).catch(() => {})
}

// 删除游记
const deletePost = async (id) => {
  try {
    await postStore.deletePost(id)
    ElMessage.success('删除成功')
    fetchPosts()
  } catch (error) {
    console.error('删除失败:', error)
    ElMessage.error('删除失败')
  }
}

// 切换页面
const changePage = (page) => {
  currentPage.value = page
  fetchPosts()
}

onMounted(() => {
  fetchPosts()
})
</script>

<style scoped>
.post-audit-container {
  padding: 30px;
  background: #f8f9fa;
  min-height: 100vh;
}

/* 页面标题 */
.page-header {
  margin-bottom: 30px;
}

.page-title {
  font-size: 32px;
  font-weight: 700;
  color: #2c1810;
  margin-bottom: 8px;
  position: relative;
  display: inline-block;
  letter-spacing: 2px;
}

.page-title::before {
  content: attr(data-text);
  position: absolute;
  left: 0;
  top: 0;
  -webkit-text-stroke: 2px #d35400;
  z-index: -1;
}

.page-subtitle {
  font-size: 14px;
  color: #8b6f47;
}

/* 统计卡片 */
.stats-cards {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 20px;
  margin-bottom: 30px;
}

.stat-card {
  display: flex;
  align-items: center;
  gap: 15px;
  padding: 20px;
  background: #fff;
  border: 2px solid #2c1810;
  border-radius: 12px;
  transition: all 0.3s ease;
}

.stat-card:hover {
  transform: translateY(-3px);
  box-shadow: 4px 4px 0 rgba(211, 84, 0, 0.15);
}

.stat-icon {
  width: 48px;
  height: 48px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 10px;
  font-size: 24px;
}

.stat-icon.pending {
  background: #fff3cd;
}

.stat-icon.approved {
  background: #d4edda;
}

.stat-icon.rejected {
  background: #f8d7da;
}

.stat-icon.total {
  background: #e67e22;
  color: #fff;
}

.stat-info {
  display: flex;
  flex-direction: column;
}

.stat-value {
  font-size: 28px;
  font-weight: 700;
  color: #2c1810;
  line-height: 1;
}

.stat-label {
  font-size: 13px;
  color: #8b6f47;
  margin-top: 4px;
}

/* 筛选栏 */
.filter-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 25px;
  flex-wrap: wrap;
  gap: 15px;
}

.filter-tabs {
  display: flex;
  gap: 10px;
}

.tab-btn {
  padding: 10px 24px;
  font-size: 14px;
  font-weight: 500;
  color: #666;
  background: #fff;
  border: 2px solid #ddd;
  border-radius: 25px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.tab-btn:hover {
  border-color: #e67e22;
  color: #e67e22;
}

.tab-btn.active {
  background: #e67e22;
  color: #fff;
  border-color: #e67e22;
}

.search-box {
  display: flex;
  gap: 10px;
}

.search-input {
  width: 250px;
  padding: 10px 16px;
  font-size: 14px;
  border: 2px solid #ddd;
  border-radius: 8px;
  outline: none;
  transition: border-color 0.3s ease;
}

.search-input:focus {
  border-color: #e67e22;
}

.search-btn {
  width: 42px;
  height: 42px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #e67e22;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  font-size: 16px;
  transition: background 0.3s ease;
}

.search-btn:hover {
  background: #d35400;
}

/* 游记列表 */
.posts-list {
  background: #fff;
  border: 2px solid #2c1810;
  border-radius: 12px;
  overflow: hidden;
}

.loading-state,
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 80px 0;
  color: #8b6f47;
}

.loading-spinner {
  width: 40px;
  height: 40px;
  border: 3px solid #e67e22;
  border-top-color: transparent;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
  margin-bottom: 15px;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.empty-icon {
  font-size: 48px;
  margin-bottom: 15px;
}

.empty-state h3 {
  font-size: 18px;
  font-weight: 600;
  color: #2c1810;
  margin-bottom: 8px;
}

/* 表格 */
.posts-table-wrapper {
  overflow-x: auto;
}

.posts-table {
  width: 100%;
  border-collapse: collapse;
}

.posts-table th,
.posts-table td {
  padding: 15px;
  text-align: left;
  border-bottom: 1px solid #eee;
}

.posts-table th {
  background: #f8f9fa;
  font-weight: 600;
  color: #2c1810;
  font-size: 14px;
}

.post-row:hover {
  background: #fef9f3;
}

.col-id {
  width: 60px;
  color: #999;
  font-size: 13px;
}

.col-cover {
  width: 100px;
}

.cover-thumb {
  width: 80px;
  height: 60px;
  object-fit: cover;
  border-radius: 6px;
  border: 2px solid #ddd;
  cursor: pointer;
  transition: all 0.3s ease;
}

.cover-thumb:hover {
  border-color: #e67e22;
  transform: scale(1.05);
}

.col-title {
  min-width: 200px;
}

.title-text {
  font-weight: 500;
  color: #2c1810;
  cursor: pointer;
  transition: color 0.2s ease;
}

.title-text:hover {
  color: #e67e22;
}

.col-author {
  min-width: 120px;
}

.author-info {
  display: flex;
  align-items: center;
  gap: 8px;
}

.author-avatar {
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #e67e22;
  color: #fff;
  border-radius: 50%;
  font-size: 14px;
  font-weight: 600;
}

.author-name {
  font-size: 14px;
  color: #666;
}

.col-category {
  width: 100px;
}

.category-tag {
  display: inline-block;
  padding: 4px 12px;
  background: #fef5ed;
  color: #e67e22;
  border: 1px solid #e67e22;
  border-radius: 15px;
  font-size: 12px;
}

.col-date {
  width: 150px;
  font-size: 13px;
  color: #666;
}

.col-status {
  width: 100px;
}

.status-badge {
  display: inline-block;
  padding: 5px 12px;
  border-radius: 15px;
  font-size: 12px;
  font-weight: 500;
}

.status-badge.status-published {
  background: #d4edda;
  color: #155724;
  border: 1px solid #155724;
}

.status-badge.status-pending {
  background: #fff3cd;
  color: #856404;
  border: 1px solid #856404;
}

.status-badge.status-rejected {
  background: #f8d7da;
  color: #721c24;
  border: 1px solid #721c24;
}

.col-actions {
  width: 150px;
}

.action-btns {
  display: flex;
  gap: 8px;
}

.action-btn {
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 2px solid;
  border-radius: 6px;
  cursor: pointer;
  font-size: 14px;
  transition: all 0.2s ease;
  background: #fff;
}

.action-btn.approve {
  border-color: #28a745;
  color: #28a745;
}

.action-btn.approve:hover {
  background: #28a745;
  color: #fff;
}

.action-btn.reject {
  border-color: #dc3545;
  color: #dc3545;
}

.action-btn.reject:hover {
  background: #dc3545;
  color: #fff;
}

.action-btn.view {
  border-color: #17a2b8;
  color: #17a2b8;
}

.action-btn.view:hover {
  background: #17a2b8;
  color: #fff;
}

.action-btn.delete {
  border-color: #6c757d;
  color: #6c757d;
}

.action-btn.delete:hover {
  background: #6c757d;
  color: #fff;
}

/* 分页 */
.pagination {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 15px;
  margin-top: 30px;
}

.page-btn {
  padding: 10px 20px;
  font-size: 14px;
  font-weight: 500;
  color: #2c1810;
  background: #fff;
  border: 2px solid #2c1810;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.page-btn:hover:not(:disabled) {
  background: #e67e22;
  color: #fff;
  border-color: #e67e22;
}

.page-btn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.page-numbers {
  display: flex;
  gap: 8px;
}

.page-number {
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  font-weight: 500;
  color: #666;
  background: #fff;
  border: 2px solid #ddd;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.page-number:hover {
  border-color: #e67e22;
  color: #e67e22;
}

.page-number.active {
  background: #e67e22;
  color: #fff;
  border-color: #e67e22;
}

/* 弹窗 */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.6);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  padding: 20px;
}

.preview-modal,
.reject-modal {
  background: #fff;
  border: 3px solid #2c1810;
  border-radius: 16px;
  width: 100%;
  max-width: 700px;
  max-height: 90vh;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px 25px;
  border-bottom: 2px solid #eee;
}

.modal-header h3 {
  font-size: 20px;
  font-weight: 600;
  color: #2c1810;
}

.close-btn {
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: none;
  border: 2px solid #ddd;
  border-radius: 8px;
  cursor: pointer;
  font-size: 18px;
  color: #666;
  transition: all 0.2s ease;
}

.close-btn:hover {
  border-color: #e67e22;
  color: #e67e22;
}

.modal-body {
  flex: 1;
  overflow-y: auto;
  padding: 25px;
}

.preview-cover {
  width: 100%;
  height: 250px;
  border-radius: 12px;
  overflow: hidden;
  margin-bottom: 20px;
}

.preview-cover img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.preview-title {
  font-size: 24px;
  font-weight: 700;
  color: #2c1810;
  margin-bottom: 15px;
}

.preview-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 20px;
  margin-bottom: 20px;
  padding-bottom: 20px;
  border-bottom: 1px dashed #ddd;
}

.meta-item {
  font-size: 14px;
  color: #666;
}

.meta-label {
  color: #999;
}

.preview-content {
  font-size: 15px;
  line-height: 1.8;
  color: #333;
}

.modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: 15px;
  padding: 20px 25px;
  border-top: 2px solid #eee;
}

.btn {
  padding: 12px 28px;
  font-size: 15px;
  font-weight: 600;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s ease;
  border: 2px solid;
}

.btn-approve {
  background: #28a745;
  color: #fff;
  border-color: #28a745;
}

.btn-approve:hover {
  background: #218838;
}

.btn-reject {
  background: #dc3545;
  color: #fff;
  border-color: #dc3545;
}

.btn-reject:hover {
  background: #c82333;
}

.btn-secondary {
  background: #fff;
  color: #666;
  border-color: #ddd;
}

.btn-secondary:hover {
  border-color: #999;
}

.btn-danger {
  background: #dc3545;
  color: #fff;
  border-color: #dc3545;
}

.btn-danger:hover:not(:disabled) {
  background: #c82333;
}

.btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

/* 拒绝原因弹窗 */
.hint-text {
  font-size: 14px;
  color: #666;
  margin-bottom: 15px;
}

.reason-options {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-bottom: 20px;
}

.reason-btn {
  padding: 8px 16px;
  font-size: 13px;
  color: #666;
  background: #f5f5f5;
  border: 2px solid #ddd;
  border-radius: 20px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.reason-btn:hover {
  border-color: #e67e22;
  color: #e67e22;
}

.reason-btn.active {
  background: #e67e22;
  color: #fff;
  border-color: #e67e22;
}

.reason-input {
  width: 100%;
  padding: 15px;
  font-size: 14px;
  border: 2px solid #ddd;
  border-radius: 10px;
  resize: vertical;
  font-family: inherit;
}

.reason-input:focus {
  outline: none;
  border-color: #e67e22;
}

/* 响应式 */
@media (max-width: 1024px) {
  .stats-cards {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 768px) {
  .post-audit-container {
    padding: 15px;
  }
  
  .page-title {
    font-size: 24px;
  }
  
  .filter-bar {
    flex-direction: column;
    align-items: stretch;
  }
  
  .filter-tabs {
    overflow-x: auto;
    padding-bottom: 5px;
  }
  
  .tab-btn {
    white-space: nowrap;
  }
  
  .search-box {
    width: 100%;
  }
  
  .search-input {
    flex: 1;
    width: auto;
  }
  
  .posts-table-wrapper {
    font-size: 13px;
  }
  
  .posts-table th,
  .posts-table td {
    padding: 10px;
  }
  
  .col-id,
  .col-category,
  .col-date {
    display: none;
  }
  
  .action-btns {
    flex-wrap: wrap;
  }
}
</style>
