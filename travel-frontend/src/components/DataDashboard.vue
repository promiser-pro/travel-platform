<template>
  <div class="data-dashboard">
    <!-- 仪表板头部 -->
    <div class="dashboard-header">
      <h2>{{ title }}</h2>
      <div class="header-actions">
        <el-date-picker
          v-model="dateRange"
          type="daterange"
          range-separator="至"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          @change="handleDateRangeChange"
          style="margin-right: 10px"
        />
        <el-button type="primary" @click="handleRefresh" :loading="loading">
          <el-icon><Refresh /></el-icon> 刷新数据
        </el-button>
        <el-dropdown @command="handleAutoRefresh">
          <el-button>
            自动刷新 <el-icon class="el-icon--right"><arrow-down /></el-icon>
          </el-button>
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item command="off">关闭</el-dropdown-item>
              <el-dropdown-item command="10">10秒</el-dropdown-item>
              <el-dropdown-item command="30">30秒</el-dropdown-item>
              <el-dropdown-item command="60">60秒</el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
      </div>
    </div>

    <!-- 错误提示 -->
    <el-alert
      v-if="error"
      :title="error"
      type="error"
      show-icon
      :closable="true"
      style="margin-bottom: 20px"
    />

    <!-- 统计卡片 -->
    <div v-if="stats && stats.length > 0" class="stats-cards">
      <div v-for="stat in stats" :key="stat.key" class="stat-card" :class="stat.type || 'default'">
        <div class="stat-icon">
          <el-icon :size="32">{{ getStatIcon(stat.key) }}</el-icon>
        </div>
        <div class="stat-content">
          <div class="stat-value">{{ stat.value }}</div>
          <div class="stat-label">{{ stat.label }}</div>
        </div>
        <div v-if="stat.trend" class="stat-trend" :class="stat.trend > 0 ? 'positive' : 'negative'">
          {{ stat.trend > 0 ? '↑' : '↓' }} {{ Math.abs(stat.trend) }}%
        </div>
      </div>
    </div>

    <!-- 图表区域 -->
    <div v-if="charts.length > 0" class="charts-grid">
      <div v-for="chart in charts" :key="chart.id" class="chart-item">
        <div class="chart-container">
          <div class="chart-header">
            <h3>{{ chart.title }}</h3>
            <div class="chart-actions">
              <el-dropdown @command="(cmd) => handleChartAction(chart.id, cmd)">
                <el-button size="small">
                  操作 <el-icon class="el-icon--right"><arrow-down /></el-icon>
                </el-button>
                <template #dropdown>
                  <el-dropdown-menu>
                    <el-dropdown-item command="refresh">刷新</el-dropdown-item>
                    <el-dropdown-item command="export">导出</el-dropdown-item>
                    <el-dropdown-item command="fullscreen">全屏</el-dropdown-item>
                  </el-dropdown-menu>
                </template>
              </el-dropdown>
            </div>
          </div>
          <div class="chart-content">
            <div v-if="chart.type === 'line'" class="chart-wrapper">
              <div ref="chartRefs" :data-chart-id="chart.id" class="chart"></div>
            </div>
            <div v-else-if="chart.type === 'bar'" class="chart-wrapper">
              <div ref="chartRefs" :data-chart-id="chart.id" class="chart"></div>
            </div>
            <div v-else-if="chart.type === 'pie'" class="chart-wrapper">
              <div ref="chartRefs" :data-chart-id="chart.id" class="chart"></div>
            </div>
            <div v-else class="chart-placeholder">
              <p>图表功能暂不可用</p>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 数据表格 -->
    <div v-if="tableConfig" class="table-section">
      <div class="table-header">
        <h3>{{ tableConfig.title }}</h3>
        <div class="table-actions">
          <el-input
            v-model="searchKeyword"
            placeholder="搜索"
            prefix-icon="el-icon-search"
            style="width: 200px; margin-right: 10px"
            @keyup.enter="handleTableSearch"
          />
          <el-button type="primary" size="small" @click="handleTableSearch">
            <el-icon><Search /></el-icon> 搜索
          </el-button>
          <el-button type="success" size="small" @click="handleExportTable">
            <el-icon><Download /></el-icon> 导出
          </el-button>
        </div>
      </div>
      <el-table
        :data="tableConfig.data"
        style="width: 100%"
        :height="tableConfig.height"
        :loading="loading"
        border
        stripe
        @sort-change="handleTableSort"
        @selection-change="handleTableSelectionChange"
      >
        <el-table-column
          v-if="tableConfig.showSelection"
          type="selection"
          width="55"
        />
        <el-table-column
          v-for="column in tableConfig.columns"
          :key="column.prop"
          :prop="column.prop"
          :label="column.label"
          :width="column.width"
          :sortable="column.sortable"
        >
          <template #default="{ row }">
            <slot :name="column.prop" :row="row">
              <span v-if="column.type === 'status'" :class="'status-badge status-' + row[column.prop]">
                {{ getStatusText(row[column.prop]) }}
              </span>
              <span v-else-if="column.type === 'price'">
                ¥{{ row[column.prop] }}
              </span>
              <span v-else-if="column.type === 'date'">
                {{ formatDate(row[column.prop]) }}
              </span>
              <span v-else>{{ row[column.prop] }}</span>
            </slot>
          </template>
        </el-table-column>
        <el-table-column
          v-if="tableConfig.showActions"
          label="操作"
          width="150"
        >
          <template #default="{ row }">
            <slot name="actions" :row="row">
              <el-button type="primary" size="small" @click="handleViewDetail(row)" style="margin-right: 5px">
                查看
              </el-button>
              <el-button type="warning" size="small" @click="handleEdit(row)" style="margin-right: 5px">
                编辑
              </el-button>
              <el-button type="danger" size="small" @click="handleDelete(row)">
                删除
              </el-button>
            </slot>
          </template>
        </el-table-column>
      </el-table>
      
      <!-- 分页 -->
      <div class="pagination">
        <el-pagination
          v-model:current-page="currentPage"
          v-model:page-size="pageSize"
          :page-sizes="[10, 20, 50, 100]"
          layout="total, sizes, prev, pager, next, jumper"
          :total="tableConfig.total"
          @size-change="handleTableSizeChange"
          @current-change="handleTablePageChange"
        />
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, watch, nextTick, onUpdated } from 'vue'
import { Refresh, ArrowDown, Search, Download, Warning, Check, InformationFilled, Delete, Edit, View } from '@element-plus/icons-vue'
import * as echarts from 'echarts'

