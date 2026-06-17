// API元数据管理服务
// 支持API接口的自动发现、配置与更新机制

// API元数据存储
let apiMetadata = {
  endpoints: [],
  versions: [],
  lastUpdated: 0
};

// 从localStorage加载API元数据
const loadMetadataFromLocalStorage = () => {
  try {
    const storedMetadata = localStorage.getItem('apiMetadata');
    if (storedMetadata) {
      apiMetadata = JSON.parse(storedMetadata);
    }
  } catch (error) {
    console.error('从localStorage加载API元数据失败:', error);
  }
};

// 保存API元数据到localStorage
const saveMetadataToLocalStorage = () => {
  try {
    localStorage.setItem('apiMetadata', JSON.stringify(apiMetadata));
    apiMetadata.lastUpdated = Date.now();
  } catch (error) {
    console.error('保存API元数据到localStorage失败:', error);
  }
};

// 从后端发现API接口
const discoverApiEndpoints = async (apiBaseUrl) => {
  try {
    console.log('开始发现API接口:', apiBaseUrl);
    
    // 尝试获取API文档或端点列表
    const response = await fetch(`${apiBaseUrl}/api-docs`, {
      timeout: 5000
    });
    
    if (response.ok) {
      const data = await response.json();
      if (data.endpoints) {
        return data.endpoints;
      }
    }
    
    // 如果没有API文档，尝试常见的端点
    const commonEndpoints = [
      { path: '/order', method: 'GET', description: '获取订单列表' },
      { path: '/order', method: 'POST', description: '创建订单' },
      { path: '/order/{id}', method: 'GET', description: '获取订单详情' },
      { path: '/order/{id}/pay', method: 'POST', description: '支付订单' },
      { path: '/order/{id}/cancel', method: 'POST', description: '取消订单' },
      { path: '/port/info', method: 'GET', description: '获取端口信息' },
      { path: '/port/health', method: 'GET', description: '健康检查' }
    ];
    
    // 验证这些端点是否存在
    const validEndpoints = [];
    for (const endpoint of commonEndpoints) {
      try {
        const testUrl = `${apiBaseUrl}${endpoint.path.replace('{id}', '1')}`;
        const testResponse = await fetch(testUrl, {
          method: endpoint.method,
          timeout: 2000
        });
        if (testResponse.status < 500) { // 只要不是服务器错误，就认为端点存在
          validEndpoints.push(endpoint);
        }
      } catch (error) {
        console.warn(`验证端点 ${endpoint.path} 失败:`, error.message);
      }
    }
    
    return validEndpoints;
  } catch (error) {
    console.error('发现API接口失败:', error);
    return [];
  }
};

// 版本控制管理
const manageApiVersions = (newEndpoints) => {
  const currentVersion = {
    id: Date.now(),
    timestamp: new Date().toISOString(),
    endpoints: newEndpoints,
    endpointCount: newEndpoints.length
  };
  
  // 添加新版本
  apiMetadata.versions.unshift(currentVersion);
  
  // 只保留最近10个版本
  if (apiMetadata.versions.length > 10) {
    apiMetadata.versions = apiMetadata.versions.slice(0, 10);
  }
  
  return currentVersion;
};

// API元数据管理服务
const apiMetadataService = {
  // 初始化
  init() {
    loadMetadataFromLocalStorage();
  },
  
  // 自动发现API接口
  async autoDiscoverApi(apiBaseUrl) {
    try {
      console.log('启动API自动发现:', apiBaseUrl);
      
      // 发现API端点
      const endpoints = await discoverApiEndpoints(apiBaseUrl);
      
      if (endpoints.length > 0) {
        // 更新元数据
        apiMetadata.endpoints = endpoints;
        
        // 管理版本
        const version = manageApiVersions(endpoints);
        
        // 保存到localStorage
        saveMetadataToLocalStorage();
        
        console.log('API自动发现完成，发现', endpoints.length, '个端点');
        return {
          success: true,
          endpoints: endpoints,
          version: version
        };
      } else {
        console.warn('未发现API端点');
        return {
          success: false,
          message: '未发现API端点'
        };
      }
    } catch (error) {
      console.error('API自动发现失败:', error);
      return {
        success: false,
        message: error.message
      };
    }
  },
  
  // 获取API元数据
  getMetadata() {
    loadMetadataFromLocalStorage();
    return apiMetadata;
  },
  
  // 获取API端点列表
  getEndpoints() {
    loadMetadataFromLocalStorage();
    return apiMetadata.endpoints;
  },
  
  // 获取API版本历史
  getVersions() {
    loadMetadataFromLocalStorage();
    return apiMetadata.versions;
  },
  
  // 获取指定版本的API元数据
  getVersionById(versionId) {
    loadMetadataFromLocalStorage();
    return apiMetadata.versions.find(v => v.id === versionId);
  },
  
  // 手动添加API端点
  addEndpoint(endpoint) {
    try {
      if (!endpoint.path || !endpoint.method) {
        throw new Error('端点路径和方法不能为空');
      }
      
      // 检查是否已存在
      const existingIndex = apiMetadata.endpoints.findIndex(
        e => e.path === endpoint.path && e.method === endpoint.method
      );
      
      if (existingIndex >= 0) {
        // 更新现有端点
        apiMetadata.endpoints[existingIndex] = {
          ...apiMetadata.endpoints[existingIndex],
          ...endpoint
        };
      } else {
        // 添加新端点
        apiMetadata.endpoints.push(endpoint);
      }
      
      // 管理版本
      manageApiVersions(apiMetadata.endpoints);
      
      // 保存到localStorage
      saveMetadataToLocalStorage();
      
      return true;
    } catch (error) {
      console.error('添加API端点失败:', error);
      return false;
    }
  },
  
  // 删除API端点
  removeEndpoint(path, method) {
    try {
      const initialLength = apiMetadata.endpoints.length;
      apiMetadata.endpoints = apiMetadata.endpoints.filter(
        e => !(e.path === path && e.method === method)
      );
      
      if (apiMetadata.endpoints.length !== initialLength) {
        // 管理版本
        manageApiVersions(apiMetadata.endpoints);
        
        // 保存到localStorage
        saveMetadataToLocalStorage();
        
        return true;
      }
      
      return false;
    } catch (error) {
      console.error('删除API端点失败:', error);
      return false;
    }
  },
  
  // 检查API端点是否存在
  hasEndpoint(path, method) {
    loadMetadataFromLocalStorage();
    return apiMetadata.endpoints.some(
      e => e.path === path && e.method === method
    );
  },
  
  // 获取端点信息
  getEndpoint(path, method) {
    loadMetadataFromLocalStorage();
    return apiMetadata.endpoints.find(
      e => e.path === path && e.method === method
    );
  },
  
  // 导入API元数据
  importMetadata(metadata) {
    try {
      if (metadata && metadata.endpoints) {
        apiMetadata.endpoints = metadata.endpoints;
        // 管理版本
        manageApiVersions(apiMetadata.endpoints);
        // 保存到localStorage
        saveMetadataToLocalStorage();
        return true;
      }
      return false;
    } catch (error) {
      console.error('导入API元数据失败:', error);
      return false;
    }
  },
  
  // 导出API元数据
  exportMetadata() {
    loadMetadataFromLocalStorage();
    return JSON.stringify(apiMetadata, null, 2);
  },
  
  // 重置API元数据
  resetMetadata() {
    apiMetadata = {
      endpoints: [],
      versions: [],
      lastUpdated: 0
    };
    saveMetadataToLocalStorage();
    return true;
  }
};

export default apiMetadataService;