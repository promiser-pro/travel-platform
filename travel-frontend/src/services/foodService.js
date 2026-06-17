import apiService from './api.js';
import serviceManager from './serviceManager.js';
import dataServiceFactory from './dataServiceFactory.js';
import dataClassificationService from './dataClassificationService.js';

// 延迟获取缓存服务
let cacheService;
let loggerService;

// 餐饮实体类
class Food {
  constructor(data) {
    this.id = data.id || null;
    this.name = data.name || '';
    this.description = data.description || '';
    this.price = data.averagePrice || data.price || 0;
    this.address = data.address || '';
    this.region = data.region || '';
    this.type = data.type || '';
    this.imageUrl = data.images || data.imageUrl || '';
    this.rating = data.rating || 0;
    this.viewCount = data.reviewCount || data.viewCount || 0;
    this.createdAt = data.createdAt || new Date().toISOString();
  }

  // 数据验证
  validate() {
    const errors = [];
    
    if (!this.name || this.name.trim() === '') {
      errors.push('餐厅名称不能为空');
    }
    
    if (!this.price || this.price < 0) {
      errors.push('价格必须大于等于0');
    }
    
    if (!this.address || this.address.trim() === '') {
      errors.push('地址不能为空');
    }
    
    if (!this.region || this.region.trim() === '') {
      errors.push('地区不能为空');
    }
    
    if (!this.type || this.type.trim() === '') {
      errors.push('类型不能为空');
    }
    
    return {
      isValid: errors.length === 0,
      errors
    };
  }

  // 格式化价格
  formatPrice() {
    return `¥${this.price}`;
  }

  // 格式化评分
  formatRating() {
    return this.rating.toFixed(1);
  }

  // 生成图片URL
  getImageUrl() {
    return this.imageUrl || 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=chinese%20restaurant%20interior%2C%20traditional%20cuisine%2C%20elegant%20dining&image_size=landscape_16_9';
  }
}

