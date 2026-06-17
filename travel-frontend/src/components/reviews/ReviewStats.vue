<template>
  <div class="review-stats">
    <h3 class="stats-title">评论数据统计与分析</h3>
    <div class="stats-cards">
      <el-card v-for="stat in stats" :key="stat.label" class="stat-card">
        <template #header>
          <div class="card-header">
            <span>{{ stat.label }}</span>
            <el-icon :size="20">{{ stat.icon }}</el-icon>
          </div>
        </template>
        <div class="card-content">
          <span class="stat-value">{{ stat.value }}</span>
          <span class="stat-desc">{{ stat.description }}</span>
        </div>
      </el-card>
    </div>
    <div class="stats-charts">
      <el-card class="chart-card">
        <template #header>
          <div class="card-header">
            <span>评论趋势</span>
            <el-select v-model="trendDays" size="small" @change="loadTrends">
              <el-option label="7天" :value="7" />
              <el-option label="30天" :value="30" />
              <el-option label="90天" :value="90" />
            </el-select>
          </div>
        </template>
        <div class="chart-container">
          <div v-if="loading" class="loading">
            <el-skeleton :rows="4" animated />
          </div>
          <div v-else-if="error" class="error">
            <el-alert
              :title="error"
              type="error"
              show-icon
              :closable="false"
            />
          </div>
          <div v-else>
            <el-chart>
              <el-line
                :data="trendData"
                x-field="date"
                y-field="count"
                :smooth="true"
              >
                <el-tooltip :show-content="true" :trigger="'axis'" />
              </el-line>
            </el-chart>
          </div>
        </div>
      </el-card>
      <el-card class="chart-card">
        <template #header>
          <div class="card-header">
            <span>评论情感分析</span>
          </div>
        </template>
        <div class="chart-container">
          <div v-if="loading" class="loading">
            <el-skeleton :rows="4" animated />
          </div>
          <div v-else-if="error" class="error">
            <el-alert
              :title="error"
              type="error"
              show-icon
              :closable="false"
            />
          </div>
          <div v-else>
            <el-chart>
              <el-pie
                :data="sentimentData"
                angle-field="value"
                color-field="name"
                :radius="0.7"
              >
                <el-tooltip :show-content="true" :trigger="'item'" />
              </el-pie>
            </el-chart>
          </div>
        </div>
      </el-card>
    </div>
    <div class="top-reviews">
      <el-card class="reviews-card">
        <template #header>
          <div class="card-header">
            <span>热门评论</span>
          </div>
        </template>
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
        </div>
        <div v-else-if="topReviews.length === 0" class="no-reviews">
          <el-empty description="暂无热门评论" />
        </div>
        <div v-else class="reviews-list">
          <el-table :data="topReviews" style="width: 100%">
            <el-table-column prop="rank" label="排名" width="80" />
            <el-table-column prop="username" label="用户名" width="120" />
            <el-table-column prop="content" label="评论内容">
              <template #default="{ row }">
                <div class="review-content">{{ row.content }}</div>
              </template>
            </el-table-column>
            <el-table-column prop="likeCount" label="点赞数" width="80" />
            <el-table-column prop="createdAt" label="创建时间" width="180">
              <template #default="{ row }">
                {{ formatDate(row.createdAt) }}
              </template>
            </el-table-column>
          </el-table>
        </div>
      </el-card>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { ElMessage } from 'element-plus'
import { Message, Star, TrendingUp, Smile } from '@element-plus/icons-vue'
import reviewStatsService from '../../services/reviewStatsService'

const stats = ref([
  {
    label: '总评论数',
    value: 0,
    description: '所有评论数量',
    icon: Message
  },
  {
    label: '待审核',
    value: 0,
    description: '等待审核的评论',
    icon: Star
  },
  {
    label: '已通过',
    value: 0,
    description: '审核通过的评论',
    icon: Smile
  },
  {
    label: '总点赞数',
    value: 0,
    description: '所有评论的点赞数',
    icon: TrendingUp
  }
])

