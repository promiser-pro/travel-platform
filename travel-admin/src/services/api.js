// API基础配置
import apiConfigService from './apiConfig';

// 数据验证函数
function validateRequestData(data, schema) {
  if (!data) {
    throw new Error('请求数据不能为空');
  }
  
  if (schema) {
    for (const [key, rule] of Object.entries(schema)) {
      if (rule.required && !data[key]) {
        throw new Error(`${key}不能为空`);
      }
      
      if (data[key] !== undefined && rule.type) {
        const actualType = typeof data[key];
        if (actualType !== rule.type) {
          throw new Error(`${key}类型错误，期望${rule.type}类型，实际是${actualType}类型`);
        }
      }
      
      if (data[key] !== undefined && rule.minLength) {
        if (data[key].length < rule.minLength) {
          throw new Error(`${key}长度不能小于${rule.minLength}`);
        }
      }
      
      if (data[key] !== undefined && rule.maxLength) {
        if (data[key].length > rule.maxLength) {
          throw new Error(`${key}长度不能大于${rule.maxLength}`);
        }
      }
    }
  }
  
  return true;
}

// 通用请求函数
async function request(url, options = {}) {
  // 获取API配置
  const apiTimeout = await apiConfigService.getApiTimeout();
  const authConfig = await apiConfigService.getApiAuthConfig();
  const errorHandling = await apiConfigService.getApiErrorHandling();
  
  // 获取token
  let token = authConfig.tokenStorage === 'localStorage' ? localStorage.getItem(authConfig.tokenKey) : sessionStorage.getItem(authConfig.tokenKey);
  const refreshToken = localStorage.getItem('refreshToken');
  // 实时获取API基础URL，确保使用最新的端口配置
  const API_BASE_URL = await apiConfigService.getApiBaseUrlRealTime();
  
  // 检查token是否有效 - 暂时跳过以方便测试
  // if (token && !isValidToken(token)) {
  //   // Token格式无效，清除token并跳转到登录页
  //   localStorage.removeItem('token');
  //   localStorage.removeItem('refreshToken');
  //   window.location.href = '/login';
  //   throw new Error('无效的Token格式，请重新登录');
  // }
  
  // 检查token是否即将过期 - 暂时跳过以方便测试
  // if (token && isTokenExpiring()) {
  //   try {
  //     // 尝试刷新token
  //     const refreshResponse = await fetchWithTimeout(`${API_BASE_URL}/api/auth/refresh`, {
  //       method: 'POST',
  //       headers: {
  //         'Content-Type': 'application/json'
  //       },
  //       body: JSON.stringify({ refreshToken })
  //     }, 10000); // 10秒超时
  //     
  //     if (refreshResponse.ok) {
  //       const data = await refreshResponse.json();
  //       if (data.success && data.data) {
  //         // 更新token
  //         localStorage.setItem('token', data.data.accessToken);
  //         token = data.data.accessToken;
  //         console.log('Token刷新成功');
  //       }
  //     }
  //   } catch (error) {
  //     console.error('Token刷新失败:', error);
  //     // Token刷新失败，清除token并跳转到登录页
  //     localStorage.removeItem('token');
  //     localStorage.removeItem('refreshToken');
  //     window.location.href = '/login';
  //     throw new Error('Token已过期，请重新登录');
  //   }
  // }
  
  const config = {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
      'Authorization': token ? `${authConfig.tokenType} ${token}` : '',
      ...options.headers
    }
  };

  try {
    // 使用带超时的fetch
    const response = await fetchWithTimeout(`${API_BASE_URL}${url}`, config, apiTimeout);
    
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      // 处理token过期错误
      if (errorData.code === 40002 || errorData.code === 40001) {
        // Token过期或无效，尝试刷新
        if (refreshToken) {
          try {
            const refreshResponse = await fetchWithTimeout(`${API_BASE_URL}/auth/refresh`, {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json'
              },
              body: JSON.stringify({ refreshToken })
            }, 10000); // 10秒超时
            
            if (refreshResponse.ok) {
            const refreshData = await refreshResponse.json();
            if (refreshData.success && refreshData.data) {
                // 更新token并重试请求
                if (authConfig.tokenStorage === 'localStorage') {
                  localStorage.setItem(authConfig.tokenKey, refreshData.data.accessToken);
                } else {
                  sessionStorage.setItem(authConfig.tokenKey, refreshData.data.accessToken);
                }
                config.headers['Authorization'] = `${authConfig.tokenType} ${refreshData.data.accessToken}`;
                const retryResponse = await fetchWithTimeout(`${API_BASE_URL}${url}`, config, apiTimeout);
                if (retryResponse.ok) {
                    return await retryResponse.json();
                }
            }
        }
          } catch (refreshError) {
            console.error('Token刷新失败:', refreshError);
          }
        }
        // 刷新失败，清除token并跳转到登录页
        localStorage.removeItem('token');
        localStorage.removeItem('refreshToken');
        window.location.href = '/login';
        throw new Error('Token已过期，请重新登录');
      }
      // 使用配置的错误信息
      const errorMessage = errorData.message || errorHandling.errorCodes[response.status] || `请求失败: ${response.status}`;
      throw new Error(errorMessage);
    }
    
    return await response.json();
  } catch (error) {
    console.error('API请求错误:', error);
    throw error;
  }
}