// 生成餐饮数据（减少数量以提高性能）
const generateFoods = () => {
  const foods = [];
  
  // 地区列表
  const regions = ['北京', '上海', '海南', '四川', '陕西', '浙江', '安徽', '广西'];
  
  // 餐饮类型
  const types = ['中餐', '西餐', '日料', '韩料', '东南亚菜', '快餐', '火锅', '烧烤'];
  
  // 地域特色元素
  const regionFeatures = {
    '北京': ['故宫', '长城', '颐和园', '天坛', '王府井', '西单', '国贸', '中关村', '金融街', '望京'],
    '上海': ['外滩', '陆家嘴', '南京路', '淮海路', '徐家汇', '静安寺', '新天地', '迪士尼', '虹桥', '浦东'],
    '海南': ['三亚湾', '亚龙湾', '海棠湾', '蜈支洲岛', '分界洲岛', '海口', '文昌', '琼海', '万宁', '陵水'],
    '四川': ['成都', '九寨沟', '峨眉山', '青城山', '都江堰', '乐山大佛', '稻城亚丁', '海螺沟', '黄龙', '蜀南竹海'],
    '陕西': ['西安', '兵马俑', '大雁塔', '华山', '太白山', '黄帝陵', '法门寺', '壶口瀑布', '华清池', '终南山'],
    '浙江': ['杭州', '西湖', '宁波', '温州', '绍兴', '嘉兴', '湖州', '金华', '衢州', '台州'],
    '安徽': ['合肥', '黄山', '九华山', '天柱山', '芜湖', '安庆', '马鞍山', '铜陵', '宣城', '池州'],
    '广西': ['南宁', '桂林', '阳朔', '北海', '梧州', '柳州', '玉林', '贵港', '钦州', '防城港']
  };
  
  // 餐饮名称前缀
  const namePrefixes = ['', '正宗', '特色', '传统', '创意'];
  
  // 餐饮名称后缀
  const nameSuffixes = ['餐厅', '饭店', '酒楼', '馆'];
  
  // 生成20个餐饮（减少数量以提高性能）
  for (let i = 1; i <= 20; i++) {
    const region = regions[i % regions.length];
    const type = types[Math.floor(Math.random() * types.length)];
    
    // 生成随机数据
    const price = Math.floor(Math.random() * 300) + 30;
    const rating = (Math.random() * 1.5 + 3.5).toFixed(1);
    const viewCount = Math.floor(Math.random() * 2000) + 500;
    
    // 生成更专业、更有特色的餐厅名称
    const restaurantNamePrefixes = ['', '正宗', '特色', '传统', '创意', '精致', '豪华', '时尚', '经典', '地道', '风味', '品质', '生态', '有机', '健康'];
    const restaurantNameThemes = ['香满园', '味满楼', '福临门', '悦来', '顺景', '同乐', '迎宾', '聚福', '祥和', '鸿运', '鼎盛', '兴隆', '富贵', '荣华', '吉星', '如意', '幸福', '快乐'];
    const restaurantNameSuffixes = ['餐厅', '饭店', '酒楼', '馆', '居', '轩', '阁', '楼', '园', '庄', '府', '院', '堂', '舍', '坊'];
    
    // 选择地域特色元素
    const regionFeature = regionFeatures[region][Math.floor(Math.random() * regionFeatures[region].length)];
    
    // 特定菜系的名称模板
    const cuisineSpecificNames = {
      '中餐': ['${prefix}${region}${regionFeature}${theme}${suffix}', '${region}${regionFeature}${theme}${type}${suffix}', '${prefix}${theme}${regionFeature}${type}${suffix}'],
      '西餐': ['${prefix}${region}${regionFeature}${theme}西餐厅', '${region}${regionFeature}${theme}${type}${suffix}', '${prefix}${theme}${regionFeature}${type}${suffix}'],
      '日料': ['${prefix}${region}${regionFeature}${theme}日本料理', '${region}${regionFeature}${theme}${type}${suffix}', '${prefix}${theme}${regionFeature}${type}${suffix}'],
      '韩料': ['${prefix}${region}${regionFeature}${theme}韩式料理', '${region}${regionFeature}${theme}${type}${suffix}', '${prefix}${theme}${regionFeature}${type}${suffix}'],
      '东南亚菜': ['${prefix}${region}${regionFeature}${theme}东南亚风味', '${region}${regionFeature}${theme}${type}${suffix}', '${prefix}${theme}${regionFeature}${type}${suffix}'],
      '快餐': ['${prefix}${region}${regionFeature}${theme}快餐厅', '${region}${regionFeature}${theme}${type}${suffix}', '${prefix}${theme}${regionFeature}${type}${suffix}'],
      '火锅': ['${prefix}${region}${regionFeature}${theme}火锅', '${region}${regionFeature}${theme}${type}${suffix}', '${prefix}${theme}${regionFeature}${type}${suffix}'],
      '烧烤': ['${prefix}${region}${regionFeature}${theme}烧烤', '${region}${regionFeature}${theme}${type}${suffix}', '${prefix}${theme}${regionFeature}${type}${suffix}']
    };
    
    const prefix = restaurantNamePrefixes[Math.floor(Math.random() * restaurantNamePrefixes.length)];
    const theme = restaurantNameThemes[Math.floor(Math.random() * restaurantNameThemes.length)];
    const suffix = restaurantNameSuffixes[Math.floor(Math.random() * restaurantNameSuffixes.length)];
    
    // 选择名称模板
    let nameTemplate;
    if (cuisineSpecificNames[type]) {
      nameTemplate = cuisineSpecificNames[type][Math.floor(Math.random() * cuisineSpecificNames[type].length)];
    } else {
      nameTemplate = '${prefix}${region}${regionFeature}${theme}${type}${suffix}';
    }
    
    // 生成最终名称
    const name = nameTemplate
      .replace('${prefix}', prefix ? prefix : '')
      .replace('${region}', region)
      .replace('${regionFeature}', regionFeature)
      .replace('${theme}', theme)
      .replace('${type}', type)
      .replace('${suffix}', suffix);
    
    // 生成地址
    const address = `${region}市${Math.floor(Math.random() * 1000)}号`;
    
    // 生成描述
    const description = `${name}位于${region}，主打${type}。${type === '中餐' ? '菜品丰富，口味地道，深受当地居民和游客喜爱。' : type === '西餐' ? '环境优雅，食材新鲜，提供正宗的西式料理。' : '风味独特，服务周到，是聚餐的理想选择。'}`;
    
    // 生成图片
    const imageUrl = `https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=${encodeURIComponent(region + ' ' + type + ' restaurant')}&image_size=landscape_16_9`;
    
    foods.push({
      id: i,
      name: name,
      description: description,
      price: price,
      address: address,
      region: region,
      type: type,
      imageUrl: imageUrl,
      rating: parseFloat(rating),
      viewCount: viewCount
    });
  }
  
  return foods;
};