const props = defineProps({
  title: {
    type: String,
    default: '数据仪表板'
  },
  stats: {
    type: Array,
    default: () => []
  },
  charts: {
    type: Array,
    default: () => []
  },
  tableConfig: {
    type: Object,
    default: () => ({})
  },
  loading: {
    type: Boolean,
    default: false
  },
  error: {
    type: String,
    default: ''
  }
})

const emit = defineEmits([
  'refresh',
  'date-range-change',
  'table-search',
  'table-sort',
  'table-page-change',
  'table-size-change',
  'table-selection-change',
  'view-detail',
  'edit',
  'delete',
  'chart-action'
])

const autoRefreshInterval = ref(null)
const autoRefreshTime = ref('off')
const currentPage = ref(1)
const pageSize = ref(10)
const dateRange = ref([])
const searchKeyword = ref('')
const chartRefs = ref([])
const chartInstances = ref({})

// 处理刷新
const handleRefresh = () => {
  emit('refresh')
  // 刷新图表
  nextTick(() => {
    initCharts()
  })
}

// 处理日期范围变化
const handleDateRangeChange = (range) => {
  emit('date-range-change', range)
  // 日期变化时刷新图表
  nextTick(() => {
    initCharts()
  })
}

// 处理表格搜索
const handleTableSearch = () => {
  emit('table-search', searchKeyword.value)
}

// 处理表格排序
const handleTableSort = (sort) => {
  emit('table-sort', sort)
}

// 处理表格页码变化
const handleTablePageChange = (page) => {
  emit('table-page-change', page)
}

// 处理表格页大小变化
const handleTableSizeChange = (size) => {
  emit('table-size-change', size)
}

// 处理表格选择变化
const handleTableSelectionChange = (rows) => {
  emit('table-selection-change', rows)
}

// 处理自动刷新
const handleAutoRefresh = (command) => {
  autoRefreshTime.value = command
  
  // 清除之前的定时器
  if (autoRefreshInterval.value) {
    clearInterval(autoRefreshInterval.value)
    autoRefreshInterval.value = null
  }
  
  // 设置新的定时器
  if (command !== 'off') {
    const interval = parseInt(command) * 1000
    autoRefreshInterval.value = setInterval(() => {
      emit('refresh')
      // 刷新图表
      nextTick(() => {
        initCharts()
      })
    }, interval)
  }
}

// 处理图表操作
const handleChartAction = (chartId, action) => {
  emit('chart-action', { chartId, action })
  
  // 处理图表操作
  if (action === 'refresh') {
    initCharts()
  } else if (action === 'export') {
    exportChart(chartId)
  } else if (action === 'fullscreen') {
    toggleFullscreen(chartId)
  }
}

