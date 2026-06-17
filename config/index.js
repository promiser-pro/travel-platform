// 配置管理文件
// 集中管理所有系统组件的配置参数

// 环境变量配置
const env = process.env.NODE_ENV || 'development';

// 基础配置
const baseConfig = {
  // 前端配置
  frontend: {
    port: process.env.FRONTEND_PORT || 3004,
    apiBaseUrl: process.env.FRONTEND_API_BASE_URL || 'http://localhost:8082/api'
  },
  
  // 管理员后台配置
  admin: {
    port: process.env.ADMIN_PORT || 3000,
    apiBaseUrl: process.env.ADMIN_API_BASE_URL || 'http://localhost:8082/api'
  },
  
  // 后端配置
  backend: {
    port: process.env.BACKEND_PORT || 8082,
    database: {
      host: process.env.DB_HOST || 'localhost',
      port: process.env.DB_PORT || 3306,
      name: process.env.DB_NAME || 'travel_db',
      username: process.env.DB_USERNAME || 'root',
      password: process.env.DB_PASSWORD || '123456'
    }
  }
};

// 环境特定配置
const envConfig = {
  development: {
    // 开发环境特有配置
    debug: true
  },
  production: {
    // 生产环境特有配置
    debug: false
  }
};

// 合并配置
const config = {
  ...baseConfig,
  ...envConfig[env]
};

module.exports = config;