// 数据验证服务
import { scenicApi, orderApi, hotelApi, routeApi, commentApi } from './api';
import { storage } from '../utils';

class ValidationService {
  constructor() {
    this.validationQueue = [];
    this.isValidating = false;
  }

  // 添加验证任务
  addValidationTask(task) {
    this.validationQueue.push(task);
    if (!this.isValidating) {
      this.processValidationQueue();
    }
  }

  // 处理验证队列
  async processValidationQueue() {
    if (this.validationQueue.length === 0) {
      this.isValidating = false;
      return;
    }

    this.isValidating = true;
    const task = this.validationQueue.shift();

    try {
      await task.validate();
      this.processValidationQueue();
    } catch (error) {
      console.error('验证任务执行失败:', error);
      this.processValidationQueue();
    }
  }

  // 验证所有数据
  async validateAllData() {
    try {
      // 验证景点数据
      await this.validateScenicData();
      // 验证订单数据
      await this.validateOrderData();
      // 验证酒店数据
      await this.validateHotelData();
      // 验证线路数据
      await this.validateRouteData();
      // 验证评论数据
      await this.validateCommentData();
      
      console.log('数据验证完成');
    } catch (error) {
      console.error('数据验证失败:', error);
    }
  }

  // 验证景点数据
  async validateScenicData() {
    try {
      const localScenicList = storage.get('scenicList', []);
      const response = await scenicApi.list({ page: 1, size: 100 });
      
      if (response.success) {
        const serverScenicList = response.data;
        this.compareData('景点数据', localScenicList, serverScenicList);
      }
    } catch (error) {
      console.error('验证景点数据失败:', error);
    }
  }

  // 验证订单数据
  async validateOrderData() {
    try {
      const localOrderList = storage.get('orderList', []);
      const response = await orderApi.list({ page: 1, size: 100 });
      
      if (response.success) {
        const serverOrderList = response.data;
        this.compareData('订单数据', localOrderList, serverOrderList);
      }
    } catch (error) {
      console.error('验证订单数据失败:', error);
    }
  }

  // 验证酒店数据
  async validateHotelData() {
    try {
      const localHotelList = storage.get('hotelList', []);
      const response = await hotelApi.list({ page: 1, size: 100 });
      
      if (response.success) {
        const serverHotelList = response.data;
        this.compareData('酒店数据', localHotelList, serverHotelList);
      }
    } catch (error) {
      console.error('验证酒店数据失败:', error);
    }
  }

  // 验证线路数据
  async validateRouteData() {
    try {
      const localRouteList = storage.get('routeList', []);
      const response = await routeApi.list({ page: 1, size: 100 });
      
      if (response.success) {
        const serverRouteList = response.data;
        this.compareData('线路数据', localRouteList, serverRouteList);
      }
    } catch (error) {
      console.error('验证线路数据失败:', error);
    }
  }

  // 验证评论数据
  async validateCommentData() {
    try {
      const localCommentList = storage.get('commentList', []);
      const response = await commentApi.list({ page: 1, size: 100 });
      
      if (response.success) {
        const serverCommentList = response.data;
        this.compareData('评论数据', localCommentList, serverCommentList);
      }
    } catch (error) {
      console.error('验证评论数据失败:', error);
    }
  }

  // 比较数据
  compareData(dataType, localData, serverData) {
    const localIds = localData.map(item => item.id);
    const serverIds = serverData.map(item => item.id);
    
    // 检查本地有但服务器没有的数据
    const localOnlyIds = localIds.filter(id => !serverIds.includes(id));
    if (localOnlyIds.length > 0) {
      console.warn(`${dataType}: 本地有但服务器没有的数据 ID:`, localOnlyIds);
    }
    
    // 检查服务器有但本地没有的数据
    const serverOnlyIds = serverIds.filter(id => !localIds.includes(id));
    if (serverOnlyIds.length > 0) {
      console.warn(`${dataType}: 服务器有但本地没有的数据 ID:`, serverOnlyIds);
    }
    
    // 检查数据不一致的情况
    const inconsistentData = [];
    localData.forEach(localItem => {
      const serverItem = serverData.find(item => item.id === localItem.id);
      if (serverItem) {
        // 比较关键字段
        if (JSON.stringify(localItem) !== JSON.stringify(serverItem)) {
          inconsistentData.push(localItem.id);
        }
      }
    });
    
    if (inconsistentData.length > 0) {
      console.warn(`${dataType}: 数据不一致的 ID:`, inconsistentData);
    }
    
    console.log(`${dataType}: 本地 ${localData.length} 条, 服务器 ${serverData.length} 条`);
  }

  // 验证单个数据项
  async validateDataItem(dataType, id) {
    try {
      let localItem = null;
      let serverItem = null;
      
      switch (dataType) {
        case 'scenic':
          localItem = storage.get('scenicList', []).find(item => item.id === id);
          serverItem = (await scenicApi.get(id)).data;
          break;
        case 'order':
          localItem = storage.get('orderList', []).find(item => item.id === id);
          serverItem = (await orderApi.get(id)).data;
          break;
        case 'hotel':
          localItem = storage.get('hotelList', []).find(item => item.id === id);
          serverItem = (await hotelApi.get(id)).data;
          break;
        case 'route':
          localItem = storage.get('routeList', []).find(item => item.id === id);
          serverItem = (await routeApi.get(id)).data;
          break;
        case 'comment':
          localItem = storage.get('commentList', []).find(item => item.id === id);
          serverItem = (await commentApi.get(id)).data;
          break;
      }
      
      if (localItem && serverItem) {
        if (JSON.stringify(localItem) !== JSON.stringify(serverItem)) {
          console.warn(`${dataType}数据不一致:`, {
            local: localItem,
            server: serverItem
          });
          return false;
        } else {
          console.log(`${dataType}数据一致:`, id);
          return true;
        }
      } else {
        console.warn(`${dataType}数据缺失:`, id);
        return false;
      }
    } catch (error) {
      console.error(`验证${dataType}数据失败:`, error);
      return false;
    }
  }
}

// 导出单例
export const validationService = new ValidationService();
export default validationService;