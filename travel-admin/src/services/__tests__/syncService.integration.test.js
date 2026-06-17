/**
 * 同步服务集成测试
 * 测试同步服务与其他模块的协作
 */
import { syncService } from '../syncService';
import { storage } from '../../utils';

// 模拟storage
jest.mock('../../utils', () => ({
  storage: {
    get: jest.fn(),
    set: jest.fn()
  }
}));

// 模拟API
jest.mock('../api', () => ({
  syncApi: {
    getScenicData: jest.fn(),
    getOrderData: jest.fn(),
    batchSync: jest.fn()
  },
  authApi: {
    getProfile: jest.fn()
  },
  hotelApi: {
    list: jest.fn()
  },
  routeApi: {
    list: jest.fn()
  },
  commentApi: {
    list: jest.fn()
  }
}));

// 模拟错误处理服务
jest.mock('../errorHandlingService', () => ({
  errorHandlingService: {
    handleError: jest.fn()
  }
}));

// 模拟监控服务
jest.mock('../monitoringService', () => ({
  monitoringService: {
    recordSyncTime: jest.fn()
  }
}));

describe('SyncService 集成测试', () => {
  beforeEach(() => {
    // 重置所有模拟
    jest.clearAllMocks();
    // 重置同步服务状态
    syncService.stopAllSync();
  });

  test('应该完整同步所有数据类型', async () => {
    // 模拟所有API响应
    const { syncApi, authApi, hotelApi, routeApi, commentApi } = require('../api');
    
    // 模拟用户信息同步
    authApi.getProfile.mockResolvedValue({
      success: true,
      data: { id: 1, username: 'test', email: 'test@example.com' }
    });

    // 模拟景点数据同步
    syncApi.getScenicData.mockResolvedValue({
      success: true,
      data: [{ id: 1, name: '景点1', lastModified: 1000 }]
    });

    // 模拟订单数据同步
    syncApi.getOrderData.mockResolvedValue({
      success: true,
      data: [{ id: 1, status: 1, lastModified: 2000 }]
    });

    // 模拟酒店数据同步
    hotelApi.list.mockResolvedValue({
      success: true,
      data: [{ id: 1, name: '酒店1' }]
    });

    // 模拟线路数据同步
    routeApi.list.mockResolvedValue({
      success: true,
      data: [{ id: 1, name: '线路1' }]
    });

    // 模拟评论数据同步
    commentApi.list.mockResolvedValue({
      success: true,
      data: [{ id: 1, content: '评论1' }]
    });

    // 执行同步
    await syncService.syncData();

    // 验证所有API都被调用
    expect(authApi.getProfile).toHaveBeenCalled();
    expect(syncApi.getScenicData).toHaveBeenCalled();
    expect(syncApi.getOrderData).toHaveBeenCalled();
    expect(hotelApi.list).toHaveBeenCalled();
    expect(routeApi.list).toHaveBeenCalled();
    expect(commentApi.list).toHaveBeenCalled();

    // 验证存储操作
    expect(storage.set).toHaveBeenCalledWith('userInfo', { id: 1, username: 'test', email: 'test@example.com' });
    expect(storage.set).toHaveBeenCalledWith('scenicList', [{ id: 1, name: '景点1', lastModified: 1000 }]);
    expect(storage.set).toHaveBeenCalledWith('orderList', [{ id: 1, status: 1, lastModified: 2000 }]);
    expect(storage.set).toHaveBeenCalledWith('hotelList', [{ id: 1, name: '酒店1' }]);
    expect(storage.set).toHaveBeenCalledWith('routeList', [{ id: 1, name: '线路1' }]);
    expect(storage.set).toHaveBeenCalledWith('commentList', [{ id: 1, content: '评论1' }]);
  });

  test('当部分同步失败时，应该继续同步其他数据类型', async () => {
    // 模拟部分API响应失败
    const { syncApi, authApi, hotelApi, routeApi, commentApi } = require('../api');
    
    // 模拟用户信息同步成功
    authApi.getProfile.mockResolvedValue({
      success: true,
      data: { id: 1, username: 'test' }
    });

    // 模拟景点数据同步失败
    syncApi.getScenicData.mockRejectedValue(new Error('网络错误'));

    // 模拟订单数据同步成功
    syncApi.getOrderData.mockResolvedValue({
      success: true,
      data: [{ id: 1, status: 1 }]
    });

    // 模拟酒店数据同步成功
    hotelApi.list.mockResolvedValue({
      success: true,
      data: [{ id: 1, name: '酒店1' }]
    });

    // 模拟线路数据同步成功
    routeApi.list.mockResolvedValue({
      success: true,
      data: [{ id: 1, name: '线路1' }]
    });

    // 模拟评论数据同步成功
    commentApi.list.mockResolvedValue({
      success: true,
      data: [{ id: 1, content: '评论1' }]
    });

    // 执行同步
    await syncService.syncData();

    // 验证所有API都被调用
    expect(authApi.getProfile).toHaveBeenCalled();
    expect(syncApi.getScenicData).toHaveBeenCalled();
    expect(syncApi.getOrderData).toHaveBeenCalled();
    expect(hotelApi.list).toHaveBeenCalled();
    expect(routeApi.list).toHaveBeenCalled();
    expect(commentApi.list).toHaveBeenCalled();

    // 验证成功的同步操作都有存储操作
    expect(storage.set).toHaveBeenCalledWith('userInfo', { id: 1, username: 'test' });
    expect(storage.set).toHaveBeenCalledWith('orderList', [{ id: 1, status: 1 }]);
    expect(storage.set).toHaveBeenCalledWith('hotelList', [{ id: 1, name: '酒店1' }]);
    expect(storage.set).toHaveBeenCalledWith('routeList', [{ id: 1, name: '线路1' }]);
    expect(storage.set).toHaveBeenCalledWith('commentList', [{ id: 1, content: '评论1' }]);
  });

  test('应该正确处理批量同步', async () => {
    // 模拟batchSync成功
    const { syncApi } = require('../api');
    syncApi.batchSync.mockResolvedValue({ success: true });

    // 模拟同步数据
    const data = { id: 1, name: '测试数据' };

    // 执行批量同步
    const result = await syncService.batchSync('scenic', data);

    // 验证batchSync被调用
    expect(syncApi.batchSync).toHaveBeenCalledWith('scenic', data);

    // 验证结果
    expect(result).toEqual({ success: true });
  });

  test('应该正确验证数据一致性', async () => {
    // 模拟storage.get返回数据
    storage.get.mockImplementation((key, defaultValue) => {
      const dataMap = {
        'scenicList': [{ id: 1, name: '景点1' }],
        'orderList': [{ id: 1, status: 1 }],
        'hotelList': [{ id: 1, name: '酒店1' }],
        'routeList': [{ id: 1, name: '线路1' }],
        'commentList': [{ id: 1, content: '评论1' }]
      };
      return dataMap[key] || defaultValue;
    });

    // 模拟syncApi.getSyncStatus返回数据
    const { syncApi } = require('../api');
    syncApi.getSyncStatus.mockResolvedValue({
      success: true,
      data: {
        timestamp: Date.now(),
        service: 'online',
        version: '1.0.0'
      }
    });

    // 执行数据一致性验证
    const result = await syncService.validateDataConsistency();

    // 验证结果
    expect(result).toHaveProperty('local');
    expect(result.local.scenic).toBe(1);
    expect(result.local.order).toBe(1);
    expect(result.local.hotel).toBe(1);
    expect(result.local.route).toBe(1);
    expect(result.local.comment).toBe(1);
    expect(result).toHaveProperty('backendStatus');
    expect(result.backendStatus.service).toBe('online');
  });

  test('应该正确处理强制同步', async () => {
    // 模拟所有API响应
    const { syncApi, authApi, hotelApi, routeApi, commentApi } = require('../api');
    
    // 模拟用户信息同步
    authApi.getProfile.mockResolvedValue({
      success: true,
      data: { id: 1, username: 'test' }
    });

    // 模拟景点数据同步
    syncApi.getScenicData.mockResolvedValue({
      success: true,
      data: [{ id: 1, name: '景点1' }]
    });

    // 模拟订单数据同步
    syncApi.getOrderData.mockResolvedValue({
      success: true,
      data: [{ id: 1, status: 1 }]
    });

    // 模拟酒店数据同步
    hotelApi.list.mockResolvedValue({
      success: true,
      data: [{ id: 1, name: '酒店1' }]
    });

    // 模拟线路数据同步
    routeApi.list.mockResolvedValue({
      success: true,
      data: [{ id: 1, name: '线路1' }]
    });

    // 模拟评论数据同步
    commentApi.list.mockResolvedValue({
      success: true,
      data: [{ id: 1, content: '评论1' }]
    });

    // 执行强制同步
    await syncService.forceSync();

    // 验证所有API都被调用，且lastSync参数为0（全量同步）
    expect(authApi.getProfile).toHaveBeenCalled();
    expect(syncApi.getScenicData).toHaveBeenCalledWith(0);
    expect(syncApi.getOrderData).toHaveBeenCalledWith(0);
    expect(hotelApi.list).toHaveBeenCalled();
    expect(routeApi.list).toHaveBeenCalled();
    expect(commentApi.list).toHaveBeenCalled();
  });

  test('应该正确处理WebSocket消息', () => {
    // 模拟syncScenicData、syncOrderData等方法
    syncService.syncScenicData = jest.fn();
    syncService.syncOrderData = jest.fn();
    syncService.syncHotelData = jest.fn();
    syncService.syncRouteData = jest.fn();
    syncService.syncCommentData = jest.fn();

    // 测试景点数据变更消息
    syncService.handleWebSocketMessage('{"type":"scenic","action":"update","id":"1"}');
    expect(syncService.syncScenicData).toHaveBeenCalled();

    // 测试订单数据变更消息
    syncService.handleWebSocketMessage('{"type":"order","action":"create","id":"2"}');
    expect(syncService.syncOrderData).toHaveBeenCalled();

    // 测试酒店数据变更消息
    syncService.handleWebSocketMessage('{"type":"hotel","action":"update","id":"3"}');
    expect(syncService.syncHotelData).toHaveBeenCalled();

    // 测试线路数据变更消息
    syncService.handleWebSocketMessage('{"type":"route","action":"delete","id":"4"}');
    expect(syncService.syncRouteData).toHaveBeenCalled();

    // 测试评论数据变更消息
    syncService.handleWebSocketMessage('{"type":"review","action":"update","id":"5"}');
    expect(syncService.syncCommentData).toHaveBeenCalled();
  });
});
