<template>
  <div class="state-sync-monitor">
    <el-card class="box-card">
      <template #header>
        <div class="card-header">
          <span>状态同步监控</span>
          <div class="sync-control">
            <span class="sync-toggle-label">{{ syncEnabled ? '同步已开启' : '同步已关闭' }}</span>
            <el-switch 
              v-model="syncEnabled" 
              active-color="#409EFF" 
              inactive-color="#C0C4CC"
              @change="handleSyncToggle"
            />
          </div>
        </div>
      </template>

      <!-- 同步状态概览 -->
      <div class="sync-overview">
        <div class="sync-actions">
          <el-button 
            type="primary" 
            size="small" 
            @click="triggerSync" 
            :loading="syncStatus.inProgress"
            :disabled="!syncEnabled || syncStatus.inProgress"
          >
            {{ syncStatus.inProgress ? '同步中...' : '立即同步' }}
          </el-button>
        </div>
        <el-row :gutter="20">
          <el-col :span="6">
            <div class="overview-item">
              <div class="overview-label">同步状态</div>
              <div class="overview-value" :class="syncStatus.success ? 'success' : syncStatus.error ? 'error' : 'pending'">
                {{ syncStatus.success ? '成功' : syncStatus.error ? '失败' : '未执行' }}
              </div>
            </div>
          </el-col>
          <el-col :span="6">
            <div class="overview-item">
              <div class="overview-label">上次同步</div>
              <div class="overview-value">{{ formatTime(syncStatus.lastSync) }}</div>
            </div>
          </el-col>
          <el-col :span="6">
            <div class="overview-item">
              <div class="overview-label">状态项数量</div>
              <div class="overview-value">{{ stateItemsCount }}</div>
            </div>
          </el-col>
          <el-col :span="6">
            <div class="overview-item">
              <div class="overview-label">核心数据</div>
              <div class="overview-value" :class="coreDataValid ? 'success' : 'warning'">
                {{ coreDataValid ? '正常' : '待验证' }}
              </div>
            </div>
          </el-col>
        </el-row>
      </div>

      <!-- 同步统计 -->
      <div class="sync-statistics" v-if="syncStatus.statistics">
        <el-divider content-position="left">同步统计</el-divider>
        <el-row :gutter="20">
          <el-col :span="6">
            <div class="stat-item">
              <div class="stat-label">总数据项</div>
              <div class="stat-value">{{ syncStatus.statistics.total }}</div>
            </div>
          </el-col>
          <el-col :span="6">
            <div class="stat-item success">
              <div class="stat-label">成功</div>
              <div class="stat-value">{{ syncStatus.statistics.success }}</div>
            </div>
          </el-col>
          <el-col :span="6">
            <div class="stat-item error">
              <div class="stat-label">失败</div>
              <div class="stat-value">{{ syncStatus.statistics.failed }}</div>
            </div>
          </el-col>
          <el-col :span="6">
            <div class="stat-item">
              <div class="stat-label">总耗时</div>
              <div class="stat-value">{{ syncStatus.statistics.duration }}ms</div>
            </div>
          </el-col>
        </el-row>
      </div>

      <!-- 同步详情 -->
      <div class="sync-details" v-if="syncStatus.details">
        <el-divider content-position="left">同步详情</el-divider>
        <el-descriptions :column="1" border>
          <el-descriptions-item label="校验码">
            {{ syncStatus.details.checksum }}
          </el-descriptions-item>
          <el-descriptions-item label="同步时间">
            {{ formatTime(syncStatus.details.timestamp) }}
          </el-descriptions-item>
          <el-descriptions-item label="核心数据验证">
            <el-tag :type="syncStatus.details.coreDataValidated ? 'success' : 'warning'">
              {{ syncStatus.details.coreDataValidated ? '通过' : '未通过' }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="捕获耗时">
            {{ syncStatus.details.captureDuration }}ms
          </el-descriptions-item>
          <el-descriptions-item label="封装耗时">
            {{ syncStatus.details.encapsulateDuration }}ms
          </el-descriptions-item>
          <el-descriptions-item label="同步耗时">
            {{ syncStatus.details.syncDuration }}ms
          </el-descriptions-item>
          <el-descriptions-item label="验证耗时">
            {{ syncStatus.details.validateDuration }}ms
          </el-descriptions-item>
        </el-descriptions>
      </div>

      <!-- 状态栏同步功能 -->
      <div class="status-bar">
        <el-divider content-position="left">同步状态</el-divider>
        <div class="status-items">
          <div 
            v-for="(item, key) in syncStatus.syncItems" 
            :key="key"
            class="status-item"
            :class="item.status"
          >
            <div class="status-item-header">
              <span class="status-item-name">{{ getSyncItemName(key) }}</span>
              <el-tag :type="getStatusType(item.status)" size="small">
                {{ getStatusText(item.status) }}
              </el-tag>
            </div>
            <div class="status-item-body">
              <div class="status-item-info">
                <span class="info-item">时间: {{ formatTime(item.timestamp) }}</span>
                <span class="info-item">耗时: {{ item.duration }}ms</span>
              </div>
              <div v-if="item.error" class="status-item-error">
                <el-alert
                  :title="item.error.message"
                  :type="'error'"
                  :closable="false"
                  show-icon
                >
                  <template #default>
                    <div class="error-details">
                      <p><strong>错误类型:</strong> {{ item.error.type }}</p>
                      <p><strong>错误代码:</strong> {{ item.error.code }}</p>
                      <p><strong>详细信息:</strong> {{ item.error.details }}</p>
                      <div v-if="item.error.suggestions" class="error-suggestions">
                        <p><strong>建议解决步骤:</strong></p>
                        <ul>
                          <li v-for="(suggestion, index) in item.error.suggestions" :key="index">
                            {{ suggestion }}
                          </li>
                        </ul>
                      </div>
                    </div>
                  </template>
                </el-alert>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 同步数据报告 -->
      <div class="sync-report">
        <el-divider content-position="left">同步数据报告</el-divider>
        <el-button type="info" size="small" @click="generateReport">
          生成同步报告
        </el-button>
        <div v-if="syncReport" class="report-content">
          <h4>同步数据报告</h4>
          <div class="report-section">
            <h5>已成功同步的数据项</h5>
            <el-table :data="successSyncItems" style="width: 100%">
              <el-table-column prop="name" label="数据名称" width="150" />
              <el-table-column prop="type" label="数据类型" width="100" />
              <el-table-column prop="timestamp" label="同步时间" width="180">
                <template #default="scope">
                  {{ formatTime(scope.row.timestamp) }}
                </template>
              </el-table-column>
              <el-table-column prop="duration" label="耗时(ms)" width="100" />
            </el-table>
          </div>
          <div class="report-section" v-if="failedSyncItems.length > 0">
            <h5>未成功同步的数据项</h5>
            <el-table :data="failedSyncItems" style="width: 100%">
              <el-table-column prop="name" label="数据名称" width="150" />
              <el-table-column prop="type" label="数据类型" width="100" />
              <el-table-column prop="timestamp" label="同步时间" width="180">
                <template #default="scope">
                  {{ formatTime(scope.row.timestamp) }}
                </template>
              </el-table-column>
              <el-table-column prop="duration" label="耗时(ms)" width="100" />
              <el-table-column prop="error" label="失败原因">
                <template #default="scope">
                  <el-popover
                    placement="top"
                    :width="400"
                    trigger="hover"
                  >
                    <div class="error-popover">
                      <p><strong>错误类型:</strong> {{ scope.row.error.type }}</p>
                      <p><strong>错误代码:</strong> {{ scope.row.error.code }}</p>
                      <p><strong>详细信息:</strong> {{ scope.row.error.details }}</p>
                    </div>
                    <template #reference>
                      <span class="error-text">{{ scope.row.error.message }}</span>
                    </template>
                  </el-popover>
                </template>
              </el-table-column>
            </el-table>
          </div>
        </div>
      </div>

      <!-- 同步日志 -->
      <div class="sync-logs">
        <el-divider content-position="left">同步日志</el-divider>
        <el-timeline>
          <el-timeline-item 
            v-for="(log, index) in syncLogs" 
            :key="index"
            :type="getLogType(log.status)"
            :timestamp="formatTime(log.timestamp)"
          >
            <el-card>
              <h4>{{ log.message }}</h4>
              <div v-if="log.details" class="log-details">
                <pre>{{ JSON.stringify(log.details, null, 2) }}</pre>
              </div>
            </el-card>
          </el-timeline-item>
        </el-timeline>
        <div v-if="syncLogs.length === 0" class="empty-logs">
          暂无同步日志
        </div>
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue';
import { ElMessage } from 'element-plus';
import syncService from '../services/syncService';
import stateSyncService from '../services/stateSyncService';

// 响应式数据
const syncEnabled = ref(false);
const syncStatus = ref({
  lastSync: null,
  inProgress: false,
  success: false,
  error: null,
  details: null,
  syncItems: {
    user: { status: 'pending', timestamp: null, error: null, duration: 0 },
    order: { status: 'pending', timestamp: null, error: null, duration: 0 },
    scenic: { status: 'pending', timestamp: null, error: null, duration: 0 },
    hotel: { status: 'pending', timestamp: null, error: null, duration: 0 },
    route: { status: 'pending', timestamp: null, error: null, duration: 0 },
    comment: { status: 'pending', timestamp: null, error: null, duration: 0 },
    recommended: { status: 'pending', timestamp: null, error: null, duration: 0 }
  },
  statistics: {
    total: 0,
    success: 0,
    failed: 0,
    duration: 0
  }
});
const stateItemsList = ref([]);
const syncLogs = ref([]);
const syncReport = ref(null);

// 计算属性
const stateItemsCount = computed(() => stateItemsList.value.length);
const coreDataValid = computed(() => syncStatus.value.details?.coreDataValidated || false);

// 同步数据报告计算属性
const successSyncItems = computed(() => {
  if (!syncStatus.value.syncItems) return [];
  return Object.entries(syncStatus.value.syncItems)
    .filter(([key, item]) => item.status === 'success')
    .map(([key, item]) => ({
      name: getSyncItemName(key),
      type: 'module',
      timestamp: item.timestamp,
      duration: item.duration
    }));
});

const failedSyncItems = computed(() => {
  if (!syncStatus.value.syncItems) return [];
  return Object.entries(syncStatus.value.syncItems)
    .filter(([key, item]) => item.status === 'error')
    .map(([key, item]) => ({
      name: getSyncItemName(key),
      type: 'module',
      timestamp: item.timestamp,
      duration: item.duration,
      error: item.error
    }));
});

// 方法
const formatTime = (timestamp) => {
  if (!timestamp) return '未执行';
  const date = new Date(timestamp);
  return date.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  });
};

