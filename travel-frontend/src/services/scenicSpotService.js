import apiService from './api.js';
import serviceManager from './serviceManager.js';
import dataServiceFactory from './dataServiceFactory.js';
import dataClassificationService from './dataClassificationService.js';

// 延迟获取依赖服务
let cacheService;
let loggerService;

// 景点实体类
class ScenicSpot {
  constructor(data) {
    this.id = data.id || null;
    this.name = data.name || '';
    this.description = data.description || '';
    this.price = data.price || 0;
    this.address = data.address || '';
    this.region = data.region || '';
    this.type = data.type || '';
    this.features = data.features || [];
    this.imageUrl = data.imageUrl || '';
    this.stock = data.stock || 0;
    this.rating = data.rating || 0;
    this.viewCount = data.viewCount || 0;
    this.status = data.status || '开放';
    this.createdAt = data.createdAt || new Date().toISOString();
  }

  // 数据验证
  validate() {
    const errors = [];
    
    if (!this.name || this.name.trim() === '') {
      errors.push('景点名称不能为空');
    }
    
    if (this.price === undefined || this.price < 0) {
      errors.push('价格必须大于等于0');
    }
    
    if (this.stock === undefined || this.stock < 0) {
      errors.push('库存必须大于等于0');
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
  getImageUrl(size = 'landscape_16_9') {
    if (!this || !this.imageUrl) {
      return `https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=scenic%20spot%20placeholder&image_size=${size}`;
    }
    // 检查图片URL是否已经包含size参数
    if (this.imageUrl.includes('image_size=')) {
      return this.imageUrl;
    }
    // 添加size参数
    const separator = this.imageUrl.includes('?') ? '&' : '?';
    return `${this.imageUrl}${separator}image_size=${size}`;
  }
  
  // 预加载图片
  preloadImage() {
    const imageUrl = this.getImageUrl();
    if (imageUrl) {
      const img = new Image();
      img.src = imageUrl;
    }
  }
}



// 生成模拟景点数据
export const generateMockScenicSpots = (count = 30) => {
  const regions = ['北京', '上海', '浙江', '四川', '海南', '陕西', '安徽', '广西', '云南', '湖南', '江苏', '福建', '广东', '湖北'];
  const types = ['文化古迹', '自然风光', '主题公园', '海滨度假', '山地探险', '乡村体验', '园林', '动物园', '现代建筑', '历史古镇', '生态公园', '博物馆', '纪念馆', '科技场馆'];
  const features = ['亲子游', '摄影胜地', '网红打卡', '历史文化', '自然风光', '休闲娱乐', '科普教育', '艺术欣赏', '宗教文化', '户外运动'];
  
  // 地域特色元素
  const regionFeatures = {
    '北京': {
      '文化古迹': ['故宫', '长城', '颐和园', '天坛', '圆明园', '恭王府', '雍和宫', '明十三陵', '周口店遗址'],
      '山地探险': ['香山', '灵山', '百花山', '妙峰山', '云蒙山', '雾灵山', '海坨山', '司马台长城'],
      '自然风光': ['颐和园', '圆明园', '奥林匹克森林公园', '北海公园', '景山公园'],
      '主题公园': ['欢乐谷', '环球影城', '石景山游乐园', '水立方', '鸟巢']
    },
    '上海': {
      '文化古迹': ['豫园', '外滩', '老城隍庙', '宋庆龄故居', '鲁迅故居'],
      '山地探险': ['佘山', '天马山', '凤凰山', '小昆山'],
      '自然风光': ['东方明珠', '世纪公园', '上海野生动物园', '崇明岛', '淀山湖'],
      '主题公园': ['迪士尼乐园', '海昌海洋公园', '欢乐谷', '玛雅水上乐园']
    },
    '浙江': {
      '文化古迹': ['西湖', '灵隐寺', '宋城', '普陀山', '天一阁'],
      '山地探险': ['莫干山', '天目山', '雁荡山', '天台山', '四明山'],
      '自然风光': ['西湖', '千岛湖', '楠溪江', '富春江', '西溪湿地'],
      '主题公园': ['宋城', '杭州乐园', '宁波方特', '横店影视城']
    },
    '四川': {
      '文化古迹': ['武侯祠', '杜甫草堂', '乐山大佛', '都江堰', '三星堆'],
      '山地探险': ['峨眉山', '青城山', '贡嘎山', '四姑娘山', '稻城亚丁'],
      '自然风光': ['九寨沟', '黄龙', '都江堰', '乐山大佛', '海螺沟'],
      '主题公园': ['成都欢乐谷', '国色天乡', '海昌极地海洋公园']
    },
    '海南': {
      '文化古迹': ['五公祠', '海瑞墓', '东坡书院', '崖州古城'],
      '山地探险': ['五指山', '尖峰岭', '黎母山', '霸王岭'],
      '自然风光': ['三亚湾', '亚龙湾', '海棠湾', '蜈支洲岛', '分界洲岛'],
      '主题公园': ['三亚千古情', '亚特兰蒂斯水世界', '分界洲岛水上乐园']
    },
    '陕西': {
      '文化古迹': ['兵马俑', '大雁塔', '小雁塔', '明城墙', '法门寺', '黄帝陵'],
      '山地探险': ['华山', '太白山', '终南山', '骊山', '翠华山'],
      '自然风光': ['华清池', '金丝峡', '红碱淖', '壶口瀑布'],
      '主题公园': ['大唐芙蓉园', '乐华欢乐世界', '西安欢乐谷']
    },
    '安徽': {
      '文化古迹': ['黄山', '宏村', '西递', '徽州古城', '九华山'],
      '山地探险': ['黄山', '九华山', '天柱山', '齐云山', '牯牛降'],
      '自然风光': ['黄山', '九华山', '天柱山', '天堂寨', '万佛湖'],
      '主题公园': ['方特欢乐世界', '方特梦幻王国', '方特东方神画']
    },
    '广西': {
      '文化古迹': ['靖江王府', '灵渠', '花山岩画', '刘永福故居'],
      '山地探险': ['猫儿山', '大明山', '姑婆山', '十万大山'],
      '自然风光': ['桂林山水', '阳朔漓江', '龙脊梯田', '德天瀑布', '涠洲岛'],
      '主题公园': ['桂林乐满地', '南宁方特东盟神画', '北海银滩乐园']
    },
    '云南': {
      '文化古迹': ['丽江古城', '大理古城', '石林', '崇圣寺三塔', '西双版纳傣族园'],
      '山地探险': ['玉龙雪山', '梅里雪山', '哈巴雪山', '苍山', '高黎贡山'],
      '自然风光': ['滇池', '洱海', '泸沽湖', '抚仙湖', '普达措国家公园'],
      '主题公园': ['昆明世博园', '西双版纳热带植物园', '云南民族村']
    },
    '湖南': {
      '文化古迹': ['岳阳楼', '岳麓书院', '韶山', '凤凰古城', '南岳衡山'],
      '山地探险': ['衡山', '张家界', '雪峰山', '莽山', '壶瓶山'],
      '自然风光': ['张家界', '衡山', '洞庭湖', '东江湖', '崀山'],
      '主题公园': ['长沙世界之窗', '长沙海底世界', '株洲方特欢乐世界']
    },
    '江苏': {
      '文化古迹': ['拙政园', '留园', '狮子林', '网师园', '明孝陵', '中山陵'],
      '山地探险': ['花果山', '紫金山', '狼山', '茅山', '云台山'],
      '自然风光': ['太湖', '瘦西湖', '玄武湖', '金鸡湖', '洪泽湖'],
      '主题公园': ['苏州乐园', '常州恐龙园', '无锡融创乐园', '南京欢乐谷']
    },
    '福建': {
      '文化古迹': ['鼓浪屿', '武夷山', '土楼', '三坊七巷', '开元寺'],
      '山地探险': ['武夷山', '太姥山', '清源山', '冠豸山', '灵通山'],
      '自然风光': ['武夷山', '鼓浪屿', '湄洲岛', '大金湖', '鸳鸯溪'],
      '主题公园': ['厦门方特', '福州贵安欢乐世界', '泉州欧乐堡']
    },
    '广东': {
      '文化古迹': ['陈家祠', '光孝寺', '南海神庙', '开平碉楼', '丹霞山'],
      '山地探险': ['丹霞山', '白云山', '罗浮山', '西樵山', '鼎湖山'],
      '自然风光': ['丹霞山', '白云山', '大亚湾', '海陵岛', '湖光岩'],
      '主题公园': ['长隆欢乐世界', '长隆海洋王国', '深圳欢乐谷', '世界之窗', '东部华侨城']
    },
    '湖北': {
      '文化古迹': ['黄鹤楼', '武当山', '明显陵', '荆州古城', '归元寺'],
      '山地探险': ['武当山', '神农架', '大别山', '九宫山', '大洪山'],
      '自然风光': ['三峡大坝', '神农架', '东湖', '洪湖', '清江画廊'],
      '主题公园': ['武汉欢乐谷', '荆州方特东方神画', '宜昌三峡人家']
    }
  };
  
  const spots = [];
  
  for (let i = 1; i <= count; i++) {
      const region = regions[i % regions.length];
      const type = types[Math.floor(Math.random() * types.length)];
      const price = Math.floor(Math.random() * 300) + 20;
      const rating = parseFloat((Math.random() * 1.5 + 3.5).toFixed(1));
      const viewCount = Math.floor(Math.random() * 10000) + 5000;
      const stock = Math.floor(Math.random() * 500) + 100;
      const status = Math.random() > 0.1 ? '开放' : '关闭';
      
      // 随机选择2-3个特色标签
      const selectedFeatures = [];
      const featureCount = Math.floor(Math.random() * 2) + 2; // 2-3个特色
      while (selectedFeatures.length < featureCount) {
        const feature = features[Math.floor(Math.random() * features.length)];
        if (!selectedFeatures.includes(feature)) {
          selectedFeatures.push(feature);
        }
      }
      
      // 生成更丰富、更专业的名称
      const namePrefixes = ['', '魅力', '梦幻', '古韵', '生态', '活力', '精品', '特色', '豪华'];
      const nameSuffixes = ['景区', '公园', '博物馆', '文化村', '度假村', '生态园', '旅游区', '观光区', '体验区'];
      
      let name;
      let regionFeature = '';
      // 尝试使用地域特色元素生成名称
      if (regionFeatures[region] && regionFeatures[region][type]) {
        regionFeature = regionFeatures[region][type][Math.floor(Math.random() * regionFeatures[region][type].length)];
        const prefix = namePrefixes[Math.floor(Math.random() * namePrefixes.length)];
        const suffix = nameSuffixes[Math.floor(Math.random() * nameSuffixes.length)];
        name = `${prefix ? prefix : ''}${region}${regionFeature}${type}${suffix}`;
      } else {
        // 特定类型的名称模板
        const typeSpecificNames = {
          '文化古迹': [`${region}${type}遗址公园`, `${region}${type}历史区`, `${region}${type}博物馆`, `${region}${type}文化园`],
          '自然风光': [`${region}${type}生态区`, `${region}${type}国家公园`, `${region}${type}保护区`, `${region}${type}观光区`],
          '主题公园': [`${region}${type}欢乐世界`, `${region}${type}冒险乐园`, `${region}${type}梦幻王国`, `${region}${type}度假中心`],
          '海滨度假': [`${region}${type}海滩`, `${region}${type}度假区`, `${region}${type}海景园`, `${region}${type}休闲区`],
          '山地探险': [`${region}${type}国家公园`, `${region}${type}探险基地`, `${region}${type}户外运动区`, `${region}${type}生态区`],
          '乡村体验': [`${region}${type}文化村`, `${region}${type}生态园`, `${region}${type}休闲区`, `${region}${type}体验基地`]
        };
        
        if (typeSpecificNames[type]) {
          name = typeSpecificNames[type][Math.floor(Math.random() * typeSpecificNames[type].length)];
        } else {
          const prefix = namePrefixes[Math.floor(Math.random() * namePrefixes.length)];
          const suffix = nameSuffixes[Math.floor(Math.random() * nameSuffixes.length)];
          name = `${prefix ? prefix : ''}${region}${type}${suffix}`;
        }
      }
      
      // 生成更详细的地址
      const addressSuffixes = ['区', '县', '市', '镇'];
      const address = `${region}市${addressSuffixes[Math.floor(Math.random() * addressSuffixes.length)]}${Math.floor(Math.random() * 1000)}号`;
      
      // 生成更丰富的描述
      let description;
      if (regionFeature) {
        const descriptions = [
          `这是位于${region}的${regionFeature}${type}，以其独特的${selectedFeatures[0]}和${selectedFeatures[1]}特色而闻名，吸引了大量游客前来参观。`,
          `${region}${regionFeature}${type}是当地著名的旅游景点，融合了${selectedFeatures[0]}和${selectedFeatures[1]}元素，是${selectedFeatures[2] || selectedFeatures[0]}的理想去处。`,
          `作为${region}的标志性景点，${regionFeature}${type}以其${selectedFeatures[0]}的特色和${selectedFeatures[1]}的体验，成为游客必访之地。`,
          `${region}${regionFeature}${type}拥有丰富的历史文化底蕴和独特的自然风光，是集${selectedFeatures[0]}、${selectedFeatures[1]}于一体的综合性旅游目的地。`
        ];
        description = descriptions[Math.floor(Math.random() * descriptions.length)];
      } else {
        const descriptions = [
          `这是位于${region}的${type}，以其独特的${selectedFeatures[0]}和${selectedFeatures[1]}特色而闻名，吸引了大量游客前来参观。`,
          `${region}${type}是当地著名的旅游景点，融合了${selectedFeatures[0]}和${selectedFeatures[1]}元素，是${selectedFeatures[2] || selectedFeatures[0]}的理想去处。`,
          `作为${region}的标志性景点，${type}以其${selectedFeatures[0]}的特色和${selectedFeatures[1]}的体验，成为游客必访之地。`,
          `${region}${type}拥有丰富的历史文化底蕴和独特的自然风光，是集${selectedFeatures[0]}、${selectedFeatures[1]}于一体的综合性旅游目的地。`
        ];
        description = descriptions[Math.floor(Math.random() * descriptions.length)];
      }
      
      // 生成更具特色的图片
      let imagePrompt;
      if (regionFeature) {
        const imagePrompts = [
          `${region} ${regionFeature} ${type} scenic spot`,
          `${region} ${regionFeature} ${type} tourist attraction`,
          `${region} ${regionFeature} ${type} with ${selectedFeatures[0]}`,
          `${region} ${regionFeature} ${type} beautiful landscape`
        ];
        imagePrompt = imagePrompts[Math.floor(Math.random() * imagePrompts.length)];
      } else {
        const imagePrompts = [
          `${region} ${type} scenic spot`,
          `${region} ${type} tourist attraction`,
          `${region} ${type} with ${selectedFeatures[0]}`,
          `${region} ${type} beautiful landscape`
        ];
        imagePrompt = imagePrompts[Math.floor(Math.random() * imagePrompts.length)];
      }
      const imageUrl = `https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=${encodeURIComponent(imagePrompt)}&image_size=landscape_16_9`;
      
      spots.push({
        id: i,
        name: name,
        description: description,
        price: price,
        address: address,
        region: region,
        type: type,
        features: selectedFeatures,
        imageUrl: imageUrl,
        stock: stock,
        rating: rating,
        viewCount: viewCount,
        status: status,
        createdAt: new Date().toISOString()
      });
    }
  
  return spots;
};

// 景点服务
const scenicSpotService = {
  // 初始化服务
  init() {
    // 获取依赖服务
    cacheService = serviceManager.get('storage');
    loggerService = serviceManager.get('logger');
    // 初始化apiService
    apiService.init();
    if (cacheService) {
      if (loggerService) {
        loggerService.log('景点服务初始化成功');
      } else {
        console.log('景点服务初始化成功');
      }
    }
  },
  ScenicSpot: ScenicSpot,
  // 获取所有景点（支持分页）
  async getAllScenicSpots(params = {}) {
    const { page = 1, size = 10, region, type } = params;
    
    try {
      // 使用数据服务工厂获取数据
      const dataType = dataClassificationService.getDataType('scenicSpot', 'basic');
      let result = await dataServiceFactory.getData(dataType, { page, size, region, type });
      
      // 确保返回格式一致
      if (!result.data) {
        result = {
          data: result,
          total: result.length
        };
      }
      
      // 实体化数据
      result.data = result.data.map(spot => new ScenicSpot(spot));
      
      return result;
    } catch (error) {
      if (loggerService) {
        loggerService.logError('获取景点列表失败:', error);
      } else {
        console.error('获取景点列表失败:', error);
      }
      
      // 分析错误类型
      let errorType = 'unknown';
      if (error.message.includes('网络连接')) {
        errorType = 'network';
      } else if (error.message.includes('未授权')) {
        errorType = 'unauthorized';
      } else if (error.message.includes('API服务')) {
        errorType = 'service';
      } else if (error.message.includes('响应格式')) {
        errorType = 'format';
      }
      
      if (loggerService) {
        loggerService.log(`错误类型: ${errorType}，使用模拟数据`);
      } else {
        console.log(`错误类型: ${errorType}，使用模拟数据`);
      }
      
      // 检查模拟数据缓存
      const mockCacheKey = `scenic_spots_mock_${region || ''}_${type || ''}`;
      let mockSpots = null;
      if (cacheService) {
        mockSpots = cacheService.get(mockCacheKey);
      }
      
      if (!mockSpots) {
        mockSpots = generateMockScenicSpots(30);
        // 缓存模拟数据，有效期2小时
        if (cacheService) {
          cacheService.set(mockCacheKey, mockSpots, 2 * 60 * 60 * 1000);
        }
      }
      
      // 应用筛选
      let filteredSpots = mockSpots;
      if (region) {
        filteredSpots = filteredSpots.filter(spot => spot.region === region);
      }
      if (type) {
        filteredSpots = filteredSpots.filter(spot => spot.type === type);
      }
      
      // 应用分页
      const start = (page - 1) * size;
      const end = start + size;
      const paginatedSpots = filteredSpots.slice(start, end).map(spot => new ScenicSpot(spot));
      const result = {
        data: paginatedSpots,
        total: filteredSpots.length,
        errorType: errorType
      };
      
      return result;
    }
  },

  // 根据ID获取景点
  async getScenicSpotById(id) {
    try {
      // 首先尝试调用后端API获取真实数据
      if (loggerService) {
        loggerService.log(`尝试从后端API获取景点详情数据 (ID: ${id})`);
      } else {
        console.log(`尝试从后端API获取景点详情数据 (ID: ${id})`);
      }
      
      // 直接调用apiService.get，让apiService内部处理初始化
      const response = await apiService.get(`/scenic-spot/detail/${id}`);
      if (response.success) {
        const spotData = response.data.scenicSpot;
        if (spotData) {
          if (loggerService) {
            loggerService.log(`成功从后端API获取景点详情数据 (ID: ${id})`);
          } else {
            console.log(`成功从后端API获取景点详情数据 (ID: ${id})`);
          }
          return new ScenicSpot(spotData);
        }
      }
      
      // API调用失败或没有数据，使用模拟数据
      if (loggerService) {
        loggerService.log(`API调用失败，使用模拟景点详情数据 (ID: ${id})`);
      } else {
        console.log(`API调用失败，使用模拟景点详情数据 (ID: ${id})`);
      }
      return this.getMockScenicSpotById(id);
    } catch (error) {
      if (loggerService) {
        loggerService.logError(`获取景点详情失败 (ID: ${id}):`, error);
      } else {
        console.error(`获取景点详情失败 (ID: ${id}):`, error);
      }
      // 错误时，使用模拟数据
      return this.getMockScenicSpotById(id);
    }
  },
  
  // 获取模拟景点数据
  getMockScenicSpotById(id) {
    const mockCacheKey = `scenic_spot_mock_${id}`;
    let mockSpot = null;
    if (cacheService) {
      mockSpot = cacheService.get(mockCacheKey);
    }
    
    if (!mockSpot) {
      // 生成模拟数据
      const mockSpots = generateMockScenicSpots(1);
      mockSpot = {
        ...mockSpots[0],
        id: id,
        name: `模拟景点 ${id}`,
        description: `这是一个模拟景点，ID为 ${id}。虽然无法从服务器获取真实数据，但您仍然可以查看基本信息。`,
        price: Math.floor(Math.random() * 300) + 20,
        rating: parseFloat((Math.random() * 1.5 + 3.5).toFixed(1))
      };
      // 缓存模拟数据，有效期2小时
      if (cacheService) {
        cacheService.set(mockCacheKey, mockSpot, 2 * 60 * 60 * 1000);
      }
    }
    
    return new ScenicSpot(mockSpot);
  },

  // 根据地区获取景点
  async getScenicSpotsByRegion(region) {
    try {
      // 使用数据服务工厂获取数据
      const dataType = dataClassificationService.getDataType('scenicSpot', 'basic');
      const result = await dataServiceFactory.getData(dataType, { region });
      
      // 确保返回格式一致
      const spotsData = result.data || result;
      
      return spotsData.map(spot => new ScenicSpot(spot));
    } catch (error) {
      if (loggerService) {
        loggerService.logError(`获取地区景点失败 (地区: ${region}):`, error);
      } else {
        console.error(`获取地区景点失败 (地区: ${region}):`, error);
      }
      // API失败时，使用模拟数据
      return this.getMockScenicSpotsByRegion(region);
    }
  },
  
  // 获取模拟地区景点数据
  getMockScenicSpotsByRegion(region) {
    const mockCacheKey = `scenic_spots_mock_region_${region}`;
    let mockSpots = null;
    if (cacheService) {
      mockSpots = cacheService.get(mockCacheKey);
    }
    
    if (!mockSpots) {
      // 生成模拟数据
      const allMockSpots = generateMockScenicSpots(20);
      mockSpots = allMockSpots.filter(spot => spot.region === region);
      // 如果没有匹配的地区，生成一些该地区的景点
      if (mockSpots.length === 0) {
        mockSpots = generateMockScenicSpots(10).map(spot => ({
          ...spot,
          region: region
        }));
      }
      // 缓存模拟数据，有效期2小时
      if (cacheService) {
        cacheService.set(mockCacheKey, mockSpots, 2 * 60 * 60 * 1000);
      }
    }
    
    return mockSpots.map(spot => new ScenicSpot(spot));
  },

  // 批量实体化操作
  batchEntityify(spotDataList) {
    return spotDataList.map(data => {
      const spot = new ScenicSpot(data);
      const validation = spot.validate();
      if (validation.isValid) {
        return spot;
      } else {
        console.error(`景点数据验证失败: ${validation.errors.join(', ')}`, data);
        return null;
      }
    }).filter(Boolean);
  },

  // 添加景点
  async addScenicSpot(spotData) {
    const spot = new ScenicSpot(spotData);
    const validation = spot.validate();
    
    if (!validation.isValid) {
      throw new Error(validation.errors.join(', '));
    }
    
    try {
      const response = await apiService.post('/scenic-spot/admin/add', spot);
      if (response.success) {
        return spot;
      } else {
        throw new Error(response.message || '添加景点失败');
      }
    } catch (error) {
      console.error('添加景点失败:', error);
      throw error;
    }
  },

  // 更新景点
  async updateScenicSpot(id, spotData) {
    try {
      const updatedSpot = new ScenicSpot({ id, ...spotData });
      const validation = updatedSpot.validate();
      
      if (!validation.isValid) {
        throw new Error(validation.errors.join(', '));
      }
      
      const response = await apiService.put('/scenic-spot/admin/update', updatedSpot);
      if (response.success) {
        return updatedSpot;
      } else {
        throw new Error(response.message || '更新景点失败');
      }
    } catch (error) {
      console.error(`更新景点失败 (ID: ${id}):`, error);
      throw error;
    }
  },

  // 删除景点
  async deleteScenicSpot(id) {
    try {
      const response = await apiService.delete(`/scenic-spot/admin/delete/${id}`);
      if (response.success) {
        return true;
      } else {
        throw new Error(response.message || '删除景点失败');
      }
    } catch (error) {
      console.error(`删除景点失败 (ID: ${id}):`, error);
      throw error;
    }
  },

  // 获取热门景点
  async getPopularScenicSpots(limit = 4) {
    try {
      // 直接使用模拟数据，确保即使服务初始化顺序有问题也能正常工作
      if (loggerService) {
        loggerService.log('使用模拟热门景点数据');
      } else {
        console.log('使用模拟热门景点数据');
      }
      return this.getMockPopularScenicSpots(limit);
    } catch (error) {
      if (loggerService) {
        loggerService.logError('获取热门景点失败:', error);
      } else {
        console.error('获取热门景点失败:', error);
      }
      // 错误时，使用模拟数据
      return this.getMockPopularScenicSpots(limit);
    }
  },
  
  // 获取模拟热门景点数据
  getMockPopularScenicSpots(limit = 4) {
    const cacheKey = `scenic_spots_popular_${limit}`;
    const mockCacheKey = `scenic_spots_mock_popular`;
    
    // 清除缓存，确保使用新的命名规范
    if (cacheService) {
      cacheService.remove(mockCacheKey);
      cacheService.remove(cacheKey);
    }
    
    // 清除localStorage中的缓存
    if (localStorage) {
      localStorage.removeItem(mockCacheKey);
      localStorage.removeItem(cacheKey);
    }
    
    // 生成新的模拟数据
    const mockSpots = generateMockScenicSpots(10);
    
    // 按浏览量排序，取前limit个
    const sortedSpots = mockSpots.sort((a, b) => b.viewCount - a.viewCount);
    const popularSpots = sortedSpots.slice(0, limit).map(spot => new ScenicSpot(spot));
    
    console.log('返回模拟热门景点数据:', popularSpots.length, '个景点');
    return popularSpots;
  },
};

export default scenicSpotService;