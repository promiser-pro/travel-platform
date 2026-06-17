// 缓存服务
class CacheService {
  constructor() {
    this.defaultExpiry = 3600000; // 默认过期时间：1小时
    this.maxCacheSize = 100; // 最大缓存条目数
    this.memoryCache = new Map(); // 内存缓存
    this.memoryCacheMaxSize = 50; // 内存缓存最大条目数
    this.cacheStats = {
      hits: 0,
      misses: 0,
      sets: 0,
      evictions: 0
    };
    this.cacheDependencies = new Map(); // 缓存依赖关系
    this.initCacheWarmup(); // 初始化缓存预热
  }

  // 检查本地存储是否可用
  isLocalStorageAvailable() {
    try {
      const testKey = '__test__';
      localStorage.setItem(testKey, testKey);
      localStorage.removeItem(testKey);
      return true;
    } catch (e) {
      return false;
    }
  }

  // 设置缓存
  set(key, value, expiry = this.defaultExpiry) {
    try {
      // 先设置内存缓存
      this.setMemoryCache(key, value, expiry);
      
      // 再设置本地存储缓存
      if (this.isLocalStorageAvailable()) {
        // 检查缓存大小，超过限制时清理旧缓存
        this.checkCacheSize();

        const item = {
          value: value,
          expiry: new Date().getTime() + expiry,
          timestamp: new Date().getTime()
        };
        localStorage.setItem(key, JSON.stringify(item));
      }
      
      this.cacheStats.sets++;
      return true;
    } catch (e) {
      console.error('设置缓存失败:', e);
      return false;
    }
  }
  
  // 设置内存缓存
  setMemoryCache(key, value, expiry = this.defaultExpiry) {
    try {
      // 检查内存缓存大小
      if (this.memoryCache.size >= this.memoryCacheMaxSize) {
        // 删除最旧的条目
        const firstKey = this.memoryCache.keys().next().value;
        this.memoryCache.delete(firstKey);
        this.cacheStats.evictions++;
      }
      
      const item = {
        value: value,
        expiry: new Date().getTime() + expiry,
        timestamp: new Date().getTime()
      };
      this.memoryCache.set(key, item);
      return true;
    } catch (e) {
      console.error('设置内存缓存失败:', e);
      return false;
    }
  }

  // 获取缓存
  get(key) {
    try {
      // 首先从内存缓存获取
      const memoryItem = this.memoryCache.get(key);
      const now = new Date().getTime();
      
      if (memoryItem) {
        // 检查内存缓存是否过期
        if (now <= memoryItem.expiry) {
          this.cacheStats.hits++;
          // 更新访问时间
          memoryItem.timestamp = now;
          this.memoryCache.set(key, memoryItem);
          return memoryItem.value;
        } else {
          // 内存缓存过期，删除
          this.memoryCache.delete(key);
        }
      }
      
      // 内存缓存未命中，从本地存储获取
      if (!this.isLocalStorageAvailable()) {
        this.cacheStats.misses++;
        return null;
      }

      const itemStr = localStorage.getItem(key);
      if (!itemStr) {
        this.cacheStats.misses++;
        return null;
      }

      const item = JSON.parse(itemStr);

      // 检查是否过期
      if (now > item.expiry) {
        localStorage.removeItem(key);
        this.cacheStats.misses++;
        return null;
      }

      // 更新访问时间
      item.timestamp = now;
      localStorage.setItem(key, JSON.stringify(item));
      
      // 更新内存缓存
      this.setMemoryCache(key, item.value, item.expiry - now);
      
      this.cacheStats.hits++;
      return item.value;
    } catch (e) {
      console.error('获取缓存失败:', e);
      if (this.isLocalStorageAvailable()) {
        localStorage.removeItem(key);
      }
      this.memoryCache.delete(key);
      this.cacheStats.misses++;
      return null;
    }
  }

  // 删除缓存
  remove(key) {
    try {
      // 同时删除内存缓存
      this.memoryCache.delete(key);
      
      if (!this.isLocalStorageAvailable()) {
        return false;
      }

      localStorage.removeItem(key);
      return true;
    } catch (e) {
      console.error('删除缓存失败:', e);
      return false;
    }
  }
  
  // 清空所有缓存
  clear() {
    try {
      // 同时清空内存缓存
      this.memoryCache.clear();
      
      if (!this.isLocalStorageAvailable()) {
        return false;
      }

      localStorage.clear();
      return true;
    } catch (e) {
      console.error('清空缓存失败:', e);
      return false;
    }
  }



  // 检查缓存大小并清理
  checkCacheSize() {
    if (!this.isLocalStorageAvailable()) {
      return;
    }

    try {
      const keys = Object.keys(localStorage);
      if (keys.length > this.maxCacheSize) {
        // 获取所有缓存项及其时间戳
        const items = keys.map(key => {
          try {
            const item = JSON.parse(localStorage.getItem(key));
            return { key, timestamp: item.timestamp };
          } catch {
            return null;
          }
        }).filter(Boolean);

        // 按时间戳排序，删除最旧的
        items.sort((a, b) => a.timestamp - b.timestamp);
        const itemsToRemove = items.slice(0, keys.length - this.maxCacheSize);
        itemsToRemove.forEach(item => {
          localStorage.removeItem(item.key);
        });
      }
    } catch (e) {
      console.error('检查缓存大小失败:', e);
    }
  }

  // 获取缓存大小
  getCacheSize() {
    if (!this.isLocalStorageAvailable()) {
      return 0;
    }

    try {
      let size = 0;
      for (const key in localStorage) {
        if (localStorage.hasOwnProperty(key)) {
          size += localStorage[key].length;
        }
      }
      return size;
    } catch (e) {
      console.error('获取缓存大小失败:', e);
      return 0;
    }
  }

