<template>
  <div class="admin-dashboard">
    <!-- 导航栏 -->
    <nav class="navbar">
      <div class="container">
        <div class="logo">
          <router-link to="/">旅游景点预订平台</router-link>
        </div>
        <div class="nav-links">
          <router-link to="/" class="nav-link">首页</router-link>
          <router-link to="/scenic-spot/list" class="nav-link">景点列表</router-link>
          <div v-if="isLoggedIn">
            <router-link to="/admin/dashboard" class="nav-link active">数据仪表板</router-link>
            <router-link to="/admin/scenic-spot" class="nav-link">景点管理</router-link>
            <router-link to="/order/list" class="nav-link">我的订单</router-link>
            <router-link to="/user/profile" class="nav-link">个人中心</router-link>
            <button @click="logout" class="logout-btn">退出登录</button>
          </div>
          <div v-else>
            <router-link to="/login" class="nav-link">登录</router-link>
            <router-link to="/register" class="nav-link">注册</router-link>
          </div>
        </div>
      </div>
    </nav>

    <!-- 仪表板内容 -->
    <div class="container">
      <DataDashboard
        title="旅游管理数据仪表板"
        :stats="stats"
        :charts="charts"
        :table-config="tableConfig"
        :loading="loading"
        :error="error"
        @refresh="loadDashboardData"
        @date-range-change="handleDateRangeChange"
        @table-search="handleTableSearch"
        @table-sort="handleTableSort"
        @table-page-change="handleTablePageChange"
        @table-size-change="handleTableSizeChange"
        @table-selection-change="handleTableSelectionChange"
      >
        <template #price="{ row }">
          ¥{{ row.price }}
        </template>
        <template #actions="{ row }">
          <el-button type="primary" size="small" @click="viewSpotDetail(row)" style="margin-right: 8px;">
            查看
          </el-button>
        </template>
      </DataDashboard>
    </div>

    <!-- 底部 -->
    <footer class="footer">
      <div class="container">
        <div class="footer-content">
          <div class="footer-section">
            <h4>关于我们</h4>
            <p>旅游景点预订平台，为您提供优质的旅游服务</p>
          </div>
          <div class="footer-section">
            <h4>联系方式</h4>
            <p>电话: 400-123-4567</p>
            <p>邮箱: service@travel.com</p>
          </div>
          <div class="footer-section">
            <h4>快速链接</h4>
            <ul>
              <li><router-link to="/scenic-spot/list">景点列表</router-link></li>
              <li><router-link to="/login">登录</router-link></li>
              <li><router-link to="/register">注册</router-link></li>
            </ul>
          </div>
        </div>
        <div class="footer-bottom">
          <p>&copy; 2023 旅游景点预订平台. 保留所有权利.</p>
        </div>
      </div>
    </footer>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import axios from 'axios'
import DataDashboard from '../components/DataDashboard.vue'
import apiConfigService from '../services/apiConfig.js'

const router = useRouter()
const loading = ref(false)
const error = ref('')

// 统计数据
const stats = ref([
  {
    key: 'totalSpots',
    value: 0,
    label: '总景点数',
    trend: 5.2
  },
  {
    key: 'totalOrders',
    value: 0,
    label: '总订单数',
    trend: 12.8
  },
  {
    key: 'totalUsers',
    value: 0,
    label: '总用户数',
    trend: 8.5
  },
  {
    key: 'totalRevenue',
    value: 0,
    label: '总收入',
    trend: 15.3
  }
])

// 图表数据
const charts = ref([
  {
    id: 1,
    title: '景点类型分布',
    type: 'pie',
    height: '400px',
    showTimeRange: false,
    data: {
      data: []
    }
  },
  {
    id: 2,
    title: '月度订单趋势',
    type: 'line',
    height: '400px',
    showTimeRange: true,
    data: {
      xAxis: [],
      series: []
    }
  },
  {
    id: 3,
    title: '地区景点分布',
    type: 'bar',
    height: '400px',
    showTimeRange: false,
    data: {
      xAxis: [],
      series: []
    }
  }
])

// 表格配置
const tableConfig = ref({
  title: '热门景点',
  data: [],
  columns: [
    {
      prop: 'id',
      label: 'ID',
      width: '80px',
      sortable: true
    },
    {
      prop: 'name',
      label: '景点名称',
      width: '200px',
      sortable: true
    },
    {
      prop: 'region',
      label: '地区',
      width: '120px',
      sortable: true
    },
    {
      prop: 'type',
      label: '类型',
      width: '120px',
      sortable: true
    },
    {
      prop: 'price',
      label: '价格',
      width: '100px',
      sortable: true
    },
    {
      prop: 'rating',
      label: '评分',
      width: '100px',
      sortable: true
    },
    {
      prop: 'viewCount',
      label: '浏览次数',
      width: '120px',
      sortable: true
    }
  ],
  total: 0,
  showSearch: true,
  showAdvancedFilter: false,
  showSelection: false,
  showActions: true,
  showExpand: false,
  height: '500px',
  defaultSort: { prop: 'viewCount', order: 'descending' }
})

