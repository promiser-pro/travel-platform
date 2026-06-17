<template>
  <div class="api-config-container">
    <el-card shadow="hover">
      <template #header>
        <div class="card-header">
          <span>API配置管理</span>
        </div>
      </template>
      
      <div class="config-content">
        <div class="button-group">
          <el-button type="primary" @click="fetchApiInfo" :loading="loading">
            <el-icon><i class="el-icon-refresh"></i></el-icon>
            获取API URL和端口
          </el-button>
          <el-button type="success" @click="fetchFrontendUrlInfo" :loading="frontendLoading">
            <el-icon><i class="el-icon-link"></i></el-icon>
            获取前端服务网址
          </el-button>
        </div>
        
        <el-divider></el-divider>
        
        <el-alert
          v-if="apiInfo"
          :title="`API连接状态: ${apiInfo.status}`"
          :type="apiInfo.status === 'connected' ? 'success' : apiInfo.status === 'disconnected' ? 'warning' : 'error'"
          show-icon
          :closable="false"
        />
        
        <el-form v-if="apiInfo" label-width="120px">
          <el-form-item label="后端服务状态">
            <el-tag :type="apiInfo.health ? 'success' : 'danger'">
              {{ apiInfo.health ? '正常' : '不可用' }}
            </el-tag>
          </el-form-item>
          
          <el-form-item label="后端服务端口">
            <el-input v-model="apiInfo.port" disabled />
          </el-form-item>
          
          <el-form-item label="API基础URL">
            <el-input v-model="apiInfo.apiBaseUrl" disabled />
          </el-form-item>
          
          <el-form-item label="最后更新时间">
            <el-input v-model="apiInfo.lastUpdated" disabled />
          </el-form-item>
          
          <el-form-item v-if="apiInfo.error" label="错误信息">
            <el-input v-model="apiInfo.error" type="textarea" disabled />
          </el-form-item>
        </el-form>
        
        <el-divider v-if="frontendUrlInfo">前端服务API信息</el-divider>
        
        <el-form v-if="frontendUrlInfo" label-width="120px">
          <el-form-item label="API基础URL">
            <el-input v-model="frontendUrlInfo.frontendApiBaseUrl" disabled />
          </el-form-item>
          
          <el-form-item label="API服务端口">
            <el-input v-model="frontendUrlInfo.frontendApiPort" disabled />
          </el-form-item>
          
          <el-form-item label="API端点列表">
            <el-input v-model="frontendApiEndpoints" type="textarea" :rows="5" disabled />
          </el-form-item>
          
          <el-form-item label="最后更新时间">
            <el-input v-model="frontendUrlInfo.lastUpdated" disabled />
          </el-form-item>
        </el-form>
        
        <el-empty v-else-if="!apiInfo" description="点击按钮获取API信息" />
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import apiConfigService from '../services/apiConfig'

const loading = ref(false)
const frontendLoading = ref(false)
const apiInfo = ref(null)
const frontendUrlInfo = ref(null)
const frontendApiEndpoints = ref('')

// 格式化时间为YYYY-MM-DD HH:MM:SS格式
const formatLocalTime = () => {
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  const hours = String(now.getHours()).padStart(2, '0')
  const minutes = String(now.getMinutes()).padStart(2, '0')
  const seconds = String(now.getSeconds()).padStart(2, '0')
  return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`
}

const fetchApiInfo = async () => {
  loading.value = true
  try {
    const info = await apiConfigService.getApiConnectionInfo()
    // 更新最后更新时间为本地当前时间
    info.lastUpdated = formatLocalTime()
    apiInfo.value = info
  } catch (error) {
    console.error('获取API信息失败:', error)
    apiInfo.value = {
      health: false,
      port: '未知',
      apiBaseUrl: '未知',
      lastUpdated: formatLocalTime(),
      status: 'error',
      error: error.message
    }
  } finally {
    loading.value = false
  }
}

const fetchFrontendUrlInfo = async () => {
  frontendLoading.value = true
  try {
    const info = await apiConfigService.getFrontendUrlInfo()
    if (info) {
      // 更新最后更新时间为本地当前时间
      info.lastUpdated = formatLocalTime()
      frontendUrlInfo.value = info
      // 处理API端点列表
      if (info.frontendApiEndpoints && Array.isArray(info.frontendApiEndpoints)) {
        frontendApiEndpoints.value = info.frontendApiEndpoints.join('\n')
      } else {
        frontendApiEndpoints.value = '无可用API端点信息'
      }
    } else {
      frontendUrlInfo.value = {
        frontendApiBaseUrl: '未知',
        frontendApiPort: '未知',
        lastUpdated: formatLocalTime(),
        error: '获取前端服务API信息失败'
      }
      frontendApiEndpoints.value = '无可用API端点信息'
    }
  } catch (error) {
    console.error('获取前端服务API信息失败:', error)
    frontendUrlInfo.value = {
      frontendApiBaseUrl: '未知',
      frontendApiPort: '未知',
      lastUpdated: formatLocalTime(),
      error: error.message
    }
    frontendApiEndpoints.value = '无可用API端点信息'
  } finally {
    frontendLoading.value = false
  }
}
</script>

<style scoped>
.api-config-container {
  padding: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.config-content {
  margin-top: 20px;
}

.button-group {
  display: flex;
  gap: 10px;
  margin-bottom: 20px;
}

.el-form {
  margin-top: 20px;
}

.el-form-item {
  margin-bottom: 20px;
}

.el-divider {
  margin: 20px 0;
}
</style>