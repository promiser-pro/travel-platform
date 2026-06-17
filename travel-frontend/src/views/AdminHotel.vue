<template>
  <div class="admin-hotel">
    <!-- 导航栏 -->
    <nav class="navbar">
      <div class="container">
        <div class="logo">
          <router-link to="/">旅游景点预订平台</router-link>
        </div>
        <div class="nav-links">
          <router-link to="/" class="nav-link">首页</router-link>
          <router-link to="/hotel/list" class="nav-link">酒店列表</router-link>
          <div v-if="isLoggedIn">
            <router-link to="/admin/hotel" class="nav-link active">管理后台</router-link>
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
        <h1>酒店管理</h1>
        <button @click="showAddForm = true" class="add-btn">添加酒店</button>
      </div>

      <!-- 搜索和筛选 -->
      <div class="search-filter">
        <div class="search-box">
          <input type="text" v-model="searchForm.keyword" placeholder="搜索酒店名称">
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
          <select v-model="searchForm.star">
            <option value="">全部星级</option>
            <option value="1">1星</option>
            <option value="2">2星</option>
            <option value="3">3星</option>
            <option value="4">4星</option>
            <option value="5">5星</option>
          </select>
          <button @click="search" class="search-btn">搜索</button>
        </div>
      </div>

      <!-- 加载状态 -->
      <div v-if="loading" class="loading-container">
        <div class="loading-spinner"></div>
        <p>加载中...</p>
      </div>

      <!-- 错误状态 -->
      <div v-else-if="error" class="error-container">
        <div class="error-icon">⚠️</div>
        <p>{{ error }}</p>
        <button @click="loadHotels" class="retry-btn">重试</button>
      </div>

      <!-- 酒店列表 -->
      <div v-else class="hotel-table">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>名称</th>
              <th>地区</th>
              <th>星级</th>
              <th>价格</th>
              <th>地址</th>
              <th>评分</th>
              <th>浏览次数</th>
              <th>操作</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="hotel in hotels" :key="hotel.id">
              <td>{{ hotel.id }}</td>
              <td>{{ hotel.name }}</td>
              <td>{{ hotel.region }}</td>
              <td>{{ hotel.star }}星</td>
              <td>¥{{ hotel.price }}</td>
              <td>{{ hotel.address }}</td>
              <td>{{ hotel.rating }}</td>
              <td>{{ hotel.viewCount }}</td>
              <td>
                <button @click="editHotel(hotel)" class="edit-btn">编辑</button>
                <button @click="deleteHotel(hotel.id)" class="delete-btn">删除</button>
              </td>
            </tr>
          </tbody>
        </table>

        <!-- 分页 -->
        <div class="pagination">
          <button @click="prevPage" :disabled="currentPage === 1" class="pagination-btn">
            ← 上一页
          </button>
          <div class="pagination-info">
            第 {{ currentPage }} 页，共 {{ totalPages }} 页
          </div>
          <button @click="nextPage" :disabled="currentPage === totalPages" class="pagination-btn">
            下一页 →
          </button>
        </div>
      </div>
    </div>

    <!-- 添加/编辑酒店弹窗 -->
    <div v-if="showAddForm || showEditForm" class="modal-overlay" @click="closeModal">
      <div class="modal-content" @click.stop>
        <div class="modal-header">
          <h2>{{ showAddForm ? '添加酒店' : '编辑酒店' }}</h2>
          <button @click="closeModal" class="close-btn">×</button>
        </div>
        <div class="modal-body">
          <form @submit.prevent="saveHotel">
            <div class="form-group">
              <label>酒店名称</label>
              <input type="text" v-model="formData.name" required>
            </div>
            <div class="form-group">
              <label>描述</label>
              <textarea v-model="formData.description" rows="4"></textarea>
            </div>
            <div class="form-group">
              <label>价格</label>
              <input type="number" v-model.number="formData.price" required step="0.01">
            </div>
            <div class="form-group">
              <label>地址</label>
              <input type="text" v-model="formData.address" required>
            </div>
            <div class="form-group">
              <label>地区</label>
              <select v-model="formData.region" required>
                <option value="">请选择地区</option>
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
            </div>
            <div class="form-group">
              <label>星级</label>
              <select v-model="formData.star" required>
                <option value="">请选择星级</option>
                <option value="1">1星</option>
                <option value="2">2星</option>
                <option value="3">3星</option>
                <option value="4">4星</option>
                <option value="5">5星</option>
              </select>
            </div>
            <div class="form-group">
              <label>图片URL</label>
              <input type="text" v-model="formData.imageUrl">
            </div>
            <div class="form-group">
              <label>评分</label>
              <input type="number" v-model.number="formData.rating" step="0.1" min="0" max="5">
            </div>
            <div class="form-actions">
              <button type="button" @click="closeModal" class="cancel-btn">取消</button>
              <button type="submit" class="save-btn">保存</button>
            </div>
          </form>
        </div>
      </div>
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
              <li><router-link to="/hotel/list">酒店列表</router-link></li>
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

