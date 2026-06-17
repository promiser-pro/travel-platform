// 监控服务
import { syncService } from './syncService';
import { storage } from '../utils';

class MonitoringService {
  constructor() {
    this.monitoringData = {
      syncStatus: {},
      dataConsistency: {},
      performance: {
        syncTimes: [],
        averageSyncTime: 0,
        maxSyncTime: 0,
        minSyncTime: 0
      },
      errors: [],
      alerts: []
    };
    this.monitoringInterval = null;
    this.maxHistorySize = 100;
  }

  // 初始化监控服务
  init() {
    // 启动监控
    this.startMonitoring();
    // 监听同步事件
    this.setupSyncListeners();
  }

  // 启动监控
  startMonitoring() {
    // 每5秒收集一次监控数据
    this.monitoringInterval = setInterval(() => {
      this.collectMonitoringData();
    }, 5000);
  }

  // 停止监控
  stopMonitoring() {
    if (this.monitoringInterval) {
      clearInterval(this.monitoringInterval);
      this.monitoringInterval = null;
    }
  }

  // 设置同步监听器
  setupSyncListeners() {
    // 这里可以添加对同步服务的事件监听
    // 例如，监听同步开始、同步完成、同步失败等事件
  }

  // 收集监控数据
  async collectMonitoringData() {
    try {
      // 收集同步状态
      this.monitoringData.syncStatus = syncService.getSyncStatus();
      
      // 收集数据一致性
      const consistencyData = await syncService.validateDataConsistency();
      if (consistencyData) {
        this.monitoringData.dataConsistency = consistencyData;
      }
      
      // 收集性能数据
      this.collectPerformanceData();
      
      // 检查错误和告警
      this.checkForErrors();
      this.checkForAlerts();
      
      // 保存监控数据到本地存储
      this.saveMonitoringData();
    } catch (error) {
      console.error('收集监控数据失败:', error);
    }
  }

  // 收集性能数据
  collectPerformanceData() {
    // 计算同步时间统计
    if (this.monitoringData.performance.syncTimes.length > 0) {
      const times = this.monitoringData.performance.syncTimes;
      this.monitoringData.performance.averageSyncTime = times.reduce((sum, time) => sum + time, 0) / times.length;
      this.monitoringData.performance.maxSyncTime = Math.max(...times);
      this.monitoringData.performance.minSyncTime = Math.min(...times);
    }
  }

  // 记录同步时间
  recordSyncTime(duration) {
    this.monitoringData.performance.syncTimes.push(duration);
    // 限制历史记录大小
    if (this.monitoringData.performance.syncTimes.length > this.maxHistorySize) {
      this.monitoringData.performance.syncTimes.shift();
    }
  }

  // 检查错误
  checkForErrors() {
    // 检查同步状态中的错误
    if (this.monitoringData.syncStatus.error) {
      const error = {
        timestamp: new Date(),
        message: this.monitoringData.syncStatus.error,
        type: 'sync_error'
      };
      this.monitoringData.errors.push(error);
      // 限制错误记录大小
      if (this.monitoringData.errors.length > this.maxHistorySize) {
        this.monitoringData.errors.shift();
      }
    }
  }

  // 检查告警
  checkForAlerts() {
    // 检查同步状态，生成告警
    const alerts = [];
    
    // 检查同步是否失败
    if (this.monitoringData.syncStatus.success === false) {
      alerts.push({
        timestamp: new Date(),
        level: 'error',
        message: '同步失败',
        details: this.monitoringData.syncStatus.error || '未知错误'
      });
    }
    
    // 检查同步是否长时间未执行
    const lastSync = this.monitoringData.syncStatus.lastSync;
    if (lastSync) {
      const timeSinceLastSync = Date.now() - new Date(lastSync).getTime();
      if (timeSinceLastSync > 5 * 60 * 1000) { // 5分钟
        alerts.push({
          timestamp: new Date(),
          level: 'warning',
          message: '同步长时间未执行',
          details: `上次同步时间: ${new Date(lastSync).toLocaleString()}`
        });
      }
    }
    
    // 检查数据一致性
    if (this.monitoringData.dataConsistency.local) {
      const localData = this.monitoringData.dataConsistency.local;
      // 检查是否有数据异常
      Object.entries(localData).forEach(([key, value]) => {
        if (value === 0) {
          alerts.push({
            timestamp: new Date(),
            level: 'warning',
            message: `${key}数据为空`,
            details: '本地存储中没有相应数据'
          });
        }
      });
    }
    
    // 添加新告警
    alerts.forEach(alert => {
      this.monitoringData.alerts.push(alert);
    });
    
    // 限制告警记录大小
    if (this.monitoringData.alerts.length > this.maxHistorySize) {
      this.monitoringData.alerts = this.monitoringData.alerts.slice(-this.maxHistorySize);
    }
  }

  // 保存监控数据到本地存储
  saveMonitoringData() {
    try {
      storage.set('monitoringData', this.monitoringData);
    } catch (error) {
      console.error('保存监控数据失败:', error);
    }
  }

  // 从本地存储加载监控数据
  loadMonitoringData() {
    try {
      const savedData = storage.get('monitoringData');
      if (savedData) {
        this.monitoringData = { ...this.monitoringData, ...savedData };
      }
    } catch (error) {
      console.error('加载监控数据失败:', error);
    }
  }

  // 获取监控数据
  getMonitoringData() {
    return this.monitoringData;
  }

  // 获取同步状态
  getSyncStatus() {
    return this.monitoringData.syncStatus;
  }

  // 获取数据一致性
  getDataConsistency() {
    return this.monitoringData.dataConsistency;
  }

  // 获取性能数据
  getPerformanceData() {
    return this.monitoringData.performance;
  }

  // 获取错误记录
  getErrors() {
    return this.monitoringData.errors;
  }

  // 获取告警记录
  getAlerts() {
    return this.monitoringData.alerts;
  }

  // 清除错误记录
  clearErrors() {
    this.monitoringData.errors = [];
    this.saveMonitoringData();
  }

  // 清除告警记录
  clearAlerts() {
    this.monitoringData.alerts = [];
    this.saveMonitoringData();
  }

  // 导出监控数据
  exportMonitoringData() {
    const data = {
      ...this.monitoringData,
      exportTime: new Date().toISOString()
    };
    return JSON.stringify(data, null, 2);
  }

  // 生成监控报告
  generateReport() {
    const report = {
      summary: {
        lastSync: this.monitoringData.syncStatus.lastSync,
        syncSuccess: this.monitoringData.syncStatus.success,
        dataCount: this.monitoringData.dataConsistency.local || {},
        averageSyncTime: this.monitoringData.performance.averageSyncTime,
        errorCount: this.monitoringData.errors.length,
        alertCount: this.monitoringData.alerts.length
      },
      details: {
        performance: this.monitoringData.performance,
        errors: this.monitoringData.errors.slice(-10), // 最近10个错误
        alerts: this.monitoringData.alerts.slice(-10) // 最近10个告警
      }
    };
    return report;
  }
}

// 导出单例
export const monitoringService = new MonitoringService();
export default monitoringService;