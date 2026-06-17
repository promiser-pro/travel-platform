// 数据服务工厂
// 用于统一管理静态数据和动态数据的调用

import apiService from './api.js';
import serviceManager from './serviceManager.js';
import dataClassificationService from './dataClassificationService.js';

// 延迟获取依赖服务
let cacheService;
let loggerService;
let errorService;

class DataServiceFactory {
  constructor() {
    // 模拟数据生成器映射
    this.mockDataGenerators = new Map();
  }

  // 初始化服务
  init() {
    // 获取依赖服务
    cacheService = serviceManager.get('storage');
    loggerService = serviceManager.get('logger');
    errorService = serviceManager.get('error');

    if (loggerService) {
      loggerService.log('数据服务工厂初始化成功');
    }
  }

  // 注册模拟数据生成器
  registerMockDataGenerator(dataType, generator) {
    this.mockDataGenerators.set(dataType, generator);
  }

  // 获取数据
  async getData(dataType, params = {}, options = {}) {
    const {
      useCache = true,
      forceRealData = false,
      fallbackToMock = true
    } = options;

    // 生成缓存键
    const cacheKey = dataClassificationService.generateCacheKey(dataType, params);

    // 尝试从缓存获取
    if (useCache && cacheService) {
      const cachedData = cacheService.get(cacheKey);
      if (cachedData) {
        if (loggerService) {
          loggerService.log(`从缓存获取数据: ${cacheKey}`);
        }
        return cachedData;
      }
    }

    // 判断数据类型
    const isStaticData = dataClassificationService.isStaticDataType(dataType);
    const isDynamicData = dataClassificationService.isDynamicDataType(dataType);

    // 动态数据或强制使用真实数据时，尝试从后端获取
    if (isDynamicData || forceRealData) {
      try {
        if (loggerService) {
          loggerService.log(`从后端获取数据: ${dataType}`);
        }

        // 根据数据类型构建API路径
        const apiPath = this._buildApiPath(dataType, params);
        const response = await apiService.get(apiPath, params);

        let result;
        if (response.success && response.data) {
          result = response.data;
        } else if (Array.isArray(response)) {
          result = response;
        } else {
          result = response;
        }

        // 缓存数据
        if (useCache && cacheService) {
          // 根据数据类型设置不同的缓存过期时间
          const expiryTime = this._getCacheExpiryTime(dataType);
          cacheService.set(cacheKey, result, expiryTime);
        }

        return result;
      } catch (error) {
        if (loggerService) {
          loggerService.logError(`获取真实数据失败: ${error.message}`);
        }

        // 出错时如果允许回退到模拟数据且是静态数据
        if (fallbackToMock && isStaticData) {
          return this._getMockData(dataType, params, useCache, cacheKey);
        } else {
          throw error;
        }
      }
    } 
    // 静态数据且不强制使用真实数据时，直接使用模拟数据
    else if (isStaticData) {
      return this._getMockData(dataType, params, useCache, cacheKey);
    }

    // 未知数据类型
    throw new Error(`未知的数据类型: ${dataType}`);
  }

  // 获取模拟数据
  async _getMockData(dataType, params, useCache, cacheKey) {
    try {
      if (loggerService) {
        loggerService.log(`获取模拟数据: ${dataType}`);
      }

      // 获取模拟数据生成器
      const generator = this.mockDataGenerators.get(dataType);
      if (!generator) {
        // 当模拟数据生成器未注册时，返回空数组
        if (loggerService) {
          loggerService.log(`模拟数据生成器未注册，返回空数组: ${dataType}`);
        }
        return [];
      }

      // 生成模拟数据
      let mockData;
      try {
        // 尝试同步调用
        mockData = generator(params);
      } catch (error) {
        if (loggerService) {
          loggerService.logError(`生成模拟数据失败: ${error.message}`);
        } else {
          console.error(`生成模拟数据失败: ${error.message}`);
        }
        return [];
      }

      // 缓存模拟数据
      if (useCache && cacheService) {
        // 模拟数据缓存时间更长
        cacheService.set(cacheKey, mockData, 30 * 60 * 1000); // 30分钟
      }

      return mockData;
    } catch (error) {
      if (loggerService) {
        loggerService.logError(`获取模拟数据失败: ${error.message}`);
      } else {
        console.error(`获取模拟数据失败: ${error.message}`);
      }
      return [];
    }
  }

  // 构建API路径
  _buildApiPath(dataType, params) {
    const [entityType, subType] = dataType.split(':');
    let path = `/${entityType}`;

    switch (subType) {
      case 'basic':
        if (params.id) {
          path += `/detail/${params.id}`;
        } else {
          path += '/list';
        }
        break;
      case 'category':
        path += '/category';
        break;
      case 'region':
        path += '/region';
        break;
      case 'order':
        path += '/order';
        break;
      case 'status':
        path += '/status';
        break;
      case 'stock':
        path += '/stock';
        break;
      case 'info':
        path += '/info';
        break;
      case 'preference':
        path += '/preference';
        break;
      case 'history':
        path += '/history';
        break;
      case 'content':
        path += '/review';
        break;
      case 'statistic':
        path += '/review/statistic';
        break;
      case 'crowd':
        path += '/crowd';
        break;
      case 'occupancy':
        path += '/occupancy';
        break;
      case 'weather':
        path += '/weather';
        break;
      case 'payment':
        path += '/payment';
        break;
      case 'setting':
        path += '/setting';
        break;
      default:
        path += '/list';
    }

    return path;
  }

  // 获取缓存过期时间
  _getCacheExpiryTime(dataType) {
    if (dataClassificationService.isStaticDataType(dataType)) {
      // 静态数据缓存时间较长
      return 20 * 60 * 1000; // 20分钟
    } else if (dataClassificationService.isDynamicDataType(dataType)) {
      // 动态数据缓存时间较短
      return 5 * 60 * 1000; // 5分钟
    }
    return 10 * 60 * 1000; // 默认10分钟
  }

  // 保存数据（用于动态数据的创建、更新操作）
  async saveData(dataType, data, options = {}) {
    const {
      method = 'POST'
    } = options;

    // 构建API路径
    const apiPath = this._buildApiPath(dataType, {});

    try {
      if (loggerService) {
        loggerService.log(`保存数据: ${dataType}`);
      }

      let response;
      if (method === 'POST') {
        response = await apiService.post(apiPath, data);
      } else if (method === 'PUT') {
        response = await apiService.put(apiPath, data);
      } else {
        throw new Error(`不支持的方法: ${method}`);
      }

      // 清除相关缓存
      dataClassificationService.clearCacheByDataType(dataType);

      return response;
    } catch (error) {
      if (loggerService) {
        loggerService.logError(`保存数据失败: ${error.message}`);
      }
      throw error;
    }
  }

  // 删除数据（用于动态数据的删除操作）
  async deleteData(dataType, id) {
    // 构建API路径
    const apiPath = `${this._buildApiPath(dataType, {})}/${id}`;

    try {
      if (loggerService) {
        loggerService.log(`删除数据: ${dataType} - ${id}`);
      }

      const response = await apiService.delete(apiPath);

      // 清除相关缓存
      dataClassificationService.clearCacheByDataType(dataType);

      return response;
    } catch (error) {
      if (loggerService) {
        loggerService.logError(`删除数据失败: ${error.message}`);
      }
      throw error;
    }
  }
}

const dataServiceFactory = new DataServiceFactory();
export default dataServiceFactory;
