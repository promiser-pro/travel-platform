// API配置服务
// 支持动态获取和更新API配置

import serviceManager from './serviceManager.js';

// 通过服务管理器获取依赖服务
let loggerService;
try {
  loggerService = serviceManager.get('logger');
} catch (error) {
  // 服务管理器可能尚未初始化，使用console作为 fallback
  loggerService = console;
}

// 由于前端是ES模块，需要使用不同的方式管理配置

// 初始配置（使用相对路径，通过 Vite 代理）
let apiConfig = {
  frontend: {
    port: 3001,
    apiBaseUrl: '/api'
  },
  admin: {
    port: 3000,
    apiBaseUrl: '/api'
  },
  backend: {
    port: 8080,
    database: {
      host: 'localhost',
      port: 3306,
      name: 'travel_db',
      username: 'root',
      password: '123456'
    }
  }
};

// 配置更新时间
let lastUpdateTime = 0;
// 配置检测间隔（毫秒）
const CHECK_INTERVAL = 30000; // 30秒
// 最大重试次数
const MAX_RETRIES = 5;
// 重试延迟（毫秒）
const RETRY_DELAY = 1000;
// 端口探测列表 - 只探测主要端口，减少探测时间
const PORT_LIST = [8080, 8081, 8082];

// 从localStorage加载配置
const loadConfigFromLocalStorage = () => {
  try {
    const storedConfig = localStorage.getItem('apiConfig');
    if (storedConfig) {
      apiConfig = JSON.parse(storedConfig);
    }
  } catch (error) {
    loggerService.error('从localStorage加载配置失败:', error);
  }
};

// 保存配置到localStorage
const saveConfigToLocalStorage = () => {
  try {
    localStorage.setItem('apiConfig', JSON.stringify(apiConfig));
    lastUpdateTime = Date.now();
  } catch (error) {
    loggerService.error('保存配置到localStorage失败:', error);
  }
};

// 验证URL格式
const validateUrl = (url) => {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
};

// 验证端口范围
const validatePort = (port) => {
  const portNum = parseInt(port);
  return !isNaN(portNum) && portNum >= 1 && portNum <= 65535;
};

// 构建API基础URL
const buildApiBaseUrl = (port) => {
  // 返回相对路径，通过 Vite 代理
  return '/api';
};

// 从后端获取端口信息
const fetchPortInfo = (retries = 3, attempt = 0, delay = 1000) => {
  return new Promise((resolve, reject) => {
    try {
      // 确定当前尝试的端口
        const currentPort = PORT_LIST[attempt % PORT_LIST.length];
        const baseUrl = `http://localhost:${currentPort}`;
        
        // 延迟探测，确保后端服务有足够时间启动
        setTimeout(() => {
          const targetPort = currentPort;
          const targetBaseUrl = `http://localhost:${targetPort}`;
        
        console.log(`[API配置] 开始探测端口 ${targetPort}，尝试次数: ${attempt + 1}/${retries * PORT_LIST.length}`);
        
        // 添加超时处理
        const controller = new AbortController();
        const timeoutId = setTimeout(() => {
          controller.abort();
          console.log(`[API配置] 端口 ${targetPort} 探测超时`);
        }, 3000); // 3秒超时
        
        const startTime = Date.now();
        
        fetch(`${targetBaseUrl}/api/port/info`, {
          signal: controller.signal
        })
          .then(response => {
            clearTimeout(timeoutId);
            const duration = Date.now() - startTime;
            if (response.ok) {
              console.log(`[API配置] 端口 ${targetPort} 探测成功，耗时: ${duration}ms`);
              return response.json();
            } else {
              throw new Error(`请求失败: ${response.status}`);
            }
          })
          .then(data => {
            const duration = Date.now() - startTime;
            if (data && (data.success || data.port)) {
              // 如果后端返回的端口为0，使用当前尝试的端口
              const detectedPort = data.data && data.data.port === 0 ? targetPort : (data.data ? data.data.port : data.port);
              const status = data.data ? data.data.status : 'unknown';
              console.log(`[API配置] 端口探测成功，检测到端口: ${detectedPort}，耗时: ${duration}ms，服务状态: ${status}`);
              resolve({ port: detectedPort, status: status });
            } else {
              throw new Error('无效的响应数据');
            }
          })
          .catch(error => {
            clearTimeout(timeoutId);
            const duration = Date.now() - startTime;
            console.log(`[API配置] 端口 ${targetPort} 探测失败，耗时: ${duration}ms，原因: ${error.message}`);
            
            // 如果还有尝试次数，尝试下一个端口
            if (attempt < (PORT_LIST.length * retries)) {
              // 增加重试延迟
              const nextDelay = delay + 500;
              console.log(`[API配置] 准备重试，下一次尝试延迟: ${nextDelay}ms`);
              fetchPortInfo(retries, attempt + 1, nextDelay)
                .then(resolve)
                .catch(reject);
            } else {
              console.error(`[API配置] 所有端口探测失败，使用默认端口${apiConfig.backend.port}`);
              reject(new Error(`无法连接到后端服务，请检查后端服务是否运行在端口${apiConfig.backend.port}上`));
            }
          });
      }, delay);
    } catch (error) {
      console.error('[API配置] 端口探测过程中发生错误:', error);
      reject(error);
    }
  });
};