// 处理查看详情
const handleViewDetail = (row) => {
  emit('view-detail', row)
}

// 处理编辑
const handleEdit = (row) => {
  emit('edit', row)
}

// 处理删除
const handleDelete = (row) => {
  emit('delete', row)
}

// 处理导出表格
const handleExportTable = () => {
  // 实现导出逻辑
  console.log('导出表格')
}

// 导出图表
const exportChart = (chartId) => {
  const chart = chartInstances.value[chartId]
  if (chart) {
    const url = chart.getDataURL({ type: 'png', pixelRatio: 2 })
    const link = document.createElement('a')
    link.href = url
    link.download = `${chartId}.png`
    link.click()
  }
}

// 切换全屏
const toggleFullscreen = (chartId) => {
  const chart = chartInstances.value[chartId]
  if (chart) {
    chart.dispatchAction({ type: 'takeGlobalCursor', key: 'dataZoomSelect' })
  }
}

// 获取统计图标
const getStatIcon = (key) => {
  const iconMap = {
    totalUsers: 'User',
    totalOrders: 'ShoppingCart',
    totalRevenue: 'Money',
    totalVisits: 'View'
  }
  return iconMap[key] || 'InformationFilled'
}

// 获取状态文本
const getStatusText = (status) => {
  const statusMap = {
    active: '活跃',
    inactive: '非活跃',
    sold_out: '售罄',
    pending: '待处理',
    completed: '已完成',
    cancelled: '已取消'
  }
  return statusMap[status] || status
}

// 格式化日期
const formatDate = (date) => {
  if (!date) return ''
  const d = new Date(date)
  return d.toLocaleDateString()
}

// 初始化图表
const initCharts = () => {
  // 清除之前的图表实例
  Object.values(chartInstances.value).forEach(chart => {
    chart.dispose()
  })
  chartInstances.value = {}
  
  // 初始化新的图表
  if (props.charts && props.charts.length > 0) {
    nextTick(() => {
      const chartElements = document.querySelectorAll('.chart')
      chartElements.forEach(element => {
        const chartId = element.getAttribute('data-chart-id')
        if (chartId) {
          const chart = echarts.init(element)
          chartInstances.value[chartId] = chart
          
          // 根据图表类型设置配置
          const chartConfig = props.charts.find(c => c.id === chartId)
          if (chartConfig) {
            const option = getChartOption(chartConfig)
            chart.setOption(option)
          }
        }
      })
    })
  }
}

// 获取图表配置
const getChartOption = (chartConfig) => {
  const { type, title, data } = chartConfig
  
  switch (type) {
    case 'line':
      return {
        title: {
          text: title,
          left: 'center'
        },
        tooltip: {
          trigger: 'axis'
        },
        legend: {
          data: data.series?.map(item => item.name) || [],
          bottom: 10
        },
        grid: {
          left: '3%',
          right: '4%',
          bottom: '15%',
          top: '15%',
          containLabel: true
        },
        xAxis: {
          type: 'category',
          boundaryGap: false,
          data: data.xAxis || []
        },
        yAxis: {
          type: 'value'
        },
        series: data.series || []
      }
    case 'bar':
      return {
        title: {
          text: title,
          left: 'center'
        },
        tooltip: {
          trigger: 'axis',
          axisPointer: {
            type: 'shadow'
          }
        },
        legend: {
          data: data.series?.map(item => item.name) || [],
          bottom: 10
        },
        grid: {
          left: '3%',
          right: '4%',
          bottom: '15%',
          top: '15%',
          containLabel: true
        },
        xAxis: {
          type: 'category',
          data: data.xAxis || []
        },
        yAxis: {
          type: 'value'
        },
        series: data.series || []
      }
    case 'pie':
      return {
        title: {
          text: title,
          left: 'center'
        },
        tooltip: {
          trigger: 'item',
          formatter: '{a} <br/>{b}: {c} ({d}%)'
        },
        legend: {
          orient: 'vertical',
          left: 'left',
          data: data.series?.[0]?.data?.map(item => item.name) || []
        },
        series: data.series || []
      }
    default:
      return {}
  }
}

// 监听窗口大小变化
const handleResize = () => {
  Object.values(chartInstances.value).forEach(chart => {
    chart.resize()
  })
}

// 生命周期
onMounted(() => {
  // 初始化自动刷新
  if (autoRefreshTime.value !== 'off') {
    handleAutoRefresh(autoRefreshTime.value)
  }
  
  // 初始化图表
  nextTick(() => {
    initCharts()
  })
  
  // 监听窗口大小变化
  window.addEventListener('resize', handleResize)
})

