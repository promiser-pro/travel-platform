<template>
  <div class="dashboard-container">
    <el-card class="box-card" style="margin-bottom: 20px;">
      <template #header>
        <div class="card-header">
          <span>系统统计</span>
          <el-button type="primary" @click="refreshStats">刷新数据</el-button>
        </div>
      </template>
      <div class="stats-container">
        <el-statistic v-for="stat in stats" :key="stat.label" class="stat-item">
          <template #title>{{ stat.label }}</template>
          <template #value>{{ stat.value }}</template>
          <template #suffix>{{ stat.suffix || '' }}</template>
        </el-statistic>
      </div>
    </el-card>
    <div class="charts-container">
      <el-card class="box-card" style="margin-right: 20px;">
        <template #header>
          <div class="card-header">
            <span>热门景点Top 10</span>
          </div>
        </template>
        <div ref="chartRef" style="height: 400px;"></div>
      </el-card>
      <el-card class="box-card">
        <template #header>
          <div class="card-header">
            <span>订单趋势</span>
          </div>
        </template>
        <div ref="trendChartRef" style="height: 400px;"></div>
      </el-card>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import * as echarts from 'echarts'
import apiConfigService from '../services/apiConfig.js'
import api from '../services/api.js'

const chartRef = ref(null)
const trendChartRef = ref(null)
const stats = ref([
  { label: '总用户数', value: 0, suffix: '人' },
  { label: '总订单数', value: 0, suffix: '笔' },
  { label: '总景点数', value: 0, suffix: '个' },
  { label: '今日订单', value: 0, suffix: '笔' }
])

const loadDashboardData = async () => {
  try {
    // 实时获取API基础URL，确保使用最新的端口配置
    const apiBaseUrl = await apiConfigService.getApiBaseUrlRealTime()
    console.log('使用的API基础URL:', apiBaseUrl)
    
    // 调用仪表板数据API
    const response = await api.stats.dashboard()
    if (response.success && response.data) {
      const data = response.data
      stats.value = [
        { label: '总用户数', value: data.totalUsers || 0, suffix: '人' },
        { label: '总订单数', value: data.totalOrders || 0, suffix: '笔' },
        { label: '总景点数', value: data.totalScenicSpots || 0, suffix: '个' },
        { label: '今日订单', value: data.todayOrders || 0, suffix: '笔' }
      ]
    }
  } catch (error) {
    console.error('加载仪表板数据失败:', error)
  }
}

const refreshStats = () => {
  loadDashboardData()
}

onMounted(() => {
  // 加载仪表板数据
  loadDashboardData()
  
  // 初始化热门景点图表
  const chart = echarts.init(chartRef.value)
  const option = {
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow'
      }
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: ['故宫博物院', '八达岭长城', '颐和园', '西湖', '黄山', '九寨沟', '三亚湾', '丽江古城', '秦始皇兵马俑', '张家界'],
      axisLabel: {
        rotate: 45
      }
    },
    yAxis: {
      type: 'value',
      name: '订单量'
    },
    series: [
      {
        name: '订单量',
        type: 'bar',
        data: [120, 100, 90, 80, 70, 60, 50, 40, 30, 20],
        itemStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: '#409EFF' },
            { offset: 1, color: '#69c0ff' }
          ])
        }
      }
    ]
  }
  chart.setOption(option)
  
  // 初始化订单趋势图表
  const trendChart = echarts.init(trendChartRef.value)
  const trendOption = {
    tooltip: {
      trigger: 'axis'
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月']
    },
    yAxis: {
      type: 'value',
      name: '订单量'
    },
    series: [
      {
        name: '订单量',
        type: 'line',
        stack: 'Total',
        data: [120, 132, 101, 134, 90, 230, 210, 250, 180, 200, 220, 240],
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: 'rgba(64, 158, 255, 0.5)' },
            { offset: 1, color: 'rgba(64, 158, 255, 0.1)' }
          ])
        },
        lineStyle: {
          color: '#409EFF'
        }
      }
    ]
  }
  trendChart.setOption(trendOption)
  
  // 响应式调整
  window.addEventListener('resize', () => {
    chart.resize()
    trendChart.resize()
  })
})
</script>

<style scoped>
.dashboard-container {
  width: 100%;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.stats-container {
  display: flex;
  justify-content: space-around;
  flex-wrap: wrap;
  gap: 20px;
}

.stat-item {
  margin: 10px;
  min-width: 200px;
  text-align: center;
  padding: 20px;
  background-color: #f9f9f9;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.charts-container {
  display: flex;
  gap: 20px;
  flex-wrap: wrap;
}

.charts-container .box-card {
  flex: 1;
  min-width: 400px;
}

.box-card {
  margin-bottom: 20px;
}

@media (max-width: 768px) {
  .charts-container {
    flex-direction: column;
  }
  
  .charts-container .box-card {
    min-width: 100%;
  }
  
  .stat-item {
    min-width: 150px;
    padding: 15px;
  }
}
</style>