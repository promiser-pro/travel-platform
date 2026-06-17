<template>
  <div class="admin-dashboard">
    <div class="dashboard-header">
      <h1>后台管理仪表盘</h1>
      <div class="user-info">
        <span>欢迎，{{ user?.username }}</span>
        <el-button type="primary" plain @click="handleLogout">退出登录</el-button>
      </div>
    </div>
    
    <div class="dashboard-stats">
      <div class="stat-card">
        <div class="stat-icon">
          <el-icon><Tickets /></el-icon>
        </div>
        <div class="stat-content">
          <h3>{{ stats.orders }}</h3>
          <p>总订单数</p>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon">
          <el-icon><MapLocation /></el-icon>
        </div>
        <div class="stat-content">
          <h3>{{ stats.products }}</h3>
          <p>产品数量</p>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon">
          <el-icon><User /></el-icon>
        </div>
        <div class="stat-content">
          <h3>{{ stats.users }}</h3>
          <p>用户数量</p>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon">
          <el-icon><ChatLineRound /></el-icon>
        </div>
        <div class="stat-content">
          <h3>{{ stats.comments }}</h3>
          <p>评论数量</p>
        </div>
      </div>
    </div>
    
    <div class="dashboard-content">
      <div class="content-section">
        <h2>最近订单</h2>
        <el-table :data="recentOrders" style="width: 100%">
          <el-table-column prop="id" label="订单ID" width="100" />
          <el-table-column prop="productName" label="产品名称" />
          <el-table-column prop="username" label="用户" width="120" />
          <el-table-column prop="amount" label="金额" width="100" />
          <el-table-column prop="status" label="状态" width="100">
            <template #default="scope">
              <el-tag :type="getTagType(scope.row.status)">{{ scope.row.status }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="createdAt" label="创建时间" width="180" />
        </el-table>
      </div>
      
      <div class="content-section">
        <h2>产品管理</h2>
        <div class="product-actions">
          <el-button type="primary" @click="addProduct">添加产品</el-button>
          <el-button @click="viewProducts">查看全部</el-button>
        </div>
        <el-table :data="recentProducts" style="width: 100%">
          <el-table-column prop="id" label="产品ID" width="80" />
          <el-table-column prop="name" label="产品名称" />
          <el-table-column prop="type" label="类型" width="100" />
          <el-table-column prop="price" label="价格" width="100" />
          <el-table-column prop="status" label="状态" width="100">
            <template #default="scope">
              <el-tag :type="scope.row.status === 'active' ? 'success' : 'info'">{{ scope.row.status }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="150">
            <template #default="scope">
              <el-button size="small" @click="editProduct(scope.row)">编辑</el-button>
              <el-button size="small" type="danger" @click="deleteProduct(scope.row.id)">删除</el-button>
            </template>
          </el-table-column>
        </el-table>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { Tickets, MapLocation, User, ChatLineRound } from '@element-plus/icons-vue'

const router = useRouter()

const user = ref(null)
const stats = ref({
  orders: 128,
  products: 45,
  users: 256,
  comments: 384
})

const recentOrders = ref([
  { id: 'ORD-001', productName: '故宫门票', username: 'user1', amount: '120', status: '已完成', createdAt: '2024-01-15 10:30' },
  { id: 'ORD-002', productName: '长城一日游', username: 'user2', amount: '280', status: '待支付', createdAt: '2024-01-15 09:15' },
  { id: 'ORD-003', productName: '上海外滩酒店', username: 'user3', amount: '580', status: '已完成', createdAt: '2024-01-14 18:45' },
  { id: 'ORD-004', productName: '西湖游船', username: 'user4', amount: '80', status: '已取消', createdAt: '2024-01-14 14:20' }
])

const recentProducts = ref([
  { id: 1, name: '故宫博物院', type: '景点', price: '120', status: 'active' },
  { id: 2, name: '长城', type: '景点', price: '100', status: 'active' },
  { id: 3, name: '上海外滩W酒店', type: '酒店', price: '880', status: 'active' },
  { id: 4, name: '西湖游船', type: '景点', price: '80', status: 'inactive' }
])

const getTagType = (status) => {
  switch (status) {
    case '已完成':
      return 'success'
    case '待支付':
      return 'warning'
    case '已取消':
      return 'danger'
    default:
      return 'info'
  }
}

const handleLogout = () => {
  // 清除本地存储
  localStorage.removeItem('accessToken')
  localStorage.removeItem('user')
  // 跳转到登录页
  router.push('/admin')
}

const addProduct = () => {
  // 简化处理，实际应该打开添加产品对话框
  console.log('添加产品')
}

const viewProducts = () => {
  // 简化处理，实际应该跳转到产品列表页
  console.log('查看全部产品')
}

const editProduct = (product) => {
  // 简化处理，实际应该打开编辑产品对话框
  console.log('编辑产品:', product)
}

const deleteProduct = (id) => {
  // 简化处理，实际应该弹出确认对话框
  console.log('删除产品:', id)
}

onMounted(() => {
  // 获取用户信息
  const userStr = localStorage.getItem('user')
  if (userStr) {
    try {
      user.value = JSON.parse(userStr)
    } catch (e) {
      console.error('解析用户信息失败:', e)
    }
  }
  
  // 检查是否登录
  if (!user.value || user.value.role !== 'admin') {
    router.push('/admin')
  }
})
</script>

<style scoped>
.admin-dashboard {
  min-height: 100vh;
  padding: 40px;
  background: rgba(30, 20, 15, 0.75);
}

.dashboard-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 40px;
  padding-bottom: 20px;
  border-bottom: 1px solid rgba(255, 200, 150, 0.2);
}

.dashboard-header h1 {
  font-size: 28px;
  font-weight: 700;
  color: #fff;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 20px;
}

.user-info span {
  color: rgba(255, 255, 255, 0.8);
  font-size: 16px;
}

.dashboard-stats {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 20px;
  margin-bottom: 40px;
}

.stat-card {
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 200, 150, 0.25);
  border-radius: 16px;
  padding: 20px;
  display: flex;
  align-items: center;
  gap: 20px;
  transition: all 0.3s ease;
}

