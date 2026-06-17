// 同步服务
// 用于执行数据同步操作，包含前置验证流程

import apiConfigService from './apiConfig.js';
import testConfigService from './testConfigService.js';

// 同步服务
const syncService = {
  // 前置验证流程
  async validateSyncConfig() {
    try {
      console.log('开始执行同步前置验证流程...');
      
      // 1. 获取最新配置信息
      const configSummary = await testConfigService.getConfigSummary();
      console.log('获取配置摘要:', configSummary);
      
      // 2. 验证配置有效性
      if (!configSummary.backend || !configSummary.admin) {
        throw new Error('配置信息不完整');
      }
      
      // 3. 验证后端服务状态
      if (!configSummary.backend.health) {
        throw new Error('后端服务不可用');
      }
      
      // 4. 验证API基础路径
      if (!configSummary.backend.apiBaseUrl) {
        throw new Error('API基础路径未配置');
      }
      
      // 5. 检查服务端口
      const backendPort = configSummary.backend.port;
      if (!backendPort || backendPort <= 0 || backendPort > 65535) {
        throw new Error('无效的后端服务端口');
      }
      
      console.log('同步前置验证通过:', {
        backendPort: backendPort,
        apiBaseUrl: configSummary.backend.apiBaseUrl,
        adminPort: configSummary.admin.port
      });
      
      return {
        success: true,
        config: {
          backend: configSummary.backend,
          admin: configSummary.admin
        }
      };
    } catch (error) {
      console.error('同步前置验证失败:', error);
      return {
        success: false,
        error: error.message
      };
    }
  },
  
  // 同步用户数据
  async syncUserData() {
    try {
      // 执行前置验证
      const validation = await this.validateSyncConfig();
      if (!validation.success) {
        return {
          success: false,
          message: `前置验证失败: ${validation.error}`
        };
      }
      
      const apiBaseUrl = validation.config.backend.apiBaseUrl;
      
      console.log('开始同步用户数据...');
      
      // 获取用户信息
      const accessToken = localStorage.getItem('accessToken');
      if (!accessToken) {
        return {
          success: false,
          message: '未登录，无法同步用户数据'
        };
      }
      
      // 调用后端API获取用户信息
      const response = await fetch(`${apiBaseUrl}/user/info`, {
        headers: {
          'Authorization': `Bearer ${accessToken}`
        }
      });
      
      if (!response.ok) {
        throw new Error(`API请求失败: ${response.status}`);
      }
      
      const userData = await response.json();
      console.log('获取用户数据成功:', userData);
      
      // 保存用户数据到本地
      if (userData.id && userData.username) {
        localStorage.setItem('user', JSON.stringify(userData));
        return {
          success: true,
          message: '用户数据同步成功',
          data: userData
        };
      } else {
        throw new Error('无效的用户数据');
      }
    } catch (error) {
      console.error('同步用户数据失败:', error);
      return {
        success: false,
        message: `同步用户数据失败: ${error.message}`
      };
    }
  },
  
  // 同步景点数据
  async syncScenicSpotData() {
    try {
      // 执行前置验证
      const validation = await this.validateSyncConfig();
      if (!validation.success) {
        return {
          success: false,
          message: `前置验证失败: ${validation.error}`
        };
      }
      
      // 检查登录状态
      const accessToken = localStorage.getItem('accessToken');
      if (!accessToken) {
        return {
          success: false,
          message: '未登录，无法同步景点数据'
        };
      }
      
      const apiBaseUrl = validation.config.backend.apiBaseUrl;
      
      console.log('开始同步景点数据...');
      
      // 调用后端API获取景点数据
      const response = await fetch(`${apiBaseUrl}/scenic-spot/list`, {
        headers: {
          'Authorization': `Bearer ${accessToken}`
        }
      });
      
      if (!response.ok) {
        throw new Error(`API请求失败: ${response.status}`);
      }
      
      const scenicSpotData = await response.json();
      console.log('获取景点数据成功:', scenicSpotData);
      
      // 保存景点数据到本地
      localStorage.setItem('scenicSpots', JSON.stringify(scenicSpotData));
      
      return {
        success: true,
        message: '景点数据同步成功',
        data: scenicSpotData
      };
    } catch (error) {
      console.error('同步景点数据失败:', error);
      return {
        success: false,
        message: `同步景点数据失败: ${error.message}`
      };
    }
  },
  
  // 同步旅游线路数据
  async syncRouteData() {
    try {
      // 执行前置验证
      const validation = await this.validateSyncConfig();
      if (!validation.success) {
        return {
          success: false,
          message: `前置验证失败: ${validation.error}`
        };
      }
      
      // 检查登录状态
      const accessToken = localStorage.getItem('accessToken');
      if (!accessToken) {
        return {
          success: false,
          message: '未登录，无法同步旅游线路数据'
        };
      }
      
      const apiBaseUrl = validation.config.backend.apiBaseUrl;
      
      console.log('开始同步旅游线路数据...');
      
      // 调用后端API获取旅游线路数据
      const response = await fetch(`${apiBaseUrl}/route/list`, {
        headers: {
          'Authorization': `Bearer ${accessToken}`
        }
      });
      
      if (!response.ok) {
        throw new Error(`API请求失败: ${response.status}`);
      }
      
      const routeData = await response.json();
      console.log('获取旅游线路数据成功:', routeData);
      
      // 保存旅游线路数据到本地
      localStorage.setItem('routes', JSON.stringify(routeData));
      
      return {
        success: true,
        message: '旅游线路数据同步成功',
        data: routeData
      };
    } catch (error) {
      console.error('同步旅游线路数据失败:', error);
      return {
        success: false,
        message: `同步旅游线路数据失败: ${error.message}`
      };
    }
  },
  
  // 同步酒店数据
  async syncHotelData() {
    try {
      // 执行前置验证
      const validation = await this.validateSyncConfig();
      if (!validation.success) {
        return {
          success: false,
          message: `前置验证失败: ${validation.error}`
        };
      }
      
      // 检查登录状态
      const accessToken = localStorage.getItem('accessToken');
      if (!accessToken) {
        return {
          success: false,
          message: '未登录，无法同步酒店数据'
        };
      }
      
      const apiBaseUrl = validation.config.backend.apiBaseUrl;
      
      console.log('开始同步酒店数据...');
      
      // 调用后端API获取酒店数据
      const response = await fetch(`${apiBaseUrl}/hotel/list`, {
        headers: {
          'Authorization': `Bearer ${accessToken}`
        }
      });
      
      if (!response.ok) {
        throw new Error(`API请求失败: ${response.status}`);
      }
      
      const hotelData = await response.json();
      console.log('获取酒店数据成功:', hotelData);
      
      // 保存酒店数据到本地
      localStorage.setItem('hotels', JSON.stringify(hotelData));
      
      return {
        success: true,
        message: '酒店数据同步成功',
        data: hotelData
      };
    } catch (error) {
      console.error('同步酒店数据失败:', error);
      return {
        success: false,
        message: `同步酒店数据失败: ${error.message}`
      };
    }
  },
  
  // 同步餐饮数据
  async syncFoodData() {
    try {
      // 执行前置验证
      const validation = await this.validateSyncConfig();
      if (!validation.success) {
        return {
          success: false,
          message: `前置验证失败: ${validation.error}`
        };
      }
      
      // 检查登录状态
      const accessToken = localStorage.getItem('accessToken');
      if (!accessToken) {
        return {
          success: false,
          message: '未登录，无法同步餐饮数据'
        };
      }
      
      const apiBaseUrl = validation.config.backend.apiBaseUrl;
      
      console.log('开始同步餐饮数据...');
      
      // 调用后端API获取餐饮数据
      const response = await fetch(`${apiBaseUrl}/food/list`, {
        headers: {
          'Authorization': `Bearer ${accessToken}`
        }
      });
      
      if (!response.ok) {
        throw new Error(`API请求失败: ${response.status}`);
      }
      
      const foodData = await response.json();
      console.log('获取餐饮数据成功:', foodData);
      
      // 保存餐饮数据到本地
      localStorage.setItem('foods', JSON.stringify(foodData));
      
      return {
        success: true,
        message: '餐饮数据同步成功',
        data: foodData
      };
    } catch (error) {
      console.error('同步餐饮数据失败:', error);
      return {
        success: false,
        message: `同步餐饮数据失败: ${error.message}`
      };
    }
  },
  
  // 同步所有数据
  async syncAllData() {
    try {
      // 执行前置验证
      const validation = await this.validateSyncConfig();
      if (!validation.success) {
        return {
          success: false,
          message: `前置验证失败: ${validation.error}`
        };
      }
      
      console.log('开始同步所有数据...');
      
      // 并行同步所有数据
      const syncResults = await Promise.all([
        this.syncUserData(),
        this.syncScenicSpotData(),
        this.syncRouteData(),
        this.syncHotelData(),
        this.syncFoodData()
      ]);
      
      // 统计同步结果
      const successCount = syncResults.filter(result => result.success).length;
      const totalCount = syncResults.length;
      
      console.log('所有数据同步完成:', {
        successCount,
        totalCount,
        results: syncResults
      });
      
      return {
        success: successCount === totalCount,
        message: `数据同步完成，成功 ${successCount}/${totalCount}`,
        results: syncResults
      };
    } catch (error) {
      console.error('同步所有数据失败:', error);
      return {
        success: false,
        message: `同步所有数据失败: ${error.message}`
      };
    }
  },
  
  // 检查同步状态
  getSyncStatus() {
    try {
      const syncStatus = {
        lastSyncTime: localStorage.getItem('lastSyncTime'),
        userData: localStorage.getItem('user') !== null,
        scenicSpotData: localStorage.getItem('scenicSpots') !== null,
        routeData: localStorage.getItem('routes') !== null,
        hotelData: localStorage.getItem('hotels') !== null,
        foodData: localStorage.getItem('foods') !== null
      };
      
      return {
        success: true,
        data: syncStatus
      };
    } catch (error) {
      console.error('获取同步状态失败:', error);
      return {
        success: false,
        message: `获取同步状态失败: ${error.message}`
      };
    }
  },
  
  // 清除同步数据
  clearSyncData() {
    try {
      localStorage.removeItem('user');
      localStorage.removeItem('scenicSpots');
      localStorage.removeItem('routes');
      localStorage.removeItem('hotels');
      localStorage.removeItem('foods');
      localStorage.removeItem('lastSyncTime');
      
      return {
        success: true,
        message: '同步数据已清除'
      };
    } catch (error) {
      console.error('清除同步数据失败:', error);
      return {
        success: false,
        message: `清除同步数据失败: ${error.message}`
      };
    }
  }
};

export default syncService;