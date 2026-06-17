// 存储服务
// 优化localStorage操作，实现同步机制和错误处理

import serviceManager from './serviceManager.js';

// 延迟获取依赖服务
let loggerService;
let errorService;

class StorageService {
  constructor() {
    this.prefix = 'travel_'; // 存储键前缀
    this.syncQueue = []; // 同步队列
    this.isSyncing = false; // 是否正在同步
    this.maxRetries = 3; // 最大重试次数
    this.retryDelay = 100; // 重试延迟（毫秒）
    this.listeners = new Map(); // 存储变更监听器
  }

  // 生成带前缀的键
  _getKey(key) {
    return `${this.prefix}${key}`;
  }

  // 检查localStorage是否可用
  _isStorageAvailable() {
    try {
      const testKey = `${this.prefix}test`;
      localStorage.setItem(testKey, 'test');
      localStorage.removeItem(testKey);
      return true;
    } catch (error) {
      loggerService.error('localStorage不可用', { error: error.message }, {
        type: 'storage',
        action: 'unavailable'
      });
      return false;
    }
  }

  // 安全地设置数据
  set(key, value, options = {}) {
    const storageKey = this._getKey(key);
    
    try {
      if (!this._isStorageAvailable()) {
        throw new Error('localStorage不可用');
      }

      const item = {
        value: value,
        timestamp: Date.now(),
        expires: options.expires ? Date.now() + options.expires : null
      };

      localStorage.setItem(storageKey, JSON.stringify(item));
      
      // 触发变更事件
      this._triggerChange(key, value);
      
      loggerService.info(`存储数据成功: ${key}`, null, {
        type: 'storage',
        action: 'set'
      });
      
      return true;
    } catch (error) {
      loggerService.error(`存储数据失败: ${key}`, { error: error.message }, {
        type: 'storage',
        action: 'error'
      });
      errorService.handleError(error);
      return false;
    }
  }

  // 安全地获取数据
  get(key, defaultValue = null) {
    const storageKey = this._getKey(key);
    
    try {
      if (!this._isStorageAvailable()) {
        return defaultValue;
      }

      const itemStr = localStorage.getItem(storageKey);
      if (!itemStr) {
        return defaultValue;
      }

      const item = JSON.parse(itemStr);
      
      // 检查是否过期
      if (item.expires && item.expires < Date.now()) {
        this.remove(key);
        return defaultValue;
      }

      return item.value;
    } catch (error) {
      loggerService.error(`获取数据失败: ${key}`, { error: error.message }, {
        type: 'storage',
        action: 'error'
      });
      errorService.handleError(error);
      return defaultValue;
    }
  }

  // 安全地删除数据
  remove(key) {
    const storageKey = this._getKey(key);
    
    try {
      if (!this._isStorageAvailable()) {
        return false;
      }

      localStorage.removeItem(storageKey);
      
      // 触发变更事件
      this._triggerChange(key, null);
      
      loggerService.info(`删除数据成功: ${key}`, null, {
        type: 'storage',
        action: 'remove'
      });
      
      return true;
    } catch (error) {
      loggerService.error(`删除数据失败: ${key}`, { error: error.message }, {
        type: 'storage',
        action: 'error'
      });
      errorService.handleError(error);
      return false;
    }
  }

  // 清空所有数据
  clear() {
    try {
      if (!this._isStorageAvailable()) {
        return false;
      }

      // 只清除带前缀的数据
      const keysToRemove = [];
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && key.startsWith(this.prefix)) {
          keysToRemove.push(key);
        }
      }

      keysToRemove.forEach(key => {
        const originalKey = key.replace(this.prefix, '');
        localStorage.removeItem(key);
        // 触发变更事件
        this._triggerChange(originalKey, null);
      });
      
      loggerService.info('清空存储数据成功', null, {
        type: 'storage',
        action: 'clear'
      });
      
