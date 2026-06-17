// 核心同步服务 - 互联网刷新系统的核心同步功能
import apiService from './api.js';
import dataConsistencyService from './dataConsistencyService.js';
import dataSyncService from './dataSyncService.js';
import apiConfigService from './apiConfig.js';

class CoreSyncService {
  constructor() {
    // 同步配置
    this.syncConfig = {
      // 不同数据类型的同步优先级
      priorities: {
        user: 1, // 最高优先级
        order: 2,
        recommended: 3,
        scenic: 4,
        hotel: 4,
        food: 4,
        route: 4,
        review: 5, // 最低优先级
      },
      // 同步间隔（毫秒）
      intervals: {
        user: 60000, // 1分钟
        order: 120000, // 2分钟
        recommended: 300000, // 5分钟
        scenic: 600000, // 10分钟
        hotel: 600000, // 10分钟
        food: 600000, // 10分钟
        route: 600000, // 10分钟
        review: 1800000, // 30分钟
      },
      // 数据类型的处理方式
      handling: {
        user: 'full_sync', // 完全同步
        order: 'incremental_sync', // 增量同步
        recommended: 'full_sync',
        scenic: 'incremental_sync',
        hotel: 'incremental_sync',
        food: 'incremental_sync',
        route: 'incremental_sync',
        review: 'incremental_sync',
      },
    };
    
    // 同步状态
    this.syncStatus = {
      lastSync: {},
      inProgress: {},
      syncQueue: [],
    };
    
    // 同步日志
    this.syncLogs = [];
    
    // 断点续传状态
    this.resumeState = null;
  }
  
  // 初始化同步服务
  init() {
    console.log('初始化核心同步服务...');
    // 加载断点续传状态
    this.loadResumeState();
    // 启动定期同步
    this.startPeriodicSync();
  }
  
  // 加载断点续传状态
  loadResumeState() {
    try {
      const resumeState = localStorage.getItem('coreSync_resumeState');
      if (resumeState) {
        this.resumeState = JSON.parse(resumeState);
        console.log('加载断点续传状态:', this.resumeState);
      }
    } catch (error) {
      console.error('加载断点续传状态失败:', error);
      this.resumeState = null;
    }
  }
  
  // 保存断点续传状态
  saveResumeState() {
    try {
      this.resumeState = {
        timestamp: new Date().toISOString(),
        lastSync: this.syncStatus.lastSync,
        syncQueue: this.syncStatus.syncQueue,
      };
      localStorage.setItem('coreSync_resumeState', JSON.stringify(this.resumeState));
    } catch (error) {
      console.error('保存断点续传状态失败:', error);
    }
  }
  
  // 启动定期同步
  startPeriodicSync() {
    console.log('启动定期同步...');
    
    // 为每种数据类型设置定期同步
    Object.keys(this.syncConfig.intervals).forEach(dataType => {
      const interval = this.syncConfig.intervals[dataType];
      
      // 立即执行一次同步
      this.syncData(dataType);
      
      // 设置定期同步
      setInterval(() => {
        this.syncData(dataType);
      }, interval);
    });
  }
  
  // 触发刷新操作
  async triggerRefresh() {
    console.log('触发刷新操作...');
    
    // 按照优先级排序数据类型
    const sortedDataTypes = Object.keys(this.syncConfig.priorities)
      .sort((a, b) => this.syncConfig.priorities[a] - this.syncConfig.priorities[b]);
    
    // 执行同步
    for (const dataType of sortedDataTypes) {
      await this.syncData(dataType);
    }
    
    // 生成同步报告
    const report = this.generateSyncReport();
    return report;
  }
  
