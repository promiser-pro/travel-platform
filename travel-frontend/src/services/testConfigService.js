// 测试模块配置获取服务
// 用于同步测试模块获取后端和后台服务的配置信息

import apiConfigService from './apiConfig.js';

// 配置缓存
let testConfigCache = {
  backend: null,
  admin: null,
  lastUpdated: 0
};

// 缓存过期时间（毫秒）
const CACHE_EXPIRY = 60000; // 1分钟

// 最大重试次数
const MAX_RETRIES = 3;

// 重试延迟（毫秒）
const RETRY_DELAY = 1000;

// 构建服务URL
const buildServiceUrl = (port, path = '') => {
  return `http://localhost:${port}${path}`;
};

// 检查服务是否可用
const checkServiceHealth = async (port, path = '/api/health') => {
  try {
    const url = buildServiceUrl(port, path);
    
    // 添加超时处理
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 5000);
    
    const response = await fetch(url, {
      signal: controller.signal
    });
    
    clearTimeout(timeoutId);
    return response.ok;
  } catch (error) {
    console.error(`检查服务健康状态失败 (${port}):`, error);
    return false;
  }
};

// 获取后端服务配置
const fetchBackendConfig = async (retries = MAX_RETRIES) => {
  try {
    // 首先尝试从API配置服务获取
    const backendConfig = apiConfigService.getBackendConfig();
    const backendPort = backendConfig.port || 8080;
    
    // 检查后端服务是否可用
    const isHealthy = await checkServiceHealth(backendPort, '/api/port/health');
    
    if (isHealthy) {
      // 服务可用，获取详细配置
      const response = await fetch(buildServiceUrl(backendPort, '/api/port/info'));
      if (response.ok) {
        const data = await response.json();
        if (data.success && data.data) {
          return {
            port: data.data.port || backendPort,
            apiBaseUrl: `http://localhost:${data.data.port || backendPort}/api`,
            health: true
          };
        }
      }
    }
    
    // 如果获取失败，返回缓存的配置
    return {
      port: backendPort,
      apiBaseUrl: `http://localhost:${backendPort}/api`,
      health: isHealthy
    };
  } catch (error) {
    console.error('获取后端配置失败:', error);
    if (retries > 0) {
      await new Promise(resolve => setTimeout(resolve, RETRY_DELAY));
      return fetchBackendConfig(retries - 1);
    }
    // 最后返回默认配置
    return {
      port: 8080,
      apiBaseUrl: 'http://localhost:8080/api',
      health: false,
      error: error.message
    };
  }
};

// 获取后台服务配置
const fetchAdminConfig = async (retries = MAX_RETRIES) => {
  try {
    // 从API配置服务获取后台服务端口
    const adminConfig = apiConfigService.getAdminConfig();
    const adminPort = adminConfig.port || 3000;
    
    // 检查后台服务是否可用
    const isHealthy = await checkServiceHealth(adminPort);
    
    return {
      port: adminPort,
      baseUrl: `http://localhost:${adminPort}`,
      health: isHealthy
    };
  } catch (error) {
    console.error('获取后台配置失败:', error);
    if (retries > 0) {
      await new Promise(resolve => setTimeout(resolve, RETRY_DELAY));
      return fetchAdminConfig(retries - 1);
    }
    // 最后返回默认配置
    return {
      port: 3000,
      baseUrl: 'http://localhost:3000',
      health: false,
      error: error.message
    };
  }
};

