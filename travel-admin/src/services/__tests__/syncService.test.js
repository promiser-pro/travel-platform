/**
 * 同步服务单元测试
 * 测试同步服务的核心功能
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

describe('SyncService', () => {
  beforeEach(() => {
    // 重置所有模拟
    jest.clearAllMocks();
    // 重置同步服务状态
    syncService.stopAllSync();
  });

  describe('mergeData', () => {
    test('应该正确合并两个数据数组', () => {
      const localData = [
        { id: 1, name: '景点1', lastModified: 1000 },
        { id: 2, name: '景点2', lastModified: 2000 }
      ];
      const newData = [
        { id: 2, name: '景点2更新', lastModified: 3000 },
        { id: 3, name: '景点3', lastModified: 4000 }
      ];

      const result = syncService.mergeData(localData, newData, 'scenic');

      expect(result).toHaveLength(3);
      expect(result.find(item => item.id === 1).name).toBe('景点1');
      expect(result.find(item => item.id === 2).name).toBe('景点2更新');
      expect(result.find(item => item.id === 3).name).toBe('景点3');
    });

    test('应该处理空数组', () => {
      const result1 = syncService.mergeData([], [{ id: 1, name: '景点1' }], 'scenic');
      expect(result1).toHaveLength(1);

      const result2 = syncService.mergeData([{ id: 1, name: '景点1' }], [], 'scenic');
      expect(result2).toHaveLength(1);

      const result3 = syncService.mergeData([], [], 'scenic');
      expect(result3).toHaveLength(0);
    });

    test('应该处理非数组输入', () => {
      const result1 = syncService.mergeData(null, [{ id: 1, name: '景点1' }], 'scenic');
      expect(result1).toHaveLength(1);

      const result2 = syncService.mergeData([{ id: 1, name: '景点1' }], null, 'scenic');
      expect(result2).toHaveLength(1);

      const result3 = syncService.mergeData(null, null, 'scenic');
      expect(result3).toHaveLength(0);
    });
  });

  describe('resolveDataConflict', () => {
    test('当本地数据较新时，应该使用本地数据', () => {
      const localItem = { id: 1, name: '本地数据', lastModified: 3000 };
      const serverItem = { id: 1, name: '服务器数据', lastModified: 2000 };

      const result = syncService.resolveDataConflict(localItem, serverItem, 'scenic');

      expect(result.name).toBe('本地数据');
      expect(result.id).toBe(1); // 确保使用服务器生成的ID
    });

    test('当服务器数据较新时，应该使用服务器数据', () => {
      const localItem = { id: 1, name: '本地数据', lastModified: 2000 };
      const serverItem = { id: 1, name: '服务器数据', lastModified: 3000 };

      const result = syncService.resolveDataConflict(localItem, serverItem, 'scenic');

      expect(result.name).toBe('服务器数据');
    });
  });

  describe('detectDataConflict', () => {
    test('当最后修改时间不同时，应该检测到冲突', () => {
      const localItem = { id: 1, name: '数据', lastModified: 1000 };
      const serverItem = { id: 1, name: '数据', lastModified: 2000 };

      const result = syncService.detectDataConflict(localItem, serverItem);

      expect(result).toBe(true);
    });

    test('当重要字段不同时，应该检测到冲突', () => {
      const localItem = { id: 1, name: '本地数据', lastModified: 1000 };
      const serverItem = { id: 1, name: '服务器数据', lastModified: 1000 };

      const result = syncService.detectDataConflict(localItem, serverItem);

      expect(result).toBe(true);
    });

    test('当所有字段相同时，不应该检测到冲突', () => {
      const localItem = { id: 1, name: '数据', lastModified: 1000, price: 100 };
      const serverItem = { id: 1, name: '数据', lastModified: 1000, price: 100 };

      const result = syncService.detectDataConflict(localItem, serverItem);

      expect(result).toBe(false);
    });
  });

  describe('addPendingChange and processPendingChanges', () => {
    test('应该添加待同步的变更', () => {
      const data = { id: 1, name: '测试数据' };
      syncService.addPendingChange('scenic', data);

      // 检查待同步变更是否添加成功
      // 由于pendingChanges是私有属性，我们通过间接方式测试
      expect(syncService.getSyncStatus().queueLength).toBe(0); // 队列长度应该为0，因为addPendingChange不添加到syncQueue
    });

    test('应该处理待同步的变更', async () => {
      // 模拟batchSync成功
      const { syncApi } = require('../api');
      syncApi.batchSync.mockResolvedValue({ success: true });

      const data = { id: 1, name: '测试数据' };
      syncService.addPendingChange('scenic', data);

      await syncService.processPendingChanges();

      expect(syncApi.batchSync).toHaveBeenCalledWith('scenic', data);
    });
  });

  describe('WebSocket功能', () => {
    test('应该初始化WebSocket连接', () => {
      // 模拟WebSocket
      global.WebSocket = jest.fn(() => ({
        readyState: 1, // OPEN
        onopen: null,
        onmessage: null,
        onerror: null,
        onclose: null,
        close: jest.fn()
      }));

      syncService.initWebSocket();

      expect(global.WebSocket).toHaveBeenCalled();
    });

    test('应该处理WebSocket消息', () => {
      // 模拟syncScenicData方法
      syncService.syncScenicData = jest.fn();

      // 模拟消息
      const message = '{"type":"scenic","action":"update","id":"1"}';
      syncService.handleWebSocketMessage(message);

      expect(syncService.syncScenicData).toHaveBeenCalled();
    });
  });

  describe('同步状态管理', () => {
    test('应该返回正确的同步状态', () => {
      const status = syncService.getSyncStatus();

      expect(status).toHaveProperty('isSyncing');
      expect(status).toHaveProperty('lastSync');
      expect(status).toHaveProperty('success');
      expect(status).toHaveProperty('error');
      expect(status).toHaveProperty('lastSyncTime');
      expect(status).toHaveProperty('queueLength');
    });

    test('应该停止所有同步操作', () => {
      syncService.init();
      syncService.stopAllSync();

      const status = syncService.getSyncStatus();
      expect(status.isSyncing).toBe(false);
      expect(status.queueLength).toBe(0);
    });
  });
});
