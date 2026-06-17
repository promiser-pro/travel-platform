import apiService from './apiService';
import errorService from './errorService';

class BaseService {
  constructor(EntityClass, mockDataGenerator) {
    this.EntityClass = EntityClass;
    this.mockDataGenerator = mockDataGenerator;
  }

  // 通用获取列表方法
  async getList(endpoint, params = {}) {
    try {
      // 尝试从API获取数据
      const response = await apiService.getWithCache(endpoint, { params });
      const data = response.data;
      
      // 验证数据格式
      if (!data || !Array.isArray(data.data)) {
        console.warn('数据格式错误，使用模拟数据');
        return this.getMockData();
      }
      
      // 转换为实体对象
      const entities = data.data.map(item => new this.EntityClass(item));
      return {
        data: entities,
        total: data.total || entities.length
      };
    } catch (error) {
      console.error(`获取数据失败: ${endpoint}`, error);
      // 出错时使用模拟数据
      return this.getMockData();
    }
  }

  // 通用获取单个对象方法
  async getById(endpoint, id) {
    try {
      const response = await apiService.get(`${endpoint}/${id}`);
      const data = response.data;
      
      if (!data) {
        console.warn('数据格式错误，使用模拟数据');
        return this.getMockDataById(id);
      }
      
      return new this.EntityClass(data);
    } catch (error) {
      console.error(`获取数据失败: ${endpoint}/${id}`, error);
      return this.getMockDataById(id);
    }
  }

  // 通用添加方法
  async add(endpoint, data) {
    try {
      const response = await apiService.post(endpoint, data);
      return new this.EntityClass(response.data);
    } catch (error) {
      console.error(`添加数据失败: ${endpoint}`, error);
      errorService.handleApiError(error);
      throw error;
    }
  }

  // 通用更新方法
  async update(endpoint, id, data) {
    try {
      const response = await apiService.put(`${endpoint}/${id}`, data);
      return new this.EntityClass(response.data);
    } catch (error) {
      console.error(`更新数据失败: ${endpoint}/${id}`, error);
      errorService.handleApiError(error);
      throw error;
    }
  }

  // 通用删除方法
  async delete(endpoint, id) {
    try {
      await apiService.delete(`${endpoint}/${id}`);
      return true;
    } catch (error) {
      console.error(`删除数据失败: ${endpoint}/${id}`, error);
      errorService.handleApiError(error);
      throw error;
    }
  }

  // 通用搜索方法
  async search(endpoint, keyword) {
    try {
      const response = await apiService.get(`${endpoint}?keyword=${encodeURIComponent(keyword)}`);
      const data = response.data;
      
      if (!Array.isArray(data)) {
        console.warn('搜索数据格式错误，使用模拟数据');
        return this.getMockData().data;
      }
      
      return data.map(item => new this.EntityClass(item));
    } catch (error) {
      console.error(`搜索失败: ${endpoint}`, error);
      return this.getMockData().data;
    }
  }

  // 通用获取推荐方法
  async getRecommended(endpoint, limit = 4) {
    try {
      const response = await apiService.get(`${endpoint}?limit=${limit}`);
      const data = response.data;
      
      if (!Array.isArray(data)) {
        console.warn('推荐数据格式错误，使用模拟数据');
        return this.getMockData().data.slice(0, limit);
      }
      
      return data.map(item => new this.EntityClass(item));
    } catch (error) {
      console.error(`获取推荐失败: ${endpoint}`, error);
      return this.getMockData().data.slice(0, limit);
    }
  }

  // 获取模拟数据
  getMockData() {
    if (this.mockDataGenerator) {
      const mockData = this.mockDataGenerator();
      const entities = mockData.map(item => new this.EntityClass(item));
      return {
        data: entities,
        total: entities.length
      };
    }
    return { data: [], total: 0 };
  }

  // 根据ID获取模拟数据
  getMockDataById(id) {
    if (this.mockDataGenerator) {
      const mockData = this.mockDataGenerator();
      const item = mockData.find(item => item.id == id);
      if (item) {
        return new this.EntityClass(item);
      }
    }
    return null;
  }
}

export default BaseService;