const isLoggedIn = computed(() => {
  return localStorage.getItem('token') !== null
})

const logout = () => {
  localStorage.removeItem('token')
  localStorage.removeItem('user')
  router.push('/login')
}

const loadDashboardData = async () => {
  loading.value = true
  error.value = ''
  
  try {
    // 获取API基础URL
    const apiBaseUrl = await apiConfigService.getApiBaseUrlRealTime()
    console.log('使用的API基础URL:', apiBaseUrl)
    
    // 加载统计数据
    const statsResponse = await axios.get(`${apiBaseUrl}/admin/stats`)
    if (statsResponse.data) {
      stats.value = [
        {
          key: 'totalSpots',
          value: statsResponse.data.totalSpots || 0,
          label: '总景点数',
          trend: 5.2
        },
        {
          key: 'totalOrders',
          value: statsResponse.data.totalOrders || 0,
          label: '总订单数',
          trend: 12.8
        },
        {
          key: 'totalUsers',
          value: statsResponse.data.totalUsers || 0,
          label: '总用户数',
          trend: 8.5
        },
        {
          key: 'totalRevenue',
          value: statsResponse.data.totalRevenue || 0,
          label: '总收入',
          trend: 15.3
        }
      ]
    }
    
    // 加载图表数据
    const chartResponse = await axios.get(`${apiBaseUrl}/admin/chart-data`)
    if (chartResponse.data) {
      // 景点类型分布
      charts.value[0].data.data = chartResponse.data.spotTypeDistribution || [
        { name: '自然风光', value: 35 },
        { name: '文化古迹', value: 25 },
        { name: '主题公园', value: 15 },
        { name: '园林', value: 10 },
        { name: '动物园', value: 10 },
        { name: '现代建筑', value: 5 }
      ]
      
      // 月度订单趋势
      charts.value[1].data.xAxis = chartResponse.data.monthlyOrders?.xAxis || ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月']
      charts.value[1].data.series = chartResponse.data.monthlyOrders?.series || [{
        name: '订单数',
        type: 'line',
        data: [120, 132, 101, 134, 90, 230, 210, 250, 180, 220, 240, 280]
      }]
      
      // 地区景点分布
      charts.value[2].data.xAxis = chartResponse.data.regionDistribution?.xAxis || ['北京', '上海', '安徽', '浙江', '陕西', '海南', '四川', '江苏']
      charts.value[2].data.series = chartResponse.data.regionDistribution?.series || [{
        name: '景点数',
        type: 'bar',
        data: [15, 12, 8, 10, 6, 4, 9, 11]
      }]
    }
    
    // 加载热门景点数据
    const hotSpotsResponse = await axios.get(`${apiBaseUrl}/admin/hot-spots`)
    if (hotSpotsResponse.data) {
      tableConfig.value.data = hotSpotsResponse.data
      tableConfig.value.total = hotSpotsResponse.data.length
    }
  } catch (error) {
    console.error('加载仪表板数据失败:', error)
    error.value = '加载仪表板数据失败，请稍后重试'
    
    // 使用模拟数据
    loadMockData()
  } finally {
    loading.value = false
  }
}

const loadMockData = () => {
  // 模拟统计数据
  stats.value = [
    { key: 'totalSpots', value: 128, label: '总景点数', trend: 5.2 },
    { key: 'totalOrders', value: 3568, label: '总订单数', trend: 12.8 },
    { key: 'totalUsers', value: 2453, label: '总用户数', trend: 8.5 },
    { key: 'totalRevenue', value: 1285000, label: '总收入', trend: 15.3 }
  ]
  
  // 模拟图表数据
  charts.value[0].data.data = [
    { name: '自然风光', value: 45 },
    { name: '文化古迹', value: 30 },
    { name: '主题公园', value: 10 },
    { name: '园林', value: 8 },
    { name: '动物园', value: 4 },
    { name: '现代建筑', value: 3 }
  ]
  
  charts.value[1].data.xAxis = ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月']
  charts.value[1].data.series = [{
    name: '订单数',
    type: 'line',
    data: [120, 132, 101, 134, 90, 230, 210, 250, 180, 220, 240, 280]
  }]
  
  charts.value[2].data.xAxis = ['北京', '上海', '安徽', '浙江', '陕西', '海南', '四川', '江苏']
  charts.value[2].data.series = [{
    name: '景点数',
    type: 'bar',
    data: [25, 20, 15, 18, 12, 8, 16, 19]
  }]
  
  // 模拟热门景点数据
  tableConfig.value.data = [
    { id: 1, name: '故宫博物院', region: '北京', type: '文化古迹', price: 60, rating: 4.8, viewCount: 12500 },
    { id: 2, name: '黄山风景区', region: '安徽', type: '自然风光', price: 230, rating: 4.9, viewCount: 10800 },
    { id: 3, name: '西湖', region: '浙江', type: '自然风光', price: 0, rating: 4.7, viewCount: 9500 },
    { id: 4, name: '兵马俑', region: '陕西', type: '文化古迹', price: 120, rating: 4.8, viewCount: 8900 },
    { id: 5, name: '三亚亚龙湾', region: '海南', type: '自然风光', price: 0, rating: 4.6, viewCount: 7800 },
    { id: 6, name: '九寨沟', region: '四川', type: '自然风光', price: 220, rating: 4.9, viewCount: 7500 },
    { id: 7, name: '外滩', region: '上海', type: '现代建筑', price: 0, rating: 4.5, viewCount: 7200 },
    { id: 8, name: '苏州园林', region: '江苏', type: '园林', price: 80, rating: 4.7, viewCount: 6800 }
  ]
  tableConfig.value.total = 8
}