// 带超时的fetch函数
function fetchWithTimeout(url, options = {}, timeout = 30000) {
  return new Promise((resolve, reject) => {
    // 设置超时定时器
    const timeoutId = setTimeout(() => {
      reject(new Error(`请求超时: ${url}`));
    }, timeout);

    // 执行fetch请求
    fetch(url, options)
      .then(response => {
        clearTimeout(timeoutId);
        resolve(response);
      })
      .catch(error => {
        clearTimeout(timeoutId);
        reject(error);
      });
  });
}

// 检查token是否有效
function isValidToken(token) {
  if (!token) return false;
  
  // 检查token格式是否正确
  const parts = token.split('.');
  return parts.length === 3;
}

// 检查token是否即将过期（剩余时间小于30分钟）
function isTokenExpiring() {
  try {
    const token = localStorage.getItem('token');
    if (!token || !isValidToken(token)) return false;
    
    // 解码token获取过期时间
    const payload = JSON.parse(atob(token.split('.')[1]));
    const exp = payload.exp * 1000; // 转换为毫秒
    const now = Date.now();
    const thirtyMinutes = 30 * 60 * 1000;
    
    return exp - now < thirtyMinutes;
  } catch (error) {
    console.error('Token解析失败:', error);
    return true; // 解析失败视为过期
  }
}

// 认证模块API
export const authApi = {
  login: async (data) => {
    const schema = {
      username: { required: true, type: 'string' },
      password: { required: true, type: 'string', minLength: 6 }
    };
    validateRequestData(data, schema);
    // 直接调用request，API基础URL已经在request函数中获取
    return request('/auth/login', { method: 'POST', body: JSON.stringify(data) });
  },
  logout: () => request('/auth/logout', { method: 'POST' }),
  getProfile: () => request('/auth/profile')
};

// 景点模块API
export const scenicApi = {
  list: (params) => request(`/scenic/list?${new URLSearchParams(params)}`),
  get: (id) => request(`/scenic/${id}`),
  create: (data) => {
    const schema = {
      name: { required: true, type: 'string' },
      description: { required: true, type: 'string' },
      price: { required: true, type: 'number' },
      address: { required: true, type: 'string' }
    };
    validateRequestData(data, schema);
    return request('/scenic', { method: 'POST', body: JSON.stringify(data) });
  },
  update: (id, data) => {
    const schema = {
      name: { type: 'string' },
      description: { type: 'string' },
      price: { type: 'number' },
      address: { type: 'string' },
      rating: { type: 'number' },
      status: { type: 'number' }
    };
    validateRequestData(data, schema);
    return request(`/scenic/${id}`, { method: 'PUT', body: JSON.stringify(data) });
  },
  delete: (id) => request(`/scenic/${id}`, { method: 'DELETE' })
};

// 订单模块API
export const orderApi = {
  list: (params) => request(`/order/list?${new URLSearchParams(params)}`),
  get: (id) => request(`/order/${id}`),
  create: (data) => {
    const schema = {
      userId: { required: true, type: 'number' },
      scenicId: { required: true, type: 'number' },
      totalPrice: { required: true, type: 'number' }
    };
    validateRequestData(data, schema);
    return request('/order', { method: 'POST', body: JSON.stringify(data) });
  },
  update: (id, data) => {
    const schema = {
      status: { type: 'number' },
      totalPrice: { type: 'number' }
    };
    validateRequestData(data, schema);
    return request(`/order/${id}`, { method: 'PUT', body: JSON.stringify(data) });
  },
  cancel: (id) => request(`/order/${id}/cancel`, { method: 'POST' }),
  pay: (id, data) => {
    const schema = {
      paymentMethod: { required: true, type: 'string' }
    };
    validateRequestData(data, schema);
    return request(`/order/${id}/pay`, { method: 'POST', body: JSON.stringify(data) });
  }
};

// 酒店模块API
export const hotelApi = {
  list: (params) => request(`/hotel/list?${new URLSearchParams(params)}`),
  get: (id) => request(`/hotel/${id}`),
  create: (data) => {
    const schema = {
      name: { required: true, type: 'string' },
      address: { required: true, type: 'string' },
      price: { required: true, type: 'number' }
    };
    validateRequestData(data, schema);
    return request('/hotel', { method: 'POST', body: JSON.stringify(data) });
  },
  update: (id, data) => {
    const schema = {
      name: { type: 'string' },
      address: { type: 'string' },
      price: { type: 'number' },
      rating: { type: 'number' },
      status: { type: 'number' }
    };
    validateRequestData(data, schema);
    return request(`/hotel/${id}`, { method: 'PUT', body: JSON.stringify(data) });
  },
  delete: (id) => request(`/hotel/${id}`, { method: 'DELETE' })
};

