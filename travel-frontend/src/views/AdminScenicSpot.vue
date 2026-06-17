<template>
  <div class="admin-scenic-spot">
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
            <router-link to="/admin/scenic-spot" class="nav-link active">管理后台</router-link>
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

    <!-- 管理员页面内容 -->
    <div class="container">
      <div class="admin-header">
        <h1>景点管理</h1>
        <button @click="handleAddSpot" class="add-btn">添加景点</button>
      </div>

      <!-- 搜索和筛选 -->
      <div class="search-filter">
        <div class="search-box">
          <input type="text" v-model="searchForm.keyword" placeholder="搜索景点名称">
          <select v-model="searchForm.region">
            <option value="">全部地区</option>
            <option value="北京">北京</option>
            <option value="上海">上海</option>
            <option value="安徽">安徽</option>
            <option value="浙江">浙江</option>
            <option value="陕西">陕西</option>
            <option value="海南">海南</option>
            <option value="四川">四川</option>
            <option value="江苏">江苏</option>
            <option value="湖南">湖南</option>
            <option value="福建">福建</option>
            <option value="广东">广东</option>
            <option value="湖北">湖北</option>
            <option value="广西">广西</option>
            <option value="江西">江西</option>
            <option value="河北">河北</option>
            <option value="甘肃">甘肃</option>
            <option value="吉林">吉林</option>
            <option value="云南">云南</option>
          </select>
          <select v-model="searchForm.type">
            <option value="">全部类型</option>
            <option value="自然风光">自然风光</option>
            <option value="文化古迹">文化古迹</option>
            <option value="主题公园">主题公园</option>
            <option value="园林">园林</option>
            <option value="动物园">动物园</option>
            <option value="现代建筑">现代建筑</option>
          </select>
          <button @click="search" class="search-btn">搜索</button>
        </div>
      </div>

      <!-- 景点列表 -->
      <div class="scenic-spot-table">
        <el-table
          :data="scenicSpots"
          style="width: 100%"
          height="600px"
          :loading="loading"
          border
          @sort-change="handleTableSort"
          @selection-change="handleTableSelectionChange"
        >
          <el-table-column
            type="selection"
            width="55"
          />
          <el-table-column
            prop="id"
            label="ID"
            width="80"
            sortable
          />
          <el-table-column
            prop="name"
            label="名称"
            width="180"
            sortable
          />
          <el-table-column
            prop="region"
            label="地区"
            width="120"
            sortable
          />
          <el-table-column
            prop="type"
            label="类型"
            width="120"
            sortable
          />
          <el-table-column
            prop="price"
            label="价格"
            width="100"
            sortable
          >
            <template #default="{ row }">
              ¥{{ row.price }}
            </template>
          </el-table-column>
          <el-table-column
            prop="stock"
            label="库存"
            width="100"
            sortable
          />
          <el-table-column
            prop="rating"
            label="评分"
            width="100"
            sortable
          />
          <el-table-column
            prop="viewCount"
            label="浏览次数"
            width="120"
            sortable
          />
          <el-table-column
            label="操作"
            width="150"
          >
            <template #default="{ row }">
              <el-button type="primary" size="small" @click="editSpot(row)" style="margin-right: 8px;">
                编辑
              </el-button>
              <el-button type="danger" size="small" @click="deleteSpot(row.id)">
                删除
              </el-button>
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
            :total="total"
            @size-change="handleTableSizeChange"
            @current-change="handleTablePageChange"
          />
        </div>
      </div>
    </div>

    <!-- 添加/编辑景点弹窗 -->
    <el-dialog
      v-model="dialogVisible"
      :title="showAddForm ? '添加景点' : '编辑景点'"
      width="600px"
    >
      <el-form :model="formData" :rules="rules" ref="formRef" label-width="100px">
        <el-form-item label="景点名称" prop="name">
          <el-input v-model="formData.name" placeholder="请输入景点名称" />
        </el-form-item>
        <el-form-item label="描述" prop="description">
          <el-input type="textarea" v-model="formData.description" rows="4" placeholder="请输入景点描述" />
        </el-form-item>
        <el-form-item label="价格" prop="price">
          <el-input-number v-model="formData.price" :min="0" :step="0.01" placeholder="请输入价格" />
        </el-form-item>
        <el-form-item label="地址" prop="address">
          <el-input v-model="formData.address" placeholder="请输入地址" />
        </el-form-item>
        <el-form-item label="地区" prop="region">
          <el-select v-model="formData.region" placeholder="请选择地区">
            <el-option value="北京">北京</el-option>
            <el-option value="上海">上海</el-option>
            <el-option value="安徽">安徽</el-option>
            <el-option value="浙江">浙江</el-option>
            <el-option value="陕西">陕西</el-option>
            <el-option value="海南">海南</el-option>
            <el-option value="四川">四川</el-option>
            <el-option value="江苏">江苏</el-option>
            <el-option value="湖南">湖南</el-option>
            <el-option value="福建">福建</el-option>
            <el-option value="广东">广东</el-option>
            <el-option value="湖北">湖北</el-option>
            <el-option value="广西">广西</el-option>
            <el-option value="江西">江西</el-option>
            <el-option value="河北">河北</el-option>
            <el-option value="甘肃">甘肃</el-option>
            <el-option value="吉林">吉林</el-option>
            <el-option value="云南">云南</el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="类型" prop="type">
          <el-select v-model="formData.type" placeholder="请选择类型">
            <el-option value="自然风光">自然风光</el-option>
            <el-option value="文化古迹">文化古迹</el-option>
            <el-option value="主题公园">主题公园</el-option>
            <el-option value="园林">园林</el-option>
            <el-option value="动物园">动物园</el-option>
            <el-option value="现代建筑">现代建筑</el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="图片URL" prop="imageUrl">
          <el-input v-model="formData.imageUrl" placeholder="请输入图片URL" />
        </el-form-item>
        <el-form-item label="库存" prop="stock">
          <el-input-number v-model="formData.stock" :min="0" placeholder="请输入库存" />
        </el-form-item>
        <el-form-item label="评分" prop="rating">
          <el-input-number v-model="formData.rating" :min="0" :max="5" :step="0.1" placeholder="请输入评分" />
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="closeModal">取消</el-button>
          <el-button type="primary" @click="saveSpot">保存</el-button>
        </span>
      </template>
    </el-dialog>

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
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import axios from 'axios'
import dataSyncService from '../services/dataSyncService'
import operationLogService from '../services/operationLogService'
import cacheService from '../services/cacheService'
import syncService from '../services/syncService'