const router = useRouter()
const hotels = ref([])
const currentPage = ref(1)
const pageSize = ref(10)
const totalPages = ref(1)
const loading = ref(false)
const error = ref('')
const showAddForm = ref(false)
const showEditForm = ref(false)
const formData = ref({})

const searchForm = ref({
  keyword: '',
  region: '',
  star: ''
})

const isLoggedIn = computed(() => {
  return localStorage.getItem('token') !== null
})

const logout = () => {
  localStorage.removeItem('token')
  localStorage.removeItem('user')
  router.push('/login')
}

const loadHotels = async () => {
  loading.value = true
  error.value = ''
  
  try {
    const response = await axios.get('/api/hotel/list', {
      params: {
        page: currentPage.value,
        size: pageSize.value,
        keyword: searchForm.value.keyword,
        region: searchForm.value.region,
        star: searchForm.value.star
      }
    })
    
    if (response.data && response.data.data) {
      hotels.value = response.data.data
      totalPages.value = response.data.totalPages || Math.ceil(response.data.total / pageSize.value) || 1
    } else {
      hotels.value = response.data
      totalPages.value = Math.ceil(hotels.value.length / pageSize.value) || 1
    }
  } catch (error) {
    console.error('获取酒店列表失败:', error)
    error.value = '获取酒店列表失败，请稍后重试'
  } finally {
    loading.value = false
  }
}

const search = () => {
  currentPage.value = 1
  loadHotels()
}

const prevPage = () => {
  if (currentPage.value > 1) {
    currentPage.value--
    loadHotels()
  }
}

const nextPage = () => {
  if (currentPage.value < totalPages.value) {
    currentPage.value++
    loadHotels()
  }
}

const editHotel = (hotel) => {
  formData.value = { ...hotel }
  showEditForm.value = true
  showAddForm.value = false
}

const deleteHotel = async (id) => {
  if (confirm('确定要删除这个酒店吗？')) {
    try {
      await axios.delete(`/api/hotel/admin/delete/${id}`)
      loadHotels()
    } catch (error) {
      console.error('删除酒店失败:', error)
      alert('删除酒店失败，请稍后重试')
    }
  }
}

const saveHotel = async () => {
  try {
    if (showAddForm.value) {
      await axios.post('/api/hotel/admin/add', formData.value)
    } else if (showEditForm.value) {
      await axios.put('/api/hotel/admin/update', formData.value)
    }
    closeModal()
    loadHotels()
  } catch (error) {
    console.error('保存酒店失败:', error)
    alert('保存酒店失败，请稍后重试')
  }
}

const closeModal = () => {
  showAddForm.value = false
  showEditForm.value = false
  formData.value = {}
}

onMounted(() => {
  loadHotels()
})
</script>

<style scoped>
.admin-hotel {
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
.hotel-table {
  background-color: white;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
  overflow: hidden;
  margin-bottom: 30px;
}

.hotel-table table {
  width: 100%;
  border-collapse: collapse;
}

.hotel-table th,
.hotel-table td {
  padding: 15px;
  text-align: left;
  border-bottom: 1px solid #e0e0e0;
}

.hotel-table th {
  background-color: #f5f5f5;
  font-weight: 600;
  color: #333;
}

.hotel-table tr:hover {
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

  .hotel-table {
    overflow-x: auto;
  }

  .hotel-table table {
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