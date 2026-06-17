<template>
  <div class="user-container">
    <el-card class="box-card">
      <template #header>
        <div class="card-header">
          <span>用户管理</span>
          <div class="search-container">
            <el-input v-model="searchForm.keyword" placeholder="搜索用户名/邮箱/手机号" style="width: 200px; margin-right: 10px;"></el-input>
            <el-select v-model="searchForm.role" placeholder="角色" style="width: 120px; margin-right: 10px;">
              <el-option label="全部" value=""></el-option>
              <el-option label="管理员" value="admin"></el-option>
              <el-option label="用户" value="user"></el-option>
            </el-select>
            <el-select v-model="searchForm.status" placeholder="状态" style="width: 120px; margin-right: 10px;">
              <el-option label="全部" value=""></el-option>
              <el-option label="启用" value="1"></el-option>
              <el-option label="禁用" value="0"></el-option>
            </el-select>
            <el-button type="primary" @click="loadUsers" :loading="loading">搜索</el-button>
            <el-button type="primary" @click="openAddDialog">添加用户</el-button>
          </div>
        </div>
      </template>
      <el-table v-loading="loading" :data="users" style="width: 100%">
        <el-table-column prop="id" label="ID" width="80"></el-table-column>
        <el-table-column prop="username" label="用户名"></el-table-column>
        <el-table-column prop="email" label="邮箱"></el-table-column>
        <el-table-column prop="phone" label="手机号" width="120"></el-table-column>
        <el-table-column prop="role" label="角色" width="100">
          <template #default="scope">
            <el-select v-model="scope.row.role" @change="changeRole(scope.row.id, scope.row.role)" size="small" :disabled="updating.includes(scope.row.id)">
              <el-option label="管理员" value="admin"></el-option>
              <el-option label="用户" value="user"></el-option>
            </el-select>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="scope">
            <el-switch v-model="scope.row.status" @change="changeStatus(scope.row.id, scope.row.status)" :disabled="updating.includes(scope.row.id)" />
          </template>
        </el-table-column>
        <el-table-column prop="createdAt" label="创建时间" width="180"></el-table-column>
        <el-table-column label="操作" width="150">
          <template #default="scope">
            <el-button type="primary" size="small" @click="openEditDialog(scope.row)">编辑</el-button>
            <el-button type="danger" size="small" @click="deleteUser(scope.row.id)" :loading="deleting.includes(scope.row.id)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
      <div v-if="error" class="error-message">
        <el-alert
          title="获取用户列表失败"
          type="error"
          :closable="false"
          show-icon
        />
        <el-button type="primary" @click="loadUsers" style="margin-top: 10px">重试</el-button>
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

    <!-- 添加/编辑用户对话框 -->
    <el-dialog v-model="dialogVisible" :title="dialogTitle" width="600px">
      <el-form :model="form" :rules="rules" ref="formRef" label-width="100px">
        <el-form-item label="用户名" prop="username">
          <el-input v-model="form.username" placeholder="请输入用户名"></el-input>
        </el-form-item>
        <el-form-item label="密码" prop="password" v-if="!form.id">
          <el-input v-model="form.password" type="password" placeholder="请输入密码"></el-input>
        </el-form-item>
        <el-form-item label="邮箱" prop="email">
          <el-input v-model="form.email" placeholder="请输入邮箱"></el-input>
        </el-form-item>
        <el-form-item label="手机号" prop="phone">
          <el-input v-model="form.phone" placeholder="请输入手机号"></el-input>
        </el-form-item>
        <el-form-item label="角色" prop="role">
          <el-select v-model="form.role" placeholder="请选择角色">
            <el-option label="管理员" value="admin"></el-option>
            <el-option label="用户" value="user"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="状态">
          <el-switch v-model="form.status" />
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

const users = ref([])
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)
const dialogVisible = ref(false)
const dialogTitle = ref('添加用户')
const formRef = ref(null)
const loading = ref(false)
const error = ref(false)
const deleting = ref([])
const submitting = ref(false)
const updating = ref([])

const form = reactive({
  id: null,
  username: '',
  password: '',
  email: '',
  phone: '',
  role: 'user',
  status: 1
})

const searchForm = reactive({
  keyword: '',
  role: '',
  status: ''
})

const rules = {
  username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
  password: [{ required: true, message: '请输入密码', trigger: 'blur' }],
  email: [{ required: true, message: '请输入邮箱', trigger: 'blur' }],
  phone: [{ required: true, message: '请输入手机号', trigger: 'blur' }]
}

const loadUsers = async () => {
  loading.value = true
  error.value = false
  try {
    const response = await axios.get('/api/user/admin/list', {
      params: {
        keyword: searchForm.keyword,
        role: searchForm.role,
        status: searchForm.status,
        page: currentPage.value,
        size: pageSize.value
      }
    })
    users.value = response.data.data
    total.value = response.data.total
  } catch (err) {
    console.error('获取用户列表失败:', err)
    error.value = true
  } finally {
    loading.value = false
  }
}

const openAddDialog = () => {
  dialogTitle.value = '添加用户'
  Object.assign(form, {
    id: null,
    username: '',
    password: '',
    email: '',
    phone: '',
    role: 'user',
    status: 1
  })
  dialogVisible.value = true
}

const openEditDialog = (row) => {
  dialogTitle.value = '编辑用户'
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
      await axios.put('/api/user/admin/update', form)
      ElMessage.success('用户更新成功')
    } else {
      // 添加
      await axios.post('/api/user/admin/add', form)
      ElMessage.success('用户添加成功')
    }
    
    dialogVisible.value = false
    loadUsers()
  } catch (err) {
    console.error('保存用户失败:', err)
    if (err.name !== 'Error') {
      ElMessage.error('请检查表单填写是否正确')
    } else {
      ElMessage.error('保存用户失败')
    }
  } finally {
    submitting.value = false
  }
}

const deleteUser = async (id) => {
  try {
    await ElMessageBox.confirm('确定要删除这个用户吗？', '删除确认', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    
    deleting.value.push(id)
    await axios.delete(`/api/user/admin/delete/${id}`)
    ElMessage.success('用户删除成功')
    loadUsers()
  } catch (err) {
    if (err !== 'cancel') {
      console.error('删除用户失败:', err)
      ElMessage.error('删除用户失败')
    }
  } finally {
    deleting.value = deleting.value.filter(item => item !== id)
  }
}

const changeRole = async (userId, role) => {
  updating.value.push(userId)
  try {
    await axios.put('/api/user/admin/change-role', {
      userId: userId,
      role: role
    })
    ElMessage.success('用户角色更新成功')
  } catch (err) {
    console.error('修改用户角色失败:', err)
    ElMessage.error('修改用户角色失败')
  } finally {
    updating.value = updating.value.filter(id => id !== userId)
  }
}

const changeStatus = async (userId, status) => {
  updating.value.push(userId)
  try {
    await axios.put('/api/user/admin/change-status', {
      userId: userId,
      status: status ? 1 : 0
    })
    ElMessage.success('用户状态更新成功')
  } catch (err) {
    console.error('修改用户状态失败:', err)
    ElMessage.error('修改用户状态失败')
  } finally {
    updating.value = updating.value.filter(id => id !== userId)
  }
}

const handleSizeChange = (size) => {
  pageSize.value = size
  loadUsers()
}

const handleCurrentChange = (current) => {
  currentPage.value = current
  loadUsers()
}

onMounted(() => {
  loadUsers()
})
</script>

<style scoped>
.user-container {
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
  
  .search-container .el-input,
  .search-container .el-select {
    flex: 1;
    min-width: 120px;
  }
}
</style>