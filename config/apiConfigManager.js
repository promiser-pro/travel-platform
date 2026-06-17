// API配置管理模块
// 支持动态读取、更新和验证URL与端口参数

const fs = require('fs');
const path = require('path');

// 配置文件路径
const configPath = path.resolve(__dirname, 'index.js');

// API配置管理类
class ApiConfigManager {
  constructor() {
    this.config = null;
    this.loadConfig();
  }

  // 加载配置
  loadConfig() {
    try {
      // 清空require缓存，确保每次都读取最新配置
      delete require.cache[require.resolve('./index.js')];
      this.config = require('./index.js');
    } catch (error) {
      console.error('加载配置失败:', error);
      // 使用默认配置作为 fallback
      this.config = {
        frontend: {
          port: 3004,
          apiBaseUrl: 'http://localhost:8082/api'
        },
        admin: {
          port: 3000,
          apiBaseUrl: 'http://localhost:8082/api'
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
    }
  }

  // 获取配置
  getConfig() {
    this.loadConfig();
    return this.config;
  }

  // 获取前端API配置
  getFrontendConfig() {
    this.loadConfig();
    return this.config.frontend;
  }

  // 获取管理员后台API配置
  getAdminConfig() {
    this.loadConfig();
    return this.config.admin;
  }

  // 获取后端API配置
  getBackendConfig() {
    this.loadConfig();
    return this.config.backend;
  }

  // 验证URL格式
  validateUrl(url) {
    try {
      new URL(url);
      return true;
    } catch {
      return false;
    }
  }

  // 验证端口范围
  validatePort(port) {
    const portNum = parseInt(port);
    return !isNaN(portNum) && portNum >= 1 && portNum <= 65535;
  }

  // 更新前端API配置
  updateFrontendConfig({ port, apiBaseUrl }) {
    try {
      // 验证参数
      if (port && !this.validatePort(port)) {
        throw new Error('无效的端口号');
      }
      if (apiBaseUrl && !this.validateUrl(apiBaseUrl)) {
        throw new Error('无效的API URL');
      }

      // 读取当前配置文件内容
      const configContent = fs.readFileSync(configPath, 'utf8');

      // 更新端口配置
      let updatedContent = configContent;
      if (port) {
        updatedContent = updatedContent.replace(
          /port:\s*process\.env\.FRONTEND_PORT \|\|\s*\d+/,
          `port: process.env.FRONTEND_PORT || ${port}`
        );
      }

      // 更新API URL配置
      if (apiBaseUrl) {
        updatedContent = updatedContent.replace(
          /apiBaseUrl:\s*process\.env\.FRONTEND_API_BASE_URL \|\|\s*'[^']+'/,
          `apiBaseUrl: process.env.FRONTEND_API_BASE_URL || '${apiBaseUrl}'`
        );
      }

      // 写入更新后的配置
      fs.writeFileSync(configPath, updatedContent);

      // 重新加载配置
      this.loadConfig();
      return true;
    } catch (error) {
      console.error('更新前端配置失败:', error);
      return false;
    }
  }

  // 更新管理员后台API配置
  updateAdminConfig({ port, apiBaseUrl }) {
    try {
      // 验证参数
      if (port && !this.validatePort(port)) {
        throw new Error('无效的端口号');
      }
      if (apiBaseUrl && !this.validateUrl(apiBaseUrl)) {
        throw new Error('无效的API URL');
      }

      // 读取当前配置文件内容
      const configContent = fs.readFileSync(configPath, 'utf8');

      // 更新端口配置
      let updatedContent = configContent;
      if (port) {
        updatedContent = updatedContent.replace(
          /port:\s*process\.env\.ADMIN_PORT \|\|\s*\d+/,
          `port: process.env.ADMIN_PORT || ${port}`
        );
      }

      // 更新API URL配置
      if (apiBaseUrl) {
        updatedContent = updatedContent.replace(
          /apiBaseUrl:\s*process\.env\.ADMIN_API_BASE_URL \|\|\s*'[^']+'/,
          `apiBaseUrl: process.env.ADMIN_API_BASE_URL || '${apiBaseUrl}'`
        );
      }

      // 写入更新后的配置
      fs.writeFileSync(configPath, updatedContent);

      // 重新加载配置
      this.loadConfig();
      return true;
    } catch (error) {
      console.error('更新管理员后台配置失败:', error);
      return false;
    }
  }

  // 更新后端API配置
  updateBackendConfig({ port, database }) {
    try {
      // 验证参数
      if (port && !this.validatePort(port)) {
        throw new Error('无效的端口号');
      }
      if (database && database.port && !this.validatePort(database.port)) {
        throw new Error('无效的数据库端口号');
      }

      // 读取当前配置文件内容
      const configContent = fs.readFileSync(configPath, 'utf8');

      // 更新端口配置
      let updatedContent = configContent;
      if (port) {
        updatedContent = updatedContent.replace(
          /port:\s*process\.env\.BACKEND_PORT \|\|\s*\d+/,
          `port: process.env.BACKEND_PORT || ${port}`
        );
      }

      // 更新数据库配置
      if (database) {
        if (database.host) {
          updatedContent = updatedContent.replace(
            /host:\s*process\.env\.DB_HOST \|\|\s*'[^']+'/,
            `host: process.env.DB_HOST || '${database.host}'`
          );
        }
        if (database.port) {
          updatedContent = updatedContent.replace(
            /port:\s*process\.env\.DB_PORT \|\|\s*\d+/,
            `port: process.env.DB_PORT || ${database.port}`
          );
        }
        if (database.name) {
          updatedContent = updatedContent.replace(
            /name:\s*process\.env\.DB_NAME \|\|\s*'[^']+'/,
            `name: process.env.DB_NAME || '${database.name}'`
          );
        }
        if (database.username) {
          updatedContent = updatedContent.replace(
            /username:\s*process\.env\.DB_USERNAME \|\|\s*'[^']+'/,
            `username: process.env.DB_USERNAME || '${database.username}'`
          );
        }
        if (database.password) {
          updatedContent = updatedContent.replace(
            /password:\s*process\.env\.DB_PASSWORD \|\|\s*'[^']+'/,
            `password: process.env.DB_PASSWORD || '${database.password}'`
          );
        }
      }

      // 写入更新后的配置
      fs.writeFileSync(configPath, updatedContent);

      // 重新加载配置
      this.loadConfig();
      return true;
    } catch (error) {
      console.error('更新后端配置失败:', error);
      return false;
    }
  }

  // 获取所有API配置
  getAllApiConfigs() {
    this.loadConfig();
    return {
      frontend: this.config.frontend,
      admin: this.config.admin,
      backend: this.config.backend
    };
  }
}

// 导出单例实例
module.exports = new ApiConfigManager();
