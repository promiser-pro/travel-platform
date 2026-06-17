<template>
  <div class="admin-login-container">
    <div class="login-card">
      <div class="login-header">
        <h1>旅游管理后台</h1>
        <p>请输入管理员账号和密码</p>
      </div>
      
      <div class="login-form">
        <el-form :model="loginForm" :rules="rules" ref="loginFormRef" label-width="80px">
          <el-form-item label="用户名" prop="username">
            <el-input v-model="loginForm.username" placeholder="请输入管理员账号" />
          </el-form-item>
          <el-form-item label="密码" prop="password">
            <el-input v-model="loginForm.password" type="password" placeholder="请输入密码" />
          </el-form-item>
          <el-form-item>
            <el-button type="primary" :loading="loading" @click="handleLogin" style="width: 100%;">
              登录
            </el-button>
          </el-form-item>
        </el-form>
      </div>
      
      <div class="login-footer">
        <p>© 2024 旅游管理后台</p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '../../stores/user'

const router = useRouter()
const userStore = useUserStore()

const loginFormRef = ref(null)
const loading = ref(false)
const loginForm = reactive({
  username: 'admin',
  password: 'admin123'
})

const rules = {
  username: [
    { required: true, message: '请输入用户名', trigger: 'blur' }
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' }
  ]
}

const handleLogin = async () => {
  if (!loginFormRef.value) return
  
  await loginFormRef.value.validate(async (valid) => {
    if (valid) {
      loading.value = true
      try {
        // 模拟管理员登录
        if (loginForm.username === 'admin' && loginForm.password === 'admin123') {
          // 存储管理员信息
          const adminUser = {
            id: 1,
            username: 'admin',
            role: 'admin',
            avatar: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=admin%20avatar%20professional%20business%20portrait&image_size=square'
          }
          
          // 存储token和用户信息
          localStorage.setItem('accessToken', 'admin_token_123456')
          localStorage.setItem('user', JSON.stringify(adminUser))
          
          // 跳转到后台仪表盘
          router.push('/admin/dashboard')
        } else {
          ElMessage.error('用户名或密码错误')
        }
      } catch (error) {
        console.error('登录失败:', error)
        ElMessage.error('登录失败，请重试')
      } finally {
        loading.value = false
      }
    }
  })
}
</script>

<style scoped>
.admin-login-container {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
}

.login-card {
  width: 100%;
  max-width: 400px;
  background: rgba(30, 20, 15, 0.75);
  backdrop-filter: blur(16px);
  border: 1px solid rgba(255, 200, 150, 0.25);
  border-radius: 24px;
  padding: 40px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.5);
}

.login-header {
  text-align: center;
  margin-bottom: 30px;
}

.login-header h1 {
  font-size: 24px;
  font-weight: 700;
  color: #fff;
  margin-bottom: 10px;
}

.login-header p {
  font-size: 14px;
  color: rgba(255, 255, 255, 0.7);
}

.login-form {
  margin-bottom: 30px;
}

.login-form .el-form-item {
  margin-bottom: 20px;
}

.login-form .el-input {
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 200, 150, 0.3);
  border-radius: 12px;
}

.login-form .el-input__wrapper {
  background: transparent;
}

.login-form .el-input__inner {
  color: #fff;
}

.login-form .el-input__placeholder {
  color: rgba(255, 255, 255, 0.5);
}

.login-form .el-button {
  background: linear-gradient(135deg, #ff9a9e 0%, #fecfef 50%, #fecfef 100%);
  border: none;
  color: #333;
  font-weight: 600;
  border-radius: 12px;
  padding: 12px;
  font-size: 16px;
}

.login-form .el-button:hover {
  background: linear-gradient(135deg, #ff8a8e 0%, #febfef 50%, #febfef 100%);
}

.login-footer {
  text-align: center;
  font-size: 12px;
  color: rgba(255, 255, 255, 0.5);
}

@media (max-width: 768px) {
  .login-card {
    padding: 30px 20px;
  }
}
</style>