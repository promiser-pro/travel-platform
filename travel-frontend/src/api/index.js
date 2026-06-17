import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json'
  }
});

let isRefreshing = false;
let failedQueue = [];

const processQueue = (error, token = null) => {
  failedQueue.forEach(prom => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });
  failedQueue = [];
};

api.interceptors.request.use(config => {
  if (config.method === 'get') {
    config.params = { ...config.params, _t: Date.now() };
  }
  
  const token = localStorage.getItem('accessToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  
  return config;
}, error => {
  console.error('[API] 请求配置错误:', error);
  return Promise.reject(error);
});

api.interceptors.response.use(
  response => {
    return response;
  },
  async error => {
    const originalRequest = error.config;
    const requestUrl = originalRequest?.url || '';
    
    const publicPaths = [
      '/auth/',
      '/attractions',
      '/scenic-spot',
      '/hotels',
      '/products',
      '/restaurant',
      '/hotel/',
      '/food/',
      '/port/'
    ];
    
    const isPublicPath = publicPaths.some(path => requestUrl.includes(path));
    
    if (error.response?.status === 401 && !originalRequest._retry && !isPublicPath) {
      const refreshToken = localStorage.getItem('refreshToken');
      
      if (!refreshToken) {
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        localStorage.removeItem('user');
        return Promise.reject(new Error('请先登录'));
      }
      
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        }).then(token => {
          originalRequest.headers['Authorization'] = `Bearer ${token}`;
          return api(originalRequest);
        }).catch(err => Promise.reject(err));
      }
      
      originalRequest._retry = true;
      isRefreshing = true;
      
      try {
        const { data } = await axios.post('/api/auth/refresh', {
          refreshToken: refreshToken
        });
        
        const newToken = data.data?.accessToken || data.accessToken;
        if (newToken) {
          localStorage.setItem('accessToken', newToken);
          api.defaults.headers.common['Authorization'] = `Bearer ${newToken}`;
          processQueue(null, newToken);
          originalRequest.headers['Authorization'] = `Bearer ${newToken}`;
          return api(originalRequest);
        } else {
          throw new Error('刷新 token 失败');
        }
      } catch (refreshError) {
        processQueue(refreshError, null);
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        localStorage.removeItem('user');
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }
    
    if (error.response) {
      const { status, data } = error.response;
      let msg = data?.message || '请求失败';
      
      if (status === 401 && isPublicPath) {
        msg = '数据加载失败';
      } else if (status === 401) {
        msg = '请先登录';
      } else if (status === 403) {
        msg = '权限不足';
      } else if (status === 404) {
        msg = '资源不存在';
      } else if (status === 500) {
        msg = '服务器错误';
      }
      
      error.userMessage = msg;
    } else if (error.request) {
      error.userMessage = '网络异常，无法连接服务器';
    } else {
      error.userMessage = error.message;
    }
    
    return Promise.reject(error);
  }
);

export default api;