  // 同步特定类型的数据
  async syncData(dataType, retries = 3, delay = 1000) {
    if (this.syncStatus.inProgress[dataType]) {
      console.log(`数据类型 ${dataType} 的同步正在进行中，跳过本次同步`);
      return;
    }
    
    this.syncStatus.inProgress[dataType] = true;
    const startTime = new Date();
    
    try {
      console.log(`开始同步数据类型: ${dataType} (尝试 ${4 - retries}/3)`);
      
      // 记录开始日志
      this.logSyncEvent(dataType, 'start', `开始同步 (尝试 ${4 - retries}/3)`);
      
      // 执行具体的数据同步逻辑
      const result = await this.executeSync(dataType);
      
      // 检查结果是否成功
      if (result && result.success === false) {
        // 检查是否是网络错误，是否需要重试
        if (retries > 0 && (result.message.includes('Failed to fetch') || result.message.includes('网络'))) {
          // 记录重试日志
          this.logSyncEvent(dataType, 'warning', `同步失败，${retries} 次重试机会`);
          
          // 指数退避策略
          await new Promise(resolve => setTimeout(resolve, delay));
          
          // 递归重试
          return await this.syncData(dataType, retries - 1, delay * 2);
        } else {
          // 记录失败日志
          this.logSyncEvent(dataType, 'error', `同步失败: ${result.message || '未知错误'}`);
          
          // 更新同步状态
          this.syncStatus.lastSync[dataType] = {
            timestamp: new Date().toISOString(),
            status: 'error',
            duration: new Date() - startTime,
            error: result.message || '未知错误',
            details: result,
          };
        }
      } else {
        // 记录成功日志
        this.logSyncEvent(dataType, 'success', `同步成功: ${result.message || '完成'}`);
        
        // 更新同步状态
        this.syncStatus.lastSync[dataType] = {
          timestamp: new Date().toISOString(),
          status: 'success',
          duration: new Date() - startTime,
          details: result,
        };
      }
      
      // 保存断点续传状态
      this.saveResumeState();
      
      return result;
    } catch (error) {
      console.error(`同步数据类型 ${dataType} 失败:`, error);
      
      // 检查是否是网络错误，是否需要重试
      if (retries > 0 && (error.message.includes('Failed to fetch') || error.message.includes('网络'))) {
        // 记录重试日志
        this.logSyncEvent(dataType, 'warning', `同步失败，${retries} 次重试机会: ${error.message}`);
        
        // 指数退避策略
        await new Promise(resolve => setTimeout(resolve, delay));
        
        // 递归重试
        return await this.syncData(dataType, retries - 1, delay * 2);
      } else {
        // 记录失败日志
        this.logSyncEvent(dataType, 'error', `同步失败: ${error.message}`);
        
        // 更新同步状态
        this.syncStatus.lastSync[dataType] = {
          timestamp: new Date().toISOString(),
          status: 'error',
          duration: new Date() - startTime,
          error: error.message,
        };
      }
      
      // 保存断点续传状态
      this.saveResumeState();
      
      return { success: false, error: error.message };
    } finally {
      this.syncStatus.inProgress[dataType] = false;
    }
  }
  
  // 执行具体的同步逻辑
  async executeSync(dataType) {
    switch (dataType) {
      case 'user':
        return await this.syncUser();
      case 'order':
        return await this.syncOrder();
      case 'recommended':
        return await this.syncRecommended();
      case 'scenic':
        return await this.syncScenic();
      case 'hotel':
        return await this.syncHotel();
      case 'food':
        return await this.syncFood();
      case 'route':
        return await this.syncRoute();
      case 'review':
        return await this.syncReview();
      default:
        throw new Error(`未知的数据类型: ${dataType}`);
    }
  }
  
