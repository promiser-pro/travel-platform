// 认证服务，处理与后端API的通信
import apiConfigService from './apiConfig.js';

class AuthService {
  constructor() {
    this.apiBaseUrl = null;
    this.tokenRefreshInterval = null;
  }

  // 初始化服务
  async init() {
    try {
      this.apiBaseUrl = await apiConfigService.getApiBaseUrlRealTime();
      console.log('AuthService initialized with API base URL:', this.apiBaseUrl);
      if (this.isLoggedIn()) {
        this.startTokenRefresh();
      }
    } catch (error) {
      console.error('AuthService initialization failed:', error);
    }
  }

  // 登录
  async login(username, password, remember) {
    try {
      if (!this.apiBaseUrl) {
        this.apiBaseUrl = await apiConfigService.getApiBaseUrlRealTime();
      }

      // 添加请求超时处理
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000); // 10秒超时

      const response = await fetch(`${this.apiBaseUrl}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          username: username,
          password,
          remember
        }),
        signal: controller.signal
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        throw new Error(`HTTP error: ${response.status}`);
      }

      const data = await response.json();
      if (data.success && data.accessToken) {
        this.saveAuthData(data);
        this.startTokenRefresh();
      }
      return data;
    } catch (error) {
      console.error('Login failed:', error);
      throw error;
    }
  }

  // 验证码登录
  async codeLogin(phone, code) {
    try {
      if (!this.apiBaseUrl) {
        this.apiBaseUrl = await apiConfigService.getApiBaseUrlRealTime();
      }

      // 添加请求超时处理
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000); // 10秒超时

      const response = await fetch(`${this.apiBaseUrl}/auth/login/code`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          phone,
          code
        }),
        signal: controller.signal
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        throw new Error(`HTTP error: ${response.status}`);
      }

      const data = await response.json();
      if (data.success && data.accessToken) {
        this.saveAuthData(data);
        this.startTokenRefresh();
      }
      return data;
    } catch (error) {
      console.error('Code login failed:', error);
      throw error;
    }
  }

  // 发送验证码
  async sendCode(email, phone, type) {
    try {
      if (!this.apiBaseUrl) {
        this.apiBaseUrl = await apiConfigService.getApiBaseUrlRealTime();
      }

      // 添加请求超时处理
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000); // 10秒超时

      const response = await fetch(`${this.apiBaseUrl}/send-code`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          email,
          phone,
          type
        }),
        signal: controller.signal
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        throw new Error(`HTTP error: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Send code failed:', error);
      throw error;
    }
  }

