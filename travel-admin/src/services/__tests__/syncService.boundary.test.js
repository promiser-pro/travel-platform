/**
 * 同步服务边界测试
 * 测试网络异常、数据冲突等特殊场景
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

describe('SyncService 边界测试', () => {
  beforeEach(() => {
    // 重置所有模拟
    jest.clearAllMocks();
    // 重置同步服务状态
    syncService.stopAllSync();
  });

  test('应该处理网络超时异常', async () => {
    // 模拟API超时
    const { syncApi, authApi, hotelApi, routeApi, commentApi } = require('../api');
    
    // 模拟所有API超时
    authApi.getProfile.mockRejectedValue(new Error('请求超时'));
    syncApi.getScenicData.mockRejectedValue(new Error('请求超时'));
    syncApi.getOrderData.mockRejectedValue(new Error('请求超时'));
    hotelApi.list.mockRejectedValue(new Error('请求超时'));
    routeApi.list.mockRejectedValue(new Error('请求超时'));
    commentApi.list.mockRejectedValue(new Error('请求超时'));

    // 执行同步
    await syncService.syncData();

    // 验证所有API都被调用
    expect(authApi.getProfile).toHaveBeenCalled();
    expect(syncApi.getScenicData).toHaveBeenCalled();
    expect(syncApi.getOrderData).toHaveBeenCalled();
    expect(hotelApi.list).toHaveBeenCalled();
    expect(routeApi.list).toHaveBeenCalled();
    expect(commentApi.list).toHaveBeenCalled();

    // 验证错误处理服务被调用
    const { errorHandlingService } = require('../errorHandlingService');
    expect(errorHandlingService.handleError).toHaveBeenCalled();
  });

  test('应该处理API返回错误响应', async () => {
    // 模拟API返回错误响应
    const { syncApi, authApi, hotelApi, routeApi, commentApi } = require('../api');
    
    // 模拟所有API返回错误响应
    authApi.getProfile.mockResolvedValue({ success: false, message: '认证失败' });
    syncApi.getScenicData.mockResolvedValue({ success: false, message: '获取景点数据失败' });
    syncApi.getOrderData.mockResolvedValue({ success: false, message: '获取订单数据失败' });
    hotelApi.list.mockResolvedValue({ success: false, message: '获取酒店数据失败' });
    routeApi.list.mockResolvedValue({ success: false, message: '获取线路数据失败' });
    commentApi.list.mockResolvedValue({ success: false, message: '获取评论数据失败' });

    // 执行同步
    await syncService.syncData();

    // 验证所有API都被调用
    expect(authApi.getProfile).toHaveBeenCalled();
    expect(syncApi.getScenicData).toHaveBeenCalled();
    expect(syncApi.getOrderData).toHaveBeenCalled();
    expect(hotelApi.list).toHaveBeenCalled();
    expect(routeApi.list).toHaveBeenCalled();
    expect(commentApi.list).toHaveBeenCalled();

    // 验证存储操作没有被调用（因为API返回错误）
    expect(storage.set).not.toHaveBeenCalled();
  });

  test('应该处理数据冲突场景', () => {
    // 模拟本地数据和服务器数据冲突
    const localData = [
      { id: 1, name: '本地景点', lastModified: 3000 }
    ];
    const serverData = [
      { id: 1, name: '服务器景点', lastModified: 2000 }
    ];

    // 执行数据合并
    const result = syncService.mergeData(localData, serverData, 'scenic');

    // 验证结果（本地数据较新，应该使用本地数据）
    expect(result).toHaveLength(1);
    expect(result[0].name).toBe('本地景点');
  });

  test('应该处理WebSocket连接失败', () => {
    // 模拟WebSocket连接失败
    global.WebSocket = jest.fn(() => {
      throw new Error('WebSocket连接失败');
    });

    // 执行WebSocket初始化
    syncService.initWebSocket();

    // 验证WebSocket被调用
    expect(global.WebSocket).toHaveBeenCalled();
  });

  test('应该处理WebSocket消息解析失败', () => {
    // 模拟syncScenicData方法
    syncService.syncScenicData = jest.fn();

    // 模拟无效的消息
    const invalidMessage = 'invalid json';
    syncService.handleWebSocketMessage(invalidMessage);

    // 验证syncScenicData没有被调用
    expect(syncService.syncScenicData).not.toHaveBeenCalled();
  });

  test('应该处理空的待同步变更', async () => {
    // 执行处理待同步变更
    await syncService.processPendingChanges();

    // 验证没有调用batchSync
    const { syncApi } = require('../api');
    expect(syncApi.batchSync).not.toHaveBeenCalled();
  });

  test('应该处理批量同步失败', async () => {
    // 模拟batchSync失败
    const { syncApi } = require('../api');
    syncApi.batchSync.mockRejectedValue(new Error('批量同步失败'));

    // 添加待同步变更
    const data = { id: 1, name: '测试数据' };
    syncService.addPendingChange('scenic', data);

    // 执行处理待同步变更
    await syncService.processPendingChanges();

    // 验证batchSync被调用
    expect(syncApi.batchSync).toHaveBeenCalledWith('scenic', data);

    // 验证错误处理服务被调用
    const { errorHandlingService } = require('../errorHandlingService');
    expect(errorHandlingService.handleError).toHaveBeenCalled();
  });

  test('应该处理数据验证失败', async () => {
    // 模拟batchSync验证失败
    const { syncApi } = require('../api');
    syncApi.batchSync.mockRejectedValue(new Error('数据验证失败'));

    // 添加待同步变更
    const data = { id: 1, name: '测试数据' };
    syncService.addPendingChange('scenic', data);

    // 执行处理待同步变更
    await syncService.processPendingChanges();

    // 验证batchSync被调用
    expect(syncApi.batchSync).toHaveBeenCalledWith('scenic', data);

    // 验证错误处理服务被调用
    const { errorHandlingService } = require('../errorHandlingService');
    expect(errorHandlingService.handleError).toHaveBeenCalled();
  });

  test('应该处理存储操作失败', async () => {
    // 模拟storage.set失败
    storage.set.mockImplementation(() => {
      throw new Error('存储操作失败');
    });

    // 模拟API响应
    const { syncApi, authApi } = require('../api');
    authApi.getProfile.mockResolvedValue({
      success: true,
      data: { id: 1, username: 'test' }
    });
    syncApi.getScenicData.mockResolvedValue({
      success: true,
      data: [{ id: 1, name: '景点1' }]
    });

    // 执行同步
    await syncService.syncData();

    // 验证API被调用
    expect(authApi.getProfile).toHaveBeenCalled();
    expect(syncApi.getScenicData).toHaveBeenCalled();

    // 验证存储操作被调用
    expect(storage.set).toHaveBeenCalled();
  });

  test('应该处理空数据响应', async () => {
    // 模拟API返回空数据
    const { syncApi, authApi, hotelApi, routeApi, commentApi } = require('../api');
    
    // 模拟所有API返回空数据
    authApi.getProfile.mockResolvedValue({ success: true, data: null });
    syncApi.getScenicData.mockResolvedValue({ success: true, data: null });
    syncApi.getOrderData.mockResolvedValue({ success: true, data: null });
    hotelApi.list.mockResolvedValue({ success: true, data: null });
    routeApi.list.mockResolvedValue({ success: true, data: null });
    commentApi.list.mockResolvedValue({ success: true, data: null });

    // 执行同步
    await syncService.syncData();

    // 验证所有API都被调用
    expect(authApi.getProfile).toHaveBeenCalled();
    expect(syncApi.getScenicData).toHaveBeenCalled();
    expect(syncApi.getOrderData).toHaveBeenCalled();
    expect(hotelApi.list).toHaveBeenCalled();
    expect(routeApi.list).toHaveBeenCalled();
    expect(commentApi.list).toHaveBeenCalled();

    // 验证存储操作被调用，且传入空数组
    expect(storage.set).toHaveBeenCalledWith('scenicList', []);
    expect(storage.set).toHaveBeenCalledWith('orderList', []);
    expect(storage.set).toHaveBeenCalledWith('hotelList', null);
    expect(storage.set).toHaveBeenCalledWith('routeList', null);
    expect(storage.set).toHaveBeenCalledWith('commentList', null);
  });
});
