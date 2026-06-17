import apiService from './api.js';
import serviceManager from './serviceManager.js';
import dataServiceFactory from './dataServiceFactory.js';
import dataClassificationService from './dataClassificationService.js';

// 延迟获取缓存服务
let cacheService;
let loggerService;

// 酒店实体类
class Hotel {
  constructor(data) {
    this.id = data.id || null;
    this.name = data.name || '';
    this.description = data.description || '';
    this.price = data.min_price || data.price || 0;
    this.address = data.address || '';
    this.region = data.region || '';
    this.stars = data.stars || 3; // 默认3星
    this.imageUrl = data.images ? this.parseImages(data.images) : data.imageUrl || '';
    this.rating = data.rating || 0;
    this.viewCount = data.review_count || data.viewCount || 0;
    this.createdAt = data.createdAt || new Date().toISOString();
  }

  // 解析图片字段
  parseImages(images) {
    if (typeof images === 'string') {
      // 尝试解析JSON字符串
      try {
        const parsed = JSON.parse(images);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed[0];
        }
      } catch (e) {
        // 如果不是JSON，直接返回
        return images;
      }
    }
    return '';
  }

  // 数据验证
  validate() {
    const errors = [];
    
    if (!this.name || this.name.trim() === '') {
      errors.push('酒店名称不能为空');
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
    return this.imageUrl || 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=hotel%20exterior%2C%20modern%20building%2C%20high%20quality&image_size=landscape_16_9';
  }
}

// 生成酒店数据（减少数量以提高性能）
const generateHotels = () => {
  const hotels = [];
  
  // 地区列表
  const regions = ['北京', '上海', '海南', '四川', '陕西', '浙江', '安徽', '广西'];
  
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
  
  // 生成20个酒店（减少数量以提高性能）
  for (let i = 1; i <= 20; i++) {
    const region = regions[i % regions.length];
    const stars = Math.floor(Math.random() * 3) + 3; // 3-5星
    
    // 生成随机数据
    const price = Math.floor(Math.random() * 1000) + 300;
    const rating = (Math.random() * 1.5 + 3.5).toFixed(1);
    const viewCount = Math.floor(Math.random() * 4000) + 500;
    
    // 生成更专业、更有特色的酒店名称
    const hotelNamePrefixes = ['', '豪华', '精品', '商务', '度假', '温泉', '海景', '花园', '城市', '国际', '环球', '东方', '西方', '皇家', '贵族', '时尚', '艺术', '生态'];
    const hotelNameSuffixes = ['酒店', '大酒店', '饭店', '度假村', '度假酒店', '精品酒店', '商务酒店', '温泉酒店', '海景酒店', '花园酒店'];
    const hotelNameThemes = ['明珠', '皇冠', '王朝', '王府', '国际', '环球', '世纪', '时代', '阳光', '海洋', '天空', '花园', '森林', '湖畔', '山景', '海景', '温泉', '高尔夫'];
    
    // 选择地域特色元素
    const regionFeature = regionFeatures[region][Math.floor(Math.random() * regionFeatures[region].length)];
    
    // 组合生成酒店名称
    const prefix = hotelNamePrefixes[Math.floor(Math.random() * hotelNamePrefixes.length)];
    const theme = hotelNameThemes[Math.floor(Math.random() * hotelNameThemes.length)];
    const suffix = hotelNameSuffixes[Math.floor(Math.random() * hotelNameSuffixes.length)];
    
    // 生成更自然的酒店名称
    const nameVariations = [
      `${region}${regionFeature}${prefix ? prefix : ''}${theme}${suffix}`,
      `${prefix ? prefix : ''}${region}${regionFeature}${theme}${suffix}`,
      `${region}${prefix ? prefix : ''}${regionFeature}${theme}${suffix}`,
      `${region}${regionFeature}${stars}星级${theme}${suffix}`
    ];
    
    const name = nameVariations[Math.floor(Math.random() * nameVariations.length)];
    
    // 生成地址
    const address = `${region}市中心${Math.floor(Math.random() * 1000)}号`;
    
    // 生成描述
    const description = `${name}位于${region}，提供舒适的住宿环境和优质的服务。`;
    
    // 生成图片
    const imageUrl = `https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=${encodeURIComponent(region + ' ' + stars + ' star hotel')}&image_size=landscape_16_9`;
    
    hotels.push({
      id: i,
      name: name,
      description: description,
      price: price,
      address: address,
      region: region,
      stars: stars,
      imageUrl: imageUrl,
      rating: parseFloat(rating),
      viewCount: viewCount
    });
  }
  
  return hotels;
};