.stat-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 10px 30px rgba(255, 150, 100, 0.3);
}

.stat-icon {
  width: 60px;
  height: 60px;
  background: linear-gradient(135deg, #ff9a9e 0%, #fecfef 50%, #fecfef 100%);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
  color: #333;
}

.stat-content h3 {
  font-size: 24px;
  font-weight: 700;
  color: #fff;
  margin-bottom: 5px;
}

.stat-content p {
  font-size: 14px;
  color: rgba(255, 255, 255, 0.7);
}

.dashboard-content {
  display: flex;
  flex-direction: column;
  gap: 40px;
}

.content-section {
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 200, 150, 0.25);
  border-radius: 16px;
  padding: 30px;
}

.content-section h2 {
  font-size: 20px;
  font-weight: 600;
  color: #fff;
  margin-bottom: 20px;
}

.product-actions {
  display: flex;
  gap: 10px;
  margin-bottom: 20px;
}

.el-table {
  background: rgba(255, 255, 255, 0.05);
  border-radius: 8px;
}

.el-table th {
  background: rgba(255, 200, 150, 0.1);
  color: rgba(255, 255, 255, 0.9);
}

.el-table td {
  color: rgba(255, 255, 255, 0.8);
  border-bottom: 1px solid rgba(255, 200, 150, 0.1);
}

.el-table tr:hover {
  background: rgba(255, 200, 150, 0.05);
}

@media (max-width: 768px) {
  .admin-dashboard {
    padding: 20px;
  }
  
  .dashboard-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 20px;
  }
  
  .dashboard-stats {
    grid-template-columns: 1fr;
  }
  
  .content-section {
    padding: 20px;
  }
}
</style>