const getPriorityType = (priority) => {
  switch (priority) {
    case 'high': return 'danger';
    case 'medium': return 'warning';
    case 'low': return 'info';
    default: return '';
  }
};

const getLogType = (status) => {
  switch (status) {
    case 'success': return 'success';
    case 'error': return 'danger';
    case 'warning': return 'warning';
    default: return 'info';
  }
};

const getSyncItemName = (key) => {
  const names = {
    user: '用户数据',
    order: '订单数据',
    scenic: '景点数据',
    hotel: '酒店数据',
    route: '线路数据',
    comment: '评论数据',
    recommended: '推荐数据'
  };
  return names[key] || key;
};

const getStatusType = (status) => {
  switch (status) {
    case 'success': return 'success';
    case 'error': return 'danger';
    case 'pending': return 'warning';
    default: return '';
  }
};

const getStatusText = (status) => {
  switch (status) {
    case 'success': return '成功';
    case 'error': return '失败';
    case 'pending': return '待同步';
    default: return status;
  }
};

const triggerSync = async () => {
  console.log('开始触发同步');
  try {
    // 开始同步时立即更新UI
    console.log('更新UI');
    updateSyncStatus();
    
    console.log('调用syncService.syncData()');
    await syncService.syncData();
    
    // 同步完成后更新UI
    console.log('同步完成，更新UI');
    updateSyncStatus();
  } catch (error) {
    console.error('触发同步失败:', error);
    // 错误时更新UI
    updateSyncStatus();
  }
};

