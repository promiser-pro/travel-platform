<template>
  <div class="settings-container">
    <el-card class="box-card">
      <template #header>
        <div class="card-header">
          <span>系统设置</span>
        </div>
      </template>
      <el-form :model="settings" :rules="rules" ref="settingsFormRef" label-width="150px">
        <el-form-item label="系统名称" prop="systemName">
          <el-input v-model="settings.systemName" placeholder="请输入系统名称"></el-input>
        </el-form-item>
        <el-form-item label="系统版本" prop="systemVersion">
          <el-input v-model="settings.systemVersion" placeholder="请输入系统版本"></el-input>
        </el-form-item>
        <el-form-item label="系统描述" prop="systemDescription">
          <el-input type="textarea" v-model="settings.systemDescription" placeholder="请输入系统描述" rows="3"></el-input>
        </el-form-item>
        <el-form-item label="管理员邮箱" prop="adminEmail">
          <el-input v-model="settings.adminEmail" placeholder="请输入管理员邮箱"></el-input>
        </el-form-item>
        <el-form-item label="联系电话" prop="contactPhone">
          <el-input v-model="settings.contactPhone" placeholder="请输入联系电话"></el-input>
        </el-form-item>
        <el-form-item label="网站地址" prop="websiteUrl">
          <el-input v-model="settings.websiteUrl" placeholder="请输入网站地址"></el-input>
        </el-form-item>
        <el-form-item label="数据备份频率">
          <el-select v-model="settings.backupFrequency" placeholder="请选择备份频率">
            <el-option label="每天" value="daily"></el-option>
            <el-option label="每周" value="weekly"></el-option>
            <el-option label="每月" value="monthly"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="自动清理日志">
          <el-switch v-model="settings.autoCleanLogs" />
        </el-form-item>
        <el-form-item label="日志保留天数" prop="logRetentionDays">
          <el-input-number v-model="settings.logRetentionDays" :min="1" :max="365" placeholder="请输入保留天数"></el-input-number>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="saveSettings">保存设置</el-button>
          <el-button @click="resetSettings">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>
    <el-card class="box-card" style="margin-top: 20px;">
      <template #header>
        <div class="card-header">
          <span>系统信息</span>
        </div>
      </template>
      <el-descriptions :column="1" border>
        <el-descriptions-item label="系统名称">{{ settings.systemName }}</el-descriptions-item>
        <el-descriptions-item label="系统版本">{{ settings.systemVersion }}</el-descriptions-item>
        <el-descriptions-item label="运行环境">{{ environmentInfo.os }}</el-descriptions-item>
        <el-descriptions-item label="Java版本">{{ environmentInfo.javaVersion }}</el-descriptions-item>
        <el-descriptions-item label="服务器时间">{{ environmentInfo.serverTime }}</el-descriptions-item>
        <el-descriptions-item label="启动时间">{{ environmentInfo.startTime }}</el-descriptions-item>
      </el-descriptions>
    </el-card>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import axios from 'axios'

const settingsFormRef = ref(null)
const settings = reactive({
  systemName: '旅游管理系统',
  systemVersion: '1.0.0',
  systemDescription: '旅游景点管理系统，用于管理景点、订单、用户等信息',
  adminEmail: 'admin@example.com',
  contactPhone: '13800138000',
  websiteUrl: 'http://localhost:3000',
  backupFrequency: 'weekly',
  autoCleanLogs: true,
  logRetentionDays: 30
})

const environmentInfo = reactive({
  os: 'Windows 10',
  javaVersion: '17.0.1',
  serverTime: new Date().toLocaleString(),
  startTime: new Date().toLocaleString()
})

const rules = {
  systemName: [{ required: true, message: '请输入系统名称', trigger: 'blur' }],
  systemVersion: [{ required: true, message: '请输入系统版本', trigger: 'blur' }],
  adminEmail: [{ required: true, message: '请输入管理员邮箱', trigger: 'blur' }],
  contactPhone: [{ required: true, message: '请输入联系电话', trigger: 'blur' }],
  websiteUrl: [{ required: true, message: '请输入网站地址', trigger: 'blur' }],
  logRetentionDays: [{ required: true, message: '请输入日志保留天数', trigger: 'blur' }]
}

const saveSettings = async () => {
  try {
    // 模拟保存设置
    console.log('保存设置:', settings)
    // 实际项目中应该调用后端 API 保存设置
    // await axios.post('/api/settings/save', settings)
    alert('设置保存成功')
  } catch (error) {
    console.error('保存设置失败:', error)
    alert('保存设置失败')
  }
}

const resetSettings = () => {
  Object.assign(settings, {
    systemName: '旅游管理系统',
    systemVersion: '1.0.0',
    systemDescription: '旅游景点管理系统，用于管理景点、订单、用户等信息',
    adminEmail: 'admin@example.com',
    contactPhone: '13800138000',
    websiteUrl: 'http://localhost:3000',
    backupFrequency: 'weekly',
    autoCleanLogs: true,
    logRetentionDays: 30
  })
}

onMounted(() => {
  // 模拟获取系统信息
  environmentInfo.serverTime = new Date().toLocaleString()
  environmentInfo.startTime = new Date(Date.now() - 3600000).toLocaleString() // 模拟1小时前启动
})
</script>

<style scoped>
.settings-container {
  width: 100%;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
</style>