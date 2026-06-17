import apiService from './api.js';
import scenicSpotService from './scenicSpotService.js';

// 数据一致性校验服务
const dataConsistencyService = {
  // 存储最后一次校验结果
  lastCheckResult: null,
  
  // 校验间隔（毫秒）
  checkInterval: 300000, // 5分钟
  
  // 检查推荐数据一致性
  async checkRecommendedDataConsistency() {
    try {
      console.log('开始检查推荐数据一致性...');
      
      // 获取后端推荐数据
      const backendResponse = await apiService.get('/scenic-spot/recommended', { limit: 10 });
      let backendData = [];
      
      if (backendResponse.success && backendResponse.data) {
        backendData = backendResponse.data;
      } else if (Array.isArray(backendResponse)) {
        backendData = backendResponse;
      } else if (backendResponse.spots) {
        backendData = backendResponse.spots.map(item => item.spot);
      }
      
      // 获取前端当前使用的推荐数据
      const frontendData = await scenicSpotService.getPopularScenicSpots(10);
      
      // 比较数据一致性
      const consistencyResult = this.compareData(backendData, frontendData);
      
      // 记录检查结果
      this.lastCheckResult = {
        timestamp: new Date().toISOString(),
        consistent: consistencyResult.consistent,
        differences: consistencyResult.differences,
        backendCount: backendData.length,
        frontendCount: frontendData.length
      };
      
      console.log('推荐数据一致性检查结果:', this.lastCheckResult);
      
      // 如果数据不一致，发出告警
      if (!consistencyResult.consistent) {
        this.notifyDataInconsistency(consistencyResult);
      }
      
      return this.lastCheckResult;
    } catch (error) {
      console.error('检查推荐数据一致性失败:', error);
      return {
        timestamp: new Date().toISOString(),
        consistent: false,
        error: error.message,
        backendCount: 0,
        frontendCount: 0
      };
    }
  },
  
  // 比较前后端数据
  compareData(backendData, frontendData) {
    const differences = [];
    const backendIds = new Set(backendData.map(item => item.id));
    const frontendIds = new Set(frontendData.map(item => item.id));
    
    // 检查后端有但前端没有的数据
    backendData.forEach(backendItem => {
      const frontendItem = frontendData.find(item => item.id === backendItem.id);
      if (!frontendItem) {
        differences.push({
          type: 'missing_in_frontend',
          id: backendItem.id,
          name: backendItem.name,
          reason: '后端存在但前端不存在'
        });
      } else {
        // 检查数据字段一致性
        const fieldDifferences = this.compareFields(backendItem, frontendItem);
        if (fieldDifferences.length > 0) {
          differences.push(...fieldDifferences);
        }
      }
    });
    
    // 检查前端有但后端没有的数据
    frontendData.forEach(frontendItem => {
      if (!backendIds.has(frontendItem.id)) {
        differences.push({
          type: 'extra_in_frontend',
          id: frontendItem.id,
          name: frontendItem.name,
          reason: '前端存在但后端不存在'
        });
      }
    });
    
    return {
      consistent: differences.length === 0,
      differences
    };
  },
  
  // 比较字段差异
  compareFields(backendItem, frontendItem) {
    const differences = [];
    const fieldsToCompare = ['name', 'price', 'rating', 'viewCount', 'stock'];
    
    fieldsToCompare.forEach(field => {
      if (backendItem[field] !== frontendItem[field]) {
        differences.push({
          type: 'field_mismatch',
          id: backendItem.id,
          field: field,
          backendValue: backendItem[field],
          frontendValue: frontendItem[field],
          reason: `字段${field}值不匹配`
        });
      }
    });
    
    return differences;
  },
  
  // 发出数据不一致告警
  notifyDataInconsistency(consistencyResult) {
    console.warn('⚠️  推荐数据不一致告警:', consistencyResult.differences);
    
    // 可以在这里添加更复杂的告警机制，比如：
    // 1. 发送通知到管理后台
    // 2. 记录到日志系统
    // 3. 触发自动修复流程
    
    // 模拟告警通知
    if (typeof window !== 'undefined' && window.alert) {
      // 仅在开发环境显示告警
      if (process.env.NODE_ENV === 'development') {
        const message = `推荐数据不一致：发现 ${consistencyResult.differences.length} 处差异\n请检查推荐系统配置`;
        console.warn(message);
      }
    }
  },
  
  // 启动定期检查
  startPeriodicCheck() {
    console.log('启动推荐数据一致性定期检查，间隔:', this.checkInterval, 'ms');
    
    // 立即执行一次检查
    this.checkRecommendedDataConsistency();
    
    // 设置定期检查
    setInterval(() => {
      this.checkRecommendedDataConsistency();
    }, this.checkInterval);
  },
  
  // 手动触发数据同步
  async syncRecommendedData() {
    try {
      console.log('开始同步推荐数据...');
      
      // 获取后端最新数据
      const backendResponse = await apiService.get('/scenic-spot/recommended', { limit: 10 });
      let backendData = [];
      
      if (backendResponse.success && backendResponse.data) {
        backendData = backendResponse.data;
      } else if (Array.isArray(backendResponse)) {
        backendData = backendResponse;
      } else if (backendResponse.spots) {
        backendData = backendResponse.spots.map(item => item.spot);
      }
      
      if (backendData.length > 0) {
        // 缓存后端数据
        scenicSpotService.cacheRecommendedSpots(backendData);
        console.log('推荐数据同步成功:', backendData.length, '个景点');
        return { success: true, data: backendData };
      } else {
        console.warn('同步失败：后端无推荐数据');
        return { success: false, error: '后端无推荐数据' };
      }
    } catch (error) {
      console.error('同步推荐数据失败:', error);
      return { success: false, error: error.message };
    }
  },
  
  // 获取最后一次检查结果
  getLastCheckResult() {
    return this.lastCheckResult;
  }
};

export default dataConsistencyService;