  // 同步用户数据
  async syncUser() {
    try {
      // 1. 获取前端用户数据
      let localUser;
      try {
        localUser = JSON.parse(localStorage.getItem('user') || 'null');
      } catch (parseError) {
        console.error('解析本地用户数据失败:', parseError);
        return { success: false, message: '解析本地用户数据失败' };
      }
      
      // 2. 获取后端用户数据
      const accessToken = localStorage.getItem('token');
      if (!accessToken) {
        return { success: false, message: '未登录，跳过用户数据同步' };
      }
      
      // 3. 解析token获取用户ID
      let userId;
      try {
        // 处理URL安全的base64编码
        const tokenParts = accessToken.split('.');
        if (tokenParts.length !== 3) {
          return { success: false, message: '无效的token格式' };
        }
        const payload = tokenParts[1].replace(/-/g, '+').replace(/_/g, '/');
        // 确保base64字符串长度是4的倍数
        const padding = payload.length % 4;
        const paddedPayload = padding ? payload + '='.repeat(4 - padding) : payload;
        
        // 安全的atob解码
        let decodedPayload;
        try {
          decodedPayload = atob(paddedPayload);
        } catch (atobError) {
          console.error('Base64解码失败:', atobError);
          return { success: false, message: 'token解码失败: Base64格式错误' };
        }
        
        // 安全的JSON解析
        let tokenPayload;
        try {
          tokenPayload = JSON.parse(decodedPayload);
        } catch (jsonError) {
          console.error('JSON解析失败:', jsonError);
          return { success: false, message: 'token解码失败: JSON格式错误' };
        }
        
        userId = tokenPayload.sub;
        if (!userId) {
          return { success: false, message: 'token中缺少userld' };
        }
      } catch (tokenError) {
        console.error('解析token失败:', tokenError);
        return { success: false, message: '解析token失败: ' + tokenError.message };
      }

      // 4. 从后端获取用户信息
      try {
        const apiBaseUrl = await apiConfigService.getApiBaseUrlRealTime();
        if (!apiBaseUrl) {
          return { success: false, message: 'API基础URL未配置' };
        }
        
        const response = await fetch(`${apiBaseUrl}/sync/user/${userId}`, {
          headers: {
            'Authorization': `Bearer ${accessToken}`
          }
        });
        
        if (!response.ok) {
          return { success: false, message: `获取后端用户信息失败: ${response.status}` };
        }
        
        const result = await response.json();
        if (result.success && result.data) {
          const backendUser = result.data;
          
          // 5. 比对数据
          const differences = this.compareUserData(localUser, backendUser);
          
          if (differences.length > 0) {
            console.log('用户数据不一致，执行同步:', differences);
            
            // 6. 执行同步
            // 这里可以根据实际需求决定是前端向后端同步还是后端向前端同步
            // 这里我们选择后端向前端同步
            
            // 7. 更新本地用户数据
            const updatedUser = {
              id: backendUser.id,
              username: backendUser.username,
              email: backendUser.email,
              phone: backendUser.phone,
              role: backendUser.role,
              status: backendUser.status,
            };
            
            try {
              localStorage.setItem('user', JSON.stringify(updatedUser));
            } catch (storageError) {
              console.error('保存用户数据失败:', storageError);
              return { success: false, message: '保存用户数据失败' };
            }
            
            return { 
              success: true, 
              message: `用户数据同步成功，发现并修复 ${differences.length} 处差异`,
              differences: differences
            };
          } else {
            return { success: true, message: '用户数据一致，无需同步' };
          }
        } else {
          return { success: false, message: result.message || '获取后端用户信息失败' };
        }
      } catch (fetchError) {
        console.error('获取后端用户信息失败:', fetchError);
        return { success: false, message: '获取后端用户信息失败: ' + fetchError.message };
      }
    } catch (error) {
      console.error('同步用户数据失败:', error);
      return { success: false, message: '同步用户数据失败: ' + error.message };
    }
  }
  
  // 同步订单数据
  async syncOrder() {
    try {
      // 检查同步类型
      if (this.syncConfig.handling.order === 'incremental_sync') {
        return await this.syncOrderIncremental();
      } else {
        // 调用现有的订单同步服务
        try {
          const result = await dataSyncService.checkOrderConsistency();
          return {
            success: result.status === 'success',
            message: result.status === 'success' ? '订单数据同步成功' : '订单数据同步失败',
            inconsistencies: result.inconsistencies
          };
        } catch (serviceError) {
          console.error('订单同步服务调用失败:', serviceError);
          return { success: false, message: '订单同步服务调用失败: ' + serviceError.message };
        }
      }
    } catch (error) {
      console.error('同步订单数据失败:', error);
      return { success: false, message: '同步订单数据失败: ' + error.message };
    }
  }
  
