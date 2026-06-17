import axios from 'axios';
import { useUserStore } from '@/stores/userStore';
import { useUiStore } from '@/stores/uiStore';

// 创建axios实例
const axiosInstance = axios.create({
  baseURL: '/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json'
  }
});

// 请求拦截器
axiosInstance.interceptors.request.use(
  (config) => {
    const userStore = useUserStore();
    if (userStore.token) {
      config.headers.Authorization = `Bearer ${userStore.token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// 响应拦截器
axiosInstance.interceptors.response.use(
  (response) => {
    return response.data;
  },
  (error) => {
    const uiStore = useUiStore();
    
    if (error.response) {
      // 服务器返回错误
      const status = error.response.status;
      const message = error.response.data?.message || '请求失败';
      
      switch (status) {
        case 401:
          // 未授权，清除token并跳转到登录页
          const userStore = useUserStore();
          userStore.logout();
          window.location.href = '/login';
          break;
        case 403:
          uiStore.showToast('没有权限执行此操作', 'error');
          break;
        case 404:
          uiStore.showToast('请求的资源不存在', 'error');
          break;
        case 500:
          uiStore.showToast('服务器内部错误', 'error');
          break;
        default:
          uiStore.showToast(message, 'error');
      }
    } else if (error.request) {
      // 请求已发出，但没有收到响应
      uiStore.showToast('网络连接失败，请检查网络', 'error');
    } else {
      // 请求配置出错
      uiStore.showToast('请求配置错误', 'error');
    }
    
    return Promise.reject(error);
  }
);

export default axiosInstance;