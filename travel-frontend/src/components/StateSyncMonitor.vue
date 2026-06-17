<template>
  <div class="state-sync-monitor">
    <!-- 页面头部 -->
    <header class="page-header">
      <div class="container">
        <div class="header-content">
          <div class="header-badge">数据管理</div>
          <h1>同步测试中心</h1>
          <p>管理系统数据同步，确保数据一致性与完整性</p>
        </div>
      </div>
    </header>
    
    <!-- 主要内容区域 -->
    <main class="main-content">
      <div class="container">
        <!-- 核心控制区域 -->
        <section class="control-section">
          <div class="control-card">
            <div class="control-header">
              <h2>同步控制</h2>
              <p>管理系统同步功能的开启与关闭</p>
            </div>
            <div class="control-body">
              <!-- 同步开关 -->
              <div class="sync-toggle-container">
                <div class="toggle-info">
                  <h3>自动同步</h3>
                  <p>开启后系统将定期自动执行数据同步</p>
                </div>
                <label class="toggle-switch">
                  <input type="checkbox" v-model="syncEnabled" @change="handleSyncToggle">
                  <span class="toggle-slider"></span>
                  <span class="toggle-track"></span>
                  <span class="toggle-text">{{ syncEnabled ? '开启' : '关闭' }}</span>
                </label>
              </div>
              
              <!-- 状态反馈 -->
              <div v-if="statusMessage" class="status-feedback" :class="statusType">
                <span class="status-icon">{{ statusIcon }}</span>
                <span class="status-text">{{ statusMessage }}</span>
              </div>
              
              <!-- 立即同步按钮 -->
              <div class="sync-actions">
                <button class="btn-primary" @click="triggerSync" :disabled="!syncEnabled || syncStatus.inProgress">
                  <span v-if="syncStatus.inProgress" class="loading-spinner"></span>
                  <span v-if="syncStatus.inProgress">同步中...</span>
                  <span v-else>
                    <i class="btn-icon">🔄</i>
                    立即同步
                  </span>
                </button>
                <div class="sync-info">
                  <span class="last-sync" v-if="syncStatus.lastSync">
                    上次同步: {{ formatTime(syncStatus.lastSync) }}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>
        
        <!-- 详细信息区域 -->
        <section class="details-section">
          <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <!-- 同步状态卡片 -->
            <div class="status-card">
              <div class="card-header">
                <h2>同步状态</h2>
                <div class="status-indicator" :class="syncStatusClass"></div>
              </div>
              <div class="card-body">
                <div class="status-item">
                  <span class="status-label">当前状态:</span>
                  <span class="status-value" :class="syncStatusClass">
                    <i class="status-icon" :class="syncStatusClass">{{ getStatusIcon(syncStatus) }}</i>
                    {{ getStatusText(syncStatus) }}
                  </span>
                </div>
                <div class="status-item">
                  <span class="status-label">同步模式:</span>
                  <span class="status-value">{{ syncEnabled ? '自动' : '手动' }}</span>
                </div>
                <div class="status-item">
                  <span class="status-label">核心数据:</span>
                  <span class="status-value" :class="coreDataValid ? 'success' : 'warning'">
                    {{ coreDataValid ? '正常' : '待验证' }}
                  </span>
                </div>
              </div>
            </div>
            
            <!-- 同步统计卡片 -->
            <div class="config-card">
              <div class="card-header">
                <h2>同步统计</h2>
                <button class="btn-secondary small" @click="generateReport">
                  <i class="btn-icon">📊</i>
                  生成报告
                </button>
              </div>
              <div class="card-body">
                <div class="sync-statistics">
                  <div class="stat-grid">
                    <div class="stat-item">
                      <span class="stat-label">总数据项</span>
                      <span class="stat-value">{{ syncStatus.statistics.total }}</span>
                    </div>
                    <div class="stat-item success">
                      <span class="stat-label">成功</span>
                      <span class="stat-value">{{ syncStatus.statistics.success }}</span>
                    </div>
                    <div class="stat-item error">
                      <span class="stat-label">失败</span>
                      <span class="stat-value">{{ syncStatus.statistics.failed }}</span>
                    </div>
                    <div class="stat-item">
                      <span class="stat-label">总耗时</span>
                      <span class="stat-value">{{ syncStatus.statistics.duration }}ms</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            
            <!-- 同步详情卡片 -->
            <div class="history-card">
              <div class="card-header">
                <h2>同步详情</h2>
                <button class="btn-secondary small" @click="refreshStatus">
                  <i class="btn-icon">🔄</i>
                  刷新
                </button>
              </div>
              <div class="card-body">
                <div v-if="syncStatus.details" class="sync-details">
                  <div class="detail-item">
                    <span class="detail-label">同步时间:</span>
                    <span class="detail-value">{{ formatTime(syncStatus.details.timestamp) }}</span>
                  </div>
                  <div class="detail-item">
                    <span class="detail-label">核心数据验证:</span>
                    <span class="detail-value" :class="syncStatus.details.coreDataValidated ? 'success' : 'warning'">{{ syncStatus.details.coreDataValidated ? '通过' : '未通过' }}</span>
                  </div>
                  <div class="detail-item">
                    <span class="detail-label">总耗时:</span>
                    <span class="detail-value">{{ syncStatus.details.totalDuration }}ms</span>
                  </div>
                </div>
                <div v-else class="empty-state">
                  <div class="empty-icon">📋</div>
                  <p>暂无同步详情</p>
                </div>
              </div>
            </div>
            
            <!-- 同步项目卡片 -->
            <div class="api-test-card">
              <div class="card-header">
                <h2>同步项目</h2>
                <span class="item-count">{{ Object.keys(syncStatus.syncItems).length }} 项</span>
              </div>
              <div class="card-body">
                <!-- 成功项目 -->
                <div v-if="successfulSyncItems.length > 0" class="sync-section">
                  <div class="section-header success">
                    <span class="section-title">成功同步</span>
                    <span class="section-count">{{ successfulSyncItems.length }} 项</span>
                  </div>
                  <div class="status-items">
                    <div 
                      v-for="(item, key) in syncStatus.syncItems" 
                      :key="key"
                      v-if="item.status === 'success'"
                      class="status-item success"
                    >
                      <div class="status-item-header">
                        <span class="status-item-name">{{ getSyncItemName(key) }}</span>
                        <span class="status-item-badge success">成功</span>
                      </div>
                      <div class="status-item-body">
                        <div class="status-item-info">
                          <span class="info-item">时间: {{ formatTime(item.timestamp) }}</span>
                          <span class="info-item">耗时: {{ item.duration }}ms</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                
                <!-- 失败项目 -->
                <div v-if="failedSyncItems.length > 0" class="sync-section">
                  <div class="section-header error">
                    <span class="section-title">失败同步</span>
                    <span class="section-count">{{ failedSyncItems.length }} 项</span>
                  </div>
                  <div class="status-items">
                    <div 
                      v-for="(item, key) in syncStatus.syncItems" 
                      :key="key"
                      v-if="item.status === 'error'"
                      class="status-item error"
                    >
                      <div class="status-item-header">
                        <span class="status-item-name">{{ getSyncItemName(key) }}</span>
                        <span class="status-item-badge error">失败</span>
                      </div>
                      <div class="status-item-body">
                        <div class="status-item-info">
                          <span class="info-item">时间: {{ formatTime(item.timestamp) }}</span>
                          <span class="info-item">耗时: {{ item.duration }}ms</span>
                        </div>
                        <div v-if="item.error" class="status-item-error">
                          <div class="error-message">{{ item.error.message }}</div>
                          <div v-if="item.error.code" class="error-code">错误代码: {{ item.error.code }}</div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                
                <!-- 待同步项目 -->
                <div v-if="pendingSyncItems.length > 0" class="sync-section">
                  <div class="section-header pending">
                    <span class="section-title">待同步</span>
                    <span class="section-count">{{ pendingSyncItems.length }} 项</span>
                  </div>
                  <div class="status-items">
                    <div 
                      v-for="(item, key) in syncStatus.syncItems" 
                      :key="key"
                      v-if="item.status === 'pending'"
                      class="status-item pending"
                    >
                      <div class="status-item-header">
                        <span class="status-item-name">{{ getSyncItemName(key) }}</span>
                        <span class="status-item-badge pending">待同步</span>
                      </div>
                    </div>
                  </div>
                </div>
                
                <!-- 空状态 -->
                <div v-if="Object.keys(syncStatus.syncItems).length === 0" class="empty-state">
                  <div class="empty-icon">📋</div>
                  <p>暂无同步项目</p>
                </div>
              </div>
            </div>
          </div>
          
          <!-- 同步日志卡片 -->
          <div class="logs-card">
            <div class="card-header">
              <h2>同步日志</h2>
              <button class="btn-secondary small" @click="clearLogs" :disabled="syncLogs.length === 0">
                <i class="btn-icon">🗑️</i>
                清除日志
              </button>
            </div>
            <div class="card-body">
              <div v-if="syncLogs.length > 0" class="log-list">
                <div v-for="(log, index) in syncLogs" :key="index" class="log-item" :class="log.status">
                  <div class="log-header">
                    <span class="log-status" :class="log.status">
                      <i class="status-icon" :class="log.status">{{ getLogIcon(log.status) }}</i>
                      {{ log.message }}
                    </span>
                    <span class="log-time">{{ formatTime(log.timestamp) }}</span>
                  </div>
                  <div v-if="log.details" class="log-details">
                    <!-- 显示同步统计信息 -->
                    <div v-if="log.details.statistics" class="log-statistics">
                      <div class="log-stat-item">
                        <span class="log-stat-label">总项目:</span>
                        <span class="log-stat-value">{{ log.details.statistics.total }}</span>
                      </div>
                      <div class="log-stat-item">
                        <span class="log-stat-label">成功:</span>
                        <span class="log-stat-value success">{{ log.details.statistics.success }}</span>
                      </div>
                      <div class="log-stat-item">
                        <span class="log-stat-label">失败:</span>
                        <span class="log-stat-value error">{{ log.details.statistics.failed }}</span>
                      </div>
                      <div class="log-stat-item">
                        <span class="log-stat-label">总耗时:</span>
                        <span class="log-stat-value">{{ log.details.statistics.duration }}ms</span>
                      </div>
                    </div>
                    
                    <!-- 显示同步项目状态 -->
                    <div v-if="log.details.syncItems" class="log-sync-items">
                      <div class="log-section-title">同步项目状态:</div>
                      <div class="log-item-list">
                        <div 
                          v-for="(item, key) in log.details.syncItems" 
                          :key="key"
                          class="log-item-status"
                          :class="item.status"
                        >
                          <span class="log-item-name">{{ getSyncItemName(key) }}</span>
                          <span class="log-item-status-badge" :class="item.status">{{ getStatusText(item.status) }}</span>
                          <span v-if="item.error" class="log-item-error">{{ item.error.message }}</span>
                        </div>
                      </div>
                    </div>
                    
                    <!-- 显示错误信息 -->
                    <div v-if="log.details.error" class="log-error-details">
                      <div class="log-section-title">错误信息:</div>
                      <div class="log-error-message">{{ log.details.error.message }}</div>
                      <div v-if="log.details.error.code" class="log-error-code">错误代码: {{ log.details.error.code }}</div>
                    </div>
                  </div>
                </div>
              </div>
              <div v-else class="empty-state">
                <div class="empty-icon">📄</div>
                <p>暂无同步日志</p>
              </div>
            </div>
          </div>
        </section>
      </div>
    </main>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue';
