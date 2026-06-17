/**
 * 同步服务性能测试
 * 测试同步服务在高并发情况下的性能表现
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

describe('SyncService 性能测试', () => {
  beforeEach(() => {
    // 重置所有模拟
    jest.clearAllMocks();
    // 重置同步服务状态
    syncService.stopAllSync();
  });

  test('应该在高并发情况下保持稳定', async () => {
    // 模拟API响应
    const { syncApi, authApi, hotelApi, routeApi, commentApi } = require('../api');
    
    // 模拟所有API返回成功响应
    authApi.getProfile.mockResolvedValue({
      success: true,
      data: { id: 1, username: 'test' }
    });
    syncApi.getScenicData.mockResolvedValue({
      success: true,
      data: [{ id: 1, name: '景点1' }]
    });
    syncApi.getOrderData.mockResolvedValue({
      success: true,
      data: [{ id: 1, status: 1 }]
    });
    hotelApi.list.mockResolvedValue({
      success: true,
      data: [{ id: 1, name: '酒店1' }]
    });
    routeApi.list.mockResolvedValue({
      success: true,
      data: [{ id: 1, name: '线路1' }]
    });
    commentApi.list.mockResolvedValue({
      success: true,
      data: [{ id: 1, content: '评论1' }]
    });

    // 测试并发同步操作
    const concurrency = 10;
    const promises = [];

    const startTime = Date.now();

    for (let i = 0; i < concurrency; i++) {
      promises.push(syncService.syncData());
    }

    // 等待所有同步操作完成
    await Promise.all(promises);

    const endTime = Date.now();
    const totalTime = endTime - startTime;

    console.log(`并发 ${concurrency} 次同步操作耗时: ${totalTime}ms`);

    // 验证所有API都被调用了正确的次数
    expect(authApi.getProfile).toHaveBeenCalledTimes(concurrency);
    expect(syncApi.getScenicData).toHaveBeenCalledTimes(concurrency);
    expect(syncApi.getOrderData).toHaveBeenCalledTimes(concurrency);
    expect(hotelApi.list).toHaveBeenCalledTimes(concurrency);
    expect(routeApi.list).toHaveBeenCalledTimes(concurrency);
    expect(commentApi.list).toHaveBeenCalledTimes(concurrency);

    // 验证性能指标
    expect(totalTime).toBeLessThan(5000); // 5秒内完成10次并发同步
  });

  test('应该处理大数据量同步', async () => {
    // 模拟API返回大数据量
    const { syncApi } = require('../api');
    
    // 生成1000条景点数据
    const largeScenicData = [];
    for (let i = 1; i <= 1000; i++) {
      largeScenicData.push({
        id: i,
        name: `景点${i}`,
        description: `景点${i}的详细描述`,
        price: 100 + i,
        address: `地址${i}`,
        rating: 4.0 + (i % 10) / 10,
        status: 1,
        lastModified: Date.now()
      });
    }

    // 模拟API响应
    syncApi.getScenicData.mockResolvedValue({
      success: true,
      data: largeScenicData
    });

    const startTime = Date.now();

    // 执行同步
    await syncService.syncScenicData();

    const endTime = Date.now();
    const totalTime = endTime - startTime;

    console.log(`同步1000条景点数据耗时: ${totalTime}ms`);

    // 验证API被调用
    expect(syncApi.getScenicData).toHaveBeenCalled();

    // 验证存储操作被调用
    expect(storage.set).toHaveBeenCalledWith('scenicList', largeScenicData);

    // 验证性能指标
    expect(totalTime).toBeLessThan(2000); // 2秒内完成1000条数据的同步
  });

  test('应该高效处理批量同步', async () => {
    // 模拟batchSync成功
    const { syncApi } = require('../api');
    syncApi.batchSync.mockResolvedValue({ success: true });

    // 生成100条待同步数据
    const batchSize = 100;
    const startTime = Date.now();

    for (let i = 1; i <= batchSize; i++) {
      const data = { id: i, name: `测试数据${i}` };
      syncService.addPendingChange('scenic', data);
    }

    // 执行批量同步
    await syncService.processPendingChanges();

    const endTime = Date.now();
    const totalTime = endTime - startTime;

    console.log(`批量同步${batchSize}条数据耗时: ${totalTime}ms`);

    // 验证batchSync被调用了正确的次数
    expect(syncApi.batchSync).toHaveBeenCalledTimes(batchSize);

    // 验证性能指标
    expect(totalTime).toBeLessThan(3000); // 3秒内完成100条数据的批量同步
  });

  test('应该高效处理数据合并', () => {
    // 生成1000条本地数据
    const localData = [];
    for (let i = 1; i <= 1000; i++) {
      localData.push({
        id: i,
        name: `本地景点${i}`,
        lastModified: 1000
      });
    }

    // 生成500条服务器数据（部分更新，部分新增）
    const serverData = [];
    for (let i = 501; i <= 1500; i++) {
      serverData.push({
        id: i,
        name: `服务器景点${i}`,
        lastModified: 2000
      });
    }

    const startTime = Date.now();

    // 执行数据合并
    const result = syncService.mergeData(localData, serverData, 'scenic');

    const endTime = Date.now();
    const totalTime = endTime - startTime;

    console.log(`合并1500条数据耗时: ${totalTime}ms`);

    // 验证结果
    expect(result).toHaveLength(1500);

    // 验证性能指标
    expect(totalTime).toBeLessThan(100); // 100ms内完成1500条数据的合并
  });

  test('应该高效处理数据冲突检测', () => {
    // 生成1000条冲突数据
    const localData = [];
    const serverData = [];

    for (let i = 1; i <= 1000; i++) {
      localData.push({
        id: i,
        name: `本地数据${i}`,
        lastModified: 3000
      });
      serverData.push({
        id: i,
        name: `服务器数据${i}`,
        lastModified: 2000
      });
    }

    const startTime = Date.now();

    // 执行数据冲突检测
    let conflictCount = 0;
    for (let i = 0; i < localData.length; i++) {
      if (syncService.detectDataConflict(localData[i], serverData[i])) {
        conflictCount++;
      }
    }

    const endTime = Date.now();
    const totalTime = endTime - startTime;

    console.log(`检测1000条数据冲突耗时: ${totalTime}ms`);

    // 验证结果
    expect(conflictCount).toBe(1000);

    // 验证性能指标
    expect(totalTime).toBeLessThan(50); // 50ms内完成1000条数据的冲突检测
  });

  test('应该高效处理WebSocket消息', () => {
    // 模拟syncScenicData方法
    syncService.syncScenicData = jest.fn();

    // 生成100条WebSocket消息
    const messageCount = 100;
    const startTime = Date.now();

    for (let i = 1; i <= messageCount; i++) {
      const message = `{"type":"scenic","action":"update","id":"${i}"}`;
      syncService.handleWebSocketMessage(message);
    }

    const endTime = Date.now();
    const totalTime = endTime - startTime;

    console.log(`处理${messageCount}条WebSocket消息耗时: ${totalTime}ms`);

    // 验证syncScenicData被调用了正确的次数
    expect(syncService.syncScenicData).toHaveBeenCalledTimes(messageCount);

    // 验证性能指标
    expect(totalTime).toBeLessThan(100); // 100ms内完成100条WebSocket消息的处理
  });
});