const router = useRouter()
const scenicSpots = ref([])
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)
const loading = ref(false)
const error = ref('')
const showAddForm = ref(false)
const showEditForm = ref(false)
const dialogVisible = ref(false)
const formData = ref({})
const formRef = ref(null)

const searchForm = ref({
  keyword: '',
  region: '',
  type: ''
})

const columns = [
  {
    prop: 'id',
    label: 'ID',
    width: '80px',
    fixed: 'left',
    sortable: true
  },
  {
    prop: 'name',
    label: '名称',
    width: '180px',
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
    prop: 'stock',
    label: '库存',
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
]

const rules = {
  name: [
    { required: true, message: '请输入景点名称', trigger: 'blur' }
  ],
  price: [
    { required: true, message: '请输入价格', trigger: 'blur' }
  ],
  region: [
    { required: true, message: '请选择地区', trigger: 'change' }
  ],
  type: [
    { required: true, message: '请选择类型', trigger: 'change' }
  ],
  stock: [
    { required: true, message: '请输入库存', trigger: 'blur' }
  ]
}

const isLoggedIn = computed(() => {
  return localStorage.getItem('token') !== null
})

const logout = () => {
  localStorage.removeItem('token')
  localStorage.removeItem('user')
  router.push('/login')
}

const loadScenicSpots = async () => {
  loading.value = true
  error.value = ''
  
  try {
    // 生成缓存键
    const cacheKey = `scenic_spots_${currentPage.value}_${pageSize.value}_${searchForm.value.keyword}_${searchForm.value.region}_${searchForm.value.type}`
    
    // 尝试从缓存获取数据
    const cachedData = cacheService.get(`api_${cacheKey}`)
    if (cachedData) {
      console.log('从缓存获取景点列表数据');
      scenicSpots.value = cachedData.data
      total.value = cachedData.total
      loading.value = false
      return
    }
    
    const response = await axios.get('/api/scenic-spot/list', {
      params: {
        page: currentPage.value,
        size: pageSize.value,
        keyword: searchForm.value.keyword,
        region: searchForm.value.region,
        type: searchForm.value.type
      }
    })
    
    if (response.data && response.data.data) {
      scenicSpots.value = response.data.data
      total.value = response.data.total || response.data.data.length
    } else {
      scenicSpots.value = response.data
      total.value = scenicSpots.value.length
    }
    
    // 缓存数据，设置5分钟过期
    cacheService.set(`api_${cacheKey}`, { data: scenicSpots.value, total: total.value }, 300000)
    
    // 添加缓存依赖关系
    cacheService.addCacheDependency(`api_${cacheKey}`, 'scenic_spots')
  } catch (error) {
    console.error('获取景点列表失败:', error)
    error.value = '获取景点列表失败，请稍后重试'
  } finally {
    loading.value = false
  }
}

const search = () => {
  currentPage.value = 1
  loadScenicSpots()
}

const handleTableSearch = (keyword) => {
  searchForm.value.keyword = keyword
  currentPage.value = 1
  loadScenicSpots()
}

const handleTableSort = (sort) => {
  // 这里可以添加排序逻辑
  console.log('排序:', sort)
}

const handleTablePageChange = (page) => {
  currentPage.value = page
  loadScenicSpots()
}

const handleTableSizeChange = (size) => {
  pageSize.value = size
  currentPage.value = 1
  loadScenicSpots()
}

const handleTableSelectionChange = (rows) => {
  console.log('选择的行:', rows)
}

const handleAddSpot = () => {
  formData.value = {}
  showAddForm.value = true
  showEditForm.value = false
  dialogVisible.value = true
}

const editSpot = (spot) => {
  formData.value = { ...spot }
  showEditForm.value = true
  showAddForm.value = false
  dialogVisible.value = true
}

const deleteSpot = async (id) => {
  try {
    await axios.delete(`/api/scenic-spot/admin/delete/${id}`)
    // 记录操作日志
    await operationLogService.logDataModification('scenicSpot', 'delete', { id }, 'success')
    // 添加同步任务
    dataSyncService.addSyncTask({
      type: 'delete',
      entity: 'scenicSpot',
      data: { id },
      id
    })
    // 失效相关缓存
    cacheService.invalidateDependentCache('scenic_spots')
    loadScenicSpots()
  } catch (error) {
    console.error('删除景点失败:', error)
    // 记录操作日志
    await operationLogService.logDataModification('scenicSpot', 'delete', { id }, 'failure')
    alert('删除景点失败，请稍后重试')
  }
}

const saveSpot = async () => {
  if (formRef.value) {
    await formRef.value.validate(async (valid) => {
      if (valid) {
        try {
          let result
          if (showAddForm.value) {
            result = await axios.post('/api/scenic-spot/admin/add', formData.value)
            // 记录操作日志
            await operationLogService.logDataModification('scenicSpot', 'create', formData.value, 'success')
            // 添加同步任务
            dataSyncService.addSyncTask({
              type: 'create',
              entity: 'scenicSpot',
              data: result.data,
              id: result.data.id
            })
          } else if (showEditForm.value) {
            result = await axios.put('/api/scenic-spot/admin/update', formData.value)
            // 记录操作日志
            await operationLogService.logDataModification('scenicSpot', 'update', formData.value, 'success')
            // 添加同步任务
            dataSyncService.addSyncTask({
              type: 'update',
              entity: 'scenicSpot',
              data: formData.value,
              id: formData.value.id
            })
          }
          // 失效相关缓存
          cacheService.invalidateDependentCache('scenic_spots')
          closeModal()
          loadScenicSpots()
        } catch (error) {
          console.error('保存景点失败:', error)
          // 记录操作日志
          await operationLogService.logDataModification('scenicSpot', showAddForm.value ? 'create' : 'update', formData.value, 'failure')
          alert('保存景点失败，请稍后重试')
        }
      }
    })
  }
}

const closeModal = () => {
  dialogVisible.value = false
  showAddForm.value = false
  showEditForm.value = false
  formData.value = {}
  if (formRef.value) {
    formRef.value.resetFields()
  }
}

// 数据变更监听器
const handleScenicDataChange = (data) => {
  console.log('收到景点数据变更通知:', data);
  // 重新加载数据
  loadScenicSpots();
};

onMounted(() => {
  loadScenicSpots();
  // 注册数据变更监听器
  syncService.registerDataChangeListener('scenic', handleScenicDataChange);
});

onUnmounted(() => {
  // 取消注册数据变更监听器
  syncService.unregisterDataChangeListener('scenic', handleScenicDataChange);
});
</script>

<style scoped>
.admin-scenic-spot {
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
  max-width: 1200px;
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

/* 管理员页面样式 */
.admin-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin: 30px 0;
}

.admin-header h1 {
  font-size: 28px;
  color: #333;
  margin: 0;
}

.add-btn {
  padding: 12px 24px;
  background-color: #4CAF50;
  color: white;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  font-size: 16px;
  font-weight: 500;
  transition: all 0.3s ease;
}

.add-btn:hover {
  background-color: #45a049;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(76, 175, 80, 0.3);
}

/* 搜索和筛选样式 */
.search-filter {
  background-color: white;
  padding: 20px;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
  margin-bottom: 30px;
}

.search-box {
  display: flex;
  gap: 15px;
  align-items: center;
  flex-wrap: wrap;
}

.search-box input,
.search-box select {
  padding: 10px 16px;
  border: 2px solid #e0e0e0;
  border-radius: 8px;
  font-size: 14px;
  transition: all 0.3s ease;
  flex: 1;
  min-width: 150px;
}

.search-box input:focus,
.search-box select:focus {
  outline: none;
  border-color: #4CAF50;
  box-shadow: 0 0 0 3px rgba(76, 175, 80, 0.1);
  transform: translateY(-1px);
}

.search-btn {
  padding: 10px 24px;
  background-color: #4CAF50;
  color: white;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  font-size: 14px;
  font-weight: 500;
  transition: all 0.3s ease;
  white-space: nowrap;
}

.search-btn:hover {
  background-color: #45a049;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(76, 175, 80, 0.3);
}

/* 加载状态 */
.loading-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 400px;
  padding: 40px 0;
}