  // 增量同步订单数据
  async syncOrderIncremental() {
    try {
      // 1. 获取上次同步时间
      let lastSyncTime;
      try {
        lastSyncTime = localStorage.getItem('lastSync_order') || '0';
      } catch (storageError) {
        console.error('获取上次同步时间失败:', storageError);
        lastSyncTime = '0';
      }
      
      // 2. 获取前端缓存的订单数据
      let localOrders;
      try {
        localOrders = JSON.parse(localStorage.getItem('orderData') || '[]');
      } catch (parseError) {
        console.error('解析本地订单数据失败:', parseError);
        localOrders = [];
      }
      
      // 3. 从后端获取增量订单数据
      const accessToken = localStorage.getItem('token');
      if (!accessToken) {
        return { success: false, message: '未登录，跳过订单数据同步' };
      }
      
      let userId;
      try {
        // 处理URL安全的base64编码
        const tokenParts = accessToken.split('.');
        if (tokenParts.length !== 3) {
          return { success: false, message: '无效的token格式' };
        }
        const payload = tokenParts[1].replace(/-/g, '+').replace(/_/g, '/');
        // 确保base64字符串长度是4的倍数
        const padding = payload.length % 4;
        const paddedPayload = padding ? payload + '='.repeat(4 - padding) : payload;
        
        // 安全的atob解码
        let decodedPayload;
        try {
          decodedPayload = atob(paddedPayload);
        } catch (atobError) {
          console.error('Base64解码失败:', atobError);
          return { success: false, message: 'token解码失败: Base64格式错误' };
        }
        
        // 安全的JSON解析
        let tokenPayload;
        try {
          tokenPayload = JSON.parse(decodedPayload);
        } catch (jsonError) {
          console.error('JSON解析失败:', jsonError);
          return { success: false, message: 'token解码失败: JSON格式错误' };
        }
        
        userId = tokenPayload.sub;
        if (!userId) {
          return { success: false, message: 'token中缺少userld' };
        }
      } catch (tokenError) {
        console.error('解析token失败:', tokenError);
        return { success: false, message: '解析token失败: ' + tokenError.message };
      }
      
      try {
        const apiBaseUrl = await apiConfigService.getApiBaseUrlRealTime();
        if (!apiBaseUrl) {
          return { success: false, message: 'API基础URL未配置' };
        }
        
        const response = await fetch(`${apiBaseUrl}/sync/orders/${userId}?lastSync=${lastSyncTime}`, {
          headers: {
            'Authorization': `Bearer ${accessToken}`
          }
        });
        
        if (!response.ok) {
          return { success: false, message: `获取后端订单信息失败: ${response.status}` };
        }
        
        const result = await response.json();
        if (result.success && result.data) {
          const backendOrders = result.data;
          
          // 4. 比对数据
          const differences = this.compareData(localOrders, backendOrders, 'orderNo');
          
          if (differences.length > 0) {
            console.log('订单数据不一致，执行增量同步:', differences);
            
            // 5. 更新本地订单数据
            // 这里可以实现更复杂的增量更新逻辑
            try {
              localStorage.setItem('orderData', JSON.stringify(backendOrders));
            } catch (storageError) {
              console.error('保存订单数据失败:', storageError);
              return { success: false, message: '保存订单数据失败' };
            }
            
            // 6. 更新上次同步时间
            try {
              localStorage.setItem('lastSync_order', Date.now().toString());
            } catch (storageError) {
              console.error('更新同步时间失败:', storageError);
            }
            
            return { 
              success: true, 
              message: `订单数据增量同步成功，发现并修复 ${differences.length} 处差异`,
              differences: differences
            };
          } else {
            // 更新上次同步时间
            try {
              localStorage.setItem('lastSync_order', Date.now().toString());
            } catch (storageError) {
              console.error('更新同步时间失败:', storageError);
            }
            return { success: true, message: '订单数据一致，无需同步' };
          }
        } else {
          return { success: false, message: result.message || '获取后端订单信息失败' };
        }
      } catch (fetchError) {
        console.error('获取后端订单信息失败:', fetchError);
        return { success: false, message: '获取后端订单信息失败: ' + fetchError.message };
      }
    } catch (error) {
      console.error('增量同步订单数据失败:', error);
      return { success: false, message: '增量同步订单数据失败: ' + error.message };
    }
  }
  
  // 同步推荐数据
  async syncRecommended() {
    try {
      // 调用现有的推荐数据同步服务
      try {
        const result = await dataConsistencyService.syncRecommendedData();
        return {
          success: result.success,
          message: result.success ? '推荐数据同步成功' : '推荐数据同步失败',
          error: result.error
        };
      } catch (serviceError) {
        console.error('推荐数据同步服务调用失败:', serviceError);
        return { success: false, message: '推荐数据同步服务调用失败: ' + serviceError.message };
      }
    } catch (error) {
      console.error('同步推荐数据失败:', error);
      return { success: false, message: '同步推荐数据失败: ' + error.message };
    }
  }
  