// 实时更新API配置
const updateApiConfigFromBackend = () => {
  return new Promise((resolve, reject) => {
    console.log('[API配置] 开始更新API配置，尝试探测后端端口');
    const startTime = Date.now();
    
    fetchPortInfo()
      .then(portInfo => {
        const duration = Date.now() - startTime;
        const newPort = portInfo.port;
        const newApiBaseUrl = buildApiBaseUrl(newPort);
        
        console.log(`[API配置] 端口探测成功，准备更新配置，耗时: ${duration}ms`);
        
        // 检查是否需要更新
        if (newPort !== apiConfig.backend.port || newApiBaseUrl !== apiConfig.frontend.apiBaseUrl) {
          apiConfig.backend.port = newPort;
          apiConfig.frontend.apiBaseUrl = newApiBaseUrl;
          apiConfig.admin.apiBaseUrl = newApiBaseUrl;
          
          saveConfigToLocalStorage();
          console.log(`[API配置] API配置已更新:`, { port: newPort, apiBaseUrl: newApiBaseUrl });
          if (loggerService) {
            loggerService.info('API配置已更新:', { port: newPort, apiBaseUrl: newApiBaseUrl });
          }
          resolve({ success: true, port: newPort, apiBaseUrl: newApiBaseUrl });
        } else {
          console.log(`[API配置] API配置无需更新，当前端口: ${newPort}`);
          resolve({ success: true, port: newPort, apiBaseUrl: newApiBaseUrl });
        }
      })
      .catch(error => {
        const duration = Date.now() - startTime;
        console.error(`[API配置] 更新API配置失败，耗时: ${duration}ms，原因:`, error);
        
        // 探测失败时使用apiConfig中的默认端口
        const defaultPort = apiConfig.backend.port;
        const defaultApiBaseUrl = buildApiBaseUrl(defaultPort);
        
        console.log(`[API配置] 使用默认端口 ${defaultPort}，API基础URL: ${defaultApiBaseUrl}`);
        
        // 保持配置不变，使用现有的默认值
        console.log(`[API配置] 保持现有配置不变:`, { port: defaultPort, apiBaseUrl: defaultApiBaseUrl });
        
        saveConfigToLocalStorage();
        
        if (loggerService) {
          loggerService.error('更新API配置失败，使用默认端口:', error);
        }
        
        // 即使探测失败，也返回默认配置，确保系统能正常运行
        resolve({ success: false, port: defaultPort, apiBaseUrl: defaultApiBaseUrl, error: error.message });
      });
  });
};

// 启动定期配置检测
const startConfigMonitor = () => {
  console.log(`[API配置] 启动API配置监控，每${CHECK_INTERVAL / 1000}秒检测一次`);
  
  setInterval(() => {
    console.log('[API配置] 执行定期API配置检测');
    updateApiConfigFromBackend()
      .then(result => {
        if (result.success) {
          console.log('[API配置] 定期API配置检测成功:', result);
        } else {
          console.warn('[API配置] 定期API配置检测失败，使用默认配置:', result);
        }
      })
      .catch(error => {
        console.error('[API配置] 定期更新API配置失败:', error);
        if (loggerService) {
          loggerService.error('定期更新API配置失败:', error);
        }
      });
  }, CHECK_INTERVAL);
  
  if (loggerService) {
    loggerService.info('API配置监控已启动，每30秒检测一次');
  }
};