.loading-spinner {
  width: 50px;
  height: 50px;
  border: 4px solid rgba(76, 175, 80, 0.1);
  border-top: 4px solid #4CAF50;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin-bottom: 20px;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.loading-container p {
  color: #666;
  font-size: 16px;
}

/* 错误状态 */
.error-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 400px;
  padding: 40px 0;
  text-align: center;
}

.error-icon {
  font-size: 48px;
  margin-bottom: 20px;
}

.error-container p {
  color: #d32f2f;
  font-size: 16px;
  margin-bottom: 20px;
  max-width: 400px;
}

.retry-btn {
  padding: 10px 20px;
  background-color: #4CAF50;
  color: white;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  font-size: 14px;
  font-weight: 500;
  transition: all 0.3s ease;
}

.retry-btn:hover {
  background-color: #45a049;
  transform: translateY(-2px);
  box-shadow: 0 4px 10px rgba(76, 175, 80, 0.3);
}

/* 表格样式 */
.scenic-spot-table {
  background-color: white;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
  overflow: hidden;
  margin-bottom: 30px;
}

.scenic-spot-table table {
  width: 100%;
  border-collapse: collapse;
}

.scenic-spot-table th,
.scenic-spot-table td {
  padding: 15px;
  text-align: left;
  border-bottom: 1px solid #e0e0e0;
}

