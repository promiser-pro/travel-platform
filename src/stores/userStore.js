import { defineStore } from 'pinia';
import { ref, computed } from 'vue';

const TOKEN_KEY = 'travel_master_token';
const USER_INFO_KEY = 'travel_master_user_info';

export const useUserStore = defineStore('user', () => {
  // 状态
  const token = ref(localStorage.getItem(TOKEN_KEY) || '');
  const userInfo = ref(JSON.parse(localStorage.getItem(USER_INFO_KEY)) || null);
  const isLoading = ref(false);
  const error = ref(null);

  // 计算属性
  const isAuthenticated = computed(() => !!token.value);
  const isAdmin = computed(() => userInfo.value?.role === 'admin');

  // Actions
  const login = async (username, password) => {
    isLoading.value = true;
    error.value = null;
    try {
      // 模拟API调用
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // 模拟登录成功
      const mockToken = 'mock-jwt-token-' + Date.now();
      const mockUserInfo = {
        id: 1,
        username: username,
        email: `${username}@example.com`,
        avatar: '',
        role: username === 'admin' ? 'admin' : 'user',
        preferences: {
          travelTypes: ['自然风光', '历史文化'],
          budgetMin: 1000,
          budgetMax: 5000
        },
        achievements: [
          {
            id: 1,
            title: '初次探索',
            description: '完成第一次预订',
            icon: '🌟',
            unlockedAt: '2024-01-01'
          },
          {
            id: 5,
            title: '景点探索者',
            description: '浏览20个景点',
            icon: '🏞️',
            unlockedAt: '2024-01-15'
          }
        ],
        favorites: [
          {
            id: 1,
            name: '故宫博物院',
            location: '北京',
            rating: 4.8,
            reviewCount: 12345,
            price: 60,
            unit: '元/人',
            image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=The%20Forbidden%20City%20in%20Beijing%2C%20China%2C%20aerial%20view%2C%20sunset%2C%20majestic%20palace&image_size=landscape_16_9',
            slug: 'forbidden-city',
            type: 'attraction',
            isFavorite: true
          },
          {
            id: 2,
            name: '长城',
            location: '北京',
            rating: 4.9,
            reviewCount: 9876,
            price: 80,
            unit: '元/人',
            image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=The%20Great%20Wall%20of%20China%2C%20mountainous%20landscape%2C%20sunrise%2C%20majestic&image_size=landscape_16_9',
            slug: 'great-wall',
            type: 'attraction',
            isFavorite: true
          }
        ],
        orders: [
          {
            id: 1,
            productId: 1,
            productName: '故宫博物院',
            productImage: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=The%20Forbidden%20City%20in%20Beijing%2C%20China%2C%20aerial%20view%2C%20sunset%2C%20majestic%20palace&image_size=landscape_16_9',
            quantity: 2,
            price: 120,
            status: 'completed',
            createdAt: '2024-01-01T10:00:00Z',
            orderNumber: 'ORD20240101001'
          }
        ]
      };

      // 保存到本地存储
      localStorage.setItem(TOKEN_KEY, mockToken);
      localStorage.setItem(USER_INFO_KEY, JSON.stringify(mockUserInfo));

      // 更新状态
      token.value = mockToken;
      userInfo.value = mockUserInfo;

      return true;
    } catch (err) {
      error.value = err.message || '登录失败';
      return false;
    } finally {
      isLoading.value = false;
    }
  };

  const register = async (username, email, password) => {
    isLoading.value = true;
    error.value = null;
    try {
      // 模拟API调用
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // 模拟注册成功
      return true;
    } catch (err) {
      error.value = err.message || '注册失败';
      return false;
    } finally {
      isLoading.value = false;
    }
  };

  const logout = () => {
    // 清除本地存储
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_INFO_KEY);
    
    // 重置状态
    token.value = '';
    userInfo.value = null;
  };

  const fetchUser = async () => {
    if (!token.value) return;
    
    isLoading.value = true;
    error.value = null;
    try {
      // 模拟API调用
      await new Promise(resolve => setTimeout(resolve, 500));
      
      // 使用本地存储的用户信息
      const storedUserInfo = JSON.parse(localStorage.getItem(USER_INFO_KEY));
      if (storedUserInfo) {
        userInfo.value = storedUserInfo;
      }
    } catch (err) {
      error.value = err.message || '获取用户信息失败';
    } finally {
      isLoading.value = false;
    }
  };

  const updateProfile = async (profileData) => {
    isLoading.value = true;
    error.value = null;
    try {
      // 模拟API调用
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // 更新用户信息
      userInfo.value = { ...userInfo.value, ...profileData };
      
      // 保存到本地存储
      localStorage.setItem(USER_INFO_KEY, JSON.stringify(userInfo.value));
      
      return true;
    } catch (err) {
      error.value = err.message || '更新个人资料失败';
      return false;
    } finally {
      isLoading.value = false;
    }
  };

  const updatePreferences = async (preferences) => {
    isLoading.value = true;
    error.value = null;
    try {
      // 模拟API调用
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // 更新偏好设置
      userInfo.value.preferences = preferences;
      
      // 保存到本地存储
      localStorage.setItem(USER_INFO_KEY, JSON.stringify(userInfo.value));
      
      return true;
    } catch (err) {
      error.value = err.message || '更新偏好设置失败';
      return false;
    } finally {
      isLoading.value = false;
    }
  };

  const toggleFavorite = (productId) => {
    if (!userInfo.value) return;
    
    const favorites = userInfo.value.favorites || [];
    const index = favorites.findIndex(item => item.id === productId);
    
    if (index !== -1) {
      // 移除收藏
      favorites.splice(index, 1);
    } else {
      // 添加收藏（这里需要实际的产品信息，暂时模拟）
      const mockProduct = {
        id: productId,
        name: '模拟产品',
        location: '模拟位置',
        rating: 4.5,
        reviewCount: 100,
        price: 100,
        unit: '元',
        image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=travel%20destination%2C%20beautiful%20landscape&image_size=landscape_16_9',
        slug: 'mock-product',
        type: 'attraction',
        isFavorite: true
      };
      favorites.push(mockProduct);
    }
    
    userInfo.value.favorites = favorites;
    localStorage.setItem(USER_INFO_KEY, JSON.stringify(userInfo.value));
  };

  return {
    // 状态
    token,
    userInfo,
    isLoading,
    error,
    // 计算属性
    isAuthenticated,
    isAdmin,
    // Actions
    login,
    register,
    logout,
    fetchUser,
    updateProfile,
    updatePreferences,
    toggleFavorite
  };
});