const generateReport = () => {
  syncReport.value = stateSyncService.generateSyncReport();
};

const handleSyncToggle = (value) => {
  // 模拟状态切换的反馈
  if (value) {
    // 显示开启同步的提示
    ElMessage({
      message: '同步功能已开启',
      type: 'success',
      duration: 2000
    });
  } else {
    // 显示关闭同步的提示
    ElMessage({
      message: '同步功能已关闭',
      type: 'info',
      duration: 2000
    });
  }
};

const updateSyncStatus = () => {
  const status = syncService.getSyncStatus();
  // 转换syncService的状态格式为组件所需的格式
  syncStatus.value = {
    lastSync: status.lastSync,
    inProgress: status.isSyncing,
    success: status.success,
    error: status.error,
    details: null,
    syncItems: {
      user: { 
        status: status.lastSyncTime.userInfo ? 'success' : 'pending', 
        timestamp: status.lastSyncTime.userInfo ? new Date(status.lastSyncTime.userInfo).toISOString() : null, 
        error: null, 
        duration: 0 
      },
      order: { 
        status: status.lastSyncTime.orderData ? 'success' : 'pending', 
        timestamp: status.lastSyncTime.orderData ? new Date(status.lastSyncTime.orderData).toISOString() : null, 
        error: null, 
        duration: 0 
      },
      scenic: { 
        status: status.lastSyncTime.scenicData ? 'success' : 'pending', 
        timestamp: status.lastSyncTime.scenicData ? new Date(status.lastSyncTime.scenicData).toISOString() : null, 
        error: null, 
        duration: 0 
      },
      hotel: { 
        status: status.lastSyncTime.hotelData ? 'success' : 'pending', 
        timestamp: status.lastSyncTime.hotelData ? new Date(status.lastSyncTime.hotelData).toISOString() : null, 
        error: null, 
        duration: 0 
      },
      route: { 
        status: status.lastSyncTime.routeData ? 'success' : 'pending', 
        timestamp: status.lastSyncTime.routeData ? new Date(status.lastSyncTime.routeData).toISOString() : null, 
        error: null, 
        duration: 0 
      },
      comment: { 
        status: status.lastSyncTime.commentData ? 'success' : 'pending', 
        timestamp: status.lastSyncTime.commentData ? new Date(status.lastSyncTime.commentData).toISOString() : null, 
        error: null, 
        duration: 0 
      },
      recommended: { 
        status: 'pending', 
        timestamp: null, 
        error: null, 
        duration: 0 
      }
    },
    statistics: {
      total: 7,
      success: Object.values(status.lastSyncTime).filter(time => time).length,
      failed: 7 - Object.values(status.lastSyncTime).filter(time => time).length,
      duration: 0
    }
  };
  syncLogs.value = [];
};