      return true;
    } catch (error) {
      loggerService.error('清空存储数据失败', { error: error.message }, {
        type: 'storage',
        action: 'error'
      });
      errorService.handleError(error);
      return false;
    }
  }

  // 检查键是否存在
  has(key) {
    const storageKey = this._getKey(key);
    
    try {
      if (!this._isStorageAvailable()) {
        return false;
      }

      return localStorage.getItem(storageKey) !== null;
    } catch (error) {
      loggerService.error(`检查键是否存在失败: ${key}`, { error: error.message }, {
        type: 'storage',
        action: 'error'
      });
      errorService.handleError(error);
      return false;
    }
  }

  // 获取所有键
  keys() {
    try {
      if (!this._isStorageAvailable()) {
        return [];
      }

      const keys = [];
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && key.startsWith(this.prefix)) {
          keys.push(key.replace(this.prefix, ''));
        }
      }

      return keys;
    } catch (error) {
      loggerService.error('获取所有键失败', { error: error.message }, {
        type: 'storage',
        action: 'error'
      });
      errorService.handleError(error);
      return [];
    }
  }

  // 获取存储大小
  size() {
    try {
      if (!this._isStorageAvailable()) {
        return 0;
      }

      let totalSize = 0;
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && key.startsWith(this.prefix)) {
          const value = localStorage.getItem(key);
          totalSize += key.length + value.length;
        }
      }

      return totalSize;
    } catch (error) {
      loggerService.error('获取存储大小失败', { error: error.message }, {
        type: 'storage',
        action: 'error'
      });
      errorService.handleError(error);
      return 0;
    }
  }

  // 设置带过期时间的数据
  setWithExpiry(key, value, expiryMs) {
    return this.set(key, value, { expires: expiryMs });
  }

  // 批量设置数据
  setBatch(items) {
    let successCount = 0;
    
    items.forEach(({ key, value, options }) => {
      if (this.set(key, value, options)) {
        successCount++;
      }
    });
    
    loggerService.info(`批量设置数据完成，成功: ${successCount}/${items.length}`, null, {
      type: 'storage',
      action: 'batch_set'
    });
    
    return successCount;
  }

  // 批量获取数据
  getBatch(keys) {
    const result = {};
    
    keys.forEach(key => {
      result[key] = this.get(key);
    });
    
    return result;
  }

  // 批量删除数据
  removeBatch(keys) {
    let successCount = 0;
    
    keys.forEach(key => {
      if (this.remove(key)) {
        successCount++;
      }
    });
    
    loggerService.info(`批量删除数据完成，成功: ${successCount}/${keys.length}`, null, {
      type: 'storage',
      action: 'batch_remove'
    });
    
    return successCount;
  }

  // 添加变更监听器
  on(key, callback) {
    if (!this.listeners.has(key)) {
      this.listeners.set(key, []);
    }
    this.listeners.get(key).push(callback);
  }

  // 移除变更监听器
  off(key, callback) {
    if (this.listeners.has(key)) {
      const callbacks = this.listeners.get(key);
      const index = callbacks.indexOf(callback);
      if (index > -1) {
        callbacks.splice(index, 1);
      }
    }
  }

  // 触发变更事件
  _triggerChange(key, value) {
    if (this.listeners.has(key)) {
      const callbacks = this.listeners.get(key);
      callbacks.forEach(callback => {
        try {
          callback(value);
        } catch (error) {
          loggerService.error(`触发存储变更监听器失败: ${key}`, { error: error.message }, {
            type: 'storage',
            action: 'listener_error'
          });
        }
      });
    }
  }

  // 同步数据（用于多标签页同步）
  sync() {
    if (this.isSyncing) {
      return;
    }

    this.isSyncing = true;
    
    // 处理同步队列
    while (this.syncQueue.length > 0) {
      const task = this.syncQueue.shift();
      try {
        task();
      } catch (error) {
        loggerService.error('执行同步任务失败', { error: error.message }, {
          type: 'storage',
          action: 'sync_error'
        });
      }
    }

    this.isSyncing = false;
  }

  // 添加同步任务
  addSyncTask(task) {
    this.syncQueue.push(task);
    if (!this.isSyncing) {
      this.sync();
    }
  }

  // 监听storage事件，实现多标签页同步
  _setupStorageListener() {
    window.addEventListener('storage', (event) => {
      if (event.key && event.key.startsWith(this.prefix)) {
        const originalKey = event.key.replace(this.prefix, '');
        let value = null;
        try {
          value = event.newValue ? JSON.parse(event.newValue).value : null;
        } catch (error) {
          // 处理JSON解析错误
          loggerService.error(`存储同步事件解析失败: ${originalKey}`, { error: error.message }, {
            type: 'storage',
            action: 'sync_error'
          });
          // 移除损坏的存储项
          try {
            localStorage.removeItem(event.key);
          } catch (removeError) {
            // 忽略移除错误
          }
          return;
        }
        this._triggerChange(originalKey, value);
        
        loggerService.info(`存储同步事件: ${originalKey}`, { value }, {
          type: 'storage',
          action: 'sync_event'
        });
      }
    });
  }

  // 压缩存储数据
  compress() {
    try {
      const keys = this.keys();
      const compressedData = {};
      
      keys.forEach(key => {
        compressedData[key] = this.get(key);
      });
      
      // 这里可以实现更复杂的压缩逻辑
      // 目前只是简单地重新存储
      this.clear();
      
      Object.keys(compressedData).forEach(key => {
        this.set(key, compressedData[key]);
      });
      
      loggerService.info('压缩存储数据完成', null, {
        type: 'storage',
        action: 'compress'
      });
      
      return true;
    } catch (error) {
      loggerService.error('压缩存储数据失败', { error: error.message }, {
        type: 'storage',
        action: 'error'
      });
      errorService.handleError(error);
      return false;
    }
  }

  // 导出存储数据
  export() {
    try {
      const data = {};
      const keys = this.keys();
      
      keys.forEach(key => {
        data[key] = this.get(key);
      });
      
      const jsonStr = JSON.stringify(data, null, 2);
      const blob = new Blob([jsonStr], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `storage-export-${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      
      loggerService.info('导出存储数据成功', null, {
        type: 'storage',
        action: 'export'
      });
      
      return true;
    } catch (error) {
      loggerService.error('导出存储数据失败', { error: error.message }, {
        type: 'storage',
        action: 'error'
      });
      errorService.handleError(error);
      return false;
    }
  }

  // 导入存储数据
  import(data) {
    try {
      if (typeof data === 'string') {
        data = JSON.parse(data);
      }
      
      Object.keys(data).forEach(key => {
        this.set(key, data[key]);
      });
      
      loggerService.info('导入存储数据成功', null, {
        type: 'storage',
        action: 'import'
      });
      
      return true;
    } catch (error) {
      loggerService.error('导入存储数据失败', { error: error.message }, {
        type: 'storage',
        action: 'error'
      });
      errorService.handleError(error);
      return false;
    }
  }

  // 初始化服务
  init() {
    // 获取依赖服务
    loggerService = serviceManager.get('logger');
    errorService = serviceManager.get('error');
    
    this._setupStorageListener();
    // 启动定期缓存清理
    this._startCacheCleanup();
    if (loggerService) {
      loggerService.info('存储服务初始化成功', null, {
        type: 'storage',
        action: 'init'
      });
    }
  }
  
  // 启动定期缓存清理
  _startCacheCleanup() {
    // 每5分钟清理一次过期缓存
    setInterval(() => {
      this.cleanupExpiredCache();
    }, 5 * 60 * 1000);
    
    // 每次初始化时清理一次
    this.cleanupExpiredCache();
  }
  
  // 清理过期缓存
  cleanupExpiredCache() {
    try {
      if (!this._isStorageAvailable()) {
        return false;
      }
      
      const keysToRemove = [];
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && key.startsWith(this.prefix)) {
          const itemStr = localStorage.getItem(key);
          if (itemStr) {
            try {
              const item = JSON.parse(itemStr);
              if (item.expires && item.expires < Date.now()) {
                keysToRemove.push(key);
              }
            } catch (error) {
              // 解析失败，移除损坏的缓存
              keysToRemove.push(key);
            }
          }
        }
      }
      
      keysToRemove.forEach(key => {
        const originalKey = key.replace(this.prefix, '');
        localStorage.removeItem(key);
        // 触发变更事件
        this._triggerChange(originalKey, null);
      });
      
      if (keysToRemove.length > 0 && loggerService) {
        loggerService.info(`清理过期缓存完成，移除了 ${keysToRemove.length} 个项目`, null, {
          type: 'storage',
          action: 'cleanup'
        });
      }
      
      return true;
    } catch (error) {
      if (loggerService) {
        loggerService.error('清理过期缓存失败', { error: error.message }, {
          type: 'storage',
          action: 'error'
        });
      }
      errorService.handleError(error);
      return false;
    }
  }
  
  // 限制缓存大小
  limitCacheSize(maxSize = 5 * 1024 * 1024) { // 默认5MB
    try {
      if (!this._isStorageAvailable()) {
        return false;
      }
      
      let currentSize = this.size();
      if (currentSize <= maxSize) {
        return true;
      }
      
      // 获取所有缓存项，按时间排序
      const items = [];
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && key.startsWith(this.prefix)) {
          const itemStr = localStorage.getItem(key);
          if (itemStr) {
            try {
              const item = JSON.parse(itemStr);
              items.push({
                key: key,
                originalKey: key.replace(this.prefix, ''),
                timestamp: item.timestamp || 0,
                size: key.length + itemStr.length
              });
            } catch (error) {
              // 解析失败，优先移除
              localStorage.removeItem(key);
              currentSize -= (key.length + itemStr.length);
            }
          }
        }
      }
      
      // 按时间排序，删除最旧的
      items.sort((a, b) => a.timestamp - b.timestamp);
      
      for (const item of items) {
        if (currentSize <= maxSize) {
          break;
        }
        
        localStorage.removeItem(item.key);
        currentSize -= item.size;
        // 触发变更事件
        this._triggerChange(item.originalKey, null);
      }
      
      if (loggerService) {
        loggerService.info(`限制缓存大小完成，当前大小: ${currentSize} bytes`, null, {
          type: 'storage',
          action: 'limit'
        });
      }
      
      return true;
    } catch (error) {
      if (loggerService) {
        loggerService.error('限制缓存大小失败', { error: error.message }, {
          type: 'storage',
          action: 'error'
        });
      }
      errorService.handleError(error);
      return false;
    }
  }
}

// 导出单例
const storageService = new StorageService();

export default storageService;