import stateSyncService from '../services/stateSyncService';

// 响应式数据
const syncEnabled = ref(true);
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

// 状态反馈
const statusMessage = ref('');
const statusType = ref('info');

// 自动同步定时器
let autoSyncTimer = null;

// 计算属性
const stateItemsCount = computed(() => stateItemsList.value.length);
const coreDataValid = computed(() => syncStatus.value.details?.coreDataValidated || false);

// 计算同步项目状态分组
const successfulSyncItems = computed(() => {
  return Object.entries(syncStatus.value.syncItems)
    .filter(([_, item]) => item.status === 'success')
    .map(([key, item]) => ({ key, ...item }));
});

const failedSyncItems = computed(() => {
  return Object.entries(syncStatus.value.syncItems)
    .filter(([_, item]) => item.status === 'error')
    .map(([key, item]) => ({ key, ...item }));
});

const pendingSyncItems = computed(() => {
  return Object.entries(syncStatus.value.syncItems)
    .filter(([_, item]) => item.status === 'pending')
    .map(([key, item]) => ({ key, ...item }));
});

// 计算同步状态类名
const syncStatusClass = computed(() => {
  if (syncStatus.value.inProgress) return 'syncing';
  if (syncStatus.value.success) return 'success';
  if (syncStatus.value.error) return 'error';
  return 'idle';
});

