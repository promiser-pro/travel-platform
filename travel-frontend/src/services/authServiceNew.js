// 统一认证服务 - 重构版
// 所有认证相关操作都通过此文件处理

import axios from 'axios';

// 创建 axios 实例
const api = axios.create({
  baseURL: '/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json'
  }
});

// 请求拦截器 - 添加 token
api.interceptors.request.use(
  config => {
    const token = localStorage.getItem('accessToken');
    if (token) {
      config.headers['Authorization'] = `Bearer ${token}`;
    }
    return config;
  },
  error => Promise.reject(error)
);

// 响应拦截器 - 统一错误处理
api.interceptors.response.use(
  response => response,
  error => {
    console.error('[API Error]', error);
    return Promise.reject(error);
  }
);

// ==================== 认证服务 ====================

const authService = {
  
  /**
   * 用户登录
   * @param {string} username - 用户名
   * @param {string} password - 密码
   * @returns {Promise<{success: boolean, message: string, user?: object, accessToken?: string}>}
   */
  async login(username, password) {
    console.log('[AuthService] 登录请求开始');
    console.log('[AuthService] 用户名:', username);
    
    try {
      const response = await api.post('/auth/login', {
        username: username,
        password: password
      });
      
      console.log('[AuthService] 登录响应:', response.data);
      
      const data = response.data;
      
      if (data.success && data.accessToken) {
        // 保存认证数据
        this.saveAuthData(data);
        console.log('[AuthService] 登录成功，用户:', data.user?.username);
        return { success: true, message: '登录成功', user: data.user, accessToken: data.accessToken };
      } else {
        console.log('[AuthService] 登录失败:', data.message);
        return { success: false, message: data.message || '登录失败' };
      }
    } catch (error) {
      console.error('[AuthService] 登录异常:', error);
      const message = error.response?.data?.message || error.message || '网络错误';
      return { success: false, message };
    }
  },
  
  /**
   * 用户注册
   * @param {object} userData - 注册数据 {username, email, phone, password}
   * @returns {Promise<{success: boolean, message: string}>}
   */
  async register(userData) {
    console.log('[AuthService] 注册请求开始');
    console.log('[AuthService] 注册数据:', { ...userData, password: '***' });
    
    try {
      const response = await api.post('/auth/register', {
        username: userData.username,
        email: userData.email || '',
        phone: userData.phone || '',
        password: userData.password
      });
      
      console.log('[AuthService] 注册响应:', response.data);
      
      return response.data;
    } catch (error) {
      console.error('[AuthService] 注册异常:', error);
      const message = error.response?.data?.message || error.message || '网络错误';
      return { success: false, message };
    }
  },
  
  /**
   * 用户登出
   */
  async logout() {
    console.log('[AuthService] 登出请求');
    
    try {
      await api.post('/auth/logout');
    } catch (error) {
      console.error('[AuthService] 登出异常:', error);
    } finally {
      this.clearAuthData();
    }
  },
  
  /**
   * 保存认证数据到本地存储
   * @param {object} authData - {accessToken, refreshToken, user}
   */
  saveAuthData(authData) {
    if (authData.accessToken) {
      localStorage.setItem('accessToken', authData.accessToken);
    }
    if (authData.refreshToken) {
      localStorage.setItem('refreshToken', authData.refreshToken);
    }
    if (authData.user) {
      localStorage.setItem('user', JSON.stringify(authData.user));
    }
    console.log('[AuthService] 认证数据已保存');
  },
  
  /**
   * 清除本地认证数据
   */
  clearAuthData() {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('user');
    console.log('[AuthService] 认证数据已清除');
  },
  
  /**
   * 获取当前用户信息
   * @returns {object|null}
   */
  getCurrentUser() {
    const userStr = localStorage.getItem('user');
    if (!userStr) return null;
    try {
      return JSON.parse(userStr);
    } catch {
      return null;
    }
  },
  
  /**
   * 检查是否已登录
   * @returns {boolean}
   */
  isLoggedIn() {
    return !!localStorage.getItem('accessToken');
  },
  
  /**
   * 获取访问令牌
   * @returns {string|null}
   */
  getToken() {
    return localStorage.getItem('accessToken');
  }
};

// 导出
export default authService;
export { api };