const trendData = ref([])
const sentimentData = ref([])
const topReviews = ref([])
const loading = ref(false)
const error = ref('')
const trendDays = ref(30)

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

const loadStatistics = async () => {
  loading.value = true
  error.value = ''
  
  try {
    const result = await reviewStatsService.getReviewStatistics()
    
    if (result.success) {
      const data = result.data
      stats.value = [
        {
          label: '总评论数',
          value: data.totalCount || 0,
          description: '所有评论数量',
          icon: Message
        },
        {
          label: '待审核',
          value: data.pendingCount || 0,
          description: '等待审核的评论',
          icon: Star
        },
        {
          label: '已通过',
          value: data.approvedCount || 0,
          description: '审核通过的评论',
          icon: Smile
        },
        {
          label: '总点赞数',
          value: data.totalLikes || 0,
          description: '所有评论的点赞数',
          icon: TrendingUp
        }
      ]
    } else {
      error.value = result.message || '获取统计数据失败'
    }
  } catch (err) {
    error.value = '获取统计数据失败，请稍后重试'
    console.error('获取统计数据失败:', err)
  } finally {
    loading.value = false
  }
}

const loadTrends = async () => {
  loading.value = true
  error.value = ''
  
  try {
    const result = await reviewStatsService.getReviewTrends(trendDays.value)
    
    if (result.success) {
      trendData.value = result.data || []
    } else {
      error.value = result.message || '获取趋势数据失败'
    }
  } catch (err) {
    error.value = '获取趋势数据失败，请稍后重试'
    console.error('获取趋势数据失败:', err)
  } finally {
    loading.value = false
  }
}

const loadSentiment = async () => {
  loading.value = true
  error.value = ''
  
  try {
    const result = await reviewStatsService.getReviewSentimentAnalysis()
    
    if (result.success) {
      sentimentData.value = result.data || []
    } else {
      error.value = result.message || '获取情感分析数据失败'
    }
  } catch (err) {
    error.value = '获取情感分析数据失败，请稍后重试'
    console.error('获取情感分析数据失败:', err)
  } finally {
    loading.value = false
  }
}

const loadTopReviews = async () => {
  loading.value = true
  error.value = ''
  
  try {
    const result = await reviewStatsService.getTopLikedReviews(10)
    
    if (result.success) {
      topReviews.value = (result.data || []).map((review, index) => ({
        ...review,
        rank: index + 1
      }))
    } else {
      error.value = result.message || '获取热门评论失败'
    }
  } catch (err) {
    error.value = '获取热门评论失败，请稍后重试'
    console.error('获取热门评论失败:', err)
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  loadStatistics()
  loadTrends()
  loadSentiment()
  loadTopReviews()
})
</script>

<style scoped>
.review-stats {
  margin: 20px 0;
}

.stats-title {
  font-size: 18px;
  font-weight: bold;
  margin-bottom: 15px;
  color: #333;
}

.stats-cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 15px;
  margin-bottom: 20px;
}

.stat-card {
  border-radius: 8px;
  overflow: hidden;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.card-content {
  padding: 20px 0;
  text-align: center;
}

.stat-value {
  display: block;
  font-size: 24px;
  font-weight: bold;
  color: #333;
  margin-bottom: 5px;
}

.stat-desc {
  display: block;
  font-size: 14px;
  color: #666;
}

.stats-charts {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
  gap: 20px;
  margin-bottom: 20px;
}

.chart-card {
  border-radius: 8px;
  overflow: hidden;
}

.chart-container {
  height: 300px;
  position: relative;
}

.loading,
.error {
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.no-reviews {
  padding: 40px 0;
}

.top-reviews {
  margin-top: 20px;
}

.reviews-card {
  border-radius: 8px;
  overflow: hidden;
}

.reviews-list {
  margin-top: 10px;
}

.review-content {
  max-width: 400px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

@media (max-width: 768px) {
  .stats-charts {
    grid-template-columns: 1fr;
  }
  
  .chart-container {
    height: 250px;
  }
}
</style>