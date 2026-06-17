<template>
  <div class="scenic-spot-container">
    <el-card class="box-card">
      <template #header>
        <div class="card-header">
          <span>景点管理</span>
          <div class="search-container">
            <el-input v-model="searchForm.keyword" placeholder="搜索景点名称" style="width: 200px; margin-right: 10px;"></el-input>
            <el-input v-model="searchForm.region" placeholder="搜索地区" style="width: 150px; margin-right: 10px;"></el-input>
            <el-input v-model="searchForm.type" placeholder="搜索类型" style="width: 150px; margin-right: 10px;"></el-input>
            <el-button type="primary" @click="loadScenicSpots" :loading="loading">搜索</el-button>
            <el-button type="primary" @click="openAddDialog">添加景点</el-button>
          </div>
        </div>
      </template>
      <el-table v-loading="loading" :data="scenicSpots" style="width: 100%">
        <el-table-column prop="id" label="ID" width="80"></el-table-column>
        <el-table-column prop="name" label="景点名称"></el-table-column>
        <el-table-column prop="price" label="价格" width="100">
          <template #default="scope">
            <span>¥{{ scope.row.price }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="region" label="地区" width="100"></el-table-column>
        <el-table-column prop="type" label="类型" width="100"></el-table-column>
        <el-table-column prop="stock" label="库存" width="100"></el-table-column>
        <el-table-column prop="rating" label="评分" width="100">
          <template #default="scope">
            <el-rate v-model="scope.row.rating" disabled show-score :max="5" />
          </template>
        </el-table-column>
        <el-table-column prop="viewCount" label="浏览量" width="100"></el-table-column>
        <el-table-column label="操作" width="200">
          <template #default="scope">
            <el-button type="primary" size="small" @click="openEditDialog(scope.row)">编辑</el-button>
            <el-button type="danger" size="small" @click="deleteScenicSpot(scope.row.id)" :loading="deleting.includes(scope.row.id)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
      <div v-if="error" class="error-message">
        <el-alert
          title="获取景点列表失败"
          type="error"
          :closable="false"
          show-icon
        />
        <el-button type="primary" @click="loadScenicSpots" style="margin-top: 10px">重试</el-button>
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

    <!-- 添加/编辑景点对话框 -->
    <el-dialog v-model="dialogVisible" :title="dialogTitle" width="600px">
      <el-form :model="form" :rules="rules" ref="formRef" label-width="100px">
        <el-form-item label="景点名称" prop="name">
          <el-input v-model="form.name" placeholder="请输入景点名称"></el-input>
        </el-form-item>
        <el-form-item label="描述" prop="description">
          <el-input type="textarea" v-model="form.description" placeholder="请输入景点描述" rows="3"></el-input>
        </el-form-item>
        <el-form-item label="价格" prop="price">
          <el-input-number v-model="form.price" :min="0" :step="0.01" placeholder="请输入价格"></el-input-number>
        </el-form-item>
        <el-form-item label="地址" prop="address">
          <el-input v-model="form.address" placeholder="请输入地址"></el-input>
        </el-form-item>
        <el-form-item label="地区" prop="region">
          <el-input v-model="form.region" placeholder="请输入地区"></el-input>
        </el-form-item>
        <el-form-item label="类型" prop="type">
          <el-input v-model="form.type" placeholder="请输入类型"></el-input>
        </el-form-item>
        <el-form-item label="图片URL" prop="imageUrl">
          <el-input v-model="form.imageUrl" placeholder="请输入图片URL"></el-input>
        </el-form-item>
        <el-form-item label="库存" prop="stock">
          <el-input-number v-model="form.stock" :min="0" placeholder="请输入库存"></el-input-number>
        </el-form-item>
        <el-form-item label="评分">
          <el-rate v-model="form.rating" :max="5" />
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="dialogVisible = false">取消</el-button>
          <el-button type="primary" @click="submitForm" :loading="submitting">确定</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import axios from 'axios'
import { ElMessage, ElMessageBox } from 'element-plus'

const scenicSpots = ref([])
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)
const dialogVisible = ref(false)
const dialogTitle = ref('添加景点')
const formRef = ref(null)
const loading = ref(false)
const error = ref(false)
const deleting = ref([])
const submitting = ref(false)

