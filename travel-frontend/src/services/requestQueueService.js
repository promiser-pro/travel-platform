// 请求队列管理服务
// 实现请求队列管理、优先级处理、请求取消机制和错误处理

import serviceManager from './serviceManager.js';

// 延迟获取依赖服务
let loggerService;
let errorService;

class RequestQueueService {
  constructor() {
    this.queue = [];
    this.activeRequests = new Map();
    this.isProcessing = false;
    this.maxConcurrentRequests = 3;
    this.priorityLevels = {
      HIGH: 0,
      MEDIUM: 1,
      LOW: 2
    };
    this.requestCache = new Map();
    this.requestStats = {
      total: 0,
      success: 0,
      failed: 0,
      cancelled: 0,
      avgResponseTime: 0
    };
  }

  // 添加请求到队列
  addRequest(requestFn, options = {}) {
    const { 
      priority = this.priorityLevels.MEDIUM, 
      id, 
      cancelable = true,
      retry = 0,
      retryDelay = 1000,
      timeout = 30000,
      cacheKey = null,
      cacheExpiry = null
    } = options;
    
    let cancelFunction;
    let abortController = new AbortController();
    
    const promise = new Promise((resolve, reject) => {
      const requestItem = {
        id: id || `req_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        requestFn,
        priority,
        cancelable,
        retry,
        retryDelay,
        timeout,
        cacheKey,
        cacheExpiry,
        resolve,
        reject,
        timestamp: Date.now(),
        abortController,
        retries: 0
      };

      // 检查缓存
      if (cacheKey && this.requestCache.has(cacheKey)) {
        const cached = this.requestCache.get(cacheKey);
        if (cached.expiry && cached.expiry > Date.now()) {
          if (loggerService) {
            loggerService.info(`请求缓存命中: ${cacheKey}`, null, {
              type: 'request_queue',
              action: 'cache_hit'
            });
          }
          resolve(cached.data);
          return;
        } else {
          this.requestCache.delete(cacheKey);
        }
      }

      this.queue.push(requestItem);
      this.queue.sort((a, b) => a.priority - b.priority || a.timestamp - b.timestamp);
      
      if (loggerService) {
        loggerService.info(`请求已添加到队列: ${requestItem.id}, 优先级: ${priority}`, null, {
          type: 'request_queue',
          action: 'add',
          requestId: requestItem.id,
          priority
        });
      }
      
      this.requestStats.total++;
      this.processQueue();
      
      // 定义取消函数
      cancelFunction = () => {
        if (cancelable) {
          this.cancelRequest(requestItem.id);
        }
      };
    });
    
    // 将取消函数附加到 promise 对象上
    promise.cancel = cancelFunction;
    return promise;
  }

  // 处理队列
  async processQueue() {
    if (this.isProcessing) return;
    
    this.isProcessing = true;
    
    try {
      while (this.queue.length > 0 && this.activeRequests.size < this.maxConcurrentRequests) {
        const requestItem = this.queue.shift();
        this.processRequest(requestItem);
      }
    } finally {
      this.isProcessing = false;
    }
  }

  // 处理单个请求
  async processRequest(requestItem) {
    const { 
      id, 
      requestFn, 
      resolve, 
      reject, 
      retry, 
      retryDelay, 
      timeout, 
      cacheKey, 
      cacheExpiry,
      abortController
    } = requestItem;
    
    this.activeRequests.set(id, requestItem);
    
    const startTime = Date.now();
    let timeoutId;
    
    try {
      if (loggerService) {
        loggerService.info(`开始处理请求: ${id}`, null, {
          type: 'request_queue',
          action: 'start',
          requestId: id
        });
      }
      
      // 设置超时
      timeoutId = setTimeout(() => {
        abortController.abort();
        const error = new Error('Request timeout');
        error.code = 'TIMEOUT';
        this.handleRequestError(requestItem, error);
      }, timeout);
      
      // 执行请求
      const result = await requestFn(abortController.signal);
      clearTimeout(timeoutId);
      
      const duration = Date.now() - startTime;
      
      // 更新统计信息
      this.requestStats.success++;
      this.updateAvgResponseTime(duration);
      
      // 缓存结果
      if (cacheKey) {
        this.requestCache.set(cacheKey, {
          data: result,
          expiry: cacheExpiry ? Date.now() + cacheExpiry : null,
          timestamp: Date.now()
        });
        
        // 限制缓存大小
        if (this.requestCache.size > 100) {
          const oldestKey = Array.from(this.requestCache.keys())[0];
          this.requestCache.delete(oldestKey);
        }
      }
      
      if (loggerService) {
        loggerService.info(`请求处理成功: ${id}, 耗时: ${duration}ms`, null, {
          type: 'request_queue',
          action: 'success',
          requestId: id,
          duration
        });
      }
      
      resolve(result);
    } catch (error) {
      if (timeoutId) {
        clearTimeout(timeoutId);
      }
      const duration = Date.now() - startTime;
      
      if (error.name === 'AbortError') {
        this.requestStats.cancelled++;
        if (loggerService) {
          loggerService.info(`请求已取消: ${id}`, null, {
            type: 'request_queue',
            action: 'cancelled',
            requestId: id
          });
        }
        reject(new Error('Request cancelled'));
      } else {
        this.handleRequestError(requestItem, error);
      }
    } finally {
      this.activeRequests.delete(id);
      this.processQueue();
    }
  }

  // 处理请求错误
  async handleRequestError(requestItem, error) {
    const { id, retry, retries, retryDelay, reject } = requestItem;
    
    if (retries < retry) {
      // 重试请求
      requestItem.retries++;
      const delay = retryDelay * Math.pow(2, retries); // 指数退避
      
      if (loggerService) {
        loggerService.warn(`请求失败，正在重试 (${retries + 1}/${retry}): ${id}`, { error: error.message }, {
          type: 'request_queue',
          action: 'retry',
          requestId: id,
          retryCount: retries + 1,
          maxRetries: retry
        });
      }
      
      // 延迟重试
      setTimeout(() => {
        this.queue.push(requestItem);
        this.queue.sort((a, b) => a.priority - b.priority || a.timestamp - b.timestamp);
        this.processQueue();
      }, delay);
    } else {
      // 达到最大重试次数
      this.requestStats.failed++;
      if (loggerService) {
        loggerService.error(`请求处理失败: ${id}`, { error: error.message }, {
          type: 'request_queue',
          action: 'failure',
          requestId: id
        });
      }
      if (errorService) {
        errorService.handleError(error);
      }
      reject(error);
    }
  }

  // 取消请求
  cancelRequest(id) {
    // 从队列中移除
    const queueIndex = this.queue.findIndex(item => item.id === id);
    if (queueIndex !== -1) {
      const removedItem = this.queue.splice(queueIndex, 1)[0];
      removedItem.abortController.abort();
      removedItem.reject(new Error('Request cancelled'));
      this.requestStats.cancelled++;
      if (loggerService) {
        loggerService.info(`请求已从队列中取消: ${id}`, null, {
          type: 'request_queue',
          action: 'cancel_queue',
          requestId: id
        });
      }
      return true;
    }
    
    // 取消活跃请求
    if (this.activeRequests.has(id)) {
      const requestItem = this.activeRequests.get(id);
      if (requestItem.cancelable) {
        requestItem.abortController.abort();
        requestItem.reject(new Error('Request cancelled'));
        this.activeRequests.delete(id);
        this.requestStats.cancelled++;
        if (loggerService) {
          loggerService.info(`活跃请求已取消: ${id}`, null, {
            type: 'request_queue',
            action: 'cancel_active',
            requestId: id
          });
        }
        return true;
      }
    }
    
    return false;
  }

  // 取消所有可取消的请求
  cancelAllRequests() {
    let cancelledCount = 0;
    
    // 取消队列中的请求
    while (this.queue.length > 0) {
      const requestItem = this.queue.shift();
      if (requestItem.cancelable) {
        requestItem.abortController.abort();
        requestItem.reject(new Error('Request cancelled'));
        this.requestStats.cancelled++;
        cancelledCount++;
        if (loggerService) {
          loggerService.info(`请求已取消: ${requestItem.id}`, null, {
            type: 'request_queue',
            action: 'cancel_all',
            requestId: requestItem.id
          });
        }
      }
    }
    
    // 取消活跃的可取消请求
    for (const [id, requestItem] of this.activeRequests.entries()) {
      if (requestItem.cancelable) {
        requestItem.abortController.abort();
        requestItem.reject(new Error('Request cancelled'));
        this.activeRequests.delete(id);
        this.requestStats.cancelled++;
        cancelledCount++;
        if (loggerService) {
          loggerService.info(`活跃请求已取消: ${id}`, null, {
            type: 'request_queue',
            action: 'cancel_all_active',
            requestId: id
          });
        }
      }
    }
    
    if (loggerService) {
      loggerService.info(`已取消 ${cancelledCount} 个请求`, null, {
        type: 'request_queue',
        action: 'cancel_all_complete',
        count: cancelledCount
      });
    }
  }

  // 获取队列状态
  getQueueStatus() {
    return {
      queueLength: this.queue.length,
      activeRequests: this.activeRequests.size,
      maxConcurrentRequests: this.maxConcurrentRequests,
      cacheSize: this.requestCache.size,
      stats: this.requestStats
    };
  }

  // 设置最大并发请求数
  setMaxConcurrentRequests(max) {
    this.maxConcurrentRequests = max;
    if (loggerService) {
      loggerService.info(`最大并发请求数已设置为: ${max}`, null, {
        type: 'request_queue',
        action: 'set_max_concurrent',
        max
      });
    }
    this.processQueue();
  }

  // 清空缓存
  clearCache() {
    const size = this.requestCache.size;
    this.requestCache.clear();
    if (loggerService) {
      loggerService.info(`已清空请求缓存，共 ${size} 个缓存项`, null, {
        type: 'request_queue',
        action: 'clear_cache',
        size
      });
    }
  }

  // 获取缓存状态
  getCacheStatus() {
    return {
      size: this.requestCache.size,
      keys: Array.from(this.requestCache.keys())
    };
  }

  // 更新平均响应时间
  updateAvgResponseTime(duration) {
    const totalRequests = this.requestStats.success + this.requestStats.failed;
    if (totalRequests === 0) {
      this.requestStats.avgResponseTime = duration;
    } else {
      this.requestStats.avgResponseTime = (
        (this.requestStats.avgResponseTime * (totalRequests - 1) + duration) / totalRequests
      );
    }
  }

  // 获取请求统计信息
  getStats() {
    return { ...this.requestStats };
  }

  // 重置统计信息
  resetStats() {
    this.requestStats = {
      total: 0,
      success: 0,
      failed: 0,
      cancelled: 0,
      avgResponseTime: 0
    };
    if (loggerService) {
      loggerService.info('请求统计信息已重置', null, {
        type: 'request_queue',
        action: 'reset_stats'
      });
    }
  }

  // 初始化服务
  init() {
    try {
      loggerService = serviceManager.get('logger');
      errorService = serviceManager.get('error');
      console.log('请求队列服务初始化成功');
    } catch (error) {
      console.error('请求队列服务初始化失败:', error);
      // 使用console作为fallback
      loggerService = console;
      errorService = { handleError: console.error };
    }
  }
}

// 导出单例
const requestQueueService = new RequestQueueService();
export default requestQueueService;