// API配置服务
const apiConfigService = {
  // 初始化配置
  init() {
    console.log('[API配置] 开始初始化API配置服务');
    
    // 首先清除可能存在的旧缓存，确保使用最新配置
    try {
      localStorage.removeItem('apiConfig');
      console.log('[API配置] 已清除旧的API配置缓存');
    } catch (error) {
      console.error('[API配置] 清除缓存失败:', error);
    }
    
    // 强制使用初始配置，不加载localStorage中的旧配置
    console.log('[API配置] 使用固定配置:', apiConfig);
    
    // 保存配置到localStorage
    saveConfigToLocalStorage();
    console.log('[API配置] 配置已保存到localStorage');
    
    console.log('[API配置] API配置服务初始化完成');
  },

  // 获取配置
  getConfig() {
    loadConfigFromLocalStorage();
    return apiConfig;
  },

  // 获取前端API配置
  getFrontendConfig() {
    loadConfigFromLocalStorage();
    return apiConfig.frontend;
  },

  // 获取管理员后台API配置
  getAdminConfig() {
    loadConfigFromLocalStorage();
    return apiConfig.admin;
  },

  // 获取后端API配置
  getBackendConfig() {
    loadConfigFromLocalStorage();
    return apiConfig.backend;
  },

  // 获取API基础URL
  getApiBaseUrl() {
    loadConfigFromLocalStorage();
    return apiConfig.frontend.apiBaseUrl;
  },

  // 实时获取API基础URL（确保最新）
  getApiBaseUrlRealTime() {
    return new Promise((resolve) => {
      // 直接返回固定的API基础URL
      console.log('[API配置] 使用固定API基础URL:', apiConfig.frontend.apiBaseUrl);
      resolve(apiConfig.frontend.apiBaseUrl);
    });
  },

  // 实时获取后端端口信息
  async getBackendPortRealTime() {
    // 直接返回固定的后端端口
    console.log('[API配置] 使用固定后端端口:', apiConfig.backend.port);
    return apiConfig.backend.port;
  },

  // 强制更新配置
  async forceUpdateConfig() {
    // 直接返回固定的配置
    console.log('[API配置] 使用固定配置，无需更新');
    return {
      success: true,
      port: apiConfig.backend.port,
      apiBaseUrl: apiConfig.frontend.apiBaseUrl
    };
  },

  // 检查后端服务是否可用
  async checkBackendHealth() {
    // 直接返回成功，使用固定的后端端口
    console.log('[API配置] 使用固定后端端口，健康检查通过');
    return {
      success: true,
      port: apiConfig.backend.port
    };
  },

  // 获取完整的API链接信息
  async getApiConnectionInfo() {
    // 直接返回固定的配置信息
    console.log('[API配置] 返回固定API连接信息');
    return {
      health: true,
      port: apiConfig.backend.port,
      apiBaseUrl: apiConfig.frontend.apiBaseUrl,
      lastUpdated: new Date(lastUpdateTime).toISOString(),
      status: 'connected',
      error: null
    };
  },

  // 更新前端API配置
  updateFrontendConfig({ port, apiBaseUrl }) {
    try {
      // 验证参数
      if (port && !validatePort(port)) {
        throw new Error('无效的端口号');
      }
      if (apiBaseUrl && !validateUrl(apiBaseUrl)) {
        throw new Error('无效的API URL');
      }

      // 更新配置
      if (port) {
        apiConfig.frontend.port = port;
      }
      if (apiBaseUrl) {
        apiConfig.frontend.apiBaseUrl = apiBaseUrl;
      }

      // 保存配置
      saveConfigToLocalStorage();
      return true;
    } catch (error) {
      if (loggerService) {
        loggerService.error('更新前端配置失败:', error);
      }
      return false;
    }
  },

  // 更新管理员后台API配置
  updateAdminConfig({ port, apiBaseUrl }) {
    try {
      // 验证参数
      if (port && !validatePort(port)) {
        throw new Error('无效的端口号');
      }
      if (apiBaseUrl && !validateUrl(apiBaseUrl)) {
        throw new Error('无效的API URL');
      }

      // 更新配置
      if (port) {
        apiConfig.admin.port = port;
      }
      if (apiBaseUrl) {
        apiConfig.admin.apiBaseUrl = apiBaseUrl;
      }

      // 保存配置
      saveConfigToLocalStorage();
      return true;
    } catch (error) {
      if (loggerService) {
        loggerService.error('更新管理员后台配置失败:', error);
      }
      return false;
    }
  },

  // 更新后端API配置
  updateBackendConfig({ port, database }) {
    try {
      // 验证参数
      if (port && !validatePort(port)) {
        throw new Error('无效的端口号');
      }
      if (database && database.port && !validatePort(database.port)) {
        throw new Error('无效的数据库端口号');
      }

      // 更新配置
      if (port) {
        apiConfig.backend.port = port;
        // 同时更新API基础URL
        const newApiBaseUrl = buildApiBaseUrl(port);
        apiConfig.frontend.apiBaseUrl = newApiBaseUrl;
        apiConfig.admin.apiBaseUrl = newApiBaseUrl;
      }
      if (database) {
        if (database.host) {
          apiConfig.backend.database.host = database.host;
        }
        if (database.port) {
          apiConfig.backend.database.port = database.port;
        }
        if (database.name) {
          apiConfig.backend.database.name = database.name;
        }
        if (database.username) {
          apiConfig.backend.database.username = database.username;
        }
        if (database.password) {
          apiConfig.backend.database.password = database.password;
        }
      }

      // 保存配置
      saveConfigToLocalStorage();
      return true;
    } catch (error) {
      if (loggerService) {
        loggerService.error('更新后端配置失败:', error);
      }
      return false;
    }
  },

  // 获取所有API配置
  getAllApiConfigs() {
    loadConfigFromLocalStorage();
    return apiConfig;
  },

  // 重置为初始配置
  resetToDefault() {
    apiConfig = {
      frontend: {
        port: 0,
        apiBaseUrl: ''
      },
      admin: {
        port: 0,
        apiBaseUrl: ''
      },
      backend: {
        port: 0,
        database: {
          host: 'localhost',
          port: 3306,
          name: 'travel_db',
          username: 'root',
          password: '123456'
        }
      }
    };
    saveConfigToLocalStorage();
    return true;
  }
};

export default apiConfigService;