  // 缓存API响应
  cacheApiResponse(key, data, expiry = this.defaultExpiry) {
    return this.set(`api_${key}`, data, expiry);
  }

  // 获取缓存的API响应
  getCachedApiResponse(key) {
    return this.get(`api_${key}`);
  }

  // 缓存用户偏好设置
  cacheUserPreference(key, value) {
    return this.set(`user_${key}`, value, 31536000000); // 1年过期
  }

  // 获取用户偏好设置
  getUserPreference(key) {
    return this.get(`user_${key}`);
  }
  
  // 获取缓存统计信息
  getCacheStats() {
    const total = this.cacheStats.hits + this.cacheStats.misses;
    const hitRate = total > 0 ? (this.cacheStats.hits / total * 100).toFixed(2) : 0;
    return {
      ...this.cacheStats,
      hitRate: parseFloat(hitRate),
      total
    };
  }
  
  // 重置缓存统计信息
  resetCacheStats() {
    this.cacheStats = {
      hits: 0,
      misses: 0,
      sets: 0,
      evictions: 0
    };
  }

  // 初始化缓存预热
  initCacheWarmup() {
    // 这里可以添加需要预热的缓存项
    // 例如：热门景点数据、常用配置等
    console.log('缓存预热初始化完成');
  }

  // 添加缓存依赖关系
  addCacheDependency(dependentKey, dependencyKey) {
    if (!this.cacheDependencies.has(dependentKey)) {
      this.cacheDependencies.set(dependentKey, new Set());
    }
    this.cacheDependencies.get(dependentKey).add(dependencyKey);
  }

  // 当依赖项更新时，自动失效相关缓存
  invalidateDependentCache(dependencyKey) {
    for (const [dependentKey, dependencies] of this.cacheDependencies.entries()) {
      if (dependencies.has(dependencyKey)) {
        this.remove(dependentKey);
      }
    }
  }

  // 批量设置缓存
  setBatch(items, expiry = this.defaultExpiry) {
    items.forEach(({ key, value }) => {
      this.set(key, value, expiry);
    });
  }

  // 批量获取缓存
  getBatch(keys) {
    return keys.map(key => this.get(key));
  }

  // 设置带标签的缓存
  setWithTag(key, value, tag, expiry = this.defaultExpiry) {
    const result = this.set(key, value, expiry);
    if (result) {
      // 记录标签与缓存键的关系
      const tagKey = `tag_${tag}`;
      const taggedKeys = this.get(tagKey) || [];
      if (!taggedKeys.includes(key)) {
        taggedKeys.push(key);
        this.set(tagKey, taggedKeys, expiry);
      }
    }
    return result;
  }

  // 按标签失效缓存
  invalidateByTag(tag) {
    const tagKey = `tag_${tag}`;
    const taggedKeys = this.get(tagKey) || [];
    taggedKeys.forEach(key => {
      this.remove(key);
    });
    this.remove(tagKey);
  }

  // 获取缓存键的过期时间
  getExpiry(key) {
    try {
      // 先检查内存缓存
      const memoryItem = this.memoryCache.get(key);
      if (memoryItem) {
        return memoryItem.expiry;
      }
      
      // 再检查本地存储
      if (this.isLocalStorageAvailable()) {
        const itemStr = localStorage.getItem(key);
        if (itemStr) {
          const item = JSON.parse(itemStr);
          return item.expiry;
        }
      }
      return null;
    } catch (e) {
      console.error('获取缓存过期时间失败:', e);
      return null;
    }
  }

  // 延长缓存过期时间
  extendExpiry(key, additionalExpiry) {
    try {
      const value = this.get(key);
      if (value !== null) {
        const newExpiry = new Date().getTime() + additionalExpiry;
        return this.set(key, value, additionalExpiry);
      }
      return false;
    } catch (e) {
      console.error('延长缓存过期时间失败:', e);
      return false;
    }
  }

  // 获取所有缓存键
  getAllKeys() {
    try {
      const keys = [];
      
      // 内存缓存键
      for (const key of this.memoryCache.keys()) {
        keys.push(key);
      }
      
      // 本地存储键
      if (this.isLocalStorageAvailable()) {
        for (const key in localStorage) {
          if (localStorage.hasOwnProperty(key)) {
            if (!keys.includes(key)) {
              keys.push(key);
            }
          }
        }
      }
      
      return keys;
    } catch (e) {
      console.error('获取所有缓存键失败:', e);
      return [];
    }
  }

  // 清理过期缓存
  cleanExpiredCache() {
    try {
      const now = new Date().getTime();
      
      // 清理内存缓存
      for (const [key, item] of this.memoryCache.entries()) {
        if (now > item.expiry) {
          this.memoryCache.delete(key);
          this.cacheStats.evictions++;
        }
      }
      
      // 清理本地存储
      if (this.isLocalStorageAvailable()) {
        const keys = Object.keys(localStorage);
        keys.forEach(key => {
          try {
            const itemStr = localStorage.getItem(key);
            if (itemStr) {
              const item = JSON.parse(itemStr);
              if (now > item.expiry) {
                localStorage.removeItem(key);
                this.cacheStats.evictions++;
              }
            }
          } catch (e) {
            // 解析失败，删除该缓存项
            localStorage.removeItem(key);
          }
        });
      }
      
      return true;
    } catch (e) {
      console.error('清理过期缓存失败:', e);
      return false;
    }
  }

  // 优化缓存策略
  optimizeCacheStrategy() {
    // 这里可以添加缓存策略优化逻辑
    // 例如：根据访问频率调整缓存过期时间
    this.cleanExpiredCache();
    console.log('缓存策略优化完成');
  }
}


const cacheService = new CacheService();
export default cacheService;