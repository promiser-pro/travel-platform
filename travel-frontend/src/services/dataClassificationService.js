// 数据分类服务
// 用于管理静态数据和动态数据的分类和调用

import serviceManager from './serviceManager.js';

// 延迟获取依赖服务
let cacheService;
let loggerService;

class DataClassificationService {
  constructor() {
    this.staticDataTypes = new Set([
      // 景点相关静态数据
      'scenicSpot:basic',
      'scenicSpot:category',
      'scenicSpot:region',
      // 酒店相关静态数据
      'hotel:basic',
      'hotel:category',
      'hotel:facility',
      // 餐饮相关静态数据
      'food:basic',
      'food:category',
      'food:cuisine',
      // 线路相关静态数据
      'route:basic',
      'route:category',
      'route:region',
      // 基础配置数据
      'config:region',
      'config:category',
      'config:setting'
    ]);

    this.dynamicDataTypes = new Set([
      // 预定相关动态数据
      'booking:order',
      'booking:status',
      'booking:stock',
      // 用户相关动态数据
      'user:info',
      'user:preference',
      'user:history',
      // 评价相关动态数据
      'review:content',
      'review:statistic',
      // 实时数据
      'realtime:crowd',
      'realtime:occupancy',
      'realtime:weather',
      // 订单相关动态数据
      'order:info',
      'order:status',
      'order:payment'
    ]);

    // 模拟数据版本控制
    this.mockDataVersion = {
      'scenicSpot:basic': '1.0.0',
      'hotel:basic': '1.0.0',
      'food:basic': '1.0.0',
      'route:basic': '1.0.0',
      'config:region': '1.0.0'
    };
  }

  // 初始化服务
  init() {
    // 获取依赖服务
    cacheService = serviceManager.get('storage');
    loggerService = serviceManager.get('logger');

    if (loggerService) {
      loggerService.log('数据分类服务初始化成功');
    }
  }

  // 判断数据类型是否为静态数据
  isStaticDataType(dataType) {
    return this.staticDataTypes.has(dataType);
  }

  // 判断数据类型是否为动态数据
  isDynamicDataType(dataType) {
    return this.dynamicDataTypes.has(dataType);
  }

  // 获取数据类型
  getDataType(entityType, dataSubType) {
    return `${entityType}:${dataSubType}`;
  }

  // 生成缓存键
  generateCacheKey(dataType, params = {}) {
    const paramString = Object.keys(params)
      .sort()
      .map(key => `${key}=${params[key]}`)
      .join('_');
    return `${dataType}_${paramString}`;
  }

  // 获取模拟数据版本
  getMockDataVersion(dataType) {
    return this.mockDataVersion[dataType] || '1.0.0';
  }

  // 更新模拟数据版本
  updateMockDataVersion(dataType, version) {
    this.mockDataVersion[dataType] = version;
    // 保存版本信息到本地存储
    if (cacheService) {
      const versions = cacheService.get('mock_data_versions') || {};
      versions[dataType] = version;
      cacheService.set('mock_data_versions', versions);
    }
  }

  // 加载模拟数据版本
  loadMockDataVersions() {
    if (cacheService) {
      const versions = cacheService.get('mock_data_versions');
      if (versions) {
        this.mockDataVersion = { ...this.mockDataVersion, ...versions };
      }
    }
  }

  // 清除指定类型的缓存
  clearCacheByDataType(dataType) {
    if (cacheService) {
      const keysToRemove = [];
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && key.startsWith(dataType)) {
          keysToRemove.push(key);
        }
      }
      keysToRemove.forEach(key => {
        cacheService.remove(key);
      });
      if (loggerService) {
        loggerService.log(`清除数据类型 ${dataType} 的缓存`);
      }
    }
  }

  // 清除所有静态数据缓存
  clearStaticDataCache() {
    if (cacheService) {
      const keysToRemove = [];
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key) {
          const dataType = key.split('_')[0];
          if (this.isStaticDataType(dataType)) {
            keysToRemove.push(key);
          }
        }
      }
      keysToRemove.forEach(key => {
        cacheService.remove(key);
      });
      if (loggerService) {
        loggerService.log('清除所有静态数据缓存');
      }
    }
  }

  // 清除所有动态数据缓存
  clearDynamicDataCache() {
    if (cacheService) {
      const keysToRemove = [];
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key) {
          const dataType = key.split('_')[0];
          if (this.isDynamicDataType(dataType)) {
            keysToRemove.push(key);
          }
        }
      }
      keysToRemove.forEach(key => {
        cacheService.remove(key);
      });
      if (loggerService) {
        loggerService.log('清除所有动态数据缓存');
      }
    }
  }
}

const dataClassificationService = new DataClassificationService();
export default dataClassificationService;
