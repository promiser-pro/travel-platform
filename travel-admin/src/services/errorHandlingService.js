// 异常处理服务
import { storage } from '../utils';
import { monitoringService } from './monitoringService';

class ErrorHandlingService {
  constructor() {
    this.errorTypes = {
      NETWORK_ERROR: 'network_error',
      AUTH_ERROR: 'auth_error',
      SYNC_ERROR: 'sync_error',
      DATA_CONFLICT: 'data_conflict',
      SERVER_ERROR: 'server_error',
      UNKNOWN_ERROR: 'unknown_error'
    };
    
    this.retryStrategies = {
      network: {
        maxRetries: 3,
        baseDelay: 2000, // 2秒
        maxDelay: 30000 // 30秒
      },
      auth: {
        maxRetries: 1,
        baseDelay: 1000, // 1秒
        maxDelay: 5000 // 5秒
      },
      sync: {
        maxRetries: 3,
        baseDelay: 3000, // 3秒
        maxDelay: 60000 // 60秒
      }
    };
    
    this.errorHistory = [];
    this.maxHistorySize = 100;
  }

  // 初始化异常处理服务
  init() {
    // 监听网络状态变化
    this.setupNetworkListeners();
  }

  // 设置网络监听器
  setupNetworkListeners() {
    window.addEventListener('online', () => {
      this.handleNetworkOnline();
    });
    
    window.addEventListener('offline', () => {
      this.handleNetworkOffline();
    });
  }

  // 处理网络恢复
  handleNetworkOnline() {
    console.log('网络已恢复，尝试重新同步数据');
    // 可以在这里触发同步操作
    this.recordError({
      type: this.errorTypes.NETWORK_ERROR,
      message: '网络已恢复',
      level: 'info',
      timestamp: new Date()
    });
  }

  // 处理网络断开
  handleNetworkOffline() {
    console.warn('网络已断开，将在网络恢复后重试');
    this.recordError({
      type: this.errorTypes.NETWORK_ERROR,
      message: '网络已断开',
      level: 'warning',
      timestamp: new Date()
    });
  }

  // 处理异常
  handleError(error, context = {}) {
    const errorInfo = this.parseError(error, context);
    this.recordError(errorInfo);
    this.notifyMonitoringService(errorInfo);
    return this.getErrorResponse(errorInfo);
  }

  // 解析异常
  parseError(error, context) {
    let errorInfo = {
      type: this.errorTypes.UNKNOWN_ERROR,
      message: '未知错误',
      level: 'error',
      timestamp: new Date(),
      context: context,
      details: ''
    };

    if (error instanceof Error) {
      errorInfo.message = error.message;
      errorInfo.stack = error.stack;
      errorInfo.details = error.stack || '';
    } else if (typeof error === 'string') {
      errorInfo.message = error;
    } else if (error && typeof error === 'object') {
      errorInfo.message = error.message || JSON.stringify(error);
      errorInfo.details = JSON.stringify(error);
    }

    // 识别错误类型
    if (errorInfo.message.includes('Network Error') || errorInfo.message.includes('网络错误') || errorInfo.message.includes('请求超时')) {
      errorInfo.type = this.errorTypes.NETWORK_ERROR;
      errorInfo.message = '网络连接失败，请检查网络设置后重试';
    } else if (errorInfo.message.includes('401') || errorInfo.message.includes('Unauthorized') || errorInfo.message.includes('未授权')) {
      errorInfo.type = this.errorTypes.AUTH_ERROR;
      errorInfo.message = '登录已过期，请重新登录';
    } else if (errorInfo.message.includes('sync') || errorInfo.message.includes('同步')) {
      errorInfo.type = this.errorTypes.SYNC_ERROR;
      errorInfo.message = '数据同步失败，请稍后重试';
    } else if (errorInfo.message.includes('conflict') || errorInfo.message.includes('冲突')) {
      errorInfo.type = this.errorTypes.DATA_CONFLICT;
      errorInfo.message = '数据冲突，请刷新页面后重试';
    } else if (errorInfo.message.includes('500') || errorInfo.message.includes('Internal Server Error') || errorInfo.message.includes('服务器错误')) {
      errorInfo.type = this.errorTypes.SERVER_ERROR;
      errorInfo.message = '服务器内部错误，请稍后重试';
    } else if (errorInfo.message.includes('不能为空')) {
      errorInfo.type = this.errorTypes.DATA_CONFLICT;
    } else if (errorInfo.message.includes('类型错误')) {
      errorInfo.type = this.errorTypes.DATA_CONFLICT;
    } else if (errorInfo.message.includes('长度不能')) {
      errorInfo.type = this.errorTypes.DATA_CONFLICT;
    }

    return errorInfo;
  }