// 生成模拟餐饮数据
const generateMockFoods = () => {
  const foods = [];
  const regions = ['北京', '上海', '海南', '四川', '陕西', '浙江', '安徽', '广西'];
  const types = ['中餐', '西餐', '日料', '韩料', '东南亚菜', '快餐', '火锅', '烧烤'];
  
  // 地域特色元素
  const regionFeatures = {
    '北京': ['故宫', '长城', '颐和园', '天坛', '王府井', '西单', '国贸', '中关村', '金融街', '望京'],
    '上海': ['外滩', '陆家嘴', '南京路', '淮海路', '徐家汇', '静安寺', '新天地', '迪士尼', '虹桥', '浦东'],
    '海南': ['三亚湾', '亚龙湾', '海棠湾', '蜈支洲岛', '分界洲岛', '海口', '文昌', '琼海', '万宁', '陵水'],
    '四川': ['成都', '九寨沟', '峨眉山', '青城山', '都江堰', '乐山大佛', '稻城亚丁', '海螺沟', '黄龙', '蜀南竹海'],
    '陕西': ['西安', '兵马俑', '大雁塔', '华山', '太白山', '黄帝陵', '法门寺', '壶口瀑布', '华清池', '终南山'],
    '浙江': ['杭州', '西湖', '宁波', '温州', '绍兴', '嘉兴', '湖州', '金华', '衢州', '台州'],
    '安徽': ['合肥', '黄山', '九华山', '天柱山', '芜湖', '安庆', '马鞍山', '铜陵', '宣城', '池州'],
    '广西': ['南宁', '桂林', '阳朔', '北海', '梧州', '柳州', '玉林', '贵港', '钦州', '防城港']
  };
  
  for (let i = 1; i <= 10; i++) {
    const region = regions[i % regions.length];
    const type = types[Math.floor(Math.random() * types.length)];
    const price = Math.floor(Math.random() * 200) + 30;
    const rating = (Math.random() * 1.5 + 3.5).toFixed(1);
    const viewCount = Math.floor(Math.random() * 6000) + 1000;
    
    // 生成更专业、更有特色的餐厅名称
    const restaurantNamePrefixes = ['', '正宗', '特色', '传统', '创意', '精致', '豪华', '时尚', '经典', '地道', '风味', '品质', '生态', '有机', '健康'];
    const restaurantNameThemes = ['香满园', '味满楼', '福临门', '悦来', '顺景', '同乐', '迎宾', '聚福', '祥和', '鸿运', '鼎盛', '兴隆', '富贵', '荣华', '吉星', '如意', '幸福', '快乐'];
    const restaurantNameSuffixes = ['餐厅', '饭店', '酒楼', '馆', '居', '轩', '阁', '楼', '园', '庄', '府', '院', '堂', '舍', '坊'];
    
    // 选择地域特色元素
    const regionFeature = regionFeatures[region][Math.floor(Math.random() * regionFeatures[region].length)];
    
    // 特定菜系的名称模板
    const cuisineSpecificNames = {
      '中餐': ['${prefix}${region}${regionFeature}${theme}${suffix}', '${region}${regionFeature}${theme}${type}${suffix}', '${prefix}${theme}${regionFeature}${type}${suffix}'],
      '西餐': ['${prefix}${region}${regionFeature}${theme}西餐厅', '${region}${regionFeature}${theme}${type}${suffix}', '${prefix}${theme}${regionFeature}${type}${suffix}'],
      '日料': ['${prefix}${region}${regionFeature}${theme}日本料理', '${region}${regionFeature}${theme}${type}${suffix}', '${prefix}${theme}${regionFeature}${type}${suffix}'],
      '韩料': ['${prefix}${region}${regionFeature}${theme}韩式料理', '${region}${regionFeature}${theme}${type}${suffix}', '${prefix}${theme}${regionFeature}${type}${suffix}'],
      '东南亚菜': ['${prefix}${region}${regionFeature}${theme}东南亚风味', '${region}${regionFeature}${theme}${type}${suffix}', '${prefix}${theme}${regionFeature}${type}${suffix}'],
      '快餐': ['${prefix}${region}${regionFeature}${theme}快餐厅', '${region}${regionFeature}${theme}${type}${suffix}', '${prefix}${theme}${regionFeature}${type}${suffix}'],
      '火锅': ['${prefix}${region}${regionFeature}${theme}火锅', '${region}${regionFeature}${theme}${type}${suffix}', '${prefix}${theme}${regionFeature}${type}${suffix}'],
      '烧烤': ['${prefix}${region}${regionFeature}${theme}烧烤', '${region}${regionFeature}${theme}${type}${suffix}', '${prefix}${theme}${regionFeature}${type}${suffix}']
    };
    
    const prefix = restaurantNamePrefixes[Math.floor(Math.random() * restaurantNamePrefixes.length)];
    const theme = restaurantNameThemes[Math.floor(Math.random() * restaurantNameThemes.length)];
    const suffix = restaurantNameSuffixes[Math.floor(Math.random() * restaurantNameSuffixes.length)];
    
    // 选择名称模板
    let nameTemplate;
    if (cuisineSpecificNames[type]) {
      nameTemplate = cuisineSpecificNames[type][Math.floor(Math.random() * cuisineSpecificNames[type].length)];
    } else {
      nameTemplate = '${prefix}${region}${regionFeature}${theme}${type}${suffix}';
    }
    
    // 生成最终名称
    const name = nameTemplate
      .replace('${prefix}', prefix ? prefix : '')
      .replace('${region}', region)
      .replace('${regionFeature}', regionFeature)
      .replace('${theme}', theme)
      .replace('${type}', type)
      .replace('${suffix}', suffix);
    
    foods.push({
      id: i,
      name: name,
      description: `这是一家位于${region}的${type}餐厅，提供正宗的${type}美食。`,
      price: price,
      address: `${region}市中心`,
      region: region,
      type: type,
      imageUrl: `https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=${encodeURIComponent(region + ' ' + type + ' restaurant ' + theme)}&image_size=landscape_16_9`,
      rating: parseFloat(rating),
      viewCount: viewCount
    });
  }
  return foods;
};

