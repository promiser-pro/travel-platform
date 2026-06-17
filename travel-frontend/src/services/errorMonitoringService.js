// 错误监控服务
// 用于捕获和处理系统中的各种错误

class ErrorMonitoringService {
  constructor() {
    this.errors = [];
    this.maxErrors = 100; // 最大错误存储数量
    this.errorCallback = null;
  }

  // 初始化错误监控
  init() {
    // 捕获全局错误
    this.setupGlobalErrorListeners();
    console.log('错误监控服务已初始化');
  }

  // 设置全局错误监听器
  setupGlobalErrorListeners() {
    // 捕获未处理的Promise拒绝
    window.addEventListener('unhandledrejection', (event) => {
      this.captureError('Unhandled Promise Rejection', event.reason);
    });

    // 捕获全局错误
    window.addEventListener('error', (event) => {
      this.captureError('Global Error', event.error);
    });
  }

  // 捕获错误
  captureError(operation, error) {
    try {
      // 构建错误对象
      const errorObj = {
        id: Date.now().toString(),
        timestamp: new Date().toISOString(),
        operation: operation,
        error: {
          message: error.message || 'Unknown error',
          stack: error.stack || 'No stack trace available',
          name: error.name || 'Error'
        },
        environment: {
          userAgent: navigator.userAgent,
          language: navigator.language,
          platform: navigator.platform,
          url: window.location.href
        }
      };

      // 存储错误
      this.errors.unshift(errorObj);
      if (this.errors.length > this.maxErrors) {
        this.errors = this.errors.slice(0, this.maxErrors);
      }

      // 控制台输出错误
      console.error(`[Error Monitoring] ${operation}:`, error);

      // 触发错误回调
      if (this.errorCallback) {
        this.errorCallback(errorObj);
      }

      // 这里可以添加发送错误到服务器的逻辑
      this.sendErrorToServer(errorObj);

      return errorObj.id;
    } catch (logError) {
      console.error('捕获错误时发生错误:', logError);
      return null;
    }
  }

  // 发送错误到服务器
  sendErrorToServer(errorObj) {
    try {
      // 模拟发送错误到服务器
      // 实际项目中应该使用真实的API
      console.log('发送错误到服务器:', errorObj);
      
      // 这里可以添加真实的API调用
      // fetch('/api/logs/error', {
      //   method: 'POST',
      //   headers: {
      //     'Content-Type': 'application/json'
      //   },
      //   body: JSON.stringify(errorObj)
      // });
    } catch (sendError) {
      console.error('发送错误到服务器失败:', sendError);
    }
  }

  // 获取错误列表
  getErrors() {
    return this.errors;
  }

  // 清空错误列表
  clearErrors() {
    this.errors = [];
  }

  // 设置错误回调
  setErrorCallback(callback) {
    this.errorCallback = callback;
  }

  // 检查是否有新错误
  hasNewErrors() {
    return this.errors.length > 0;
  }

  // 获取错误统计
  getErrorStats() {
    const stats = {
      total: this.errors.length,
      byType: {},
      byOperation: {}
    };

    this.errors.forEach(error => {
      // 按错误类型统计
      const errorName = error.error.name;
      stats.byType[errorName] = (stats.byType[errorName] || 0) + 1;

      // 按操作统计
      const operation = error.operation;
      stats.byOperation[operation] = (stats.byOperation[operation] || 0) + 1;
    });

    return stats;
  }
}

// 导出单例
const errorMonitoringService = new ErrorMonitoringService();
export default errorMonitoringService;