.scenic-spot-table th {
  background-color: #f5f5f5;
  font-weight: 600;
  color: #333;
}

.scenic-spot-table tr:hover {
  background-color: #f9f9f9;
}

.edit-btn,
.delete-btn {
  padding: 6px 12px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
  font-weight: 500;
  transition: all 0.3s ease;
  margin-right: 8px;
}

.edit-btn {
  background-color: #2196F3;
  color: white;
}

.edit-btn:hover {
  background-color: #1976D2;
  transform: translateY(-1px);
}

.delete-btn {
  background-color: #f44336;
  color: white;
}

.delete-btn:hover {
  background-color: #d32f2f;
  transform: translateY(-1px);
}

/* 分页样式 */
.pagination {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 15px;
  margin: 30px 0;
  padding: 20px;
  background-color: white;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

.pagination-btn {
  padding: 10px 20px;
  border: 2px solid #e0e0e0;
  background-color: white;
  border-radius: 8px;
  cursor: pointer;
  font-size: 14px;
  font-weight: 500;
  transition: all 0.3s ease;
  min-width: 100px;
}

.pagination-btn:hover:not(:disabled) {
  border-color: #4CAF50;
  color: #4CAF50;
  background-color: rgba(76, 175, 80, 0.05);
  transform: translateY(-2px);
}

.pagination-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
  transform: none;
}

