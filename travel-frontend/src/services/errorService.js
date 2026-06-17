import serviceManager from './serviceManager.js';

// 延迟获取依赖服务
let loggerService;

// 错误码系统
const ERROR_CODES = {
  NETWORK_ERROR: 'NETWORK_ERROR',
  TIMEOUT_ERROR: 'TIMEOUT_ERROR',
  UNAUTHORIZED: 'UNAUTHORIZED',
  FORBIDDEN: 'FORBIDDEN',
  NOT_FOUND: 'NOT_FOUND',
  SERVER_ERROR: 'SERVER_ERROR',
  BAD_REQUEST: 'BAD_REQUEST',
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  UNKNOWN_ERROR: 'UNKNOWN_ERROR'
};

// 错误监控配置
const ERROR_MONITORING_CONFIG = {
  errorThreshold: 5, // 每分钟错误阈值
  alertCooldown: 60000, // 告警冷却时间（毫秒）
  errorHistory: [],
  lastAlertTime: 0
};

const errorService = {
  // 错误码系统
  ERROR_CODES,
  
  // 处理错误（通用入口）
  handleError(error, context = {}) {
    try {
      // 检查错误类型并调用相应的处理方法
      if (error.response) {
        // 服务器返回错误状态码
        this.handleApiError(error, context);
      } else if (error.request) {
        // 请求已发送但没有收到响应
        this.handleNetworkError(context);
      } else if (error.name === 'AbortError') {
        // 请求超时
        this.handleTimeoutError(context);
      } else {
        // 请求配置出错或其他错误
        this.handleRequestError(error.message || '请求错误', context);
      }
    } catch (handleError) {
      console.error('Error handling failed:', handleError);
      if (loggerService) {
        loggerService.error('Error handling failed', handleError);
      } else {
        console.error('Logger service not initialized:', handleError);
      }
    }
  },
  
  // 处理API错误
  handleApiError(error, context = {}) {
    try {
      if (error.response) {
        // 服务器返回错误状态码
        const status = error.response.status;
        const data = error.response.data;
        
        switch (status) {
          case 400:
            this.handleBadRequest(data, context);
            break;
          case 401:
            // 特殊处理401错误，不要视为网络连接失败
            console.warn('未授权访问，可能需要登录:', error);
            break;
          case 403:
            this.handleForbidden(context);
            break;
          case 404:
            this.handleNotFound(context);
            break;
          case 500:
            this.handleServerError(context);
            break;
          case 429:
            this.handleRateLimitExceeded(context);
            break;
          default:
            this.handleGenericError(data, context);
        }
      } else if (error.request) {
        // 请求已发送但没有收到响应
        this.handleNetworkError(context);
      } else {
        // 请求配置出错
        this.handleRequestError(error.message, context);
      }
    } catch (apiError) {
      console.error('API error handling failed:', apiError);
      if (loggerService) {
        loggerService.error('API error handling failed', apiError);
      } else {
        console.error('Logger service not initialized:', apiError);
      }
    }
  },

  // 处理400错误
  handleBadRequest(data, context = {}) {
    const message = data.message || '请求参数错误';
    const errorCode = ERROR_CODES.BAD_REQUEST;
    
    this.logError(errorCode, message, data, context);
    this.checkErrorThreshold(errorCode);
  },

  // 处理401错误
  handleUnauthorized(context = {}) {
    const message = '未授权，请重新登录';
    const errorCode = ERROR_CODES.UNAUTHORIZED;
    
    this.logError(errorCode, message, null, context);
    this.checkErrorThreshold(errorCode);
    
    // 跳转到登录页
    setTimeout(() => {
      window.location.href = '/login';
    }, 1000);
  },

  // 处理403错误
  handleForbidden(context = {}) {
    const message = '权限不足，无法执行此操作';
    const errorCode = ERROR_CODES.FORBIDDEN;
    
    this.logError(errorCode, message, null, context);
    this.checkErrorThreshold(errorCode);
  },

  // 处理404错误
  handleNotFound(context = {}) {
    const message = '请求的资源不存在';
    const errorCode = ERROR_CODES.NOT_FOUND;
    
    this.logError(errorCode, message, null, context);
    this.checkErrorThreshold(errorCode);
  },

  // 处理429错误
  handleRateLimitExceeded(context = {}) {
    const message = '请求过于频繁，请稍后再试';
    const errorCode = 'RATE_LIMIT_EXCEEDED';
    
    this.logError(errorCode, message, null, context);
    this.checkErrorThreshold(errorCode);
  },

  // 处理500错误
  handleServerError(context = {}) {
    const message = '服务器内部错误，请稍后重试';
    const errorCode = ERROR_CODES.SERVER_ERROR;
    
    this.logError(errorCode, message, null, context);
    this.checkErrorThreshold(errorCode);
  },

  // 处理网络错误
  handleNetworkError(context = {}) {
    const message = '网络连接失败，请检查网络设置';
    const errorCode = ERROR_CODES.NETWORK_ERROR;
    
    this.logError(errorCode, message, null, context);
    this.checkErrorThreshold(errorCode);
  },

  // 处理超时错误
  handleTimeoutError(context = {}) {
    const message = '请求超时，请检查网络连接';
    const errorCode = ERROR_CODES.TIMEOUT_ERROR;
    
    this.logError(errorCode, message, null, context);
    this.checkErrorThreshold(errorCode);
  },

  // 处理加载错误，支持重试
  handleLoadError(error, retryCallback, context = {}) {
    try {
      if (error.name === 'AbortError') {
        this.handleTimeoutError(context);
      } else if (error.message && error.message.includes('timeout')) {
        this.handleTimeoutError(context);
      } else if (error.request) {
        this.handleNetworkError(context);
      } else {
        this.handleGenericError({ message: error.message || '加载失败' }, context);
      }

      // 如果提供了重试回调，直接执行重试
      if (retryCallback) {
        retryCallback();
      }
    } catch (loadError) {
      console.error('Load error handling failed:', loadError);
      if (loggerService) {
        loggerService.error('Load error handling failed', loadError);
      } else {
        console.error('Logger service not initialized:', loadError);
      }
    }
  },

  // 处理请求错误
  handleRequestError(message, context = {}) {
    const errorCode = ERROR_CODES.UNKNOWN_ERROR;
    
    this.logError(errorCode, message, null, context);
    this.checkErrorThreshold(errorCode);
  },

  // 处理通用错误
  handleGenericError(data, context = {}) {
    const message = data.message || '操作失败，请稍后重试';
    const errorCode = ERROR_CODES.UNKNOWN_ERROR;
    
    this.logError(errorCode, message, data, context);
    this.checkErrorThreshold(errorCode);
  },

  // 处理表单验证错误
  handleValidationError(errors, context = {}) {
    const message = '表单验证失败';
    const errorCode = ERROR_CODES.VALIDATION_ERROR;
    
    this.logError(errorCode, message, errors, context);
    this.checkErrorThreshold(errorCode);
  },

  // 处理成功消息
  handleSuccess(message, context = {}) {
    if (loggerService) {
      loggerService.info('Success', message, context);
    } else {
      console.log('Success:', message, context);
    }
  },

  // 处理警告消息
  handleWarning(message, context = {}) {
    if (loggerService) {
      loggerService.warn('Warning', message, context);
    } else {
      console.warn('Warning:', message, context);
    }
  },
  
  // 记录错误
  logError(errorCode, message, data, context) {
    try {
      const errorData = {
        errorCode,
        message,
        data,
        context,
        timestamp: new Date().toISOString(),
        userAgent: navigator.userAgent,
        url: window.location.href
      };
      
      if (loggerService) {
        loggerService.error(message, errorData, context);
      } else {
        console.error('Logger service not initialized:', message, errorData, context);
      }
      
      // 记录错误历史
      this.recordErrorHistory(errorCode);
    } catch (logError) {
      console.error('Error logging failed:', logError);
    }
  },
  
  // 记录错误历史
  recordErrorHistory(errorCode) {
    try {
      const now = Date.now();
      ERROR_MONITORING_CONFIG.errorHistory.push({
        errorCode,
        timestamp: now
      });
      
      // 清理1分钟前的错误记录
      ERROR_MONITORING_CONFIG.errorHistory = ERROR_MONITORING_CONFIG.errorHistory.filter(
        item => now - item.timestamp < 60000
      );
    } catch (historyError) {
      console.error('Error history recording failed:', historyError);
    }
  },
  
  // 检查错误阈值
  checkErrorThreshold(errorCode) {
    try {
      const now = Date.now();
      const recentErrors = ERROR_MONITORING_CONFIG.errorHistory.filter(
        item => now - item.timestamp < 60000
      );
      
      if (recentErrors.length >= ERROR_MONITORING_CONFIG.errorThreshold && 
          now - ERROR_MONITORING_CONFIG.lastAlertTime > ERROR_MONITORING_CONFIG.alertCooldown) {
        this.sendErrorAlert(recentErrors);
        ERROR_MONITORING_CONFIG.lastAlertTime = now;
      }
    } catch (thresholdError) {
      console.error('Error threshold check failed:', thresholdError);
    }
  },
  
  // 发送错误告警
  sendErrorAlert(errors) {
    try {
      // 实际项目中这里应该发送告警到监控系统
      console.warn('Error alert:', {
        errorCount: errors.length,
        errorTypes: [...new Set(errors.map(item => item.errorCode))],
        timestamp: new Date().toISOString()
      });
      
      // 可以添加其他告警方式，如邮件、短信等
    } catch (alertError) {
      console.error('Error alert sending failed:', alertError);
    }
  },
  
  // 初始化服务
  init() {
    try {
      loggerService = serviceManager.get('logger');
      console.log('错误服务初始化成功');
      // 初始化全局错误处理
      this.initGlobalErrorHandler();
    } catch (error) {
      console.error('错误服务初始化失败:', error);
      // 使用console作为fallback
      loggerService = console;
    }
  },

  // 初始化全局错误处理
  initGlobalErrorHandler() {
    try {
      // 捕获未处理的Promise错误
      window.addEventListener('unhandledrejection', (event) => {
        this.handleError(event.reason, { source: 'unhandledrejection' });
        event.preventDefault();
      });
      
      // 捕获未处理的全局错误
      window.addEventListener('error', (event) => {
        this.handleError(event.error, { source: 'globalerror' });
      });
      
      console.log('Global error handler initialized');
    } catch (initError) {
      console.error('Global error handler initialization failed:', initError);
    }
  },
  
  // 获取错误统计
  getErrorStats() {
    try {
      const now = Date.now();
      const recentErrors = ERROR_MONITORING_CONFIG.errorHistory.filter(
        item => now - item.timestamp < 60000
      );
      
      const errorStats = {
        totalErrors: recentErrors.length,
        errorTypes: {},
        timestamp: new Date().toISOString()
      };
      
      recentErrors.forEach(item => {
        errorStats.errorTypes[item.errorCode] = (errorStats.errorTypes[item.errorCode] || 0) + 1;
      });
      
      return errorStats;
    } catch (statsError) {
      console.error('Error stats retrieval failed:', statsError);
      return { totalErrors: 0, errorTypes: {}, timestamp: new Date().toISOString() };
    }
  }
};

export default errorService;