  // 同步景点数据
  async syncScenic() {
    try {
      // 1. 获取前端缓存的景点数据
      let localScenic;
      try {
        localScenic = JSON.parse(localStorage.getItem('scenicData') || '[]');
      } catch (parseError) {
        console.error('解析本地景点数据失败:', parseError);
        localScenic = [];
      }
      
      // 2. 获取后端景点数据
      try {
        const result = await apiService.get('/sync/scenic');
        if (result.success && result.data) {
          const backendScenic = result.data;
          
          // 3. 比对数据
          const differences = this.compareData(localScenic, backendScenic, 'id');
          
          if (differences.length > 0) {
            console.log('景点数据不一致，执行同步:', differences);
            
            // 4. 更新本地景点数据
            try {
              localStorage.setItem('scenicData', JSON.stringify(backendScenic));
            } catch (storageError) {
              console.error('保存景点数据失败:', storageError);
              return { success: false, message: '保存景点数据失败' };
            }
            
            return { 
              success: true, 
              message: `景点数据同步成功，发现并修复 ${differences.length} 处差异`,
              differences: differences
            };
          } else {
            return { success: true, message: '景点数据一致，无需同步' };
          }
        } else {
          return { success: false, message: result.message || '获取后端景点信息失败' };
        }
      } catch (apiError) {
        console.error('获取后端景点信息失败:', apiError);
        return { success: false, message: '获取后端景点信息失败: ' + apiError.message };
      }
    } catch (error) {
      console.error('同步景点数据失败:', error);
      return { success: false, message: '同步景点数据失败: ' + error.message };
    }
  }
  
  // 同步酒店数据
  async syncHotel() {
    try {
      // 1. 获取前端缓存的酒店数据
      let localHotel;
      try {
        localHotel = JSON.parse(localStorage.getItem('hotelData') || '[]');
      } catch (parseError) {
        console.error('解析本地酒店数据失败:', parseError);
        localHotel = [];
      }
      
      // 2. 获取后端酒店数据
      try {
        const result = await apiService.get('/sync/hotel');
        if (result.success && result.data) {
          const backendHotel = result.data;
          
          // 3. 比对数据
          const differences = this.compareData(localHotel, backendHotel, 'id');
          
          if (differences.length > 0) {
            console.log('酒店数据不一致，执行同步:', differences);
            
            // 4. 更新本地酒店数据
            try {
              localStorage.setItem('hotelData', JSON.stringify(backendHotel));
            } catch (storageError) {
              console.error('保存酒店数据失败:', storageError);
              return { success: false, message: '保存酒店数据失败' };
            }
            
            return { 
              success: true, 
              message: `酒店数据同步成功，发现并修复 ${differences.length} 处差异`,
              differences: differences
            };
          } else {
            return { success: true, message: '酒店数据一致，无需同步' };
          }
        } else {
          return { success: false, message: result.message || '获取后端酒店信息失败' };
        }
      } catch (apiError) {
        console.error('获取后端酒店信息失败:', apiError);
        return { success: false, message: '获取后端酒店信息失败: ' + apiError.message };
      }
    } catch (error) {
      console.error('同步酒店数据失败:', error);
      return { success: false, message: '同步酒店数据失败: ' + error.message };
    }
  }
  