  // 记录异常
  recordError(errorInfo) {
    this.errorHistory.push(errorInfo);
    // 限制历史记录大小
    if (this.errorHistory.length > this.maxHistorySize) {
      this.errorHistory.shift();
    }
    // 保存到本地存储
    this.saveErrorHistory();
  }

  // 保存错误历史到本地存储
  saveErrorHistory() {
    try {
      storage.set('errorHistory', this.errorHistory);
    } catch (error) {
      console.error('保存错误历史失败:', error);
    }
  }

  // 从本地存储加载错误历史
  loadErrorHistory() {
    try {
      const savedHistory = storage.get('errorHistory');
      if (savedHistory) {
        this.errorHistory = savedHistory;
      }
    } catch (error) {
      console.error('加载错误历史失败:', error);
    }
  }

  // 通知监控服务
  notifyMonitoringService(errorInfo) {
    try {
      monitoringService.monitoringData.errors.push(errorInfo);
      // 生成告警
      const alert = {
        timestamp: errorInfo.timestamp,
        level: errorInfo.level || 'error',
        message: `错误: ${errorInfo.message}`,
        details: `类型: ${errorInfo.type}\n上下文: ${JSON.stringify(errorInfo.context)}`
      };
      monitoringService.monitoringData.alerts.push(alert);
    } catch (error) {
      console.error('通知监控服务失败:', error);
    }
  }

  // 获取错误响应
  getErrorResponse(errorInfo) {
    let suggestion = '';
    
    // 根据错误类型提供建议的解决方法
    switch (errorInfo.type) {
      case this.errorTypes.NETWORK_ERROR:
        suggestion = '请检查网络连接，确保网络稳定后重试';
        break;
      case this.errorTypes.AUTH_ERROR:
        suggestion = '请重新登录系统';
        break;
      case this.errorTypes.SYNC_ERROR:
        suggestion = '请检查网络连接，稍后重试同步操作';
        break;
      case this.errorTypes.DATA_CONFLICT:
        suggestion = '请检查输入数据，确保数据格式正确';
        break;
      case this.errorTypes.SERVER_ERROR:
        suggestion = '服务器暂时不可用，请稍后重试';
        break;
      default:
        suggestion = '请稍后重试，如果问题持续存在，请联系管理员';
    }
    
    return {
      success: false,
      code: this.getErrorCode(errorInfo.type),
      message: errorInfo.message,
      errorType: errorInfo.type,
      details: errorInfo.details,
      suggestion: suggestion,
      timestamp: errorInfo.timestamp
    };
  }

  // 获取错误代码
  getErrorCode(errorType) {
    const codeMap = {
      [this.errorTypes.NETWORK_ERROR]: 40001,
      [this.errorTypes.AUTH_ERROR]: 40002,
      [this.errorTypes.SYNC_ERROR]: 40003,
      [this.errorTypes.DATA_CONFLICT]: 40004,
      [this.errorTypes.SERVER_ERROR]: 50000,
      [this.errorTypes.UNKNOWN_ERROR]: 50001
    };
    return codeMap[errorType] || 50001;
  }

  // 执行带重试的操作
  async executeWithRetry(operation, options = {}) {
    const {
      maxRetries = 3,
      baseDelay = 2000,
      maxDelay = 30000,
      errorTypes = [],
      context = {}
    } = options;

    let attempts = 0;
    while (attempts < maxRetries) {
      try {
        return await operation();
      } catch (error) {
        attempts++;
        const errorInfo = this.parseError(error, context);
        
        // 检查是否需要重试
        if (attempts >= maxRetries || (!errorTypes.length && !this.shouldRetry(errorInfo.type))) {
          this.handleError(error, context);
          throw error;
        }
        
        // 指数退避策略
        const delay = Math.min(baseDelay * Math.pow(2, attempts - 1), maxDelay);
        console.warn(`操作失败，${delay}ms 后重试 (${attempts}/${maxRetries}):`, error.message);
        
        // 记录重试
        this.recordError({
          ...errorInfo,
          message: `${errorInfo.message} (重试 ${attempts}/${maxRetries})`,
          level: 'warning'
        });
        
        // 等待
        await this.delay(delay);
      }
    }
  }