const handleDateRangeChange = (range) => {
  console.log('日期范围变化:', range)
  // 这里可以根据日期范围重新加载数据
  loadDashboardData()
}

const handleTableSearch = (keyword) => {
  console.log('表格搜索:', keyword)
  // 这里可以根据关键词搜索数据
}

const handleTableSort = (sort) => {
  console.log('表格排序:', sort)
  // 这里可以根据排序条件重新加载数据
}

const handleTablePageChange = (page) => {
  console.log('表格页码变化:', page)
  // 这里可以根据页码重新加载数据
}

const handleTableSizeChange = (size) => {
  console.log('表格页大小变化:', size)
  // 这里可以根据页大小重新加载数据
}

const handleTableSelectionChange = (rows) => {
  console.log('表格选择变化:', rows)
}

const viewSpotDetail = (row) => {
  router.push(`/scenic-spot/detail/${row.id}`)
}

onMounted(() => {
  loadDashboardData()
})
</script>

<style scoped>
.admin-dashboard {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  background-color: #f8f9fa;
}

/* 导航栏样式 */
.navbar {
  background-color: white;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  position: sticky;
  top: 0;
  z-index: 100;
  transition: all 0.3s ease;
}

.container {
  max-width: 1400px;
  margin: 0 auto;
  padding: 0 20px;
}

.logo {
  font-size: 24px;
  font-weight: bold;
  padding: 20px 0;
  text-align: center;
}

.logo a {
  text-decoration: none;
  color: #4CAF50;
  transition: color 0.3s ease;
}

.logo a:hover {
  color: #45a049;
}

.nav-links {
  display: flex;
  gap: 20px;
  align-items: center;
  justify-content: center;
  padding: 0 0 20px 0;
  flex-wrap: wrap;
}

.nav-link {
  text-decoration: none;
  color: #333;
  font-size: 16px;
  padding: 8px 16px;
  border-radius: 20px;
  transition: all 0.3s ease;
  position: relative;
}

.nav-link:hover {
  color: #4CAF50;
  background-color: rgba(76, 175, 80, 0.1);
}

.nav-link.active {
  color: #4CAF50;
  font-weight: 600;
  background-color: rgba(76, 175, 80, 0.1);
}

.nav-link.active::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 50%;
  transform: translateX(-50%);
  width: 40%;
  height: 2px;
  background-color: #4CAF50;
  border-radius: 2px;
}

.logout-btn {
  background-color: #f44336;
  color: white;
  border: none;
  padding: 8px 16px;
  border-radius: 20px;
  cursor: pointer;
  font-size: 14px;
  font-weight: 500;
  transition: all 0.3s ease;
}

.logout-btn:hover {
  background-color: #d32f2f;
  transform: translateY(-2px);
  box-shadow: 0 4px 10px rgba(244, 67, 54, 0.3);
}

/* 底部样式 */
.footer {
  background-color: #333;
  color: white;
  padding: 50px 0 30px;
  margin-top: auto;
}

.footer-content {
  display: flex;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 40px;
  margin-bottom: 40px;
}

.footer-section {
  flex: 1;
  min-width: 200px;
}

.footer-section h4 {
  font-size: 18px;
  font-weight: 600;
  margin-bottom: 20px;
  color: #4CAF50;
}

.footer-section p {
  font-size: 14px;
  line-height: 1.6;
  color: #ccc;
  margin-bottom: 10px;
}

.footer-section ul {
  list-style: none;
  padding: 0;
}

.footer-section ul li {
  margin-bottom: 10px;
}

.footer-section ul li a {
  color: #ccc;
  text-decoration: none;
  font-size: 14px;
  transition: color 0.3s ease;
}

.footer-section ul li a:hover {
  color: #4CAF50;
}

.footer-bottom {
  border-top: 1px solid #444;
  padding-top: 30px;
  text-align: center;
}

.footer-bottom p {
  font-size: 14px;
  color: #999;
  margin: 0;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .nav-links {
    flex-direction: column;
    gap: 10px;
  }
  
  .nav-link {
    width: 100%;
    text-align: center;
  }
  
  .footer-content {
    flex-direction: column;
    align-items: center;
    text-align: center;
  }
  
  .footer-section {
    min-width: 100%;
  }
}
</style>