// 生成模拟酒店数据
const generateMockHotels = () => {
  const hotels = [];
  const regions = ['北京', '上海', '海南', '四川', '陕西', '浙江', '安徽', '广西'];
  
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
    const stars = Math.floor(Math.random() * 3) + 3; // 3-5星
    const price = Math.floor(Math.random() * 1000) + 300;
    const rating = (Math.random() * 1.5 + 3.5).toFixed(1);
    const viewCount = Math.floor(Math.random() * 4000) + 500;
    
    // 生成更专业、更有特色的酒店名称
    const hotelNamePrefixes = ['', '豪华', '精品', '商务', '度假', '温泉', '海景', '花园', '城市', '国际', '环球', '东方', '西方', '皇家', '贵族', '时尚', '艺术', '生态'];
    const hotelNameSuffixes = ['酒店', '大酒店', '饭店', '度假村', '度假酒店', '精品酒店', '商务酒店', '温泉酒店', '海景酒店', '花园酒店'];
    const hotelNameThemes = ['明珠', '皇冠', '王朝', '王府', '国际', '环球', '世纪', '时代', '阳光', '海洋', '天空', '花园', '森林', '湖畔', '山景', '海景', '温泉', '高尔夫'];
    
    // 选择地域特色元素
    const regionFeature = regionFeatures[region][Math.floor(Math.random() * regionFeatures[region].length)];
    
    // 组合生成酒店名称
    const prefix = hotelNamePrefixes[Math.floor(Math.random() * hotelNamePrefixes.length)];
    const theme = hotelNameThemes[Math.floor(Math.random() * hotelNameThemes.length)];
    const suffix = hotelNameSuffixes[Math.floor(Math.random() * hotelNameSuffixes.length)];
    
    // 生成更自然的酒店名称
    const nameVariations = [
      `${region}${regionFeature}${prefix ? prefix : ''}${theme}${suffix}`,
      `${prefix ? prefix : ''}${region}${regionFeature}${theme}${suffix}`,
      `${region}${prefix ? prefix : ''}${regionFeature}${theme}${suffix}`,
      `${region}${regionFeature}${stars}星级${theme}${suffix}`
    ];
    
    const name = nameVariations[Math.floor(Math.random() * nameVariations.length)];
    
    hotels.push({
      id: i,
      name: name,
      description: `这是一家位于${region}的${stars}星级酒店，提供舒适的住宿环境和优质的服务。`,
      price: price,
      address: `${region}市中心`,
      region: region,
      stars: stars,
      imageUrl: `https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=${encodeURIComponent(region + ' ' + stars + ' star hotel ' + theme)}&image_size=landscape_16_9`,
      rating: parseFloat(rating),
      viewCount: viewCount
    });
  }
  return hotels;
};

