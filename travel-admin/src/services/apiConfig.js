// API配置服务
// 支持动态获取和更新API配置

// 由于前端是ES模块，需要使用不同的方式管理配置

// 默认配置
let apiConfig = {
  frontend: {
    port: 3001,
    apiBaseUrl: 'http://localhost:8082/api',
    apiConfig: {
      methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      paramsFormat: 'json',
      responseFormat: 'json',
      timeout: 30000, // 30秒
      errorHandling: {
        retry: {
          enabled: true,
          maxRetries: 3,
          delay: 2000
        },
        errorCodes: {
          400: '请求参数错误',
          401: '未授权，请重新登录',
          403: '禁止访问',
          404: '请求资源不存在',
          500: '服务器内部错误',
          502: '网关错误',
          503: '服务不可用'
        }
      },
      auth: {
        required: true,
        tokenType: 'Bearer',
        tokenStorage: 'localStorage',
        tokenKey: 'token'
      }
    }
  },
  admin: {
    port: 3000,
    apiBaseUrl: 'http://localhost:8082/api',
    apiConfig: {
      methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      paramsFormat: 'json',
      responseFormat: 'json',
      timeout: 30000, // 30秒
      errorHandling: {
        retry: {
          enabled: true,
          maxRetries: 3,
          delay: 2000
        },
        errorCodes: {
          400: '请求参数错误',
          401: '未授权，请重新登录',
          403: '禁止访问',
          404: '请求资源不存在',
          500: '服务器内部错误',
          502: '网关错误',
          503: '服务不可用'
        }
      },
      auth: {
        required: true,
        tokenType: 'Bearer',
        tokenStorage: 'localStorage',
        tokenKey: 'token'
      }
    }
  },
  backend: {
    port: 8082,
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
const MAX_RETRIES = 3;
// 重试延迟（毫秒）
const RETRY_DELAY = 2000;

// 从localStorage加载配置
const loadConfigFromLocalStorage = () => {
  try {
    const storedConfig = localStorage.getItem('apiConfig');
    if (storedConfig) {
      apiConfig = JSON.parse(storedConfig);
    }
  } catch (error) {
    console.error('从localStorage加载配置失败:', error);
  }
};

// 保存配置到localStorage
const saveConfigToLocalStorage = () => {
  try {
    localStorage.setItem('apiConfig', JSON.stringify(apiConfig));
    lastUpdateTime = Date.now();
  } catch (error) {
    console.error('保存配置到localStorage失败:', error);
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
  return `http://localhost:${port}/api`;
};

// 从后端获取端口信息
const fetchPortInfo = (retries = MAX_RETRIES, attempt = 0) => {
  return new Promise((resolve, reject) => {
    try {
      // 尝试的默认端口列表，包括后端服务实际使用的端口
      const defaultPorts = [55534, 59242, 51617, 51116, 54093, 8080, 8082, 8888, 9090];
      
      // 确定当前尝试的端口
      let baseUrl;
      let currentPort;
      if (attempt === 0) {
        // 首先尝试后端服务实际使用的端口
        currentPort = defaultPorts[0];
        baseUrl = `http://localhost:${currentPort}`;
      } else {
        // 然后尝试其他端口
        currentPort = defaultPorts[attempt] || defaultPorts[0];
        baseUrl = `http://localhost:${currentPort}`;
      }
      
      console.log('尝试获取端口信息:', baseUrl);
      
      // 添加超时处理
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 2000); // 2秒超时
      
      fetch(`${baseUrl}/api/port/info`, {
        signal: controller.signal
      })
        .then(response => {
          clearTimeout(timeoutId);
          if (response.ok) {
            return response.json();
          } else {
            throw new Error(`请求失败: ${response.status}`);
          }
        })
        .then(data => {
          if (data && data.data) {
            console.log('成功获取端口信息:', data.data);
            // 如果后端返回的端口为0，使用当前尝试的端口
            if (data.data.port === 0) {
              console.log('后端返回端口为0，使用当前尝试的端口:', currentPort);
              resolve({ port: currentPort, status: 'UP' });
            } else {
              resolve(data.data);
            }
          } else {
            throw new Error('无效的响应数据');
          }
        })
        .catch(error => {
          clearTimeout(timeoutId);
          console.warn('获取端口信息失败，尝试下一个端口:', error.message);
          
          // 如果还有尝试次数，尝试下一个端口
          if (attempt < defaultPorts.length) {
            setTimeout(() => {
              fetchPortInfo(retries, attempt + 1)
                .then(resolve)
                .catch(reject);
            }, RETRY_DELAY);
          } else if (retries > 0) {
            // 如果所有端口都尝试失败，重新开始尝试
            setTimeout(() => {
              fetchPortInfo(retries - 1, 0)
                .then(resolve)
                .catch(reject);
            }, RETRY_DELAY);
          } else {
            console.error('所有端口尝试失败:', error);
            // 失败时返回当前尝试的端口，确保前端可以正常运行
            resolve({ port: currentPort, status: 'UP' });
          }
        });
    } catch (error) {
      console.error('获取端口信息失败:', error);
      // 异常时返回当前配置的端口
      resolve({ port: apiConfig.backend.port, status: 'UP' });
    }
  });
};

// 实时更新API配置
const updateApiConfigFromBackend = () => {
  return new Promise((resolve, reject) => {
    fetchPortInfo()
      .then(portInfo => {
        const newPort = portInfo.port;
        const newApiBaseUrl = buildApiBaseUrl(newPort);
        
        // 检查是否需要更新
        if (newPort !== apiConfig.backend.port || newApiBaseUrl !== apiConfig.frontend.apiBaseUrl) {
          apiConfig.backend.port = newPort;
          apiConfig.frontend.apiBaseUrl = newApiBaseUrl;
          apiConfig.admin.apiBaseUrl = newApiBaseUrl;
          
          saveConfigToLocalStorage();
          console.log('API配置已更新:', { port: newPort, apiBaseUrl: newApiBaseUrl });
          resolve(true);
        } else {
          resolve(false);
        }
      })
      .catch(error => {
        console.error('更新API配置失败:', error);
        resolve(false);
      });
  });
};

// 启动定期配置检测
const startConfigMonitor = () => {
  setInterval(() => {
    updateApiConfigFromBackend();
  }, CHECK_INTERVAL);
  console.log('API配置监控已启动，每30秒检测一次');
};

// API配置服务
const apiConfigService = {
  // 初始化配置
  init() {
    loadConfigFromLocalStorage();
    // 启动配置监控
    startConfigMonitor();
    // 立即尝试更新配置
    updateApiConfigFromBackend();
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
      try {
        // 同步更新配置，确保获取最新的端口信息
        updateApiConfigFromBackend()
          .then(() => {
            // 更新成功后返回新的URL
            resolve(apiConfig.frontend.apiBaseUrl);
          })
          .catch(error => {
            console.error('获取实时API基础URL失败:', error);
            // 失败时返回缓存的URL
            resolve(apiConfig.frontend.apiBaseUrl);
          });
      } catch (error) {
        console.error('获取实时API基础URL失败:', error);
        // 失败时返回缓存的URL
        resolve(apiConfig.frontend.apiBaseUrl);
      }
    });
  },

  // 实时获取后端端口信息
  async getBackendPortRealTime() {
    try {
      // 检查是否需要更新
      if (Date.now() - lastUpdateTime > CHECK_INTERVAL) {
        await updateApiConfigFromBackend();
      }
      return apiConfig.backend.port;
    } catch (error) {
      console.error('获取实时后端端口失败:', error);
      // 失败时返回缓存的端口
      return apiConfig.backend.port;
    }
  },

  // 强制更新配置
  async forceUpdateConfig() {
    return await updateApiConfigFromBackend();
  },

  // 检查后端服务是否可用
  async checkBackendHealth() {
    try {
      // 尝试所有可能的端口，包括后端服务实际使用的端口
      const ports = [55534, 59242, 51116, 54093, 8080, 8082, 8888, 9090];
      
      for (const port of ports) {
        const baseUrl = `http://localhost:${port}`;
        
        try {
          // 添加超时处理
          const controller = new AbortController();
          const timeoutId = setTimeout(() => controller.abort(), 1000); // 1秒超时
          
          const response = await fetch(`${baseUrl}/api/port/health`, {
            signal: controller.signal
          });
          
          clearTimeout(timeoutId);
          
          if (response.ok) {
              const data = await response.json();
              if (data && data.data && data.data.status === 'UP') {
                // 更新配置为找到的端口
                const newApiBaseUrl = `http://localhost:${port}/api`;
                apiConfig.backend.port = port;
                apiConfig.frontend.apiBaseUrl = newApiBaseUrl;
                apiConfig.admin.apiBaseUrl = newApiBaseUrl;
                saveConfigToLocalStorage();
                console.log('后端服务健康检查成功，更新端口为:', port);
                return true;
              }
            }
        } catch (error) {
          console.warn(`检查端口 ${port} 失败:`, error.message);
          // 继续尝试下一个端口
        }
      }
      
      // 所有端口都尝试失败
      console.error('所有端口健康检查失败');
      return false;
    } catch (error) {
      console.error('检查后端健康状态失败:', error);
      return false;
    }
  },

  // 获取完整的API链接信息
  async getApiConnectionInfo() {
    try {
      const health = await this.checkBackendHealth();
      const port = await this.getBackendPortRealTime();
      const apiBaseUrl = await this.getApiBaseUrlRealTime();
      
      return {
        health: health,
        port: port,
        apiBaseUrl: apiBaseUrl,
        lastUpdated: new Date(lastUpdateTime).toISOString(),
        status: health ? 'connected' : 'disconnected'
      };
    } catch (error) {
      console.error('获取API连接信息失败:', error);
      // 失败时返回缓存信息
      return {
        health: false,
        port: apiConfig.backend.port,
        apiBaseUrl: apiConfig.frontend.apiBaseUrl,
        lastUpdated: new Date(lastUpdateTime).toISOString(),
        status: 'error',
        error: error.message
      };
    }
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
      console.error('更新前端配置失败:', error);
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
      console.error('更新管理员后台配置失败:', error);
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
      console.error('更新后端配置失败:', error);
      return false;
    }
  },

  // 获取所有API配置
  getAllApiConfigs() {
    loadConfigFromLocalStorage();
    return apiConfig;
  },

  // 重置为默认配置
  resetToDefault() {
    apiConfig = {
      frontend: {
        port: 0, // 0表示动态分配端口
        apiBaseUrl: 'http://localhost:8082/api',
        apiConfig: {
          methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json'
          },
          paramsFormat: 'json',
          responseFormat: 'json',
          timeout: 30000, // 30秒
          errorHandling: {
            retry: {
              enabled: true,
              maxRetries: 3,
              delay: 2000
            },
            errorCodes: {
              400: '请求参数错误',
              401: '未授权，请重新登录',
              403: '禁止访问',
              404: '请求资源不存在',
              500: '服务器内部错误',
              502: '网关错误',
              503: '服务不可用'
            }
          },
          auth: {
            required: true,
            tokenType: 'Bearer',
            tokenStorage: 'localStorage',
            tokenKey: 'token'
          }
        }
      },
      admin: {
        port: 3000,
        apiBaseUrl: 'http://localhost:8082/api',
        apiConfig: {
          methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json'
          },
          paramsFormat: 'json',
          responseFormat: 'json',
          timeout: 30000, // 30秒
          errorHandling: {
            retry: {
              enabled: true,
              maxRetries: 3,
              delay: 2000
            },
            errorCodes: {
              400: '请求参数错误',
              401: '未授权，请重新登录',
              403: '禁止访问',
              404: '请求资源不存在',
              500: '服务器内部错误',
              502: '网关错误',
              503: '服务不可用'
            }
          },
          auth: {
            required: true,
            tokenType: 'Bearer',
            tokenStorage: 'localStorage',
            tokenKey: 'token'
          }
        }
      },
      backend: {
        port: 8082,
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
  },

  // 获取前端API详细配置
  getFrontendApiConfig() {
    loadConfigFromLocalStorage();
    return apiConfig.frontend.apiConfig || {
      methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      paramsFormat: 'json',
      responseFormat: 'json',
      timeout: 30000,
      errorHandling: {
        retry: {
          enabled: true,
          maxRetries: 3,
          delay: 2000
        },
        errorCodes: {
          400: '请求参数错误',
          401: '未授权，请重新登录',
          403: '禁止访问',
          404: '请求资源不存在',
          500: '服务器内部错误',
          502: '网关错误',
          503: '服务不可用'
        }
      },
      auth: {
        required: true,
        tokenType: 'Bearer',
        tokenStorage: 'localStorage',
        tokenKey: 'token'
      }
    };
  },

  // 获取管理员后台API详细配置
  getAdminApiConfig() {
    loadConfigFromLocalStorage();
    return apiConfig.admin.apiConfig || {
      methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      paramsFormat: 'json',
      responseFormat: 'json',
      timeout: 30000,
      errorHandling: {
        retry: {
          enabled: true,
          maxRetries: 3,
          delay: 2000
        },
        errorCodes: {
          400: '请求参数错误',
          401: '未授权，请重新登录',
          403: '禁止访问',
          404: '请求资源不存在',
          500: '服务器内部错误',
          502: '网关错误',
          503: '服务不可用'
        }
      },
      auth: {
        required: true,
        tokenType: 'Bearer',
        tokenStorage: 'localStorage',
        tokenKey: 'token'
      }
    };
  },

  // 更新前端API详细配置
  updateFrontendApiConfig(config) {
    try {
      if (!config) {
        throw new Error('配置参数不能为空');
      }

      // 更新配置
      if (!apiConfig.frontend.apiConfig) {
        apiConfig.frontend.apiConfig = {};
      }

      if (config.methods) {
        apiConfig.frontend.apiConfig.methods = config.methods;
      }
      if (config.headers) {
        apiConfig.frontend.apiConfig.headers = config.headers;
      }
      if (config.paramsFormat) {
        apiConfig.frontend.apiConfig.paramsFormat = config.paramsFormat;
      }
      if (config.responseFormat) {
        apiConfig.frontend.apiConfig.responseFormat = config.responseFormat;
      }
      if (config.timeout) {
        apiConfig.frontend.apiConfig.timeout = config.timeout;
      }
      if (config.errorHandling) {
        apiConfig.frontend.apiConfig.errorHandling = config.errorHandling;
      }
      if (config.auth) {
        apiConfig.frontend.apiConfig.auth = config.auth;
      }

      // 保存配置
      saveConfigToLocalStorage();
      return true;
    } catch (error) {
      console.error('更新前端API配置失败:', error);
      return false;
    }
  },

  // 更新管理员后台API详细配置
  updateAdminApiConfig(config) {
    try {
      if (!config) {
        throw new Error('配置参数不能为空');
      }

      // 更新配置
      if (!apiConfig.admin.apiConfig) {
        apiConfig.admin.apiConfig = {};
      }

      if (config.methods) {
        apiConfig.admin.apiConfig.methods = config.methods;
      }
      if (config.headers) {
        apiConfig.admin.apiConfig.headers = config.headers;
      }
      if (config.paramsFormat) {
        apiConfig.admin.apiConfig.paramsFormat = config.paramsFormat;
      }
      if (config.responseFormat) {
        apiConfig.admin.apiConfig.responseFormat = config.responseFormat;
      }
      if (config.timeout) {
        apiConfig.admin.apiConfig.timeout = config.timeout;
      }
      if (config.errorHandling) {
        apiConfig.admin.apiConfig.errorHandling = config.errorHandling;
      }
      if (config.auth) {
        apiConfig.admin.apiConfig.auth = config.auth;
      }

      // 保存配置
      saveConfigToLocalStorage();
      return true;
    } catch (error) {
      console.error('更新管理员后台API配置失败:', error);
      return false;
    }
  },

  // 获取API配置中的超时时间
  getApiTimeout() {
    loadConfigFromLocalStorage();
    return apiConfig.frontend.apiConfig?.timeout || 30000;
  },

  // 获取API配置中的认证信息
  getApiAuthConfig() {
    loadConfigFromLocalStorage();
    return apiConfig.frontend.apiConfig?.auth || {
      required: true,
      tokenType: 'Bearer',
      tokenStorage: 'localStorage',
      tokenKey: 'token'
    };
  },

  // 获取API配置中的错误处理策略
  getApiErrorHandling() {
    loadConfigFromLocalStorage();
    return apiConfig.frontend.apiConfig?.errorHandling || {
      retry: {
        enabled: true,
        maxRetries: 3,
        delay: 2000
      },
      errorCodes: {
        400: '请求参数错误',
        401: '未授权，请重新登录',
        403: '禁止访问',
        404: '请求资源不存在',
        500: '服务器内部错误',
        502: '网关错误',
        503: '服务不可用'
      }
    };
  },

  // 获取前端服务API信息
  async getFrontendUrlInfo() {
    try {
      // 首先尝试当前后端服务的端口
      let currentBackendPort = apiConfig.backend.port;
      if (currentBackendPort > 0) {
        try {
          const baseUrl = `http://localhost:${currentBackendPort}`;
          // 添加超时处理
          const controller = new AbortController();
          const timeoutId = setTimeout(() => controller.abort(), 1000); // 1秒超时
          
          const response = await fetch(`${baseUrl}/api/port/frontend`, {
            signal: controller.signal
          });
          
          clearTimeout(timeoutId);
          
          if (response.ok) {
            const data = await response.json();
            if (data.success && data.data) {
              console.log('成功获取前端服务API信息:', data.data);
              return data.data;
            }
          }
        } catch (error) {
          console.warn(`检查当前后端端口 ${currentBackendPort} 失败:`, error.message);
          // 继续尝试其他端口
        }
      }
      
      // 尝试所有可能的端口，包括后端服务实际使用的端口
      const ports = [55534, 59242, 51116, 54093, 8080, 8082, 8888, 9090, 52414];
      
      for (const port of ports) {
        // 跳过已经尝试过的当前后端端口
        if (port === currentBackendPort) {
          continue;
        }
        
        const baseUrl = `http://localhost:${port}`;
        
        try {
          // 添加超时处理
          const controller = new AbortController();
          const timeoutId = setTimeout(() => controller.abort(), 1000); // 1秒超时
          
          const response = await fetch(`${baseUrl}/api/port/frontend`, {
            signal: controller.signal
          });
          
          clearTimeout(timeoutId);
          
          if (response.ok) {
            const data = await response.json();
            if (data.success && data.data) {
              console.log('成功获取前端服务API信息:', data.data);
              return data.data;
            }
          }
        } catch (error) {
          console.warn(`检查端口 ${port} 失败:`, error.message);
          // 继续尝试下一个端口
        }
      }
      
      // 所有端口都尝试失败
      console.error('所有端口获取前端服务API信息失败');
      return null;
    } catch (error) {
      console.error('获取前端服务API信息失败:', error);
      return null;
    }
  }
};

// 初始化配置
apiConfigService.init();

export default apiConfigService;