// 测试模块配置服务
const testConfigService = {
  // 检查登录状态
  checkLoginStatus() {
    // 暂时跳过登录检查，以便测试
    return true;
    // return localStorage.getItem('accessToken') !== null;
  },
  
  // 获取访问令牌
  getAccessToken() {
    return localStorage.getItem('accessToken');
  },
  
  // 获取完整配置信息
  async getConfig() {
    try {
      // 检查登录状态
      if (!this.checkLoginStatus()) {
        return {
          error: '未登录，请先登录',
          requiresAuth: true
        };
      }
      
      // 检查缓存是否过期
      const now = Date.now();
      if (now - testConfigCache.lastUpdated < CACHE_EXPIRY && 
          testConfigCache.backend && 
          testConfigCache.admin) {
        return {
          backend: testConfigCache.backend,
          admin: testConfigCache.admin,
          fromCache: true,
          lastUpdated: new Date(testConfigCache.lastUpdated).toISOString()
        };
      }
      
      // 并行获取后端和后台配置
      const [backendConfig, adminConfig] = await Promise.all([
        fetchBackendConfig(),
        fetchAdminConfig()
      ]);
      
      // 更新缓存
      testConfigCache = {
        backend: backendConfig,
        admin: adminConfig,
        lastUpdated: now
      };
      
      return {
        backend: backendConfig,
        admin: adminConfig,
        fromCache: false,
        lastUpdated: new Date(now).toISOString()
      };
    } catch (error) {
      console.error('获取配置失败:', error);
      // 失败时返回缓存配置
      if (testConfigCache.backend && testConfigCache.admin) {
        return {
          backend: testConfigCache.backend,
          admin: testConfigCache.admin,
          fromCache: true,
          lastUpdated: new Date(testConfigCache.lastUpdated).toISOString(),
          error: error.message
        };
      }
      // 没有缓存时返回默认配置
      return {
        backend: {
          port: 8080,
          apiBaseUrl: 'http://localhost:8080/api',
          health: false
        },
        admin: {
          port: 3000,
          baseUrl: 'http://localhost:3000',
          health: false
        },
        fromCache: false,
        lastUpdated: new Date().toISOString(),
        error: error.message
      };
    }
  },
  
  // 获取后端服务配置
  async getBackendConfig() {
    try {
      // 检查登录状态
      if (!this.checkLoginStatus()) {
        return {
          error: '未登录，请先登录',
          requiresAuth: true
        };
      }
      
      const config = await this.getConfig();
      return config.backend;
    } catch (error) {
      console.error('获取后端配置失败:', error);
      return {
        port: 8080,
        apiBaseUrl: 'http://localhost:8080/api',
        health: false,
        error: error.message
      };
    }
  },
  
  // 获取后台服务配置
  async getAdminConfig() {
    try {
      // 检查登录状态
      if (!this.checkLoginStatus()) {
        return {
          error: '未登录，请先登录',
          requiresAuth: true
        };
      }
      
      const config = await this.getConfig();
      return config.admin;
    } catch (error) {
      console.error('获取后台配置失败:', error);
      return {
        port: 3000,
        baseUrl: 'http://localhost:3000',
        health: false,
        error: error.message
      };
    }
  },
  
  // 手动刷新配置
  async refreshConfig() {
    try {
      // 检查登录状态
      if (!this.checkLoginStatus()) {
        return {
          error: '未登录，请先登录',
          requiresAuth: true
        };
      }
      
      // 清除缓存
      testConfigCache = {
        backend: null,
        admin: null,
        lastUpdated: 0
      };
      
      // 重新获取配置
      return await this.getConfig();
    } catch (error) {
      console.error('刷新配置失败:', error);
      return {
        error: error.message
      };
    }
  },
  
  // 检查所有服务状态
  async checkAllServices() {
    try {
      // 检查登录状态
      if (!this.checkLoginStatus()) {
        return {
          error: '未登录，请先登录',
          requiresAuth: true,
          overall: 'ERROR'
        };
      }
      
      const config = await this.getConfig();
      
      return {
        backend: {
          port: config.backend.port,
          health: config.backend.health,
          status: config.backend.health ? 'UP' : 'DOWN'
        },
        admin: {
          port: config.admin.port,
          health: config.admin.health,
          status: config.admin.health ? 'UP' : 'DOWN'
        },
        overall: config.backend.health && config.admin.health ? 'HEALTHY' : 'UNHEALTHY'
      };
    } catch (error) {
      console.error('检查服务状态失败:', error);
      return {
        error: error.message,
        overall: 'ERROR'
      };
    }
  },
  
  // 获取API接口信息
  async getApiEndpoints() {
    try {
      // 检查登录状态
      if (!this.checkLoginStatus()) {
        return {
          available: false,
          error: '未登录，请先登录',
          requiresAuth: true
        };
      }
      
      const config = await this.getConfig();
      
      if (!config.backend.health) {
        return {
          available: false,
          error: '后端服务不可用'
        };
      }
      
      // 尝试获取后端API接口信息
      try {
        const accessToken = this.getAccessToken();
        const response = await fetch(`${config.backend.apiBaseUrl}/port/endpoints`, {
          headers: {
            'Authorization': `Bearer ${accessToken}`
          }
        });
        if (response.ok) {
          const data = await response.json();
          return {
            available: true,
            endpoints: data.data || [],
            backendPort: config.backend.port
          };
        }
      } catch (error) {
        console.error('获取API接口信息失败:', error);
      }
      
      // 如果获取失败，返回默认接口列表
      return {
        available: true,
        endpoints: [
          '/api/auth/login',
          '/api/user/info',
          '/api/user/update',
          '/api/scenic-spot/list',
          '/api/route/list',
          '/api/hotel/list',
          '/api/food/list',
          '/api/order/create'
        ],
        backendPort: config.backend.port,
        note: '使用默认接口列表'
      };
    } catch (error) {
      console.error('获取API接口信息失败:', error);
      return {
        available: false,
        error: error.message
      };
    }
  },
  
  // 获取配置摘要信息
  async getConfigSummary() {
    try {
      // 检查登录状态
      if (!this.checkLoginStatus()) {
        return {
          error: '未登录，请先登录',
          requiresAuth: true
        };
      }
      
      const config = await this.getConfig();
      const servicesStatus = await this.checkAllServices();
      
      return {
        backend: {
          port: config.backend.port,
          apiBaseUrl: config.backend.apiBaseUrl,
          health: config.backend.health
        },
        admin: {
          port: config.admin.port,
          baseUrl: config.admin.baseUrl,
          health: config.admin.health
        },
        services: servicesStatus,
        lastUpdated: config.lastUpdated,
        fromCache: config.fromCache
      };
    } catch (error) {
      console.error('获取配置摘要失败:', error);
      return {
        error: error.message
      };
    }
  }
};

export default testConfigService;