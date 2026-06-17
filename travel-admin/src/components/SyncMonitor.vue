<template>
  <el-card class="sync-monitor-card">
    <template #header>
      <div class="card-header">
        <span>同步监控</span>
        <el-button size="small" @click="refreshData" type="primary" :loading="loading">
          刷新数据
        </el-button>
        <el-button size="small" @click="exportData" type="info">
          导出数据
        </el-button>
      </div>
    </template>

    <!-- 同步状态 -->
    <el-row :gutter="20">
      <el-col :span="8">
        <el-card shadow="hover" class="status-card">
          <template #header>
            <div class="card-title">同步状态</div>
          </template>
          <div class="status-item">
            <span class="status-label">同步状态:</span>
            <el-tag :type="syncStatus.isSyncing ? 'warning' : (syncStatus.success ? 'success' : 'danger')">
              {{ syncStatus.isSyncing ? '同步中' : (syncStatus.success ? '同步成功' : '同步失败') }}
            </el-tag>
          </div>
          <div class="status-item">
            <span class="status-label">上次同步:</span>
            <span>{{ formatTime(syncStatus.lastSync) }}</span>
          </div>
          <div class="status-item">
            <span class="status-label">队列长度:</span>
            <span>{{ syncStatus.queueLength || 0 }}</span>
          </div>
          <div v-if="syncStatus.error" class="status-item error">
            <span class="status-label">错误信息:</span>
            <span>{{ syncStatus.error }}</span>
          </div>
        </el-card>
      </el-col>

      <!-- 数据一致性 -->
      <el-col :span="8">
        <el-card shadow="hover" class="consistency-card">
          <template #header>
            <div class="card-title">数据一致性</div>
          </template>
          <div v-if="dataConsistency.local" class="consistency-items">
            <div v-for="(count, key) in dataConsistency.local" :key="key" class="consistency-item">
              <span class="consistency-label">{{ getDataTypeName(key) }}:</span>
              <span>{{ count }} 条</span>
            </div>
          </div>
          <div v-else class="consistency-empty">
            暂无数据
          </div>
        </el-card>
      </el-col>

      <!-- 性能数据 -->
      <el-col :span="8">
        <el-card shadow="hover" class="performance-card">
          <template #header>
            <div class="card-title">性能数据</div>
          </template>
          <div class="performance-item">
            <span class="performance-label">平均同步时间:</span>
            <span>{{ performanceData.averageSyncTime.toFixed(2) }} ms</span>
          </div>
          <div class="performance-item">
            <span class="performance-label">最长同步时间:</span>
            <span>{{ performanceData.maxSyncTime.toFixed(2) }} ms</span>
          </div>
          <div class="performance-item">
            <span class="performance-label">最短同步时间:</span>
            <span>{{ performanceData.minSyncTime.toFixed(2) }} ms</span>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 错误和告警 -->
    <el-row :gutter="20" style="margin-top: 20px;">
      <!-- 错误记录 -->
      <el-col :span="12">
        <el-card shadow="hover" class="errors-card">
          <template #header>
            <div class="card-title">
              错误记录
              <el-button size="small" @click="clearErrors" type="danger" :disabled="errors.length === 0">
                清除
              </el-button>
            </div>
          </template>
          <el-empty v-if="errors.length === 0" description="暂无错误记录" />
          <el-timeline v-else>
            <el-timeline-item
              v-for="(error, index) in errors.slice(-5)"
              :key="index"
              type="danger"
              :timestamp="formatTime(error.timestamp)"
            >
              <div class="error-item">
                <div class="error-message">{{ error.message }}</div>
                <div v-if="error.type" class="error-type">{{ error.type }}</div>
              </div>
            </el-timeline-item>
          </el-timeline>
          <el-button v-if="errors.length > 5" size="small" @click="showAllErrors" type="text">
            查看全部 {{ errors.length }} 条错误
          </el-button>
        </el-card>
      </el-col>

      <!-- 告警记录 -->
      <el-col :span="12">
        <el-card shadow="hover" class="alerts-card">
          <template #header>
            <div class="card-title">
              告警记录
              <el-button size="small" @click="clearAlerts" type="warning" :disabled="alerts.length === 0">
                清除
              </el-button>
            </div>
          </template>
          <el-empty v-if="alerts.length === 0" description="暂无告警记录" />
          <el-timeline v-else>
            <el-timeline-item
              v-for="(alert, index) in alerts.slice(-5)"
              :key="index"
              :type="getAlertType(alert.level)"
              :timestamp="formatTime(alert.timestamp)"
            >
              <div class="alert-item">
                <div class="alert-message">{{ alert.message }}</div>
                <div v-if="alert.details" class="alert-details">{{ alert.details }}</div>
              </div>
            </el-timeline-item>
          </el-timeline>
          <el-button v-if="alerts.length > 5" size="small" @click="showAllAlerts" type="text">
            查看全部 {{ alerts.length }} 条告警
          </el-button>
        </el-card>
      </el-col>
    </el-row>

    <!-- 详细报告 -->
    <el-card shadow="hover" style="margin-top: 20px;">
      <template #header>
        <div class="card-title">监控报告</div>
      </template>
      <el-button size="small" @click="generateReport" type="primary">
        生成报告
      </el-button>
      <el-divider />
      <div v-if="report" class="report-content">
        <h4>报告摘要</h4>
        <el-descriptions :column="3">
          <el-descriptions-item label="上次同步">
            {{ formatTime(report.summary.lastSync) }}
          </el-descriptions-item>
          <el-descriptions-item label="同步状态">
            <el-tag :type="report.summary.syncSuccess ? 'success' : 'danger'">
              {{ report.summary.syncSuccess ? '成功' : '失败' }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="平均同步时间">
            {{ report.summary.averageSyncTime.toFixed(2) }} ms
          </el-descriptions-item>
          <el-descriptions-item label="错误数量">
            <el-tag type="danger">{{ report.summary.errorCount }}</el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="告警数量">
            <el-tag type="warning">{{ report.summary.alertCount }}</el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="数据总量">
            {{ Object.values(report.summary.dataCount || {}).reduce((sum, count) => sum + count, 0) }} 条
          </el-descriptions-item>
        </el-descriptions>
      </div>
    </el-card>

    <!-- 错误详情对话框 -->
    <el-dialog
      v-model="errorDialogVisible"
      title="错误详情"
      width="80%"
    >
      <el-table :data="errors" style="width: 100%">
        <el-table-column prop="timestamp" label="时间" width="180">
          <template #default="scope">
            {{ formatTime(scope.row.timestamp) }}
          </template>
        </el-table-column>
        <el-table-column prop="message" label="错误信息" />
        <el-table-column prop="type" label="错误类型" width="120" />
      </el-table>
    </el-dialog>

    <!-- 告警详情对话框 -->
    <el-dialog
      v-model="alertDialogVisible"
      title="告警详情"
      width="80%"
    >
      <el-table :data="alerts" style="width: 100%">
        <el-table-column prop="timestamp" label="时间" width="180">
          <template #default="scope">
            {{ formatTime(scope.row.timestamp) }}
          </template>
        </el-table-column>
        <el-table-column prop="level" label="级别" width="100">
          <template #default="scope">
            <el-tag :type="getAlertType(scope.row.level)">{{ scope.row.level }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="message" label="告警信息" />
        <el-table-column prop="details" label="详情" />
      </el-table>
    </el-dialog>
  </el-card>
</template>

<script>
import { monitoringService } from '../services/monitoringService';

export default {
  name: 'SyncMonitor',
  data() {
    return {
      loading: false,
      syncStatus: {},
      dataConsistency: {},
      performanceData: {
        syncTimes: [],
        averageSyncTime: 0,
        maxSyncTime: 0,
        minSyncTime: 0
      },
      errors: [],
      alerts: [],
      report: null,
      errorDialogVisible: false,
      alertDialogVisible: false
    };
  },
  mounted() {
    this.loadMonitoringData();
    // 每10秒自动刷新数据
    this.refreshInterval = setInterval(() => {
      this.loadMonitoringData();
    }, 10000);
  },
  beforeUnmount() {
    if (this.refreshInterval) {
      clearInterval(this.refreshInterval);
    }
  },
  methods: {
    async loadMonitoringData() {
      try {
        const data = monitoringService.getMonitoringData();
        this.syncStatus = data.syncStatus;
        this.dataConsistency = data.dataConsistency;
        this.performanceData = data.performance;
        this.errors = data.errors;
        this.alerts = data.alerts;
      } catch (error) {
        console.error('加载监控数据失败:', error);
      }
    },
    async refreshData() {
      this.loading = true;
      try {
        await monitoringService.collectMonitoringData();
        this.loadMonitoringData();
      } catch (error) {
        console.error('刷新监控数据失败:', error);
      } finally {
        this.loading = false;
      }
    },
    exportData() {
      const data = monitoringService.exportMonitoringData();
      const blob = new Blob([data], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `sync-monitoring-${new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-')}.json`;
      a.click();
      URL.revokeObjectURL(url);
    },
    generateReport() {
      this.report = monitoringService.generateReport();
    },
    clearErrors() {
      monitoringService.clearErrors();
      this.errors = [];
    },
    clearAlerts() {
      monitoringService.clearAlerts();
      this.alerts = [];
    },
    showAllErrors() {
      this.errorDialogVisible = true;
    },
    showAllAlerts() {
      this.alertDialogVisible = true;
    },
    formatTime(time) {
      if (!time) return '暂无';
      const date = new Date(time);
      return date.toLocaleString();
    },
    getDataTypeName(key) {
      const nameMap = {
        scenic: '景点',
        order: '订单',
        hotel: '酒店',
        route: '线路',
        comment: '评论'
      };
      return nameMap[key] || key;
    },
    getAlertType(level) {
      const typeMap = {
        error: 'danger',
        warning: 'warning',
        info: 'info',
        success: 'success'
      };
      return typeMap[level] || 'info';
    }
  }
};
</script>

<style scoped>
.sync-monitor-card {
  margin-bottom: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.card-title {
  font-weight: bold;
  font-size: 16px;
}

.status-card,
.consistency-card,
.performance-card {
  margin-bottom: 20px;
}

.status-item,
.consistency-item,
.performance-item {
  margin-bottom: 10px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.status-label,
.consistency-label,
.performance-label {
  font-weight: bold;
  color: #606266;
}

.status-item.error {
  color: #f56c6c;
}

.consistency-empty {
  color: #909399;
  text-align: center;
  padding: 20px 0;
}

.errors-card,
.alerts-card {
  margin-bottom: 20px;
}

.error-item,
.alert-item {
  padding: 10px;
  background-color: #fafafa;
  border-radius: 4px;
}

.error-message,
.alert-message {
  font-weight: bold;
  margin-bottom: 5px;
}

.error-type,
.alert-details {
  font-size: 12px;
  color: #909399;
}

.report-content {
  margin-top: 20px;
}
</style>