// API 服务，使用 axios 处理 HTTP 请求
import axios from 'axios';
import apiConfigService from './apiConfig.js';
import authService from './authService.js';

// 创建 axios 实例
const api = axios.create({
  baseURL: '/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json'
  }
});

// 从Cookie中获取token
const getTokenFromCookie = (name) => {
  const cookieValue = document.cookie
    .split('; ')
    .find(row => row.startsWith(name + '='))
    ?.split('=')[1];
  return cookieValue ? decodeURIComponent(cookieValue) : null;
};

// 请求拦截器
api.interceptors.request.use(
  config => {
    // 登录相关的路径和产品路径不需要携带 token
    const noAuthPaths = ['/login', '/login/code', '/send-code', '/password/reset', '/register', '/products/', '/attractions/', '/restaurant/', '/hotel/', '/food/'];
    const isNoAuthPath = noAuthPaths.some(path => config.url.includes(path));
    
    // 非不需要认证的路径才添加认证 token
    if (!isNoAuthPath) {
      const token = getTokenFromCookie('accessToken');
      if (token) {
        config.headers['Authorization'] = `Bearer ${token}`;
      }
    }
    return config;
  },
  error => {
    return Promise.reject(error);
  }
);

// 响应拦截器：统一处理错误
api.interceptors.response.use(
  response => response,
  error => {
    let errorMessage = '';
    let errorCode = '';
    
    if (error.code === 'ECONNABORTED' && error.message.includes('timeout')) {
      // 超时错误
      errorMessage = '请求超时，请检查网络或稍后重试';
      errorCode = 'TIMEOUT';
    } else if (error.message === 'Network Error') {
      // 网络错误
      errorMessage = '无法连接到服务器，请检查后端服务是否已启动（端口8080）';
      errorCode = 'NETWORK_ERROR';
    } else if (error.response) {
      // HTTP 错误
      const status = error.response.status;
      if (status === 404) {
        errorMessage = '请求的接口不存在，请联系管理员';
        errorCode = 'HTTP_404';
      } else if (status >= 500 && status < 600) {
        errorMessage = '服务器内部错误，请稍后重试';
        errorCode = 'HTTP_5XX';
      } else if (status === 401) {
        errorMessage = '未授权，请重新登录';
        errorCode = 'HTTP_401';
      } else {
        errorMessage = `请求失败（${status}）`;
        errorCode = `HTTP_${status}`;
      }
    } else {
      // 其他错误
      errorMessage = '网络异常，请检查连接';
      errorCode = 'UNKNOWN_ERROR';
    }
    
    // 将错误消息和代码附加到 error 对象，供业务层使用
    error.userMessage = errorMessage;
    error.errorCode = errorCode;
    
    return Promise.reject(error);
  }
);

// 业务错误处理
const handleBusinessError = (response) => {
  if (response.data && response.data.success === false) {
    const error = new Error(response.data.message || '操作失败');
    error.userMessage = response.data.message || '操作失败';
    error.errorCode = 'BUSINESS_ERROR';
    throw error;
  }
  return response;
};

// API 方法
const apiMethods = {
  // 登录
  login: async (account, password, remember) => {
    const response = await api.post('/auth/login', {
      username: account,
      password,
      remember
    });
    return handleBusinessError(response).data;
  },
  
  // 验证码登录
  codeLogin: async (phone, code) => {
    const response = await api.post('/auth/login/code', {
      phone,
      code
    });
    return handleBusinessError(response).data;
  },
  
  // 发送验证码
  sendCode: async (email, phone, type) => {
    const response = await api.post('/auth/send-code', {
      email,
      phone,
      type
    });
    return handleBusinessError(response).data;
  },
  
  // 重置密码
  resetPassword: async (email, phone, code, newPassword) => {
    const response = await api.post('/auth/password/reset', {
      email,
      phone,
      code,
      newPassword
    });
    return handleBusinessError(response).data;
  },
  
  // 登出
  logout: async () => {
    const response = await api.post('/auth/logout');
    return handleBusinessError(response).data;
  },
  
  // 刷新令牌
  refreshToken: async (refreshToken) => {
    const response = await api.post('/auth/refresh', {
      refreshToken
    });
    return handleBusinessError(response).data;
  },
  
  // 注册
  register: async (username, email, phone, password) => {
    const response = await api.post('/auth/register', {
      username,
      email,
      phone: phone || '',
      password
    });
    return handleBusinessError(response).data;
  },
  
  // 健康检查
  healthCheck: async () => {
    try {
      const response = await api.get('/health', { timeout: 3000 });
      return { success: true, status: response.status };
    } catch (error) {
      throw error;
    }
  },
  
  // 获取热门目的地
  getHotDestinations: async () => {
    const response = await api.get('/destinations/hot');
    return response.data;
  }
};

export default api;
export { apiMethods };
