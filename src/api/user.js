import axios from '@/utils/axiosInstance';

// 登录
export const login = async (username, password) => {
  return await axios.post('/auth/login', { username, password });
};

// 注册
export const register = async (username, email, password) => {
  return await axios.post('/auth/register', { username, email, password });
};

// 获取用户信息
export const getProfile = async () => {
  return await axios.get('/user/profile');
};

// 更新用户名
export const updateUsername = async (username) => {
  return await axios.put('/user/username', { username });
};

// 更新密码
export const updatePassword = async (oldPassword, newPassword) => {
  return await axios.put('/user/password', { oldPassword, newPassword });
};

// 上传头像
export const uploadAvatar = async (formData) => {
  return await axios.post('/user/avatar', formData, {
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  });
};

// 更新偏好设置
export const updatePreferences = async (preferences) => {
  return await axios.put('/user/preferences', preferences);
};

// 获取成就列表
export const getAchievements = async () => {
  return await axios.get('/user/achievements');
};

// 获取浏览足迹
export const getHistory = async (page = 1, pageSize = 15) => {
  return await axios.get('/user/history', {
    params: { page, pageSize }
  });
};

// 获取收藏列表
export const getFavorites = async (page = 1, pageSize = 15) => {
  return await axios.get('/user/favorites', {
    params: { page, pageSize }
  });
};

// 切换收藏状态
export const toggleFavorite = async (productId) => {
  return await axios.post('/user/favorites', { productId });
};