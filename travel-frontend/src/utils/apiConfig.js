/**
 * API配置管理工具
 * 实现后端端口动态检测和同步机制
 */

class ApiConfig {
  constructor() {
    // 默认端口，用于初始连接
    this.defaultPort = 8082;
    // 当前使用的端口
    this.currentPort = this.loadPortFromStorage() || this.defaultPort;
    // 基础URL
    this.baseUrl = `http://localhost:${this.currentPort}/api`;
    // 端口检查间隔（毫秒）
    this.portCheckInterval = 30000; // 30秒
    // 健康检查间隔（毫秒）
    this.healthCheckInterval = 5000; // 5秒
    // 端口检查定时器
    this.portCheckTimer = null;
    // 健康检查定时器
    this.healthCheckTimer = null;
    // 初始化
    this.init();
  }

  /**
   * 初始化配置
   */
  init() {
    // 启动端口检查
    this.startPortCheck();
    // 启动健康检查
    this.startHealthCheck();
  }

  /**
   * 从本地存储加载端口配置
   * @returns {number|null}
   */
  loadPortFromStorage() {
    try {
      const storedPort = localStorage.getItem('apiPort');
      return storedPort ? parseInt(storedPort) : null;
    } catch (error) {
      console.error('加载端口配置失败:', error);
      return null;
    }
  }

  /**
   * 保存端口配置到本地存储
   * @param {number} port
   */
  savePortToStorage(port) {
    try {
      localStorage.setItem('apiPort', port.toString());
    } catch (error) {
      console.error('保存端口配置失败:', error);
    }
  }

  /**
   * 获取API基础URL
   * @returns {string}
   */
  getBaseUrl() {
    return this.baseUrl;
  }

  /**
   * 获取完整的API URL
   * @param {string} endpoint - API端点
   * @returns {string}
   */
  getUrl(endpoint) {
    return `${this.baseUrl}${endpoint}`;
  }

  /**
   * 更新端口配置
   * @param {number} newPort
   */
  updatePort(newPort) {
    if (newPort !== this.currentPort) {
      console.log(`端口更新: ${this.currentPort} -> ${newPort}`);
      this.currentPort = newPort;
      this.baseUrl = `http://localhost:${newPort}/api`;
      this.savePortToStorage(newPort);
      // 触发端口变更事件
      this.emitPortChange(newPort);
    }
  }

  /**
   * 触发端口变更事件
   * @param {number} newPort
   */
  emitPortChange(newPort) {
    // 创建自定义事件
    const event = new CustomEvent('apiPortChanged', {
      detail: { port: newPort, baseUrl: this.baseUrl }
    });
    // 分发事件
    window.dispatchEvent(event);
  }

  /**
   * 检查后端端口
   */
  async checkPort() {
    try {
      // 尝试连接当前端口
      const response = await fetch(`http://localhost:${this.currentPort}/api/port/info`);
      if (response.ok) {
        const data = await response.json();
        if (data.success) {
          // 验证端口是否正确（处理后端Result格式）
          const port = data.data ? data.data.port : data.port;
          if (port) {
            this.updatePort(port);
          }
        }
      } else {
        // 当前端口不可用，尝试默认端口
        await this.checkDefaultPort();
      }
    } catch (error) {
      console.warn('端口检查失败，尝试默认端口:', error);
      await this.checkDefaultPort();
    }
  }

  /**
   * 检查默认端口
   */
  async checkDefaultPort() {
    try {
      const response = await fetch(`http://localhost:${this.defaultPort}/api/port/info`);
      if (response.ok) {
        const data = await response.json();
        if (data.success) {
          // 处理后端Result格式
          const port = data.data ? data.data.port : data.port;
          if (port) {
            this.updatePort(port);
          }
        }
      }
    } catch (error) {
      console.error('默认端口检查失败:', error);
    }
  }

  /**
   * 健康检查
   */
  async healthCheck() {
    try {
      const response = await fetch(`http://localhost:${this.currentPort}/api/port/health`);
      if (!response.ok) {
        // 健康检查失败，重新检查端口
        await this.checkPort();
      }
    } catch (error) {
      console.warn('健康检查失败，重新检查端口:', error);
      await this.checkPort();
    }
  }

  /**
   * 启动端口检查
   */
  startPortCheck() {
    this.portCheckTimer = setInterval(() => {
      this.checkPort();
    }, this.portCheckInterval);
  }

  /**
   * 启动健康检查
   */
  startHealthCheck() {
    this.healthCheckTimer = setInterval(() => {
      this.healthCheck();
    }, this.healthCheckInterval);
  }

  /**
   * 停止所有检查
   */
  stopChecks() {
    if (this.portCheckTimer) {
      clearInterval(this.portCheckTimer);
      this.portCheckTimer = null;
    }
    if (this.healthCheckTimer) {
      clearInterval(this.healthCheckTimer);
      this.healthCheckTimer = null;
    }
  }
}

// 导出单例
const apiConfig = new ApiConfig();
export default apiConfig;