.pagination-info {
  font-size: 14px;
  color: #666;
  font-weight: 500;
  min-width: 150px;
  text-align: center;
}

/* 弹窗样式 */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.modal-content {
  background-color: white;
  border-radius: 12px;
  width: 90%;
  max-width: 600px;
  max-height: 90vh;
  overflow-y: auto;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px;
  border-bottom: 1px solid #e0e0e0;
}

.modal-header h2 {
  font-size: 20px;
  color: #333;
  margin: 0;
}

.close-btn {
  background: none;
  border: none;
  font-size: 24px;
  cursor: pointer;
  color: #666;
  padding: 0;
  width: 30px;
  height: 30px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  transition: all 0.3s ease;
}

.close-btn:hover {
  background-color: #f0f0f0;
  color: #333;
}

.modal-body {
  padding: 20px;
}

.form-group {
  margin-bottom: 20px;
}

.form-group label {
  display: block;
  margin-bottom: 8px;
  font-weight: 500;
  color: #333;
}

.form-group input,
.form-group textarea,
.form-group select {
  width: 100%;
  padding: 10px 16px;
  border: 2px solid #e0e0e0;
  border-radius: 8px;
  font-size: 14px;
  transition: all 0.3s ease;
}

.form-group input:focus,
.form-group textarea:focus,
.form-group select:focus {
  outline: none;
  border-color: #4CAF50;
  box-shadow: 0 0 0 3px rgba(76, 175, 80, 0.1);
  transform: translateY(-1px);
}

.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 30px;
}

.cancel-btn,
.save-btn {
  padding: 10px 24px;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  font-size: 14px;
  font-weight: 500;
  transition: all 0.3s ease;
}

.cancel-btn {
  background-color: #f0f0f0;
  color: #333;
}

.cancel-btn:hover {
  background-color: #e0e0e0;
  transform: translateY(-1px);
}

.save-btn {
  background-color: #4CAF50;
  color: white;
}

.save-btn:hover {
  background-color: #45a049;
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(76, 175, 80, 0.3);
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

  .admin-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 15px;
  }

  .search-box {
    flex-direction: column;
    align-items: stretch;
  }

  .scenic-spot-table {
    overflow-x: auto;
  }

  .scenic-spot-table table {
    min-width: 800px;
  }

  .form-actions {
    flex-direction: column;
  }

  .cancel-btn,
  .save-btn {
    width: 100%;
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