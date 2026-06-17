// 基础服务测试
import { vi, describe, it, expect, beforeEach } from 'vitest';

// 模拟模块导入
vi.mock('../services/apiService', () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
    put: vi.fn(),
    delete: vi.fn(),
    getWithCache: vi.fn()
  }
}));

vi.mock('../services/errorService', () => ({
  default: {
    handleApiError: vi.fn()
  }
}));

// 导入依赖
import apiService from '../services/apiService';
import errorService from '../services/errorService';

// 导入基础服务
import BaseService from '../services/baseService.js';

// 模拟实体类
class MockEntity {
  constructor(data) {
    this.id = data.id || null;
    this.name = data.name || '';
  }

  validate() {
    const errors = [];
    if (!this.name) {
      errors.push('名称不能为空');
    }
    return {
      isValid: errors.length === 0,
      errors
    };
  }
}

// 模拟数据生成器
const generateMockData = () => {
  return [
    { id: 1, name: '测试1' },
    { id: 2, name: '测试2' },
    { id: 3, name: '测试3' }
  ];
};

describe('BaseService', () => {
  let baseService;

  beforeEach(() => {
    // 清除所有模拟调用
    vi.clearAllMocks();
    // 创建服务实例
    baseService = new BaseService(MockEntity, generateMockData);
  });

  it('构造函数初始化正确', () => {
    expect(baseService).toBeInstanceOf(BaseService);
  });

  it('getList方法应返回正确的数据', async () => {
    // 模拟API响应
    apiService.getWithCache.mockResolvedValue({
      data: {
        success: true,
        data: [{ id: 1, name: '测试1' }, { id: 2, name: '测试2' }],
        total: 2
      }
    });

    const result = await baseService.getList('/test/list');
    expect(result.data).toHaveLength(2);
    expect(result.total).toBe(2);
    expect(result.data[0]).toBeInstanceOf(MockEntity);
  });

  it('getList方法在API失败时应返回模拟数据', async () => {
    // 模拟API失败
    apiService.getWithCache.mockRejectedValue(new Error('API失败'));

    const result = await baseService.getList('/test/list');
    expect(result.data).toHaveLength(3);
    expect(result.total).toBe(3);
  });

  it('getById方法应返回正确的数据', async () => {
    // 模拟API响应
    apiService.get.mockResolvedValue({
      data: { id: 1, name: '测试1' }
    });

    const result = await baseService.getById('/test/detail', 1);
    expect(result).toBeInstanceOf(MockEntity);
    expect(result.id).toBe(1);
    expect(result.name).toBe('测试1');
  });

  it('getById方法在API失败时应返回模拟数据', async () => {
    // 模拟API失败
    apiService.get.mockRejectedValue(new Error('API失败'));

    const result = await baseService.getById('/test/detail', 1);
    expect(result).toBeInstanceOf(MockEntity);
    expect(result.id).toBe(1);
  });

  it('add方法应正确添加数据', async () => {
    // 模拟API响应
    apiService.post.mockResolvedValue({
      data: { id: 4, name: '测试添加' }
    });

    const data = { name: '测试添加' };
    const result = await baseService.add('/test/add', data);
    expect(result).toBeInstanceOf(MockEntity);
    expect(result.name).toBe('测试添加');
  });

  it('update方法应正确更新数据', async () => {
    // 模拟API响应
    apiService.put.mockResolvedValue({
      data: { id: 1, name: '测试更新' }
    });

    const data = { name: '测试更新' };
    const result = await baseService.update('/test/update', 1, data);
    expect(result).toBeInstanceOf(MockEntity);
    expect(result.id).toBe(1);
    expect(result.name).toBe('测试更新');
  });

  it('delete方法应正确删除数据', async () => {
    // 模拟API响应
    apiService.delete.mockResolvedValue({
      data: { success: true }
    });

    const result = await baseService.delete('/test/delete', 1);
    expect(result).toBe(true);
  });

  it('search方法应返回正确的数据', async () => {
    // 模拟API响应
    apiService.get.mockResolvedValue({
      data: [{ id: 1, name: '测试1' }]
    });

    const result = await baseService.search('/test/search', '测试');
    expect(result).toHaveLength(1);
    expect(result[0]).toBeInstanceOf(MockEntity);
  });

  it('getRecommended方法应返回正确的数据', async () => {
    // 模拟API响应
    apiService.get.mockResolvedValue({
      data: [{ id: 1, name: '测试1' }, { id: 2, name: '测试2' }]
    });

    const result = await baseService.getRecommended('/test/recommended', 2);
    expect(result).toHaveLength(2);
    expect(result[0]).toBeInstanceOf(MockEntity);
  });

  it('getMockData方法应返回模拟数据', () => {
    const result = baseService.getMockData();
    expect(result.data).toHaveLength(3);
    expect(result.total).toBe(3);
  });

  it('getMockDataById方法应返回指定ID的模拟数据', () => {
    const result = baseService.getMockDataById(1);
    expect(result).toBeInstanceOf(MockEntity);
    expect(result.id).toBe(1);
  });

  it('getMockDataById方法应在找不到数据时返回null', () => {
    const result = baseService.getMockDataById(999);
    expect(result).toBeNull();
  });
});
