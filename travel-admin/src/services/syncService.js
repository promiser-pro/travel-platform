/**
 * 数据同步服务
 * 负责处理前端与后端的数据同步，包括定时同步、手动同步、增量同步和批量同步
 * 提供错误处理、监控和性能优化功能
 */
import { authApi, scenicApi, orderApi, hotelApi, routeApi, commentApi, userApi, syncApi } from './api';
import { storage } from '../utils';
import { errorHandlingService } from './errorHandlingService';
import { monitoringService } from './monitoringService';

class SyncService {
  constructor() {
    this.syncQueue = [];
    this.isSyncing = false;
    this.syncInterval = null;
    this.lastSyncTime = {};
    this.syncStatus = {
      isSyncing: false,
      lastSync: null,
      success: false,
      error: null
    };
    this.maxRetries = 3;
    this.retryDelay = 2000; // 2秒
    this.dataChangeListeners = {};
    this.pendingChanges = new Map();
    this.changeDetectionInterval = null;
    this.webSocket = null;
    this.webSocketReconnectInterval = null;
  }

  // 初始化同步服务
  init() {
    // 启动定时同步
    this.startAutoSync();
    // 启动数据变更检测
    this.startChangeDetection();
    // 初始化WebSocket连接
    this.initWebSocket();
    // 监听页面可见性变化，页面重新可见时同步数据
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) {
        this.syncData();
        this.initWebSocket(); // 页面重新可见时重新连接WebSocket
      }
    });
    // 监听网络状态变化
    window.addEventListener('online', () => {
      this.syncData();
      this.initWebSocket(); // 网络恢复时重新连接WebSocket
    });
  }

  // 启动自动同步
  startAutoSync() {
    // 每30秒同步一次数据
    this.syncInterval = setInterval(() => {
      this.syncData();
    }, 30000);
  }

  // 停止自动同步
  stopAutoSync() {
    if (this.syncInterval) {
      clearInterval(this.syncInterval);
      this.syncInterval = null;
    }
  }

  // 启动数据变更检测
  startChangeDetection() {
    // 每5秒检测一次数据变更
    this.changeDetectionInterval = setInterval(() => {
      this.detectChanges();
      this.processPendingChanges();
    }, 5000);
  }

  // 停止数据变更检测
  stopChangeDetection() {
    if (this.changeDetectionInterval) {
      clearInterval(this.changeDetectionInterval);
      this.changeDetectionInterval = null;
    }
  }

  // 检测数据变更
  detectChanges() {
    // 这里可以实现数据变更检测逻辑
    // 例如，比较本地存储的数据与内存中的数据
    console.log('检测数据变更');
  }

  // 注册数据变更监听器
  registerDataChangeListener(dataType, callback) {
    if (!this.dataChangeListeners[dataType]) {
      this.dataChangeListeners[dataType] = [];
    }
    this.dataChangeListeners[dataType].push(callback);
  }

  // 取消注册数据变更监听器
  unregisterDataChangeListener(dataType, callback) {
    if (this.dataChangeListeners[dataType]) {
      this.dataChangeListeners[dataType] = this.dataChangeListeners[dataType].filter(cb => cb !== callback);
    }
  }

  // 通知数据变更
  notifyDataChange(dataType, data) {
    if (this.dataChangeListeners[dataType]) {
      this.dataChangeListeners[dataType].forEach(callback => {
        try {
          callback(data);
        } catch (error) {
          console.error('数据变更监听器执行失败:', error);
        }
      });
    }
  }

  // 添加待同步的变更
  addPendingChange(dataType, data) {
    const key = `${dataType}:${data.id || Date.now()}`;
    this.pendingChanges.set(key, {
      dataType,
      data,
      timestamp: Date.now()
    });
  }

  // 处理待同步的变更
  async processPendingChanges() {
    if (this.pendingChanges.size === 0) {
      return;
    }

    console.log(`处理 ${this.pendingChanges.size} 个待同步变更`);

    for (const [key, change] of this.pendingChanges.entries()) {
      try {
        await this.batchSync(change.dataType, change.data);
        this.pendingChanges.delete(key);
        console.log(`${change.dataType} 数据同步成功`);
      } catch (error) {
        console.error(`${change.dataType} 数据同步失败:`, error);
        errorHandlingService.handleError(error, { context: 'processPendingChanges' });
        // 保留失败的变更，等待下次重试
      }
    }
  }

  // 初始化WebSocket连接
  initWebSocket() {
    if (this.webSocket && this.webSocket.readyState === WebSocket.OPEN) {
      return;
    }

    this.connectWebSocket();
  }

  // 连接WebSocket
  connectWebSocket() {
    try {
      // 使用后端服务的实际地址
      const API_BASE_URL = 'http://localhost:61353'; // 后端服务端口
      const wsUrl = API_BASE_URL.replace('http', 'ws') + '/ws/sync';
      console.log('尝试连接WebSocket:', wsUrl);
      this.webSocket = new WebSocket(wsUrl);

      this.webSocket.onopen = () => {
        console.log('WebSocket连接已建立');
        // 清除重连定时器
        if (this.webSocketReconnectInterval) {
          clearInterval(this.webSocketReconnectInterval);
          this.webSocketReconnectInterval = null;
        }
        // 连接成功后发送初始化消息
        this.webSocket.send(JSON.stringify({ type: 'init', timestamp: Date.now() }));
      };

      this.webSocket.onmessage = (event) => {
        this.handleWebSocketMessage(event.data);
      };

      this.webSocket.onerror = (error) => {
        console.error('WebSocket错误:', error);
        this.handleWebSocketError(error);
      };

      this.webSocket.onclose = (event) => {
        console.log('WebSocket连接已关闭:', event.code, event.reason);
        this.handleWebSocketClose();
      };
    } catch (error) {
      console.error('WebSocket连接失败:', error);
      this.reconnectWebSocket();
    }
  }

  // 处理WebSocket消息
  handleWebSocketMessage(message) {
    try {
      const data = JSON.parse(message);
      console.log('收到WebSocket消息:', data);

      // 根据消息类型处理数据变更
      if (data.type) {
        // 通知数据变更监听器
        this.notifyDataChange(data.type, data);

        // 根据数据类型同步相应的数据
        switch (data.type) {
          case 'user':
            this.syncUserInfo().then(() => {
              console.log('用户数据已实时更新');
            });
            break;
          case 'order':
            this.syncOrderData().then(() => {
              console.log('订单数据已实时更新');
            });
            break;
          case 'scenic':
            this.syncScenicData().then(() => {
              console.log('景点数据已实时更新');
            });
            break;
          case 'hotel':
            this.syncHotelData().then(() => {
              console.log('酒店数据已实时更新');
            });
            break;
          case 'food':
            this.syncFoodData().then(() => {
              console.log('餐饮数据已实时更新');
            });
            break;
          case 'route':
            this.syncRouteData().then(() => {
              console.log('线路数据已实时更新');
            });
            break;
          case 'review':
            this.syncCommentData().then(() => {
              console.log('评论数据已实时更新');
            });
            break;
          default:
            console.warn(`未知的数据类型: ${data.type}`);
        }
      }
    } catch (error) {
      console.error('处理WebSocket消息失败:', error);
    }
  }

  // 处理WebSocket错误
  handleWebSocketError(error) {
    console.error('WebSocket错误:', error);
    this.reconnectWebSocket();
  }

  // 处理WebSocket关闭
  handleWebSocketClose() {
    console.log('WebSocket连接已关闭，准备重连');
    this.reconnectWebSocket();
  }

  // 重连WebSocket
  reconnectWebSocket() {
    if (!this.webSocketReconnectInterval) {
      this.webSocketReconnectInterval = setInterval(() => {
        console.log('尝试重新连接WebSocket');
        this.connectWebSocket();
      }, 5000); // 每5秒尝试重连
    }
  }

  // 关闭WebSocket
  closeWebSocket() {
    if (this.webSocket) {
      this.webSocket.close();
      this.webSocket = null;
    }
    if (this.webSocketReconnectInterval) {
      clearInterval(this.webSocketReconnectInterval);
      this.webSocketReconnectInterval = null;
    }
  }

  // 添加同步任务
  addSyncTask(task) {
    this.syncQueue.push({
      ...task,
      retryCount: 0,
      createdAt: Date.now()
    });
    if (!this.isSyncing) {
      this.processSyncQueue();
    }
  }

  // 处理同步队列
  async processSyncQueue() {
    if (this.syncQueue.length === 0) {
      this.isSyncing = false;
      this.syncStatus.isSyncing = false;
      return;
    }

    this.isSyncing = true;
    this.syncStatus.isSyncing = true;
    const task = this.syncQueue.shift();

    try {
      await this.executeTaskWithRetry(task);
      this.syncStatus.success = true;
      this.syncStatus.error = null;
    } catch (error) {
      console.error('同步任务执行失败:', error);
      this.syncStatus.success = false;
      this.syncStatus.error = error.message;
    } finally {
      this.syncStatus.lastSync = new Date();
      this.processSyncQueue();
    }
  }

  // 带重试机制的任务执行
  async executeTaskWithRetry(task) {
    let attempts = 0;
    while (attempts < this.maxRetries) {
      try {
        return await task.execute();
      } catch (error) {
        attempts++;
        if (attempts >= this.maxRetries) {
          throw error;
        }
        // 指数退避策略
        const delay = this.retryDelay * Math.pow(2, attempts - 1);
        await this.delay(delay);
      }
    }
  }

  // 延迟函数
  delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  /**
   * 同步所有数据
   * 并行同步不同类型的数据，提高效率
   * 使用Promise.allSettled确保即使某个同步失败也不会影响其他同步
   */
  async syncData() {
    console.log('开始执行同步数据');
    const startTime = Date.now();
    try {
      this.syncStatus.isSyncing = true;
      this.syncStatus.error = null;
      
      console.log('开始同步不同类型的数据');
      // 并行同步不同类型的数据，提高效率
      const syncPromises = [
        this.syncUserInfo(),
        this.syncScenicData(),
        this.syncOrderData(),
        this.syncHotelData(),
        this.syncFoodData(),
        this.syncRouteData(),
        this.syncCommentData()
      ];
      
      // 使用Promise.allSettled确保所有同步任务都完成，即使某些任务失败
      console.log('等待同步任务完成');
      const results = await Promise.allSettled(syncPromises);
      
      // 检查是否有失败的同步任务
      console.log('检查同步任务结果');
      const failedResults = results.filter(result => result.status === 'rejected');
      if (failedResults.length > 0) {
        // 记录失败的同步任务
        failedResults.forEach(result => {
          console.error('同步任务失败:', result.reason);
          errorHandlingService.handleError(result.reason, { context: 'syncData' });
        });
        this.syncStatus.success = false;
        this.syncStatus.error = `有 ${failedResults.length} 个同步任务失败`;
      } else {
        this.syncStatus.success = true;
        console.log('数据同步完成');
      }
      // 无论同步是否成功，都更新最后同步时间
      this.syncStatus.lastSync = new Date();
    } catch (error) {
      console.error('数据同步失败:', error);
      // 使用异常处理服务处理错误
      errorHandlingService.handleError(error, { context: 'syncData' });
      this.syncStatus.success = false;
      this.syncStatus.error = error.message;
    } finally {
      this.syncStatus.isSyncing = false;
      // 记录同步时间
      const duration = Date.now() - startTime;
      monitoringService.recordSyncTime(duration);
      console.log(`同步完成，耗时 ${duration}ms`);
    }
  }

  /**
   * 同步用户信息
   * 从后端获取用户个人资料并更新本地存储
   */
  async syncUserInfo() {
    try {
      const response = await authApi.getProfile();
      if (response.success) {
        storage.set('userInfo', response.data);
        // 存储用户ID到本地存储，用于订单同步
        if (response.data.id) {
          localStorage.setItem('userId', response.data.id);
        }
        this.lastSyncTime.userInfo = Date.now();
      }
    } catch (error) {
      console.error('同步用户信息失败:', error);
      throw error;
    }
  }

  /**
   * 同步景点数据（支持增量同步）
   * @returns {Promise<void>}
   */
  async syncScenicData() {
    try {
      const lastSync = this.lastSyncTime.scenicData || 0;
      const response = await syncApi.getScenicData(lastSync);
      if (response.success) {
        if (lastSync > 0 && response.data && response.data.length > 0) {
          // 增量同步，更新本地数据
          const localData = storage.get('scenicList', []);
          const updatedData = this.mergeData(localData, response.data, 'scenic');
          storage.set('scenicList', updatedData);
        } else {
          // 全量同步
          storage.set('scenicList', response.data || []);
        }
        this.lastSyncTime.scenicData = Date.now();
      }
    } catch (error) {
      console.error('同步景点数据失败:', error);
      throw error;
    }
  }

  /**
   * 同步订单数据（支持增量同步）
   * @returns {Promise<void>}
   */
  async syncOrderData() {
    try {
      const lastSync = this.lastSyncTime.orderData || 0;
      const response = await syncApi.getOrderData(lastSync);
      if (response.success) {
        if (lastSync > 0 && response.data && response.data.length > 0) {
          // 增量同步，更新本地数据
          const localData = storage.get('orderList', []);
          const updatedData = this.mergeData(localData, response.data, 'order');
          storage.set('orderList', updatedData);
        } else {
          // 全量同步
          storage.set('orderList', response.data || []);
        }
        this.lastSyncTime.orderData = Date.now();
      }
    } catch (error) {
      console.error('同步订单数据失败:', error);
      throw error;
    }
  }

  /**
   * 同步酒店数据
   * @returns {Promise<void>}
   */
  async syncHotelData() {
    try {
      const response = await hotelApi.list({ page: 1, size: 100 });
      if (response.success) {
        storage.set('hotelList', response.data);
        this.lastSyncTime.hotelData = Date.now();
      }
    } catch (error) {
      console.error('同步酒店数据失败:', error);
      throw error;
    }
  }

  /**
   * 同步餐饮数据
   * @returns {Promise<void>}
   */
  async syncFoodData() {
    try {
      const response = await syncApi.getFoodData();
      if (response.success) {
        storage.set('foodList', response.data);
        this.lastSyncTime.foodData = Date.now();
      }
    } catch (error) {
      console.error('同步餐饮数据失败:', error);
      throw error;
    }
  }

  /**
   * 同步线路数据
   * @returns {Promise<void>}
   */
  async syncRouteData() {
    try {
      const response = await routeApi.list({ page: 1, size: 100 });
      if (response.success) {
        storage.set('routeList', response.data);
        this.lastSyncTime.routeData = Date.now();
      }
    } catch (error) {
      console.error('同步线路数据失败:', error);
      throw error;
    }
  }

  /**
   * 同步评论数据
   * @returns {Promise<void>}
   */
  async syncCommentData() {
    try {
      const response = await commentApi.list({ page: 1, size: 100 });
      if (response.success) {
        storage.set('commentList', response.data);
        this.lastSyncTime.commentData = Date.now();
      }
    } catch (error) {
      console.error('同步评论数据失败:', error);
      throw error;
    }
  }

  /**
   * 合并数据（用于增量同步）
   * @param {Array} localData 本地数据
   * @param {Array} newData 新数据
   * @param {string} dataType 数据类型
   * @returns {Array} 合并后的数据
   */
  mergeData(localData, newData, dataType = 'unknown') {
    const dataMap = new Map();
    
    // 检查localData是否为数组
    if (Array.isArray(localData)) {
      // 将本地数据放入Map，使用id作为键
      localData.forEach(item => {
        if (item && item.id) {
          dataMap.set(item.id, item);
        }
      });
    }
    
    // 检查newData是否为数组
    if (Array.isArray(newData)) {
      // 更新或添加新数据
      newData.forEach(item => {
        if (item && item.id) {
          // 检测数据冲突
          const existingItem = dataMap.get(item.id);
          if (existingItem) {
            // 解决数据冲突
            const resolvedItem = this.resolveDataConflict(existingItem, item, dataType);
            dataMap.set(item.id, resolvedItem);
          } else {
            dataMap.set(item.id, item);
          }
        }
      });
    }
    
    // 将Map转换为数组并返回
    return Array.from(dataMap.values());
  }

  /**
   * 解决数据冲突
   * @param {Object} localItem 本地数据
   * @param {Object} serverItem 服务器数据
   * @param {string} dataType 数据类型
   * @returns {Object} 解决冲突后的数据
   */
  resolveDataConflict(localItem, serverItem, dataType = 'unknown') {
    // 记录数据冲突
    this.recordDataConflict(localItem, serverItem, dataType);

    // 比较最后修改时间
    const localLastModified = localItem.lastModified || localItem.updatedAt || 0;
    const serverLastModified = serverItem.lastModified || serverItem.updatedAt || 0;

    if (localLastModified > serverLastModified) {
      // 本地数据较新，使用本地数据
      console.log(`数据冲突解决: 使用本地数据 (ID: ${localItem.id}, 类型: ${dataType})`);
      // 但是需要将服务器数据的某些字段合并过来，比如服务器生成的ID、创建时间等
      return {
        ...localItem,
        id: serverItem.id, // 确保使用服务器生成的ID
        createdAt: serverItem.createdAt, // 确保使用服务器生成的创建时间
        lastModified: Date.now() // 更新最后修改时间
      };
    } else {
      // 服务器数据较新，使用服务器数据
      console.log(`数据冲突解决: 使用服务器数据 (ID: ${localItem.id}, 类型: ${dataType})`);
      return {
        ...serverItem,
        lastModified: Date.now() // 更新最后修改时间
      };
    }
  }

  /**
   * 检测数据冲突
   * @param {Object} localItem 本地数据
   * @param {Object} serverItem 服务器数据
   * @returns {boolean} 是否存在冲突
   */
  detectDataConflict(localItem, serverItem) {
    if (!localItem || !serverItem) {
      return false;
    }

    // 比较最后修改时间
    const localLastModified = localItem.lastModified || localItem.updatedAt || 0;
    const serverLastModified = serverItem.lastModified || serverItem.updatedAt || 0;

    // 如果最后修改时间不同，可能存在冲突
    if (localLastModified !== serverLastModified) {
      return true;
    }

    // 比较其他重要字段
    const importantFields = ['name', 'description', 'price', 'status', 'rating'];
    for (const field of importantFields) {
      if (localItem[field] !== serverItem[field]) {
        return true;
      }
    }

    return false;
  }

  /**
   * 记录数据冲突
   * @param {Object} localItem 本地数据
   * @param {Object} serverItem 服务器数据
   * @param {string} dataType 数据类型
   */
  recordDataConflict(localItem, serverItem, dataType) {
    const conflictRecord = {
      dataType,
      localItem,
      serverItem,
      timestamp: Date.now(),
      resolved: false
    };

    console.warn('数据冲突记录:', conflictRecord);

    // 可以将冲突记录保存到本地存储或发送到服务器
    try {
      const conflicts = JSON.parse(localStorage.getItem('syncConflicts') || '[]');
      conflicts.push(conflictRecord);
      // 只保留最近100条冲突记录
      if (conflicts.length > 100) {
        conflicts.splice(0, conflicts.length - 100);
      }
      localStorage.setItem('syncConflicts', JSON.stringify(conflicts));
    } catch (error) {
      console.error('保存冲突记录失败:', error);
    }
  }

  /**
   * 批量同步数据
   * @param {string} dataType 数据类型
   * @param {Object} data 要同步的数据
   * @returns {Promise<Object>} 同步结果
   */
  async batchSync(dataType, data) {
    try {
      const response = await syncApi.batchSync(dataType, data);
      if (response.success) {
        console.log(`${dataType}数据批量同步成功`);
        // 触发相应数据的同步，确保本地数据与后端一致
        switch (dataType) {
          case 'scenic':
            await this.syncScenicData();
            break;
          case 'order':
            await this.syncOrderData();
            break;
          case 'hotel':
            await this.syncHotelData();
            break;
          case 'food':
            await this.syncFoodData();
            break;
          case 'route':
            await this.syncRouteData();
            break;
          case 'comment':
            await this.syncCommentData();
            break;
          default:
            console.warn(`未知的数据类型: ${dataType}`);
        }
        return response;
      }
    } catch (error) {
      console.error('批量同步失败:', error);
      errorHandlingService.handleError(error, { context: 'batchSync', dataType });
      throw error;
    }
  }

  /**
   * 验证数据一致性
   * 检查本地存储的数据与后端数据是否一致
   * @returns {Promise<Object|null>} 数据一致性检查结果
   */
  async validateDataConsistency() {
    try {
      // 检查本地存储的数据
      const localScenicList = storage.get('scenicList', []);
      const localOrderList = storage.get('orderList', []);
      const localHotelList = storage.get('hotelList', []);
      const localFoodList = storage.get('foodList', []);
      const localRouteList = storage.get('routeList', []);
      const localCommentList = storage.get('commentList', []);

      console.log('数据一致性检查:');
      console.log(`景点数据: ${localScenicList.length} 条`);
      console.log(`订单数据: ${localOrderList.length} 条`);
      console.log(`酒店数据: ${localHotelList.length} 条`);
      console.log(`餐饮数据: ${localFoodList.length} 条`);
      console.log(`线路数据: ${localRouteList.length} 条`);
      console.log(`评论数据: ${localCommentList.length} 条`);

      // 与后端数据比对
      const syncStatus = await syncApi.getSyncStatus();
      if (syncStatus.success) {
        console.log('后端同步状态:', syncStatus.data);
      }

      // 构建一致性检查结果
      return {
        local: {
          scenic: localScenicList.length,
          order: localOrderList.length,
          hotel: localHotelList.length,
          food: localFoodList.length,
          route: localRouteList.length,
          comment: localCommentList.length
        },
        timestamp: Date.now(),
        backendStatus: syncStatus.success ? syncStatus.data : null
      };
    } catch (error) {
      console.error('数据一致性检查失败:', error);
      errorHandlingService.handleError(error, { context: 'validateDataConsistency' });
      return null;
    }
  }

  /**
   * 强制同步数据
   * 清除上次同步时间，强制全量同步所有数据
   * @returns {Promise<void>}
   */
  forceSync() {
    // 清除上次同步时间，强制全量同步
    this.lastSyncTime = {};
    return this.syncData();
  }

  /**
   * 获取同步状态
   * @returns {Object} 同步状态信息
   */
  getSyncStatus() {
    return {
      ...this.syncStatus,
      lastSyncTime: this.lastSyncTime,
      queueLength: this.syncQueue.length
    };
  }

  /**
   * 停止所有同步操作
   * 清理定时器和队列
   */
  stopAllSync() {
    this.stopAutoSync();
    this.stopChangeDetection();
    this.closeWebSocket();
    this.syncQueue = [];
    this.pendingChanges.clear();
    this.isSyncing = false;
    this.syncStatus.isSyncing = false;
    console.log('所有同步操作已停止');
  }

  /**
   * 重启同步服务
   * 停止并重新启动同步服务
   */
  restartSync() {
    this.stopAllSync();
    this.init();
    console.log('同步服务已重启');
  }
}

// 导出单例
export const syncService = new SyncService();
export default syncService;