// 线路模块API
export const routeApi = {
  list: (params) => request(`/route/list?${new URLSearchParams(params)}`),
  get: (id) => request(`/route/${id}`),
  create: (data) => {
    const schema = {
      name: { required: true, type: 'string' },
      description: { required: true, type: 'string' },
      price: { required: true, type: 'number' },
      duration: { required: true, type: 'number' }
    };
    validateRequestData(data, schema);
    return request('/route', { method: 'POST', body: JSON.stringify(data) });
  },
  update: (id, data) => {
    const schema = {
      name: { type: 'string' },
      description: { type: 'string' },
      price: { type: 'number' },
      duration: { type: 'number' },
      status: { type: 'number' }
    };
    validateRequestData(data, schema);
    return request(`/route/${id}`, { method: 'PUT', body: JSON.stringify(data) });
  },
  delete: (id) => request(`/route/${id}`, { method: 'DELETE' })
};

// 评论模块API
export const commentApi = {
  list: (params) => request(`/comment/list?${new URLSearchParams(params)}`),
  get: (id) => request(`/comment/${id}`),
  create: (data) => {
    const schema = {
      userId: { required: true, type: 'number' },
      scenicId: { required: true, type: 'number' },
      content: { required: true, type: 'string' },
      rating: { required: true, type: 'number' }
    };
    validateRequestData(data, schema);
    return request('/comment', { method: 'POST', body: JSON.stringify(data) });
  },
  update: (id, data) => {
    const schema = {
      content: { type: 'string' },
      rating: { type: 'number' },
      status: { type: 'number' }
    };
    validateRequestData(data, schema);
    return request(`/comment/${id}`, { method: 'PUT', body: JSON.stringify(data) });
  },
  delete: (id) => request(`/comment/${id}`, { method: 'DELETE' }),
  approve: (id) => request(`/comment/${id}/approve`, { method: 'POST' }),
  reject: (id) => request(`/comment/${id}/reject`, { method: 'POST' })
};

// 数据统计API
export const statsApi = {
  dashboard: () => request('/stats/dashboard'),
  orderTrend: (params) => request(`/stats/order-trend?${new URLSearchParams(params)}`),
  scenicStats: () => request('/stats/scenic')
};

// 用户模块API
export const userApi = {
  list: (params) => request(`/user/list?${new URLSearchParams(params)}`),
  get: (id) => request(`/user/${id}`),
  create: (data) => {
    const schema = {
      username: { required: true, type: 'string' },
      password: { required: true, type: 'string', minLength: 6 },
      email: { required: true, type: 'string' },
      phone: { required: true, type: 'string' }
    };
    validateRequestData(data, schema);
    return request('/user', { method: 'POST', body: JSON.stringify(data) });
  },
  update: (id, data) => {
    const schema = {
      username: { type: 'string' },
      email: { type: 'string' },
      phone: { type: 'string' },
      avatar: { type: 'string' }
    };
    validateRequestData(data, schema);
    return request(`/user/${id}`, { method: 'PUT', body: JSON.stringify(data) });
  },
  delete: (id) => request(`/user/${id}`, { method: 'DELETE' }),
  updateRole: (id, roleId) => {
    const schema = {
      roleId: { required: true, type: 'number' }
    };
    validateRequestData({ roleId }, schema);
    return request(`/user/${id}/role`, { method: 'PUT', body: JSON.stringify({ roleId }) });
  }
};

// 同步模块API
export const syncApi = {
  getScenicData: (lastSync) => request(`/sync/scenic${lastSync ? `?lastSync=${lastSync}` : ''}`),
  getOrderData: (lastSync) => {
    const userId = localStorage.getItem('userId');
    if (!userId) {
      return Promise.resolve({ success: true, data: [] });
    }
    return request(`/sync/orders/${userId}${lastSync ? `?lastSync=${lastSync}` : ''}`);
  },
  getHotelData: () => request('/sync/hotel'),
  getFoodData: () => request('/sync/food'),
  getRouteData: () => request('/sync/route'),
  getReviewData: () => request('/sync/review'),
  getCommentData: () => request('/sync/review'),
  batchSync: (dataType, data) => {
    const schema = {
      dataType: { required: true, type: 'string' },
      data: { required: true }
    };
    validateRequestData({ dataType, data }, schema);
    return request('/sync/batch', { 
      method: 'POST', 
      body: JSON.stringify({ dataType, data }) 
    });
  },
  getSyncStatus: async () => {
    const API_BASE_URL = await apiConfigService.getApiBaseUrlRealTime();
    try {
      const response = await fetch(`${API_BASE_URL}/sync/status`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json'
        }
      });
      return await response.json();
    } catch (error) {
      console.error('获取同步状态失败:', error);
      throw error;
    }
  }
};

export default {
  auth: authApi,
  scenic: scenicApi,
  order: orderApi,
  hotel: hotelApi,
  route: routeApi,
  comment: commentApi,
  stats: statsApi,
  user: userApi,
  sync: syncApi
};