onUpdated(() => {
  // 组件更新时重新初始化图表
  nextTick(() => {
    initCharts()
  })
})

onUnmounted(() => {
  // 清除定时器
  if (autoRefreshInterval.value) {
    clearInterval(autoRefreshInterval.value)
  }
  
  // 清除图表实例
  Object.values(chartInstances.value).forEach(chart => {
    chart.dispose()
  })
  
  // 移除事件监听器
  window.removeEventListener('resize', handleResize)
})
</script>

<style scoped>
.data-dashboard {
  background: #f5f7fa;
  padding: 20px;
  min-height: 100vh;
}

.dashboard-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 30px;
  background: #fff;
  padding: 20px;
  border-radius: 8px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
}

.dashboard-header h2 {
  font-size: 24px;
  font-weight: 600;
  color: #303133;
  margin: 0;
}

.header-actions {
  display: flex;
  gap: 10px;
  align-items: center;
}

.stats-cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 20px;
  margin-bottom: 30px;
}

.stat-card {
  background: #fff;
  padding: 20px;
  border-radius: 8px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
  display: flex;
  align-items: center;
  gap: 20px;
  transition: transform 0.3s ease, box-shadow 0.3s ease;
  position: relative;
  overflow: hidden;
}

.stat-card::before {
  content: '';
  position: absolute;
  left: 0;
  top: 0;
  bottom: 0;
  width: 4px;
  background: #409eff;
}

.stat-card.default::before {
  background: #409eff;
}

.stat-card.success::before {
  background: #67c23a;
}

.stat-card.warning::before {
  background: #e6a23c;
}

.stat-card.danger::before {
  background: #f56c6c;
}

.stat-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 5px 20px 0 rgba(0, 0, 0, 0.15);
}

.stat-icon {
  color: #409eff;
  flex-shrink: 0;
}

.stat-card.success .stat-icon {
  color: #67c23a;
}

.stat-card.warning .stat-icon {
  color: #e6a23c;
}

.stat-card.danger .stat-icon {
  color: #f56c6c;
}

.stat-content {
  flex: 1;
}

.stat-value {
  font-size: 32px;
  font-weight: 700;
  color: #303133;
  margin-bottom: 5px;
}

.stat-label {
  font-size: 14px;
  color: #606266;
  margin-bottom: 10px;
}

.stat-trend {
  font-size: 12px;
  font-weight: 500;
  flex-shrink: 0;
}

.stat-trend.positive {
  color: #67c23a;
}

.stat-trend.negative {
  color: #f56c6c;
}

.charts-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(500px, 1fr));
  gap: 20px;
  margin-bottom: 30px;
}

.table-section {
  background: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
  padding: 20px;
}

.table-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.table-header h3 {
  font-size: 18px;
  font-weight: 600;
  color: #303133;
  margin: 0;
}

.table-actions {
  display: flex;
  gap: 10px;
  align-items: center;
}

.chart-container {
  background: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
  padding: 20px;
  height: 100%;
}

.chart-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.chart-header h3 {
  font-size: 16px;
  font-weight: 600;
  color: #303133;
  margin: 0;
}

.chart-actions {
  display: flex;
  gap: 5px;
}

.chart-content {
  height: 300px;
}

.chart-wrapper {
  height: 100%;
}

.chart {
  width: 100%;
  height: 100%;
}

.chart-placeholder {
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f5f7fa;
  border-radius: 4px;
}

.chart-placeholder p {
  color: #909399;
  font-size: 14px;
}

.pagination {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}

.status-badge {
  padding: 2px 8px;
  border-radius: 10px;
  font-size: 12px;
  font-weight: 500;
}

.status-active {
  background: #ecf5ff;
  color: #409eff;
}

.status-inactive {
  background: #f5f7fa;
  color: #909399;
}

.status-sold_out {
  background: #fef0f0;
  color: #f56c6c;
}

.status-pending {
  background: #fdf6ec;
  color: #e6a23c;
}

.status-completed {
  background: #f0f9eb;
  color: #67c23a;
}

.status-cancelled {
  background: #f5f7fa;
  color: #909399;
}

@media (max-width: 768px) {
  .dashboard-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 10px;
  }
  
  .header-actions {
    width: 100%;
    flex-direction: column;
    align-items: flex-start;
    gap: 10px;
  }
  
  .stats-cards {
    grid-template-columns: 1fr;
  }
  
  .charts-grid {
    grid-template-columns: 1fr;
  }
  
  .table-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 10px;
  }
  
  .table-actions {
    width: 100%;
    flex-direction: column;
    align-items: flex-start;
    gap: 10px;
  }
  
  .table-actions .el-input {
    width: 100%;
  }
}
</style>