// 计算状态图标
const statusIcon = computed(() => {
  switch (statusType.value) {
    case 'success': return '✓';
    case 'error': return '!';
    case 'info': return 'ℹ';
    default: return 'ℹ';
  }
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

const getStatusText = (status) => {
  switch (status) {
    case 'success': return '成功';
    case 'error': return '失败';
    case 'pending': return '待同步';
    default: return status;
  }
};

const getStatusIcon = (status) => {
  if (status.inProgress) return '🔄';
  if (status.success) return '✓';
  if (status.error) return '!';
  return '▶';
};

const getLogIcon = (status) => {
  switch (status) {
    case 'success': return '✓';
    case 'error': return '!';
    case 'warning': return '⚠';
    default: return 'ℹ';
  }
};

const handleSyncToggle = () => {
  if (syncEnabled.value) {
    showStatusMessage('同步已开启，系统将定期自动执行同步', 'success');
    startAutoSync();
  } else {
    showStatusMessage('同步已关闭，需要手动执行同步', 'info');
    stopAutoSync();
  }
};

const triggerSync = async () => {
  try {
    // 开始同步时立即更新UI
    updateSyncStatus();
    
    const result = await stateSyncService.triggerSync();
    
    // 同步完成后更新UI
    updateSyncStatus();
    
    if (result.success) {
      showStatusMessage('同步完成，所有项目已成功同步', 'success');
    } else {
      showStatusMessage(`同步失败: ${result.message}`, 'error');
      // 触发告警
      stateSyncService.triggerAlert(result.message);
    }
  } catch (error) {
    console.error('触发同步失败:', error);
    showStatusMessage(`同步失败: ${error.message}`, 'error');
    // 错误时更新UI
    updateSyncStatus();
  }
};

const generateReport = () => {
  syncReport.value = stateSyncService.generateSyncReport();
  showStatusMessage('同步报告已生成', 'success');
};

const refreshStatus = () => {
  updateSyncStatus();
  showStatusMessage('状态已刷新', 'info');
};

const clearLogs = () => {
  syncLogs.value = [];
  showStatusMessage('同步日志已清除', 'info');
};

const updateSyncStatus = () => {
  const status = stateSyncService.getSyncStatus();
  syncStatus.value = status;
  syncLogs.value = status.logs || [];
};

const loadStateItems = () => {
  stateItemsList.value = stateSyncService.getStateItemsList();
};

const showStatusMessage = (message, type = 'info') => {
  statusMessage.value = message;
  statusType.value = type;
  
  // 3秒后自动清除消息
  setTimeout(() => {
    statusMessage.value = '';
  }, 3000);
};

// 启动自动同步
const startAutoSync = () => {
  if (autoSyncTimer) {
    clearInterval(autoSyncTimer);
  }
  
  // 每5分钟自动同步一次
  autoSyncTimer = setInterval(() => {
    triggerSync();
  }, 5 * 60 * 1000);
};

// 停止自动同步
const stopAutoSync = () => {
  if (autoSyncTimer) {
    clearInterval(autoSyncTimer);
    autoSyncTimer = null;
  }
};

// 实时更新同步状态
const startRealTimeUpdate = () => {
  // 立即更新一次
  updateSyncStatus();
  
  // 设置定时器，每500毫秒更新一次，确保实时性
  const interval = setInterval(() => {
    updateSyncStatus();
  }, 500);
  
  // 组件卸载时清除定时器
  return () => clearInterval(interval);
};

// 生命周期
onMounted(() => {
  loadStateItems();
  updateSyncStatus();
  // 启动实时更新
  const cleanup = startRealTimeUpdate();
  
  // 如果同步已开启，启动自动同步
  if (syncEnabled.value) {
    startAutoSync();
  }
  
  // 组件卸载时清理
  onUnmounted(() => {
    cleanup();
    stopAutoSync();
  });
});
</script>

<style scoped>
/* 全局样式 */
.state-sync-monitor {
  min-height: 100vh;
  background-color: #f9fafb;
  font-family: 'Inter', 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
  color: #374151;
}

/* 容器 */
.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 20px;
}

/* 页面头部 */
.page-header {
  background: linear-gradient(135deg, #1e3a8a 0%, #3b82f6 100%);
  color: white;
  padding: 60px 0;
  margin-bottom: 40px;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
}

.header-content {
  text-align: center;
}

.header-badge {
  display: inline-block;
  background: rgba(255, 255, 255, 0.2);
  padding: 6px 16px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  margin-bottom: 16px;
}

.header-content h1 {
  font-size: 36px;
  font-weight: 700;
  margin-bottom: 12px;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.header-content p {
  font-size: 18px;
  opacity: 0.9;
  margin: 0;
  max-width: 600px;
  margin-left: auto;
  margin-right: auto;
}

/* 主要内容 */
.main-content {
  padding-bottom: 60px;
}

/* 控制区域 */
.control-section {
  margin-bottom: 40px;
}

.control-card {
  background: white;
  border-radius: 12px;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
  padding: 32px;
  border: 1px solid #e5e7eb;
  transition: all 0.3s ease;
}

.control-card:hover {
  box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05);
  transform: translateY(-2px);
}

.control-header {
  margin-bottom: 24px;
}

.control-header h2 {
  font-size: 24px;
  font-weight: 600;
  color: #1f2937;
  margin-bottom: 8px;
}

.control-header p {
  color: #6b7280;
  margin: 0;
}

/* 同步开关容器 */
.sync-toggle-container {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
  padding: 20px;
  background: #f3f4f6;
  border-radius: 8px;
  transition: all 0.3s ease;
}

.sync-toggle-container:hover {
  background: #e5e7eb;
}

.toggle-info h3 {
  font-size: 18px;
  font-weight: 600;
  color: #1f2937;
  margin-bottom: 4px;
}

.toggle-info p {
  color: #6b7280;
  margin: 0;
  font-size: 14px;
}

/* 切换开关 */
.toggle-switch {
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 12px;
  cursor: pointer;
}

.toggle-switch input {
  opacity: 0;
  width: 0;
  height: 0;
}

.toggle-track {
  position: relative;
  width: 60px;
  height: 30px;
  background-color: #d1d5db;
  border-radius: 15px;
  transition: all 0.3s ease;
}

.toggle-slider {
  position: absolute;
  top: 2px;
  left: 2px;
  width: 26px;
  height: 26px;
  background-color: white;
  border-radius: 50%;
  transition: all 0.3s ease;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.2);
  z-index: 2;
}

.toggle-text {
  font-size: 14px;
  font-weight: 600;
  color: #6b7280;
  transition: all 0.3s ease;
}

input:checked + .toggle-slider {
  transform: translateX(30px);
  box-shadow: 0 2px 4px rgba(59, 130, 246, 0.3);
}

input:checked ~ .toggle-track {
  background-color: #3b82f6;
}

input:checked ~ .toggle-text {
  color: #3b82f6;
  font-weight: 600;
}

/* 状态反馈 */
.status-feedback {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 16px;
  border-radius: 8px;
  margin-bottom: 24px;
  font-size: 14px;
  font-weight: 500;
  transition: all 0.3s ease;
  animation: slideIn 0.3s ease;
}

@keyframes slideIn {
  from {
    opacity: 0;
    transform: translateY(-10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.status-feedback.success {
  background-color: #d1fae5;
  color: #065f46;
  border-left: 4px solid #10b981;
}

.status-feedback.error {
  background-color: #fee2e2;
  color: #b91c1c;
  border-left: 4px solid #ef4444;
}

.status-feedback.info {
  background-color: #dbeafe;
  color: #1e40af;
  border-left: 4px solid #3b82f6;
}

.status-icon {
  font-weight: bold;
  font-size: 16px;
}

/* 同步操作 */
.sync-actions {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

/* 按钮样式 */
.btn-primary,
.btn-secondary {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 12px 24px;
  border: none;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  position: relative;
  overflow: hidden;
}

.btn-primary {
  background-color: #3b82f6;
  color: white;
}

.btn-primary:hover:not(:disabled) {
  background-color: #2563eb;
  transform: translateY(-1px);
  box-shadow: 0 4px 6px rgba(59, 130, 246, 0.3);
}

.btn-secondary {
  background-color: white;
  color: #374151;
  border: 1px solid #d1d5db;
}

.btn-secondary:hover:not(:disabled) {
  background-color: #f9fafb;
  border-color: #9ca3af;
  transform: translateY(-1px);
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.btn-primary:disabled,
.btn-secondary:disabled {
  opacity: 0.6;
  cursor: not-allowed;
  transform: none;
  box-shadow: none;
}

.btn-small {
  padding: 8px 16px;
  font-size: 12px;
}

.btn-icon {
  font-size: 16px;
}

/* 加载动画 */
.loading-spinner {
  width: 16px;
  height: 16px;
  border: 2px solid rgba(255, 255, 255, 0.3);
  border-radius: 50%;
  border-top-color: white;
  animation: spin 1s ease-in-out infinite;
}

/* 同步信息 */
.sync-info {
  font-size: 14px;
  color: #6b7280;
}

.last-sync {
  font-weight: 500;
}

/* 详细信息区域 */
.details-section {
  margin-top: 40px;
}

/* 网格布局 */
.grid {
  display: grid;
}

.grid-cols-1 {
  grid-template-columns: 1fr;
}

.lg\:grid-cols-2 {
  grid-template-columns: repeat(2, 1fr);
}

.gap-6 {
  gap: 24px;
}

/* 卡片样式 */
.status-card,
.config-card,
.history-card,
.api-test-card,
.logs-card {
  background: white;
  border-radius: 12px;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
  border: 1px solid #e5e7eb;
  overflow: hidden;
  transition: all 0.3s ease;
  margin-bottom: 24px;
}

.status-card:hover,
.config-card:hover,
.history-card:hover,
.api-test-card:hover,
.logs-card:hover {
  box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05);
  transform: translateY(-2px);
}

/* 卡片头部 */
.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px 24px;
  border-bottom: 1px solid #e5e7eb;
  background: #f9fafb;
}

.card-header h2 {
  font-size: 18px;
  font-weight: 600;
  color: #1f2937;
  margin: 0;
}

.item-count {
  font-size: 14px;
  color: #6b7280;
  font-weight: 500;
}

/* 卡片主体 */
.card-body {
  padding: 24px;
}

/* 状态项目 */
.status-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
  padding: 12px;
  background: #f9fafb;
  border-radius: 8px;
  transition: all 0.3s ease;
}

.status-item:hover {
  background: #f3f4f6;
}

.status-item:last-child {
  margin-bottom: 0;
}

.status-label {
  font-size: 14px;
  font-weight: 500;
  color: #6b7280;
}

.status-value {
  font-size: 16px;
  font-weight: 600;
  color: #1f2937;
  display: flex;
  align-items: center;
  gap: 8px;
}

.status-value.success {
  color: #059669;
}

.status-value.error {
  color: #dc2626;
}

.status-value.warning {
  color: #d97706;
}

.status-value.syncing {
  color: #2563eb;
  animation: pulse 2s infinite;
}

/* 统计网格 */
.stat-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 16px;
}

.stat-item {
  padding: 16px;
  background: #f9fafb;
  border-radius: 8px;
  text-align: center;
  transition: all 0.3s ease;
}

.stat-item:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
}

.stat-item.success {
  background: #f0fdf4;
  border: 1px solid #d1fae5;
}

.stat-item.error {
  background: #fef2f2;
  border: 1px solid #fee2e2;
}

.stat-label {
  display: block;
  font-size: 14px;
  color: #6b7280;
  margin-bottom: 8px;
}

.stat-value {
  font-size: 20px;
  font-weight: 700;
  color: #1f2937;
}

.stat-item.success .stat-value {
  color: #059669;
}

.stat-item.error .stat-value {
  color: #dc2626;
}

/* 详情项目 */
.detail-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
  padding: 8px 0;
  border-bottom: 1px solid #f3f4f6;
}