  // 同步餐饮数据
  async syncFood() {
    try {
      // 1. 获取前端缓存的餐饮数据
      let localFood;
      try {
        localFood = JSON.parse(localStorage.getItem('foodData') || '[]');
      } catch (parseError) {
        console.error('解析本地餐饮数据失败:', parseError);
        localFood = [];
      }
      
      // 2. 获取后端餐饮数据
      try {
        const result = await apiService.get('/sync/food');
        if (result.success && result.data) {
          const backendFood = result.data;
          
          // 3. 比对数据
          const differences = this.compareData(localFood, backendFood, 'id');
          
          if (differences.length > 0) {
            console.log('餐饮数据不一致，执行同步:', differences);
            
            // 4. 更新本地餐饮数据
            try {
              localStorage.setItem('foodData', JSON.stringify(backendFood));
            } catch (storageError) {
              console.error('保存餐饮数据失败:', storageError);
              return { success: false, message: '保存餐饮数据失败' };
            }
            
            return { 
              success: true, 
              message: `餐饮数据同步成功，发现并修复 ${differences.length} 处差异`,
              differences: differences
            };
          } else {
            return { success: true, message: '餐饮数据一致，无需同步' };
          }
        } else {
          return { success: false, message: result.message || '获取后端餐饮信息失败' };
        }
      } catch (apiError) {
        console.error('获取后端餐饮信息失败:', apiError);
        return { success: false, message: '获取后端餐饮信息失败: ' + apiError.message };
      }
    } catch (error) {
      console.error('同步餐饮数据失败:', error);
      return { success: false, message: '同步餐饮数据失败: ' + error.message };
    }
  }
  
  // 同步线路数据
  async syncRoute() {
    try {
      // 1. 获取前端缓存的线路数据
      let localRoute;
      try {
        localRoute = JSON.parse(localStorage.getItem('routeData') || '[]');
      } catch (parseError) {
        console.error('解析本地线路数据失败:', parseError);
        localRoute = [];
      }
      
      // 2. 获取后端线路数据
      try {
        const result = await apiService.get('/sync/route');
        if (result.success && result.data) {
          const backendRoute = result.data;
          
          // 3. 比对数据
          const differences = this.compareData(localRoute, backendRoute, 'id');
          
          if (differences.length > 0) {
            console.log('线路数据不一致，执行同步:', differences);
            
            // 4. 更新本地线路数据
            try {
              localStorage.setItem('routeData', JSON.stringify(backendRoute));
            } catch (storageError) {
              console.error('保存线路数据失败:', storageError);
              return { success: false, message: '保存线路数据失败' };
            }
            
            return { 
              success: true, 
              message: `线路数据同步成功，发现并修复 ${differences.length} 处差异`,
              differences: differences
            };
          } else {
            return { success: true, message: '线路数据一致，无需同步' };
          }
        } else {
          return { success: false, message: result.message || '获取后端线路信息失败' };
        }
      } catch (apiError) {
        console.error('获取后端线路信息失败:', apiError);
        return { success: false, message: '获取后端线路信息失败: ' + apiError.message };
      }
    } catch (error) {
      console.error('同步线路数据失败:', error);
      return { success: false, message: '同步线路数据失败: ' + error.message };
    }
  }
  
  // 同步评论数据
  async syncReview() {
    try {
      // 1. 获取前端缓存的评论数据
      let localReview;
      try {
        localReview = JSON.parse(localStorage.getItem('reviewData') || '[]');
      } catch (parseError) {
        console.error('解析本地评论数据失败:', parseError);
        localReview = [];
      }
      
      // 2. 获取后端评论数据
      try {
        const result = await apiService.get('/sync/review');
        if (result.success && result.data) {
          const backendReview = result.data;
          
          // 3. 比对数据
          const differences = this.compareData(localReview, backendReview, 'id');
          
          if (differences.length > 0) {
            console.log('评论数据不一致，执行同步:', differences);
            
            // 4. 更新本地评论数据
            try {
              localStorage.setItem('reviewData', JSON.stringify(backendReview));
            } catch (storageError) {
              console.error('保存评论数据失败:', storageError);
              return { success: false, message: '保存评论数据失败' };
            }
            
            return { 
              success: true, 
              message: `评论数据同步成功，发现并修复 ${differences.length} 处差异`,
              differences: differences
            };
          } else {
            return { success: true, message: '评论数据一致，无需同步' };
          }
        } else {
          return { success: false, message: result.message || '获取后端评论信息失败' };
        }
      } catch (apiError) {
        console.error('获取后端评论信息失败:', apiError);
        return { success: false, message: '获取后端评论信息失败: ' + apiError.message };
      }
    } catch (error) {
      console.error('同步评论数据失败:', error);
      return { success: false, message: '同步评论数据失败: ' + error.message };
    }
  }
  
