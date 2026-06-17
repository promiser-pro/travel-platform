import axios from 'axios';
import serviceManager from './serviceManager.js';

// 延迟获取依赖服务
let errorService;
let loggerService;

// 创建axios实例
const apiService = axios.create({
  baseURL: process.env.VUE_APP_API_BASE_URL || '/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json'
  }
});

// 防抖函数
const debounce = (func, wait) => {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
};

// 节流函数
const throttle = (func, limit) => {
  let inThrottle;
  return function executedFunction(...args) {
    if (!inThrottle) {
      func.apply(this, args);
      inThrottle = true;
      setTimeout(() => inThrottle = false, limit);
    }
  };
};

// 请求拦截器
apiService.interceptors.request.use(
  (config) => {
    // 添加CSRF令牌
    const token = localStorage.getItem('csrfToken');
    if (token) {
      config.headers['X-CSRF-Token'] = token;
    }
    
    // 添加认证令牌
    const authToken = localStorage.getItem('token');
    if (authToken) {
      config.headers['Authorization'] = `Bearer ${authToken}`;
    }
    
    loggerService.log('API Request', {
      url: config.url,
      method: config.method,
      params: config.params,
      data: config.data
    });
    
    return config;
  },
  (error) => {
    loggerService.error('API Request Error', error);
    return Promise.reject(error);
  }
);

// 响应拦截器
apiService.interceptors.response.use(
  (response) => {
    loggerService.log('API Response', {
      url: response.config.url,
      status: response.status,
      data: response.data
    });
    return response;
  },
  (error) => {
    loggerService.error('API Response Error', error);
    
    // 统一错误处理
    errorService.handleApiError(error);
    
    return Promise.reject(error);
  }
);

// 缓存机制
const cache = new Map();
const CACHE_DURATION = 5 * 60 * 1000; // 5分钟缓存

// 带缓存的GET请求
const getWithCache = async (url, config = {}) => {
  const cacheKey = `${url}_${JSON.stringify(config.params || {})}`;
  const cachedData = cache.get(cacheKey);
  
  if (cachedData && Date.now() - cachedData.timestamp < CACHE_DURATION) {
    loggerService.log('Cache hit', { url });
    return cachedData.data;
  }
  
  const response = await apiService.get(url, config);
  cache.set(cacheKey, {
    data: response,
    timestamp: Date.now()
  });
  
  return response;
};

// 清除缓存
const clearCache = (url) => {
  if (url) {
    // 清除特定URL的缓存
    for (const key of cache.keys()) {
      if (key.startsWith(url)) {
        cache.delete(key);
      }
    }
  } else {
    // 清除所有缓存
    cache.clear();
  }
};

// 初始化服务
const init = () => {
  try {
    errorService = serviceManager.get('error');
    loggerService = serviceManager.get('logger');
    console.log('API服务初始化成功');
  } catch (error) {
    console.error('API服务初始化失败:', error);
    // 使用console作为fallback
    loggerService = console;
    errorService = { handleApiError: console.error };
  }
};

// 导出增强版API服务
export default {
  ...apiService,
  getWithCache: getWithCache,
  clearCache: clearCache,
  debounce: (func, wait = 500) => debounce(func, wait),
  throttle: (func, limit = 1000) => throttle(func, limit),
  init: init
};