// 餐饮服务
const foodService = {
  Food: Food,
  // 初始化服务
  async init() {
    // 获取缓存服务
    cacheService = serviceManager.get('storage');
    loggerService = serviceManager.get('logger');
    if (cacheService) {
      if (loggerService) {
        loggerService.log('餐饮服务缓存初始化成功');
      } else {
        console.log('餐饮服务缓存初始化成功');
      }
      // 执行缓存预热
      await this.preloadCache();
    }
  },

  // 缓存预热
  async preloadCache() {
    try {
      if (loggerService) {
        loggerService.log('开始餐饮缓存预热');
      } else {
        console.log('开始餐饮缓存预热');
      }
      // 预热热门餐饮
      await this.getPopularFoods(4);
      // 预热首页餐饮列表
      await this.getAllFoods({ page: 1, size: 10 });
      if (loggerService) {
        loggerService.log('餐饮缓存预热完成');
      } else {
        console.log('餐饮缓存预热完成');
      }
    } catch (error) {
      if (loggerService) {
        loggerService.logError('餐饮缓存预热失败:', error);
      } else {
        console.error('餐饮缓存预热失败:', error);
      }
    }
  },
  // 获取所有餐饮（支持分页）
  async getAllFoods(params = {}) {
    const { page = 1, size = 10, region, type } = params;
    
    try {
      // 使用数据服务工厂获取数据
      const dataType = dataClassificationService.getDataType('food', 'basic');
      let result = await dataServiceFactory.getData(dataType, { page, size, region, type });
      
      // 确保返回格式一致
      if (!result.data) {
        result = {
          data: result,
          total: result.length
        };
      }
      
      // 实体化数据
      result.data = result.data.map(food => new Food(food));
      
      return result;
    } catch (error) {
      if (loggerService) {
        loggerService.logError('获取餐饮列表失败:', error);
      } else {
        console.error('获取餐饮列表失败:', error);
      }
      
      // 错误时返回模拟数据
      const mockFoods = generateFoods();
      const startIndex = (page - 1) * size;
      const endIndex = startIndex + size;
      const result = {
        data: mockFoods.slice(startIndex, endIndex).map(food => new Food(food)),
        total: mockFoods.length
      };
      
      return result;
    }
  },

  // 根据ID获取餐饮
  async getFoodById(id) {
    try {
      // 使用数据服务工厂获取数据
      const dataType = dataClassificationService.getDataType('food', 'basic');
      const foodData = await dataServiceFactory.getData(dataType, { id });
      
      if (!foodData) {
        return null;
      }
      
      return new Food(foodData);
    } catch (error) {
      if (loggerService) {
        loggerService.logError(`获取餐饮详情失败 (ID: ${id}):`, error);
      } else {
        console.error(`获取餐饮详情失败 (ID: ${id}):`, error);
      }
      return null;
    }
  },

  // 根据地区获取餐饮
  async getFoodsByRegion(region) {
    try {
      // 使用数据服务工厂获取数据
      const dataType = dataClassificationService.getDataType('food', 'basic');
      const result = await dataServiceFactory.getData(dataType, { region });
      
      // 确保返回格式一致
      const foodsData = result.data || result;
      
      return foodsData.map(food => new Food(food));
    } catch (error) {
      if (loggerService) {
        loggerService.logError(`获取地区餐饮失败 (地区: ${region}):`, error);
      } else {
        console.error(`获取地区餐饮失败 (地区: ${region}):`, error);
      }
      return [];
    }
  },

  // 批量实体化操作
  batchEntityify(foodDataList) {
    return foodDataList.map(data => {
      const food = new Food(data);
      const validation = food.validate();
      if (validation.isValid) {
        return food;
      } else {
        console.error(`餐饮数据验证失败: ${validation.errors.join(', ')}`, data);
        return null;
      }
    }).filter(Boolean);
  },

  // 清除餐饮相关缓存
  clearFoodCache() {
    if (cacheService) {
      // 清除所有餐饮相关缓存
      const keysToRemove = [];
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && key.startsWith('food_')) {
          keysToRemove.push(key);
        }
      }
      keysToRemove.forEach(key => {
        cacheService.remove(key);
      });
      console.log('餐饮缓存已清除');
    }
  },

  // 添加餐饮
  async addFood(foodData) {
    const food = new Food(foodData);
    const validation = food.validate();
    
    if (!validation.isValid) {
      throw new Error(validation.errors.join(', '));
    }
    
    try {
      const response = await apiService.post('/food/admin/add', food);
      if (response.success) {
        // 清除缓存
        this.clearFoodCache();
        return food;
      } else {
        throw new Error(response.message || '添加餐饮失败');
      }
    } catch (error) {
      console.error('添加餐饮失败:', error);
      throw error;
    }
  },

  // 更新餐饮
  async updateFood(id, foodData) {
    try {
      const updatedFood = new Food({ id, ...foodData });
      const validation = updatedFood.validate();
      
      if (!validation.isValid) {
        throw new Error(validation.errors.join(', '));
      }
      
      const response = await apiService.put('/food/admin/update', updatedFood);
      if (response.success) {
        // 清除缓存
        this.clearFoodCache();
        return updatedFood;
      } else {
        throw new Error(response.message || '更新餐饮失败');
      }
    } catch (error) {
      console.error(`更新餐饮失败 (ID: ${id}):`, error);
      throw error;
    }
  },

  // 删除餐饮
  async deleteFood(id) {
    try {
      const response = await apiService.delete(`/food/admin/delete/${id}`);
      if (response.success) {
        // 清除缓存
        this.clearFoodCache();
        return true;
      } else {
        throw new Error(response.message || '删除餐饮失败');
      }
    } catch (error) {
      console.error(`删除餐饮失败 (ID: ${id}):`, error);
      throw error;
    }
  },

  // 获取热门餐饮
  async getPopularFoods(limit = 4) {
    try {
      // 使用数据服务工厂获取数据
      const dataType = dataClassificationService.getDataType('food', 'basic');
      const result = await dataServiceFactory.getData(dataType, { limit });
      
      // 确保返回格式一致
      let foodsData = result.data || result;
      
      // 实体化数据
      foodsData = foodsData.map(food => new Food(food));
      
      // 如果数据少于请求数量，使用模拟数据作为补充
      if (foodsData.length < limit) {
        if (loggerService) {
          loggerService.log('真实数据不足，使用模拟数据补充');
        } else {
          console.log('真实数据不足，使用模拟数据补充');
        }
        const mockFoods = generateFoods().map(food => new Food(food));
        foodsData = [...foodsData, ...mockFoods].slice(0, limit);
      }
      
      return foodsData;
    } catch (error) {
      if (loggerService) {
        loggerService.logError('获取热门餐饮失败:', error);
      } else {
        console.error('获取热门餐饮失败:', error);
      }
      
      // 错误时返回模拟数据
      const result = generateFoods().slice(0, limit).map(food => new Food(food));
      return result;
    }
  }
};

export default foodService;