  // 延迟函数
  delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  // 判断是否应该重试
  shouldRetry(errorType) {
    const retryableErrors = [
      this.errorTypes.NETWORK_ERROR,
      this.errorTypes.SYNC_ERROR,
      this.errorTypes.SERVER_ERROR
    ];
    return retryableErrors.includes(errorType);
  }

  // 处理数据冲突
  handleDataConflict(conflictData) {
    console.warn('数据冲突:', conflictData);
    
    // 记录冲突
    this.recordError({
      type: this.errorTypes.DATA_CONFLICT,
      message: '数据冲突',
      level: 'warning',
      timestamp: new Date(),
      context: conflictData
    });
    
    // 尝试解决冲突
    return this.resolveDataConflict(conflictData);
  }

  // 解决数据冲突
  resolveDataConflict(conflictData) {
    // 这里实现冲突解决逻辑
    // 例如：
    // 1. 比较时间戳，保留较新的数据
    // 2. 合并数据
    // 3. 提示用户选择
    
    const { localData, serverData, lastModified } = conflictData;
    
    if (lastModified.local > lastModified.server) {
      // 本地数据较新，使用本地数据
      console.log('使用本地数据解决冲突');
      return localData;
    } else {
      // 服务器数据较新，使用服务器数据
      console.log('使用服务器数据解决冲突');
      return serverData;
    }
  }

  // 处理认证错误
  handleAuthError() {
    console.warn('认证错误，尝试刷新令牌');
    
    // 记录错误
    this.recordError({
      type: this.errorTypes.AUTH_ERROR,
      message: '认证错误',
      level: 'error',
      timestamp: new Date()
    });
    
    // 尝试刷新令牌
    return this.refreshToken();
  }

  // 刷新令牌
  async refreshToken() {
    try {
      const refreshToken = localStorage.getItem('refreshToken');
      if (!refreshToken) {
        throw new Error('无刷新令牌');
      }
      
      // 这里应该调用刷新令牌的API
      // 例如：
      // const response = await fetch('/api/auth/refresh', {
      //   method: 'POST',
      //   headers: {
      //     'Content-Type': 'application/json'
      //   },
      //   body: JSON.stringify({ refreshToken })
      // });
      // 
      // if (response.ok) {
      //   const data = await response.json();
      //   if (data.success) {
      //     localStorage.setItem('token', data.accessToken);
      //     return true;
      //   }
      // }
      
      // 模拟刷新令牌成功
      console.log('令牌刷新成功');
      return true;
    } catch (error) {
      console.error('令牌刷新失败:', error);
      // 刷新失败，跳转到登录页
      this.redirectToLogin();
      return false;
    }
  }

  // 跳转到登录页
  redirectToLogin() {
    localStorage.removeItem('token');
    localStorage.removeItem('refreshToken');
    window.location.href = '/login';
  }

  // 获取错误历史
  getErrorHistory() {
    return this.errorHistory;
  }

  // 清除错误历史
  clearErrorHistory() {
    this.errorHistory = [];
    this.saveErrorHistory();
  }

  // 导出错误历史
  exportErrorHistory() {
    const data = {
      errorHistory: this.errorHistory,
      exportTime: new Date().toISOString()
    };
    return JSON.stringify(data, null, 2);
  }

  // 生成错误报告
  generateErrorReport() {
    const report = {
      summary: {
        totalErrors: this.errorHistory.length,
        errorTypes: this.getErrorTypeCounts(),
        lastError: this.errorHistory[this.errorHistory.length - 1],
        exportTime: new Date().toISOString()
      },
      details: this.errorHistory.slice(-20) // 最近20个错误
    };
    return report;
  }

  // 获取错误类型统计
  getErrorTypeCounts() {
    const counts = {};
    this.errorHistory.forEach(error => {
      counts[error.type] = (counts[error.type] || 0) + 1;
    });
    return counts;
  }
}

// 导出单例
export const errorHandlingService = new ErrorHandlingService();
export default errorHandlingService;