const form = reactive({
  id: null,
  name: '',
  description: '',
  price: 0,
  address: '',
  region: '',
  type: '',
  imageUrl: '',
  stock: 0,
  rating: 0
})

const searchForm = reactive({
  keyword: '',
  region: '',
  type: ''
})

const rules = {
  name: [{ required: true, message: '请输入景点名称', trigger: 'blur' }],
  price: [{ required: true, message: '请输入价格', trigger: 'blur' }],
  stock: [{ required: true, message: '请输入库存', trigger: 'blur' }]
}

const loadScenicSpots = async () => {
  loading.value = true
  error.value = false
  try {
    const response = await axios.get('/api/scenic/list', {
      params: {
        keyword: searchForm.keyword,
        region: searchForm.region,
        type: searchForm.type,
        page: currentPage.value,
        size: pageSize.value
      }
    })
    scenicSpots.value = response.data.data
    total.value = response.data.total
  } catch (err) {
    console.error('获取景点列表失败:', err)
    error.value = true
  } finally {
    loading.value = false
  }
}

const openAddDialog = () => {
  dialogTitle.value = '添加景点'
  Object.assign(form, {
    id: null,
    name: '',
    description: '',
    price: 0,
    address: '',
    region: '',
    type: '',
    imageUrl: '',
    stock: 0,
    rating: 0
  })
  dialogVisible.value = true
}

const openEditDialog = (row) => {
  dialogTitle.value = '编辑景点'
  Object.assign(form, row)
  dialogVisible.value = true
}

const submitForm = async () => {
  if (!formRef.value) return
  
  try {
    await formRef.value.validate()
    submitting.value = true
    
    if (form.id) {
      // 编辑
      await axios.put(`/api/scenic/${form.id}`, form)
      ElMessage.success('景点更新成功')
    } else {
      // 添加
      await axios.post('/api/scenic', form)
      ElMessage.success('景点添加成功')
    }
    
    dialogVisible.value = false
    loadScenicSpots()
  } catch (err) {
    console.error('保存景点失败:', err)
    if (err.name !== 'Error') {
      ElMessage.error('请检查表单填写是否正确')
    } else if (err.response) {
      ElMessage.error(`保存景点失败: ${err.response.status} ${err.response.data?.message || '未知错误'}`)
    } else if (err.request) {
      ElMessage.error('保存景点失败: 网络请求失败，请检查后端服务是否运行')
    } else {
      ElMessage.error(`保存景点失败: ${err.message || '未知错误'}`)
    }
  } finally {
    submitting.value = false
  }
}

const deleteScenicSpot = async (id) => {
  try {
    await ElMessageBox.confirm('确定要删除这个景点吗？', '删除确认', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    
    deleting.value.push(id)
    await axios.delete(`/api/scenic/${id}`)
    ElMessage.success('景点删除成功')
    loadScenicSpots()
  } catch (err) {
    if (err !== 'cancel') {
      console.error('删除景点失败:', err)
      ElMessage.error('删除景点失败')
    }
  } finally {
    deleting.value = deleting.value.filter(item => item !== id)
  }
}

const handleSizeChange = (size) => {
  pageSize.value = size
  loadScenicSpots()
}

const handleCurrentChange = (current) => {
  currentPage.value = current
  loadScenicSpots()
}

onMounted(() => {
  loadScenicSpots()
})
</script>

<style scoped>
.scenic-spot-container {
  width: 100%;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
}

.search-container {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
}

.pagination {
  margin-top: 20px;
}

@media (max-width: 768px) {
  .card-header {
    flex-direction: column;
    align-items: flex-start;
  }
  
  .search-container {
    width: 100%;
  }
  
  .search-container .el-input {
    flex: 1;
    min-width: 120px;
  }
}
</style>