.detail-item:last-child {
  margin-bottom: 0;
  border-bottom: none;
}

.detail-label {
  font-size: 14px;
  color: #6b7280;
  font-weight: 500;
}

.detail-value {
  font-size: 14px;
  color: #1f2937;
  font-weight: 500;
}

.detail-value.success {
  color: #059669;
}

.detail-value.warning {
  color: #d97706;
}

/* 同步项目状态 */
.status-items {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.status-item {
  padding: 16px;
  border-radius: 8px;
  border: 1px solid #e5e7eb;
  background: #f9fafb;
  transition: all 0.3s ease;
}

.status-item:hover {
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
  transform: translateY(-2px);
}

.status-item.success {
  border-color: #d1fae5;
  background: #f0fdf4;
}

.status-item.error {
  border-color: #fee2e2;
  background: #fef2f2;
}

.status-item.pending {
  border-color: #dbeafe;
  background: #eff6ff;
}

.status-item-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.status-item-name {
  font-weight: 600;
  font-size: 14px;
  color: #1f2937;
}

.status-item-badge {
  padding: 4px 12px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 600;
}

.status-item-badge.success {
  background: #d1fae5;
  color: #065f46;
}

.status-item-badge.error {
  background: #fee2e2;
  color: #b91c1c;
}

.status-item-badge.pending {
  background: #dbeafe;
  color: #1e40af;
}

.status-item-info {
  display: flex;
  gap: 20px;
  font-size: 12px;
  color: #6b7280;
  margin-bottom: 8px;
}

.status-item-error {
  margin-top: 8px;
  padding: 8px;
  background: #fee2e2;
  border-radius: 4px;
  font-size: 12px;
  color: #b91c1c;
}

.error-message {
  font-weight: 500;
}

.error-code {
  font-size: 11px;
  margin-top: 4px;
  opacity: 0.8;
}

/* 同步项目分组样式 */
.sync-section {
  margin-bottom: 24px;
  border-radius: 8px;
  overflow: hidden;
  border: 1px solid #e5e7eb;
}

.sync-section:last-child {
  margin-bottom: 0;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 16px;
  font-weight: 600;
  font-size: 14px;
}

.section-header.success {
  background: #f0fdf4;
  color: #065f46;
  border-bottom: 1px solid #d1fae5;
}

.section-header.error {
  background: #fef2f2;
  color: #b91c1c;
  border-bottom: 1px solid #fee2e2;
}

.section-header.pending {
  background: #eff6ff;
  color: #1e40af;
  border-bottom: 1px solid #dbeafe;
}

.section-title {
  display: flex;
  align-items: center;
  gap: 8px;
}

.section-count {
  font-size: 12px;
  opacity: 0.8;
  background: rgba(255, 255, 255, 0.5);
  padding: 2px 8px;
  border-radius: 10px;
}

/* 日志详情样式 */
.log-statistics {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  margin-bottom: 12px;
  padding-bottom: 12px;
  border-bottom: 1px solid #e5e7eb;
}

.log-stat-item {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
}

.log-stat-label {
  color: #6b7280;
  font-weight: 500;
}

.log-stat-value {
  font-weight: 600;
  color: #1f2937;
}

.log-stat-value.success {
  color: #059669;
}

.log-stat-value.error {
  color: #dc2626;
}

.log-section-title {
  font-size: 12px;
  font-weight: 600;
  color: #6b7280;
  margin: 12px 0 8px;
}

.log-item-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.log-item-status {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 8px;
  border-radius: 4px;
  font-size: 12px;
  background: rgba(0, 0, 0, 0.02);
}

.log-item-status.success {
  border-left: 3px solid #10b981;
}

.log-item-status.error {
  border-left: 3px solid #ef4444;
}

.log-item-status.pending {
  border-left: 3px solid #3b82f6;
}

.log-item-name {
  flex: 1;
  font-weight: 500;
  color: #1f2937;
}

.log-item-status-badge {
  padding: 2px 8px;
  border-radius: 10px;
  font-size: 10px;
  font-weight: 600;
}

.log-item-status-badge.success {
  background: #d1fae5;
  color: #065f46;
}

.log-item-status-badge.error {
  background: #fee2e2;
  color: #b91c1c;
}

.log-item-status-badge.pending {
  background: #dbeafe;
  color: #1e40af;
}

.log-item-error {
  font-size: 11px;
  color: #dc2626;
  flex: 2;
}

.log-error-details {
  padding: 8px;
  background: #fef2f2;
  border-radius: 4px;
  border-left: 3px solid #ef4444;
}

.log-error-message {
  font-size: 12px;
  color: #b91c1c;
  margin-bottom: 4px;
}

.log-error-code {
  font-size: 11px;
  color: #b91c1c;
  opacity: 0.8;
}

/* 日志列表 */
.log-list {
  max-height: 300px;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.log-item {
  padding: 16px;
  border-radius: 8px;
  background: #f9fafb;
  border-left: 4px solid transparent;
  transition: all 0.3s ease;
}

.log-item:hover {
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
  transform: translateX(5px);
}

.log-item.success {
  border-left-color: #10b981;
  background: #f0fdf4;
}

.log-item.error {
  border-left-color: #ef4444;
  background: #fef2f2;
}

.log-item.warning {
  border-left-color: #f59e0b;
  background: #fef3c7;
}

.log-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.log-status {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  font-weight: 600;
}

.log-status.success {
  color: #059669;
}

.log-status.error {
  color: #dc2626;
}

.log-status.warning {
  color: #d97706;
}

.log-time {
  font-size: 12px;
  color: #6b7280;
}

.log-details {
  margin-top: 8px;
  padding: 12px;
  background: #f3f4f6;
  border-radius: 4px;
  overflow-x: auto;
}

.log-details pre {
  margin: 0;
  font-size: 12px;
  line-height: 1.4;
  color: #374151;
}

/* 空状态 */
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 40px 20px;
  text-align: center;
  color: #6b7280;
  gap: 12px;
  background: #f9fafb;
  border-radius: 8px;
  transition: all 0.3s ease;
}

.empty-state:hover {
  background: #f3f4f6;
}

.empty-icon {
  font-size: 48px;
  opacity: 0.5;
  transition: all 0.3s ease;
}

.empty-state:hover .empty-icon {
  opacity: 0.7;
  transform: scale(1.1);
}

.empty-state p {
  margin: 0;
  font-size: 14px;
}

/* 状态指示器 */
.status-indicator {
  width: 12px;
  height: 12px;
  border-radius: 50%;
  transition: all 0.3s ease;
  position: relative;
}

.status-indicator.syncing {
  background: #3b82f6;
  animation: pulse 2s infinite;
}

.status-indicator.success {
  background: #10b981;
}

.status-indicator.error {
  background: #ef4444;
}

.status-indicator.idle {
  background: #9ca3af;
}

/* 响应式布局 */
@media (max-width: 768px) {
  .lg\:grid-cols-2 {
    grid-template-columns: 1fr;
  }
  
  .sync-toggle-container {
    flex-direction: column;
    align-items: flex-start;
    gap: 16px;
  }
  
  .sync-actions {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }
  
  .btn-primary,
  .btn-secondary {
    width: 100%;
    justify-content: center;
  }
  
  .header-content h1 {
    font-size: 28px;
  }
  
  .control-card {
    padding: 24px;
  }
  
  .stat-grid {
    grid-template-columns: 1fr;
  }
}

/* 动画 */
@keyframes spin {
  to { transform: rotate(360deg); }
}

@keyframes pulse {
  0%, 100% {
    opacity: 1;
  }
  50% {
    opacity: 0.5;
  }
}

/* 滚动条样式 */
.log-list::-webkit-scrollbar {
  width: 6px;
}

.log-list::-webkit-scrollbar-track {
  background: #f1f1f1;
  border-radius: 3px;
}

.log-list::-webkit-scrollbar-thumb {
  background: #c1c1c1;
  border-radius: 3px;
  transition: all 0.3s ease;
}

.log-list::-webkit-scrollbar-thumb:hover {
  background: #a1a1a1;
}
</style>