  // 重置密码
  async resetPassword(email, phone, code, newPassword) {
    try {
      if (!this.apiBaseUrl) {
        this.apiBaseUrl = await apiConfigService.getApiBaseUrlRealTime();
      }

      // 添加请求超时处理
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000); // 10秒超时

      const response = await fetch(`${this.apiBaseUrl}/auth/password/reset`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          email,
          phone,
          code,
          newPassword
        }),
        signal: controller.signal
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        throw new Error(`HTTP error: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Reset password failed:', error);
      throw error;
    }
  }

  // 登出
  async logout() {
    try {
      if (!this.apiBaseUrl) {
        this.apiBaseUrl = await apiConfigService.getApiBaseUrlRealTime();
      }

      const accessToken = this.getTokenFromCookie('accessToken');
      if (!accessToken) {
        return { success: true, message: 'Already logged out' };
      }

      // 添加请求超时处理
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000); // 10秒超时

      const response = await fetch(`${this.apiBaseUrl}/auth/logout`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${accessToken}`
        },
        signal: controller.signal
      });

      clearTimeout(timeoutId);

      // 无论登出请求是否成功，都清除本地存储的认证数据
      this.clearAuthData();
      // 停止令牌刷新定时器
      this.stopTokenRefresh();

      if (!response.ok) {
        throw new Error(`HTTP error: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Logout failed:', error);
      // 即使登出请求失败，也清除本地存储的认证数据
      this.clearAuthData();
      this.stopTokenRefresh();
      throw error;
    }
  }

  // 刷新令牌
  async refreshToken() {
    try {
      if (!this.apiBaseUrl) {
        this.apiBaseUrl = await apiConfigService.getApiBaseUrlRealTime();
      }

      // 优先从 localStorage 获取 refresh token，备用从 cookie 获取
      let refreshToken = localStorage.getItem('refreshToken');
      if (!refreshToken) {
        refreshToken = this.getTokenFromCookie('refreshToken');
      }
      if (!refreshToken) {
        console.warn('No refresh token available, need to re-login');
        this.clearAuthData();
        throw new Error('请重新登录');
      }

      // 添加请求超时处理
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000); // 10秒超时

      const response = await fetch(`${this.apiBaseUrl}/auth/refresh`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          refreshToken
        }),
        signal: controller.signal
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        throw new Error(`HTTP error: ${response.status}`);
      }

      const data = await response.json();
      if (data.success && data.accessToken) {
        localStorage.setItem('accessToken', data.accessToken);
        document.cookie = `accessToken=${data.accessToken}; Path=/; SameSite=Strict; Max-Age=7200`;
      }
      return data;
    } catch (error) {
      console.error('Token refresh failed:', error);
      // 令牌刷新失败，清除认证数据
      this.clearAuthData();
      this.stopTokenRefresh();
      throw error;
    }
  }

  // 保存认证数据
  saveAuthData(authData) {
    if (authData.accessToken) {
      localStorage.setItem('accessToken', authData.accessToken);
      document.cookie = `accessToken=${authData.accessToken}; Path=/; SameSite=Strict; Max-Age=7200`;
    }
    if (authData.refreshToken) {
      localStorage.setItem('refreshToken', authData.refreshToken);
      document.cookie = `refreshToken=${authData.refreshToken}; Path=/; SameSite=Strict; Max-Age=604800`;
    }
    if (authData.user) {
      localStorage.setItem('user', JSON.stringify(authData.user));
    }
  }

  // 清除认证数据
  clearAuthData() {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    document.cookie = 'accessToken=; Path=/; Expires=Thu, 01 Jan 1970 00:00:00 GMT;';
    document.cookie = 'refreshToken=; Path=/; Expires=Thu, 01 Jan 1970 00:00:00 GMT;';
    localStorage.removeItem('user');
  }

  // 从Cookie中获取token
  getTokenFromCookie(name) {
    const cookieValue = document.cookie
      .split('; ')
      .find(row => row.startsWith(name + '='))
      ?.split('=')[1];
    return cookieValue ? decodeURIComponent(cookieValue) : null;
  }

  // 获取当前用户信息
  getCurrentUser() {
    const userStr = localStorage.getItem('user');
    if (!userStr) {
      return null;
    }
    try {
      return JSON.parse(userStr);
    } catch (error) {
      console.error('Failed to parse user data:', error);
      return null;
    }
  }

  // 检查是否已登录
  isLoggedIn() {
    return !!localStorage.getItem('accessToken');
  }

  // 启动令牌刷新定时器
  startTokenRefresh() {
    // 每30分钟刷新一次令牌
    const refreshInterval = 30 * 60 * 1000;
    if (this.tokenRefreshInterval) {
      clearInterval(this.tokenRefreshInterval);
    }
    this.tokenRefreshInterval = setInterval(async () => {
      try {
        await this.refreshToken();
        console.log('Token refreshed successfully');
      } catch (error) {
        console.error('Token refresh failed:', error);
      }
    }, refreshInterval);
  }

  // 停止令牌刷新定时器
  stopTokenRefresh() {
    if (this.tokenRefreshInterval) {
      clearInterval(this.tokenRefreshInterval);
      this.tokenRefreshInterval = null;
    }
  }

  // 处理API请求错误，自动重连和令牌刷新
  async handleApiError(error, retryFn) {
    if (error.message && (error.message.includes('401') || error.message.includes('Unauthorized'))) {
      // 令牌过期，尝试刷新令牌
      try {
        await this.refreshToken();
        // 刷新令牌成功后，重试原请求
        return await retryFn();
      } catch (refreshError) {
        // 令牌刷新失败，跳转到登录页面
        console.error('Token refresh failed, redirecting to login:', refreshError);
        window.location.href = '/login';
        throw refreshError;
      }
    } else if (error.message && (error.message.includes('NetworkError') || error.message.includes('Failed to fetch'))) {
      // 网络错误，尝试重新连接
      console.error('Network error, trying to reconnect:', error);
      try {
        // 重新获取API基础URL
        this.apiBaseUrl = await apiConfigService.getApiBaseUrlRealTime();
        // 重试原请求
        return await retryFn();
      } catch (reconnectError) {
        console.error('Reconnection failed:', reconnectError);
        throw reconnectError;
      }
    } else {
      // 其他错误，直接抛出
      throw error;
    }
  }
}

// 导出单例
const authService = new AuthService();
export default authService;