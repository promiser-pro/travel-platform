import { describe, it, expect, vi, beforeEach } from 'vitest';
import scenicSpotService from '../../services/scenicSpotService';

// 模拟依赖服务
vi.mock('../../services/api', () => ({
  default: {
    get: vi.fn(),
    post: vi.fn()
  }
}));

describe('scenicSpotService', () => {
  beforeEach(() => {
    // 清除所有模拟的调用历史
    vi.clearAllMocks();
  });

  describe('getScenicSpotById', () => {
    it('should return a scenic spot when given a valid id', async () => {
      // 执行测试
      const spotId = 1;
      const result = await scenicSpotService.getScenicSpotById(spotId);

      // 验证结果
      expect(result).toBeDefined();
      expect(result.id).toBe(spotId);
      expect(result.name).toBe(`模拟景点 ${spotId}`);
      expect(result.description).toContain(`这是一个模拟景点，ID为 ${spotId}`);
      expect(result.price).toBeGreaterThan(0);
      expect(result.rating).toBeGreaterThan(0);
    });

    it('should return a scenic spot with correct properties', async () => {
      // 执行测试
      const spotId = 2;
      const result = await scenicSpotService.getScenicSpotById(spotId);

      // 验证结果包含所有必要的属性
      expect(result).toHaveProperty('id');
      expect(result).toHaveProperty('name');
      expect(result).toHaveProperty('description');
      expect(result).toHaveProperty('price');
      expect(result).toHaveProperty('address');
      expect(result).toHaveProperty('region');
      expect(result).toHaveProperty('type');
      expect(result).toHaveProperty('features');
      expect(result).toHaveProperty('imageUrl');
      expect(result).toHaveProperty('stock');
      expect(result).toHaveProperty('rating');
      expect(result).toHaveProperty('viewCount');
    });

    it('should handle invalid id gracefully', async () => {
      // 执行测试
      const invalidId = -1;
      const result = await scenicSpotService.getScenicSpotById(invalidId);

      // 验证结果
      expect(result).toBeDefined();
      expect(result.id).toBe(invalidId);
      expect(result.name).toBe(`模拟景点 ${invalidId}`);
    });

    it('should handle string id as is', async () => {
      // 执行测试
      const stringId = '3';
      const result = await scenicSpotService.getScenicSpotById(stringId);

      // 验证结果
      expect(result).toBeDefined();
      expect(result.id).toBe(stringId); // 保持原始类型
      expect(result.name).toBe('模拟景点 3');
    });
  });

  describe('getPopularScenicSpots', () => {
    it('should return an array of popular scenic spots', async () => {
      // 执行测试
      const result = await scenicSpotService.getPopularScenicSpots();

      // 验证结果
      expect(result).toBeDefined();
      expect(Array.isArray(result)).toBe(true);
      expect(result.length).toBeGreaterThan(0);
      
      // 验证第一个元素的属性
      const firstSpot = result[0];
      expect(firstSpot).toHaveProperty('id');
      expect(firstSpot).toHaveProperty('name');
      expect(firstSpot).toHaveProperty('price');
      expect(firstSpot).toHaveProperty('rating');
    });
  });

  describe('getScenicSpotsByRegion', () => {
    it('should return an array of scenic spots for a specific region', async () => {
      // 执行测试
      const region = '北京';
      const result = await scenicSpotService.getScenicSpotsByRegion(region);

      // 验证结果
      expect(result).toBeDefined();
      expect(Array.isArray(result)).toBe(true);
      
      // 验证如果返回了景点，它们都属于指定地区
      if (result.length > 0) {
        result.forEach(spot => {
          expect(spot.region).toBe(region);
        });
      }
    });
  });
});
