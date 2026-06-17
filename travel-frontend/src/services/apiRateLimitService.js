// API调用频率控制与限流服务
// 防止过度请求导致的系统负载过高

// 限流配置
const RATE_LIMIT_CONFIG = {
  // 全局限流配置
  global: {
    maxRequests: 60, // 每分钟最大请求数
    windowMs: 60000 // 时间窗口（毫秒）
  },
  // 按端点限流配置
  endpoints: {
    '/order': {
      maxRequests: 30,
      windowMs: 60000
    },
    '/port/info': {
      maxRequests: 10,
      windowMs: 60000
    },
    '/port/health': {
      maxRequests: 20,
      windowMs: 60000
    }
  }
};

// 请求记录存储
let requestRecords = {
  global: [],
  endpoints: {}
};

// 从localStorage加载请求记录
const loadRequestRecordsFromLocalStorage = () => {
  try {
    const storedRecords = localStorage.getItem('apiRequestRecords');
    if (storedRecords) {
      requestRecords = JSON.parse(storedRecords);
    }
  } catch (error) {
    console.error('从localStorage加载请求记录失败:', error);
  }
};

// 保存请求记录到localStorage
const saveRequestRecordsToLocalStorage = () => {
  try {
    localStorage.setItem('apiRequestRecords', JSON.stringify(requestRecords));
  } catch (error) {
    console.error('保存请求记录到localStorage失败:', error);
  }
};

// 清理过期的请求记录
const cleanupExpiredRecords = () => {
  const now = Date.now();
  
  // 清理全局记录
  requestRecords.global = requestRecords.global.filter(timestamp => {
    return now - timestamp < RATE_LIMIT_CONFIG.global.windowMs;
  });
  
  // 清理端点记录
  Object.keys(requestRecords.endpoints).forEach(endpoint => {
    const config = RATE_LIMIT_CONFIG.endpoints[endpoint] || RATE_LIMIT_CONFIG.global;
    requestRecords.endpoints[endpoint] = requestRecords.endpoints[endpoint].filter(timestamp => {
      return now - timestamp < config.windowMs;
    });
  });
  
  saveRequestRecordsToLocalStorage();
};

// 检查是否允许请求
const checkRateLimit = (endpoint = '') => {
  cleanupExpiredRecords();
  
  const now = Date.now();
  let isAllowed = true;
  let remaining = 0;
  let resetTime = 0;
  
  // 检查全局限流
  const globalConfig = RATE_LIMIT_CONFIG.global;
  const globalRecords = requestRecords.global;
  
  if (globalRecords.length >= globalConfig.maxRequests) {
    isAllowed = false;
    remaining = 0;
    resetTime = globalRecords[0] + globalConfig.windowMs;
  } else {
    remaining = globalConfig.maxRequests - globalRecords.length;
    resetTime = now + globalConfig.windowMs;
  }
  
  // 检查端点限流
  if (isAllowed && endpoint) {
    const endpointConfig = RATE_LIMIT_CONFIG.endpoints[endpoint] || RATE_LIMIT_CONFIG.global;
    const endpointRecords = requestRecords.endpoints[endpoint] || [];
    
    if (endpointRecords.length >= endpointConfig.maxRequests) {
      isAllowed = false;
      remaining = 0;
      resetTime = endpointRecords[0] + endpointConfig.windowMs;
    } else {
      remaining = Math.min(remaining, endpointConfig.maxRequests - endpointRecords.length);
      resetTime = Math.min(resetTime, now + endpointConfig.windowMs);
    }
  }
  
  return {
    isAllowed,
    remaining,
    resetTime,
    retryAfter: Math.ceil((resetTime - now) / 1000)
  };
};

// 记录请求
const recordRequest = (endpoint = '') => {
  const now = Date.now();
  
  // 记录全局请求
  requestRecords.global.push(now);
  
  // 记录端点请求
  if (endpoint) {
    if (!requestRecords.endpoints[endpoint]) {
      requestRecords.endpoints[endpoint] = [];
    }
    requestRecords.endpoints[endpoint].push(now);
  }
  
  // 清理过期记录
  cleanupExpiredRecords();
};

// 生成限流错误
const createRateLimitError = (retryAfter) => {
  const error = new Error('请求频率过高，请稍后再试');
  error.name = 'RateLimitError';
  error.status = 429;
  error.retryAfter = retryAfter;
  return error;
};

// API频率控制服务
const apiRateLimitService = {
  // 初始化
  init() {
    loadRequestRecordsFromLocalStorage();
    // 定期清理过期记录
    setInterval(cleanupExpiredRecords, 60000); // 每分钟清理一次
  },
  
  // 检查并应用限流
  checkAndApplyLimit(endpoint = '') {
    const result = checkRateLimit(endpoint);
    
    if (!result.isAllowed) {
      throw createRateLimitError(result.retryAfter);
    }
    
    return result;
  },
  
  // 记录请求
  recordRequest(endpoint = '') {
    recordRequest(endpoint);
  },
  
  // 获取限流状态
  getLimitStatus(endpoint = '') {
    return checkRateLimit(endpoint);
  },
  
  // 获取全局限流状态
  getGlobalLimitStatus() {
    return checkRateLimit();
  },
  
  // 获取端点限流状态
  getEndpointLimitStatus(endpoint) {
    return checkRateLimit(endpoint);
  },
  
  // 获取限流配置
  getConfig() {
    return RATE_LIMIT_CONFIG;
  },
  
  // 更新限流配置
  updateConfig(config) {
    Object.assign(RATE_LIMIT_CONFIG, config);
  },
  
  // 重置请求记录
  resetRecords() {
    requestRecords = {
      global: [],
      endpoints: {}
    };
    saveRequestRecordsToLocalStorage();
  },
  
  // 获取请求统计
  getStatistics() {
    cleanupExpiredRecords();
    
    const now = Date.now();
    const stats = {
      global: {
        requests: requestRecords.global.length,
        max: RATE_LIMIT_CONFIG.global.maxRequests,
        remaining: RATE_LIMIT_CONFIG.global.maxRequests - requestRecords.global.length
      },
      endpoints: {}
    };
    
    Object.keys(requestRecords.endpoints).forEach(endpoint => {
      const config = RATE_LIMIT_CONFIG.endpoints[endpoint] || RATE_LIMIT_CONFIG.global;
      const records = requestRecords.endpoints[endpoint];
      stats.endpoints[endpoint] = {
        requests: records.length,
        max: config.maxRequests,
        remaining: config.maxRequests - records.length
      };
    });
    
    return stats;
  }
};

export default apiRateLimitService;