const loadStateItems = () => {
  stateItemsList.value = stateSyncService.getStateItems清单();
};

// 实时更新同步状态
const startRealTimeUpdate = () => {
  // 立即更新一次
  updateSyncStatus();
  
  // 设置定时器，每500毫秒更新一次，确保实时性
  const interval = setInterval(() => {
    updateSyncStatus();
  }, 500); // 每500毫秒更新一次，提高实时性
  
  // 组件卸载时清除定时器
  return () => clearInterval(interval);
};

// 生命周期
onMounted(() => {
  // 初始化同步服务
  syncService.init();
  loadStateItems();
  updateSyncStatus();
  // 启动实时更新
  const cleanup = startRealTimeUpdate();
  
  // 组件卸载时清理
  return cleanup;
});
</script>

<style scoped>
.state-sync-monitor {
  padding: 20px;
  background-color: #f9fafb;
  min-height: 100vh;
}

.box-card {
  border-radius: 12px !important;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1) !important;
  border: none !important;
  overflow: hidden;
  transition: all 0.3s ease;
}

.box-card:hover {
  box-shadow: 0 4px 16px 0 rgba(0, 0, 0, 0.15) !important;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 20px;
  background-color: #ffffff;
  border-bottom: 1px solid #f0f0f0;
}

.card-header span {
  font-size: 18px;
  font-weight: 600;
  color: #303133;
}

.sync-control {
  display: flex;
  align-items: center;
  gap: 12px;
}

.sync-toggle-label {
  font-size: 14px;
  color: #606266;
  font-weight: 500;
}

.sync-overview {
  margin: 20px;
}

.sync-actions {
  margin-bottom: 20px;
  display: flex;
  justify-content: flex-end;
}

.overview-item {
  background: #ffffff;
  padding: 20px;
  border-radius: 10px;
  text-align: center;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  transition: all 0.3s ease;
  border: 1px solid #f0f0f0;
}