  // 比对通用数据
  compareData(localData, backendData, idField) {
    const differences = [];
    
    if (!localData || localData.length === 0) {
      differences.push({ type: 'local_missing', message: '本地数据不存在' });
      return differences;
    }
    
    // 创建ID映射
    const localMap = new Map();
    localData.forEach(item => {
      if (item[idField]) {
        localMap.set(item[idField], item);
      }
    });
    
    const backendMap = new Map();
    backendData.forEach(item => {
      if (item[idField]) {
        backendMap.set(item[idField], item);
      }
    });
    
    // 检查本地有但后端没有的数据
    localMap.forEach((localItem, id) => {
      if (!backendMap.has(id)) {
        differences.push({
          type: 'backend_missing',
          id: id,
          message: `后端缺少ID为 ${id} 的数据`
        });
      }
    });
    
    // 检查后端有但本地没有的数据
    backendMap.forEach((backendItem, id) => {
      if (!localMap.has(id)) {
        differences.push({
          type: 'local_missing',
          id: id,
          message: `本地缺少ID为 ${id} 的数据`
        });
      } else {
        // 检查字段差异
        const localItem = localMap.get(id);
        Object.keys(backendItem).forEach(field => {
          if (localItem[field] !== backendItem[field]) {
            differences.push({
              type: 'field_mismatch',
              id: id,
              field: field,
              localValue: localItem[field],
              backendValue: backendItem[field]
            });
          }
        });
      }
    });
    
    return differences;
  }
  
  // 比对用户数据
  compareUserData(localUser, backendUser) {
    const differences = [];
    
    if (!localUser) {
      differences.push({ type: 'local_missing', message: '本地用户数据不存在' });
      return differences;
    }
    
    // 比对关键字段
    const fields = ['username', 'email', 'phone', 'role', 'status'];
    fields.forEach(field => {
      if (localUser[field] !== backendUser[field]) {
        differences.push({
          type: 'field_mismatch',
          field: field,
          localValue: localUser[field],
          backendValue: backendUser[field]
        });
      }
    });
    
    return differences;
  }
  
  // 记录同步事件
  logSyncEvent(dataType, status, message) {
    const log = {
      timestamp: new Date().toISOString(),
      dataType: dataType,
      status: status,
      message: message,
    };
    
    this.syncLogs.push(log);
    
    // 限制日志长度
    if (this.syncLogs.length > 1000) {
      this.syncLogs = this.syncLogs.slice(-1000);
    }
    
    // 保存日志到本地存储
    try {
      localStorage.setItem('coreSync_logs', JSON.stringify(this.syncLogs));
    } catch (error) {
      console.error('保存同步日志失败:', error);
    }
    
    console.log(`[SYNC] ${dataType} - ${status}: ${message}`);
  }
  
  // 生成同步报告
  generateSyncReport() {
    const report = {
      timestamp: new Date().toISOString(),
      syncStatus: this.syncStatus.lastSync,
      inProgress: this.syncStatus.inProgress,
      recentLogs: this.syncLogs.slice(-50),
      summary: {
        totalSyncs: Object.keys(this.syncStatus.lastSync).length,
        successfulSyncs: Object.values(this.syncStatus.lastSync).filter(s => s.status === 'success').length,
        failedSyncs: Object.values(this.syncStatus.lastSync).filter(s => s.status === 'error').length,
      }
    };
    
    return report;
  }
  
  // 获取同步状态
  getSyncStatus() {
    return {
      lastSync: this.syncStatus.lastSync,
      inProgress: this.syncStatus.inProgress,
      queue: this.syncStatus.syncQueue,
    };
  }
  
  // 获取同步日志
  getSyncLogs() {
    return this.syncLogs;
  }
  
  // 清除同步日志
  clearSyncLogs() {
    this.syncLogs = [];
    localStorage.removeItem('coreSync_logs');
    console.log('同步日志已清除');
  }
  
  // 手动触发特定数据类型的同步
  async manualSync(dataType) {
    if (!this.syncConfig.priorities[dataType]) {
      throw new Error(`未知的数据类型: ${dataType}`);
    }
    
    return await this.syncData(dataType);
  }
  
  // 批量同步多个数据类型
  async batchSync(dataTypes) {
    const results = {};
    
    for (const dataType of dataTypes) {
      results[dataType] = await this.syncData(dataType);
    }
    
    return results;
  }
}

const coreSyncService = new CoreSyncService();
export default coreSyncService;