// 酒店服务
const hotelService = {
  Hotel: Hotel,
  // 初始化服务
  async init() {
    // 获取缓存服务
    cacheService = serviceManager.get('storage');
    loggerService = serviceManager.get('logger');
    if (cacheService) {
      if (loggerService) {
        loggerService.log('酒店服务缓存初始化成功');
      } else {
        console.log('酒店服务缓存初始化成功');
      }
      // 执行缓存预热
      await this.preloadCache();
    }
  },

  // 缓存预热
  async preloadCache() {
    try {
      if (loggerService) {
        loggerService.log('开始酒店缓存预热');
      } else {
        console.log('开始酒店缓存预热');
      }
      // 预热热门酒店
      await this.getPopularHotels(4);
      // 预热首页酒店列表
      await this.getAllHotels({ page: 1, size: 10 });
      if (loggerService) {
        loggerService.log('酒店缓存预热完成');
      } else {
        console.log('酒店缓存预热完成');
      }
    } catch (error) {
      if (loggerService) {
        loggerService.logError('酒店缓存预热失败:', error);
      } else {
        console.error('酒店缓存预热失败:', error);
      }
    }
  },
  // 获取所有酒店（支持分页）
  async getAllHotels(params = {}) {
    const { page = 1, size = 10, region, type, sortBy } = params;
    
    try {
      // 使用数据服务工厂获取数据
      const dataType = dataClassificationService.getDataType('hotel', 'basic');
      let result = await dataServiceFactory.getData(dataType, { page, size, region, type });
      
      // 确保返回格式一致
      if (!result.data) {
        result = {
          data: result,
          total: result.length
        };
      }
      
      // 实体化数据
      result.data = result.data.map(hotel => new Hotel(hotel));
      
      return result;
    } catch (error) {
      if (loggerService) {
        loggerService.logError('获取酒店列表失败:', error);
      } else {
        console.error('获取酒店列表失败:', error);
      }
      
      // 错误时返回模拟数据
      const mockHotels = generateHotels();
      const startIndex = (page - 1) * size;
      const endIndex = startIndex + size;
      const result = {
        data: mockHotels.slice(startIndex, endIndex).map(hotel => new Hotel(hotel)),
        total: mockHotels.length
      };
      
      return result;
    }
  },

  // 根据ID获取酒店
  async getHotelById(id) {
    try {
      // 使用数据服务工厂获取数据
      const dataType = dataClassificationService.getDataType('hotel', 'basic');
      const hotelData = await dataServiceFactory.getData(dataType, { id });
      
      if (!hotelData) {
        return null;
      }
      
      return new Hotel(hotelData);
    } catch (error) {
      if (loggerService) {
        loggerService.logError(`获取酒店详情失败 (ID: ${id}):`, error);
      } else {
        console.error(`获取酒店详情失败 (ID: ${id}):`, error);
      }
      return null;
    }
  },

  // 根据地区获取酒店
  async getHotelsByRegion(region) {
    try {
      // 使用数据服务工厂获取数据
      const dataType = dataClassificationService.getDataType('hotel', 'basic');
      const result = await dataServiceFactory.getData(dataType, { region });
      
      // 确保返回格式一致
      const hotelsData = result.data || result;
      
      return hotelsData.map(hotel => new Hotel(hotel));
    } catch (error) {
      if (loggerService) {
        loggerService.logError(`获取地区酒店失败 (地区: ${region}):`, error);
      } else {
        console.error(`获取地区酒店失败 (地区: ${region}):`, error);
      }
      return [];
    }
  },

  // 批量实体化操作
  batchEntityify(hotelDataList) {
    return hotelDataList.map(data => {
      const hotel = new Hotel(data);
      const validation = hotel.validate();
      if (validation.isValid) {
        return hotel;
      } else {
        console.error(`酒店数据验证失败: ${validation.errors.join(', ')}`, data);
        return null;
      }
    }).filter(Boolean);
  },

  // 清除酒店相关缓存
  clearHotelCache() {
    if (cacheService) {
      // 清除所有酒店相关缓存
      const keysToRemove = [];
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && key.startsWith('hotel_')) {
          keysToRemove.push(key);
        }
      }
      keysToRemove.forEach(key => {
        cacheService.remove(key);
      });
      console.log('酒店缓存已清除');
    }
  },

  // 添加酒店
  async addHotel(hotelData) {
    const hotel = new Hotel(hotelData);
    const validation = hotel.validate();
    
    if (!validation.isValid) {
      throw new Error(validation.errors.join(', '));
    }
    
    try {
      const response = await apiService.post('/hotel/admin/add', hotel);
      if (response.success) {
        // 清除缓存
        this.clearHotelCache();
        return hotel;
      } else {
        throw new Error(response.message || '添加酒店失败');
      }
    } catch (error) {
      console.error('添加酒店失败:', error);
      throw error;
    }
  },

  // 更新酒店
  async updateHotel(id, hotelData) {
    try {
      const updatedHotel = new Hotel({ id, ...hotelData });
      const validation = updatedHotel.validate();
      
      if (!validation.isValid) {
        throw new Error(validation.errors.join(', '));
      }
      
      const response = await apiService.put('/hotel/admin/update', updatedHotel);
      if (response.success) {
        // 清除缓存
        this.clearHotelCache();
        return updatedHotel;
      } else {
        throw new Error(response.message || '更新酒店失败');
      }
    } catch (error) {
      console.error(`更新酒店失败 (ID: ${id}):`, error);
      throw error;
    }
  },

  // 删除酒店
  async deleteHotel(id) {
    try {
      const response = await apiService.delete(`/hotel/admin/delete/${id}`);
      if (response.success) {
        // 清除缓存
        this.clearHotelCache();
        return true;
      } else {
        throw new Error(response.message || '删除酒店失败');
      }
    } catch (error) {
      console.error(`删除酒店失败 (ID: ${id}):`, error);
      throw error;
    }
  },

  // 获取热门酒店
  async getPopularHotels(limit = 4) {
    try {
      // 使用数据服务工厂获取数据
      const dataType = dataClassificationService.getDataType('hotel', 'basic');
      const result = await dataServiceFactory.getData(dataType, { limit });
      
      // 确保返回格式一致
      let hotelsData = result.data || result;
      
      // 实体化数据
      hotelsData = hotelsData.map(hotel => new Hotel(hotel));
      
      // 如果数据少于请求数量，使用模拟数据作为补充
      if (hotelsData.length < limit) {
        if (loggerService) {
          loggerService.log('真实数据不足，使用模拟数据补充');
        } else {
          console.log('真实数据不足，使用模拟数据补充');
        }
        const mockHotels = generateHotels().map(hotel => new Hotel(hotel));
        hotelsData = [...hotelsData, ...mockHotels].slice(0, limit);
      }
      
      return hotelsData;
    } catch (error) {
      if (loggerService) {
        loggerService.logError('获取热门酒店失败:', error);
      } else {
        console.error('获取热门酒店失败:', error);
      }
      
      // 错误时返回模拟数据
      const result = generateHotels().slice(0, limit).map(hotel => new Hotel(hotel));
      return result;
    }
  }
};

export default hotelService;