.overview-item:hover {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  transform: translateY(-2px);
}

.overview-label {
  font-size: 14px;
  color: #606266;
  margin-bottom: 8px;
  font-weight: 500;
}

.overview-value {
  font-size: 20px;
  font-weight: 600;
  transition: all 0.3s ease;
}

.overview-value.success {
  color: #67c23a;
}

.overview-value.error {
  color: #f56c6c;
}

.overview-value.pending {
  color: #909399;
}

.sync-statistics {
  margin: 20px;
}

.stat-item {
  background: #ffffff;
  padding: 20px;
  border-radius: 10px;
  text-align: center;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  transition: all 0.3s ease;
  border: 1px solid #f0f0f0;
}

.stat-item:hover {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  transform: translateY(-2px);
}

.stat-item.success {
  background: #f0f9eb;
  border: 1px solid #e1f3d8;
}

.stat-item.error {
  background: #fef0f0;
  border: 1px solid #fde2e2;
}

.stat-label {
  font-size: 14px;
  color: #606266;
  margin-bottom: 8px;
  font-weight: 500;
}

.stat-value {
  font-size: 20px;
  font-weight: 600;
}

.stat-item.success .stat-value {
  color: #67c23a;
}

.stat-item.error .stat-value {
  color: #f56c6c;
}

.sync-details,
.status-bar,
.sync-report,
.sync-logs {
  margin: 20px;
}

.status-items {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.status-item {
  padding: 20px;
  border-radius: 10px;
  border: 1px solid #ebeef5;
  background: #ffffff;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  transition: all 0.3s ease;
}

.status-item:hover {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.status-item.success {
  border-color: #e1f3d8;
  background: #f0f9eb;
}

.status-item.error {
  border-color: #fde2e2;
  background: #fef0f0;
}

.status-item.pending {
  border-color: #ebeef5;
  background: #ecf5ff;
}

.status-item-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.status-item-name {
  font-weight: 600;
  font-size: 15px;
  color: #303133;
}

.status-item-info {
  display: flex;
  gap: 24px;
  font-size: 13px;
  color: #606266;
  margin-bottom: 12px;
}

.status-item-error {
  margin-top: 12px;
}

.error-details {
  font-size: 13px;
  line-height: 1.5;
}

.error-details p {
  margin: 6px 0;
}

.error-suggestions {
  margin-top: 12px;
}

.error-suggestions ul {
  margin: 6px 0 0 20px;
  padding: 0;
}

.error-suggestions li {
  margin: 4px 0;
  font-size: 12px;
}

.report-content {
  margin-top: 16px;
  padding: 20px;
  background: #ffffff;
  border-radius: 10px;
  overflow-x: auto;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  border: 1px solid #f0f0f0;
}

.report-content h4 {
  margin-top: 0;
  margin-bottom: 20px;
  font-size: 16px;
  font-weight: 600;
  color: #303133;
}

.report-section {
  margin-bottom: 24px;
}

.report-section h5 {
  margin-top: 0;
  margin-bottom: 12px;
  font-size: 14px;
  font-weight: 600;
  color: #303133;
}

.error-text {
  color: #f56c6c;
  cursor: pointer;
  text-decoration: underline;
  font-size: 13px;
}

.error-popover {
  font-size: 13px;
  line-height: 1.5;
}

.error-popover p {
  margin: 6px 0;
}

.log-details {
  margin-top: 12px;
  padding: 12px;
  background: #f5f7fa;
  border-radius: 6px;
  overflow-x: auto;
  border: 1px solid #ebeef5;
}

.log-details pre {
  margin: 0;
  font-size: 13px;
  line-height: 1.5;
  color: #303133;
}

.empty-logs {
  text-align: center;
  color: #909399;
  padding: 30px;
  background: #f5f7fa;
  border-radius: 10px;
  border: 1px solid #ebeef5;
  margin-top: 16px;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .state-sync-monitor {
    padding: 10px;
  }
  
  .card-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }
  
  .sync-control {
    width: 100%;
    justify-content: space-between;
  }
  
  .overview-item,
  .stat-item {
    padding: 15px;
  }
  
  .status-item {
    padding: 15px;
  }
}
</style>