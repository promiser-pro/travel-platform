// 日志监控服务
const loggerService = {
  // 日志级别
  levels: {
    INFO: 'INFO',
    WARN: 'WARN',
    ERROR: 'ERROR',
    DEBUG: 'DEBUG',
    TRACE: 'TRACE'
  },
  
  // 日志配置
  config: {
    level: 'INFO', // 默认日志级别
    includeTimestamp: true, // 包含时间戳
    includeLevel: true, // 包含日志级别
    includeContext: true, // 包含上下文信息
    maxLogSize: 1000, // 最大日志数量
    logToConsole: true, // 输出到控制台
    logToStorage: true, // 存储到localStorage
    logToServer: false, // 发送到服务器
    storageKey: 'app_logs', // localStorage存储键名
    serverEndpoint: '/api/logs', // 服务器日志端点
    batchInterval: 5000, // 批量发送间隔（毫秒）
    batchSize: 50 // 批量发送大小
  },
  
  // 日志存储
  logs: [],
  // 待发送的日志
  pendingLogs: [],
  // 批处理定时器
  batchTimer: null,
  
  // 初始化
  init(config = {}) {
    this.config = { ...this.config, ...config };
    // 从localStorage加载历史日志
    if (this.config.logToStorage) {
      try {
        const storedLogs = localStorage.getItem(this.config.storageKey);
        if (storedLogs) {
          this.logs = JSON.parse(storedLogs);
        }
      } catch (error) {
        console.error('Failed to load logs from storage:', error);
        this.logs = [];
      }
    }
    
    // 启动批量日志发送
    if (this.config.logToServer) {
      this.startBatchLogging();
    }
  },
  
  // 记录日志
  log(level, message, data = null, context = null) {
    // 检查日志级别
    const levelOrder = { TRACE: 0, DEBUG: 1, INFO: 2, WARN: 3, ERROR: 4 };
    if (levelOrder[level] < levelOrder[this.config.level]) {
      return;
    }
    
    // 构建日志对象
    const logEntry = {
      id: this.generateLogId(),
      timestamp: new Date().toISOString(),
      level,
      message,
      data,
      context,
      userAgent: navigator.userAgent,
      url: window.location.href,
      userId: this.getUserId(),
      sessionId: this.getSessionId()
    };
    
    // 添加到日志存储
    this.logs.push(logEntry);
    
    // 限制日志数量
    if (this.logs.length > this.config.maxLogSize) {
      this.logs.shift();
    }
    
    // 存储到localStorage
    if (this.config.logToStorage) {
      this.saveLogsToStorage();
    }
    
    // 准备发送到服务器
    if (this.config.logToServer) {
      this.pendingLogs.push(logEntry);
    }
    
    // 输出到控制台
    if (this.config.logToConsole) {
      this.logToConsole(logEntry);
    }
  },
  
  // 输出到控制台
  logToConsole(logEntry) {
    const consoleMethod = logEntry.level === 'ERROR' ? 'error' : 
                        logEntry.level === 'WARN' ? 'warn' : 
                        logEntry.level === 'DEBUG' ? 'debug' : 
                        logEntry.level === 'TRACE' ? 'trace' : 'info';
    
    const logMessage = `${this.config.includeTimestamp ? `[${logEntry.timestamp}] ` : ''}${this.config.includeLevel ? `[${logEntry.level}] ` : ''}${logEntry.message}`;
    
    if (logEntry.data || logEntry.context) {
      console[consoleMethod](logMessage, { data: logEntry.data, context: logEntry.context });
    } else {
      console[consoleMethod](logMessage);
    }
  },
  
  // 保存日志到localStorage
  saveLogsToStorage() {
    try {
      localStorage.setItem(this.config.storageKey, JSON.stringify(this.logs));
    } catch (error) {
      console.error('Failed to store logs to storage:', error);
      // 尝试清理旧日志
      if (this.logs.length > 100) {
        this.logs = this.logs.slice(-100);
        try {
          localStorage.setItem(this.config.storageKey, JSON.stringify(this.logs));
        } catch (e) {
          console.error('Failed to store trimmed logs to storage:', e);
        }
      }
    }
  },
  
  // 启动批量日志发送
  startBatchLogging() {
    if (this.batchTimer) {
      clearInterval(this.batchTimer);
    }
    
    this.batchTimer = setInterval(() => {
      this.sendBatchLogs();
    }, this.config.batchInterval);
  },
  
  // 发送批量日志
  async sendBatchLogs() {
    if (this.pendingLogs.length === 0) {
      return;
    }
    
    const logsToSend = this.pendingLogs.splice(0, this.config.batchSize);
    
    try {
      const response = await fetch(this.config.serverEndpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ logs: logsToSend })
      });
      
      if (!response.ok) {
        throw new Error(`Failed to send logs: ${response.status}`);
      }
    } catch (error) {
      console.error('Failed to send logs to server:', error);
      // 将失败的日志重新添加到待发送列表
      this.pendingLogs.unshift(...logsToSend);
    }
  },
  
  // 生成日志ID
  generateLogId() {
    return `log_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  },
  
  // 获取用户ID
  getUserId() {
    try {
      const userStr = localStorage.getItem('user');
      if (userStr) {
        const user = JSON.parse(userStr);
        return user.id;
      }
    } catch (error) {
      console.error('Failed to get user ID:', error);
    }
    return null;
  },
  
  // 获取会话ID
  getSessionId() {
    try {
      let sessionId = localStorage.getItem('sessionId');
      if (!sessionId) {
        sessionId = `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
        localStorage.setItem('sessionId', sessionId);
      }
      return sessionId;
    } catch (error) {
      console.error('Failed to get session ID:', error);
      return null;
    }
  },
  
  // 信息日志
  info(message, data = null, context = null) {
    this.log(this.levels.INFO, message, data, context);
  },
  
  // 警告日志
  warn(message, data = null, context = null) {
    this.log(this.levels.WARN, message, data, context);
  },
  
  // 错误日志
  error(message, data = null, context = null) {
    this.log(this.levels.ERROR, message, data, context);
  },
  
  // 调试日志
  debug(message, data = null, context = null) {
    this.log(this.levels.DEBUG, message, data, context);
  },
  
  // 跟踪日志
  trace(message, data = null, context = null) {
    this.log(this.levels.TRACE, message, data, context);
  },
  
  // 记录API请求
  logApiRequest(method, url, params = null, data = null) {
    this.info('API Request', {
      method,
      url,
      params,
      data
    }, {
      type: 'api',
      action: 'request'
    });
  },
  
  // 记录API响应
  logApiResponse(method, url, status, data = null, duration = null) {
    this.info('API Response', {
      method,
      url,
      status,
      data,
      duration
    }, {
      type: 'api',
      action: 'response'
    });
  },
  
  // 记录API错误
  logApiError(method, url, error, duration = null) {
    this.error('API Error', {
      method,
      url,
      error: error.message || error,
      stack: error.stack,
      duration
    }, {
      type: 'api',
      action: 'error'
    });
  },
  
  // 记录API服务初始化
  logApi(message) {
    this.info('API Service', message, {
      type: 'api',
      action: 'init'
    });
  },
  
  // 记录认证服务初始化
  logAuth(message) {
    this.info('Auth Service', message, {
      type: 'auth',
      action: 'init'
    });
  },
  
  // 记录用户操作
  logUserAction(action, data = null) {
    this.info('User Action', data, {
      type: 'user',
      action
    });
  },
  
  // 记录页面加载
  logPageLoad(pageName, duration = null) {
    this.info('Page Load', {
      page: pageName,
      duration
    }, {
      type: 'page',
      action: 'load'
    });
  },
  
  // 记录性能指标
  logPerformanceMetric(metricName, value, context = null) {
    this.info('Performance Metric', {
      metric: metricName,
      value
    }, {
      type: 'performance',
      ...context
    });
  },

  // 记录数据转换相关日志
  logDataTransform(message) {
    this.info('Data Transform', null, {
      type: 'data',
      action: 'transform'
    });
  },

  // 记录数据转换错误
  logDataTransformError(message, error) {
    this.error('Data Transform Error', {
      error: error.message || error,
      stack: error.stack
    }, {
      type: 'data',
      action: 'error'
    });
  },
  
  // 导出日志
  exportLogs() {
    const logsJson = JSON.stringify(this.logs, null, 2);
    const blob = new Blob([logsJson], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `app-logs-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  },
  
  // 清空日志
  clearLogs() {
    this.logs = [];
    this.pendingLogs = [];
    if (this.config.logToStorage) {
      try {
        localStorage.removeItem(this.config.storageKey);
      } catch (error) {
        console.error('Failed to clear logs from storage:', error);
      }
    }
  },
  
  // 获取日志
  getLogs() {
    return this.logs;
  },
  
  // 获取日志统计
  getLogStats() {
    const stats = {
      total: this.logs.length,
      byLevel: {},
      byType: {},
      recentErrors: 0,
      timestamp: new Date().toISOString()
    };
    
    const oneHourAgo = Date.now() - 3600000;
    
    this.logs.forEach(log => {
      // 按级别统计
      stats.byLevel[log.level] = (stats.byLevel[log.level] || 0) + 1;
      
      // 按类型统计
      if (log.context && log.context.type) {
        stats.byType[log.context.type] = (stats.byType[log.context.type] || 0) + 1;
      }
      
      // 统计最近一小时的错误
      if (log.level === 'ERROR' && new Date(log.timestamp).getTime() > oneHourAgo) {
        stats.recentErrors++;
      }
    });
    
    return stats;
  },
  
  // 搜索日志
  searchLogs(query, options = {}) {
    const {
      level,
      type,
      startTime,
      endTime,
      limit = 50
    } = options;
    
    return this.logs
      .filter(log => {
        // 按查询字符串过滤
        if (query) {
          const searchString = `${log.message} ${JSON.stringify(log.data)} ${JSON.stringify(log.context)}`;
          if (!searchString.toLowerCase().includes(query.toLowerCase())) {
            return false;
          }
        }
        
        // 按级别过滤
        if (level && log.level !== level) {
          return false;
        }
        
        // 按类型过滤
        if (type && log.context && log.context.type !== type) {
          return false;
        }
        
        // 按时间范围过滤
        const logTime = new Date(log.timestamp).getTime();
        if (startTime && logTime < startTime) {
          return false;
        }
        if (endTime && logTime > endTime) {
          return false;
        }
        
        return true;
      })
      .slice(-limit)
      .reverse();
  }
};

export default loggerService;