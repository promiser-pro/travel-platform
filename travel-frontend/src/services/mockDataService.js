// 模拟数据生成服务
// 用于生成各种类型的静态数据模拟数据

import dataClassificationService from './dataClassificationService.js';
import dataServiceFactory from './dataServiceFactory.js';

class MockDataService {
  constructor() {
    // 不在这里调用init()，而是在serviceManager.init()中调用
  }

  // 初始化服务
  init() {
    // 注册各种模拟数据生成器
    this.registerMockDataGenerators();
  }

  // 注册模拟数据生成器
  registerMockDataGenerators() {
    // 景点相关模拟数据
    dataServiceFactory.registerMockDataGenerator('scenicSpot:basic', this.generateScenicSpots.bind(this));
    dataServiceFactory.registerMockDataGenerator('scenicSpot:category', this.generateScenicSpotCategories.bind(this));
    dataServiceFactory.registerMockDataGenerator('scenicSpot:region', this.generateScenicSpotRegions.bind(this));

    // 酒店相关模拟数据
    dataServiceFactory.registerMockDataGenerator('hotel:basic', this.generateHotels.bind(this));
    dataServiceFactory.registerMockDataGenerator('hotel:category', this.generateHotelCategories.bind(this));
    dataServiceFactory.registerMockDataGenerator('hotel:facility', this.generateHotelFacilities.bind(this));

    // 餐饮相关模拟数据
    dataServiceFactory.registerMockDataGenerator('food:basic', this.generateFoods.bind(this));
    dataServiceFactory.registerMockDataGenerator('food:category', this.generateFoodCategories.bind(this));
    dataServiceFactory.registerMockDataGenerator('food:cuisine', this.generateCuisines.bind(this));

    // 线路相关模拟数据
    dataServiceFactory.registerMockDataGenerator('route:basic', this.generateRoutes.bind(this));
    dataServiceFactory.registerMockDataGenerator('route:category', this.generateRouteCategories.bind(this));
    dataServiceFactory.registerMockDataGenerator('route:region', this.generateRouteRegions.bind(this));

    // 基础配置数据
    dataServiceFactory.registerMockDataGenerator('config:region', this.generateRegions.bind(this));
    dataServiceFactory.registerMockDataGenerator('config:category', this.generateCategories.bind(this));
    dataServiceFactory.registerMockDataGenerator('config:setting', this.generateSettings.bind(this));
  }

  // 生成景点模拟数据
  generateScenicSpots(params = {}) {
    const { page = 1, size = 10, region, type } = params;
    const scenicSpots = [];
    const regions = ['北京', '上海', '海南', '四川', '陕西', '浙江', '安徽', '广西', '云南', '湖南'];
    const types = ['文化古迹', '自然风光', '主题公园', '海滨度假', '山地探险'];
    const total = 50;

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
      '海南': {
        '文化古迹': ['五公祠', '海瑞墓', '东坡书院', '崖州古城'],
        '山地探险': ['五指山', '尖峰岭', '黎母山', '霸王岭'],
        '自然风光': ['三亚湾', '亚龙湾', '海棠湾', '蜈支洲岛', '分界洲岛'],
        '主题公园': ['三亚千古情', '亚特兰蒂斯水世界', '分界洲岛水上乐园']
      },
      '四川': {
        '文化古迹': ['武侯祠', '杜甫草堂', '乐山大佛', '都江堰', '三星堆'],
        '山地探险': ['峨眉山', '青城山', '贡嘎山', '四姑娘山', '稻城亚丁'],
        '自然风光': ['九寨沟', '黄龙', '都江堰', '乐山大佛', '海螺沟'],
        '主题公园': ['成都欢乐谷', '国色天乡', '海昌极地海洋公园']
      },
      '陕西': {
        '文化古迹': ['兵马俑', '大雁塔', '小雁塔', '明城墙', '法门寺', '黄帝陵'],
        '山地探险': ['华山', '太白山', '终南山', '骊山', '翠华山'],
        '自然风光': ['华清池', '金丝峡', '红碱淖', '壶口瀑布'],
        '主题公园': ['大唐芙蓉园', '乐华欢乐世界', '西安欢乐谷']
      },
      '浙江': {
        '文化古迹': ['西湖', '灵隐寺', '宋城', '普陀山', '天一阁'],
        '山地探险': ['莫干山', '天目山', '雁荡山', '天台山', '四明山'],
        '自然风光': ['西湖', '千岛湖', '楠溪江', '富春江', '西溪湿地'],
        '主题公园': ['宋城', '杭州乐园', '宁波方特', '横店影视城']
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
      }
    };

    const startIndex = (page - 1) * size;
    const endIndex = startIndex + size;

    for (let i = startIndex; i < endIndex && i < total; i++) {
      const regionValue = region || regions[i % regions.length];
      const typeValue = type || types[Math.floor(Math.random() * types.length)];
      const price = Math.floor(Math.random() * 200) + 50;
      const rating = (Math.random() * 1.5 + 3.5).toFixed(1);
      const viewCount = Math.floor(Math.random() * 5000) + 1000;

      // 生成更丰富、更专业的名称
      const namePrefixes = ['', '魅力', '梦幻', '古韵', '生态', '活力', '精品', '特色', '豪华'];
      const nameSuffixes = ['景区', '公园', '博物馆', '文化村', '度假村', '生态园', '旅游区', '观光区', '体验区'];
      
      let name;
      let regionFeature = '';
      // 尝试使用地域特色元素生成名称
      if (regionFeatures[regionValue] && regionFeatures[regionValue][typeValue]) {
        regionFeature = regionFeatures[regionValue][typeValue][Math.floor(Math.random() * regionFeatures[regionValue][typeValue].length)];
        const prefix = namePrefixes[Math.floor(Math.random() * namePrefixes.length)];
        const suffix = nameSuffixes[Math.floor(Math.random() * nameSuffixes.length)];
        name = `${prefix ? prefix : ''}${regionValue}${regionFeature}${typeValue}${suffix}`;
      } else {
        // 特定类型的名称模板
        const typeSpecificNames = {
          '文化古迹': [`${regionValue}${typeValue}遗址公园`, `${regionValue}${typeValue}历史区`, `${regionValue}${typeValue}博物馆`, `${regionValue}${typeValue}文化园`],
          '自然风光': [`${regionValue}${typeValue}生态区`, `${regionValue}${typeValue}国家公园`, `${regionValue}${typeValue}保护区`, `${regionValue}${typeValue}观光区`],
          '主题公园': [`${regionValue}${typeValue}欢乐世界`, `${regionValue}${typeValue}冒险乐园`, `${regionValue}${typeValue}梦幻王国`, `${regionValue}${typeValue}度假中心`],
          '海滨度假': [`${regionValue}${typeValue}海滩`, `${regionValue}${typeValue}度假区`, `${regionValue}${typeValue}海景园`, `${regionValue}${typeValue}休闲区`],
          '山地探险': [`${regionValue}${typeValue}国家公园`, `${regionValue}${typeValue}探险基地`, `${regionValue}${typeValue}户外运动区`, `${regionValue}${typeValue}生态区`]
        };
        
        if (typeSpecificNames[typeValue]) {
          name = typeSpecificNames[typeValue][Math.floor(Math.random() * typeSpecificNames[typeValue].length)];
        } else {
          const prefix = namePrefixes[Math.floor(Math.random() * namePrefixes.length)];
          const suffix = nameSuffixes[Math.floor(Math.random() * nameSuffixes.length)];
          name = `${prefix ? prefix : ''}${regionValue}${typeValue}${suffix}`;
        }
      }

      // 生成与名称一致的描述
      let description;
      if (regionFeature) {
        const descriptions = [
          `这是位于${regionValue}的${regionFeature}${typeValue}，以其独特的自然风光和历史文化特色而闻名，吸引了大量游客前来参观。`,
          `${regionValue}${regionFeature}${typeValue}是当地著名的旅游景点，融合了自然景观和人文历史元素，是休闲度假的理想去处。`,
          `作为${regionValue}的标志性景点，${regionFeature}${typeValue}以其壮丽的自然风光和丰富的历史文化底蕴，成为游客必访之地。`,
          `${regionValue}${regionFeature}${typeValue}拥有独特的自然景观和深厚的历史文化背景，是集观光、休闲、娱乐于一体的综合性旅游目的地。`
        ];
        description = descriptions[Math.floor(Math.random() * descriptions.length)];
      } else {
        description = `这是位于${regionValue}的${typeValue}景点，景色优美，值得一游。`;
      }

      // 生成与名称一致的图片提示
      let imagePrompt;
      if (regionFeature) {
        const imagePrompts = [
          `${regionValue} ${regionFeature} ${typeValue} scenic spot`,
          `${regionValue} ${regionFeature} ${typeValue} tourist attraction`,
          `${regionValue} ${regionFeature} ${typeValue} beautiful landscape`,
          `${regionValue} ${regionFeature} ${typeValue} famous place`
        ];
        imagePrompt = imagePrompts[Math.floor(Math.random() * imagePrompts.length)];
      } else {
        imagePrompt = `${regionValue} ${typeValue} scenic spot`;
      }

      scenicSpots.push({
        id: i + 1,
        name: name,
        description: description,
        price: price,
        address: `${regionValue}市${typeValue}区${i + 1}号`,
        region: regionValue,
        type: typeValue,
        imageUrl: `https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=${encodeURIComponent(imagePrompt)}&image_size=landscape_16_9`,
        images: `https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=${encodeURIComponent(imagePrompt)}&image_size=landscape_16_9`,
        viewCount: viewCount,
        rating: parseFloat(rating),
        openingHours: '09:00-17:00',
        trafficGuide: `可乘坐${Math.floor(Math.random() * 100) + 1}路公交车到达`,
        contactPhone: `138${Math.floor(Math.random() * 100000000)}`
      });
    }

    if (params.id) {
      // 返回单个景点
      const id = parseInt(params.id);
      const regionValue = regions[id % regions.length];
      const typeValue = types[Math.floor(Math.random() * types.length)];
      
      // 生成更丰富、更专业的名称
      const namePrefixes = ['', '魅力', '梦幻', '古韵', '生态', '活力', '精品', '特色', '豪华'];
      const nameSuffixes = ['景区', '公园', '博物馆', '文化村', '度假村', '生态园', '旅游区', '观光区', '体验区'];
      
      let name;
      let regionFeature = '';
      // 尝试使用地域特色元素生成名称
      if (regionFeatures[regionValue] && regionFeatures[regionValue][typeValue]) {
        regionFeature = regionFeatures[regionValue][typeValue][Math.floor(Math.random() * regionFeatures[regionValue][typeValue].length)];
        const prefix = namePrefixes[Math.floor(Math.random() * namePrefixes.length)];
        const suffix = nameSuffixes[Math.floor(Math.random() * nameSuffixes.length)];
        name = `${prefix ? prefix : ''}${regionValue}${regionFeature}${typeValue}${suffix}`;
      } else {
        // 特定类型的名称模板
        const typeSpecificNames = {
          '文化古迹': [`${regionValue}${typeValue}遗址公园`, `${regionValue}${typeValue}历史区`, `${regionValue}${typeValue}博物馆`, `${regionValue}${typeValue}文化园`],
          '自然风光': [`${regionValue}${typeValue}生态区`, `${regionValue}${typeValue}国家公园`, `${regionValue}${typeValue}保护区`, `${regionValue}${typeValue}观光区`],
          '主题公园': [`${regionValue}${typeValue}欢乐世界`, `${regionValue}${typeValue}冒险乐园`, `${regionValue}${typeValue}梦幻王国`, `${regionValue}${typeValue}度假中心`],
          '海滨度假': [`${regionValue}${typeValue}海滩`, `${regionValue}${typeValue}度假区`, `${regionValue}${typeValue}海景园`, `${regionValue}${typeValue}休闲区`],
          '山地探险': [`${regionValue}${typeValue}国家公园`, `${regionValue}${typeValue}探险基地`, `${regionValue}${typeValue}户外运动区`, `${regionValue}${typeValue}生态区`]
        };
        
        if (typeSpecificNames[typeValue]) {
          name = typeSpecificNames[typeValue][Math.floor(Math.random() * typeSpecificNames[typeValue].length)];
        } else {
          const prefix = namePrefixes[Math.floor(Math.random() * namePrefixes.length)];
          const suffix = nameSuffixes[Math.floor(Math.random() * nameSuffixes.length)];
          name = `${prefix ? prefix : ''}${regionValue}${typeValue}${suffix}`;
        }
      }
      
      // 生成与名称一致的描述
      let description;
      if (regionFeature) {
        const descriptions = [
          `这是${regionValue}${regionFeature}${typeValue}的详细描述，包含景点的历史、特色等信息。该景点以其独特的自然风光和历史文化特色而闻名，是游客必访之地。`,
          ` ${regionValue}${regionFeature}${typeValue}是当地著名的旅游景点，融合了自然景观和人文历史元素。这里有丰富的历史文化底蕴和壮丽的自然风光，是休闲度假的理想去处。`,
          `作为${regionValue}的标志性景点，${regionFeature}${typeValue}拥有独特的自然景观和深厚的历史文化背景。游客可以在这里感受到历史的厚重感和自然的魅力，是集观光、休闲、娱乐于一体的综合性旅游目的地。`,
          ` ${regionValue}${regionFeature}${typeValue}以其壮丽的自然风光和丰富的历史文化底蕴而著称。这里有独特的地理景观和人文景观，是游客体验当地文化和自然美景的绝佳场所。`
        ];
        description = descriptions[Math.floor(Math.random() * descriptions.length)];
      } else {
        description = `这是景点${id}的详细描述，包含景点的历史、特色等信息。`;
      }
      
      // 生成与名称一致的图片提示
      let imagePrompt;
      if (regionFeature) {
        imagePrompt = `${regionValue} ${regionFeature} ${typeValue} scenic spot`;
      } else {
        imagePrompt = `${regionValue} ${typeValue} scenic spot`;
      }
      
      const scenicSpot = scenicSpots.find(s => s.id === id) || {
        id: id,
        name: name,
        description: description,
        price: Math.floor(Math.random() * 200) + 50,
        address: `${regionValue}市${typeValue}区${id}号`,
        region: regionValue,
        type: typeValue,
        imageUrl: `https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=${encodeURIComponent(imagePrompt)}&image_size=landscape_16_9`,
        images: `https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=${encodeURIComponent(imagePrompt)}&image_size=landscape_16_9`,
        viewCount: Math.floor(Math.random() * 5000) + 1000,
        rating: parseFloat((Math.random() * 1.5 + 3.5).toFixed(1)),
        openingHours: '09:00-17:00',
        trafficGuide: `可乘坐${Math.floor(Math.random() * 100) + 1}路公交车到达`,
        contactPhone: `138${Math.floor(Math.random() * 100000000)}`
      };
      return scenicSpot;
    }

    return {
      data: scenicSpots,
      total: total
    };
  }

  // 生成景点分类模拟数据
  generateScenicSpotCategories() {
    return [
      { id: 1, name: '文化古迹' },
      { id: 2, name: '自然风光' },
      { id: 3, name: '主题公园' },
      { id: 4, name: '海滨度假' },
      { id: 5, name: '山地探险' }
    ];
  }

  // 生成景点区域模拟数据
  generateScenicSpotRegions() {
    return [
      { id: 1, name: '北京' },
      { id: 2, name: '上海' },
      { id: 3, name: '海南' },
      { id: 4, name: '四川' },
      { id: 5, name: '陕西' },
      { id: 6, name: '浙江' },
      { id: 7, name: '安徽' },
      { id: 8, name: '广西' },
      { id: 9, name: '云南' },
      { id: 10, name: '湖南' }
    ];
  }

  // 生成酒店模拟数据
  generateHotels(params = {}) {
    const { page = 1, size = 10, region, type } = params;
    const hotels = [];
    const regions = ['北京', '上海', '海南', '四川', '陕西', '浙江', '安徽', '广西'];
    const types = ['豪华酒店', '商务酒店', '度假酒店', '经济型酒店', '民宿'];
    const total = 40;

    const startIndex = (page - 1) * size;
    const endIndex = startIndex + size;

    for (let i = startIndex; i < endIndex && i < total; i++) {
      const regionValue = region || regions[i % regions.length];
      const typeValue = type || types[Math.floor(Math.random() * types.length)];
      const price = Math.floor(Math.random() * 800) + 200;
      const rating = (Math.random() * 1.5 + 3.5).toFixed(1);
      const star = Math.floor(Math.random() * 3) + 3; // 3-5星

      hotels.push({
        id: i + 1,
        name: `${regionValue}${typeValue}${i + 1}`,
        description: `这是位于${regionValue}的${typeValue}，设施齐全，服务周到。`,
        price: price,
        address: `${regionValue}市${typeValue}区${i + 1}号`,
        region: regionValue,
        type: typeValue,
        star: star,
        imageUrl: `https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=${encodeURIComponent(regionValue + ' ' + typeValue + ' hotel')}&image_size=landscape_16_9`,
        images: `https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=${encodeURIComponent(regionValue + ' ' + typeValue + ' hotel')}&image_size=landscape_16_9`,
        rating: parseFloat(rating),
        facilities: ['免费WiFi', '停车场', '餐厅', '健身房', '游泳池'],
        contactPhone: `139${Math.floor(Math.random() * 100000000)}`
      });
    }

    if (params.id) {
      // 返回单个酒店
      const id = parseInt(params.id);
      const hotel = hotels.find(h => h.id === id) || {
        id: id,
        name: `酒店${id}`,
        description: `这是酒店${id}的详细描述，包含酒店的设施、服务等信息。`,
        price: Math.floor(Math.random() * 800) + 200,
        address: `北京市海淀区${id}号`,
        region: '北京',
        type: '豪华酒店',
        star: 5,
        imageUrl: `https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=${encodeURIComponent('北京豪华酒店 hotel')}&image_size=landscape_16_9`,
        images: `https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=${encodeURIComponent('北京豪华酒店 hotel')}&image_size=landscape_16_9`,
        rating: parseFloat((Math.random() * 1.5 + 3.5).toFixed(1)),
        facilities: ['免费WiFi', '停车场', '餐厅', '健身房', '游泳池', 'SPA'],
        contactPhone: `139${Math.floor(Math.random() * 100000000)}`
      };
      return hotel;
    }

    return {
      data: hotels,
      total: total
    };
  }

  // 生成酒店分类模拟数据
  generateHotelCategories() {
    return [
      { id: 1, name: '豪华酒店' },
      { id: 2, name: '商务酒店' },
      { id: 3, name: '度假酒店' },
      { id: 4, name: '经济型酒店' },
      { id: 5, name: '民宿' }
    ];
  }

  // 生成酒店设施模拟数据
  generateHotelFacilities() {
    return [
      { id: 1, name: '免费WiFi' },
      { id: 2, name: '停车场' },
      { id: 3, name: '餐厅' },
      { id: 4, name: '健身房' },
      { id: 5, name: '游泳池' },
      { id: 6, name: 'SPA' },
      { id: 7, name: '会议室' },
      { id: 8, name: '商务中心' }
    ];
  }

  // 生成餐饮模拟数据
  generateFoods(params = {}) {
    const { page = 1, size = 10, region, cuisine } = params;
    const foods = [];
    const regions = ['北京', '上海', '四川', '广东', '浙江', '江苏', '湖南', '湖北'];
    const cuisines = ['川菜', '粤菜', '鲁菜', '苏菜', '浙菜', '闽菜', '湘菜', '徽菜'];
    const total = 60;

    const startIndex = (page - 1) * size;
    const endIndex = startIndex + size;

    for (let i = startIndex; i < endIndex && i < total; i++) {
      const regionValue = region || regions[i % regions.length];
      const cuisineValue = cuisine || cuisines[Math.floor(Math.random() * cuisines.length)];
      const price = Math.floor(Math.random() * 100) + 50;
      const rating = (Math.random() * 1.5 + 3.5).toFixed(1);

      foods.push({
        id: i + 1,
        name: `${regionValue}${cuisineValue}${i + 1}`,
        description: `这是位于${regionValue}的${cuisineValue}餐厅，口味正宗，环境优雅。`,
        price: price,
        address: `${regionValue}市${cuisineValue}区${i + 1}号`,
        region: regionValue,
        cuisine: cuisineValue,
        imageUrl: `https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=${encodeURIComponent(regionValue + ' ' + cuisineValue + ' restaurant')}&image_size=landscape_16_9`,
        images: `https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=${encodeURIComponent(regionValue + ' ' + cuisineValue + ' restaurant')}&image_size=landscape_16_9`,
        rating: parseFloat(rating),
        openingHours: '10:00-22:00',
        contactPhone: `137${Math.floor(Math.random() * 100000000)}`
      });
    }

    if (params.id) {
      // 返回单个餐厅
      const id = parseInt(params.id);
      const food = foods.find(f => f.id === id) || {
        id: id,
        name: `餐厅${id}`,
        description: `这是餐厅${id}的详细描述，包含餐厅的特色菜、环境等信息。`,
        price: Math.floor(Math.random() * 100) + 50,
        address: `北京市海淀区${id}号`,
        region: '北京',
        cuisine: '川菜',
        imageUrl: `https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=${encodeURIComponent('北京川菜 restaurant')}&image_size=landscape_16_9`,
        images: `https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=${encodeURIComponent('北京川菜 restaurant')}&image_size=landscape_16_9`,
        rating: parseFloat((Math.random() * 1.5 + 3.5).toFixed(1)),
        openingHours: '10:00-22:00',
        contactPhone: `137${Math.floor(Math.random() * 100000000)}`
      };
      return food;
    }

    return {
      data: foods,
      total: total
    };
  }

  // 生成餐饮分类模拟数据
  generateFoodCategories() {
    return [
      { id: 1, name: '中餐' },
      { id: 2, name: '西餐' },
      { id: 3, name: '日料' },
      { id: 4, name: '韩料' },
      { id: 5, name: '快餐' },
      { id: 6, name: '甜点' }
    ];
  }

  // 生成菜系模拟数据
  generateCuisines() {
    return [
      { id: 1, name: '川菜' },
      { id: 2, name: '粤菜' },
      { id: 3, name: '鲁菜' },
      { id: 4, name: '苏菜' },
      { id: 5, name: '浙菜' },
      { id: 6, name: '闽菜' },
      { id: 7, name: '湘菜' },
      { id: 8, name: '徽菜' }
    ];
  }

  // 生成线路模拟数据
  generateRoutes(params = {}) {
    const { page = 1, size = 10, region, type } = params;
    const routes = [];
    const regions = ['北京', '上海', '海南', '四川', '陕西', '浙江', '安徽', '广西'];
    const types = ['文化古迹', '自然风光', '主题公园', '海滨度假', '山地探险', '乡村体验'];
    const featureAdjectives = ['经典', '深度', '精品', '豪华', '生态', '文化', '休闲', '亲子', '浪漫', '探险'];
    const total = 30;

    const startIndex = (page - 1) * size;
    const endIndex = startIndex + size;

    for (let i = startIndex; i < endIndex && i < total; i++) {
      const regionValue = region || regions[i % regions.length];
      const typeValue = type || types[Math.floor(Math.random() * types.length)];
      const days = Math.floor(Math.random() * 5) + 3;
      const featureAdjective = featureAdjectives[Math.floor(Math.random() * featureAdjectives.length)];
      const price = Math.floor(Math.random() * 2000) + 1000;
      const rating = (Math.random() * 1.5 + 3.5).toFixed(1);
      const viewCount = Math.floor(Math.random() * 5000) + 1000;

      // 生成名称（统一格式）
      let name;
      if (Math.random() > 0.5) {
        name = `${regionValue}·${typeValue}${featureAdjective}${days}日游`;
      } else {
        name = `${regionValue}${typeValue}·${featureAdjective}${days}日游`;
      }
      
      // 确保名称长度在15汉字以内
      if (name.length > 15) {
        name = `${regionValue}·${typeValue}${days}日游`;
      }

      routes.push({
        id: i + 1,
        name: name,
        description: `这是一条${days}天的${typeValue}之旅，带您领略${regionValue}的独特魅力，包括主要景点和特色体验。`,
        price: price,
        days: days,
        region: regionValue,
        type: typeValue,
        images: `https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=${encodeURIComponent(regionValue + ' ' + typeValue + ' travel route')}&image_size=landscape_16_9`,
        viewCount: viewCount,
        rating: parseFloat(rating),
        scenicIds: `${i+1},${i+2},${i+3}`,
        details: `第一天：抵达${regionValue}，入住酒店\n第二天：游览主要景点\n第三天：深度体验${typeValue}\n${Array.from({length: days-3}, (_, j) => `第${j+4}天：继续游览`).join('\n')}`,
        costDescription: '包含：酒店住宿、早餐、门票、导游服务\n不含：午餐、晚餐、个人消费'
      });
    }

    if (params.id) {
      // 返回单个线路
      const id = parseInt(params.id);
      const regionValue = regions[id % regions.length];
      const typeValue = types[Math.floor(Math.random() * types.length)];
      const days = Math.floor(Math.random() * 5) + 3;
      const featureAdjective = featureAdjectives[Math.floor(Math.random() * featureAdjectives.length)];
      
      // 生成名称（统一格式）
      let name;
      if (Math.random() > 0.5) {
        name = `${regionValue}·${typeValue}${featureAdjective}${days}日游`;
      } else {
        name = `${regionValue}${typeValue}·${featureAdjective}${days}日游`;
      }
      
      // 确保名称长度在15汉字以内
      if (name.length > 15) {
        name = `${regionValue}·${typeValue}${days}日游`;
      }
      
      const route = routes.find(r => r.id === id) || {
        id: id,
        name: name,
        description: `这是线路${id}的详细描述，包含线路的行程安排、特色等信息。`,
        price: Math.floor(Math.random() * 2000) + 1000,
        days: days,
        region: regionValue,
        type: typeValue,
        images: `https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=${encodeURIComponent(regionValue + ' ' + typeValue + ' travel route')}&image_size=landscape_16_9`,
        viewCount: Math.floor(Math.random() * 5000) + 1000,
        rating: parseFloat((Math.random() * 1.5 + 3.5).toFixed(1)),
        scenicIds: `${id},${id+1},${id+2}`,
        details: `第一天：抵达${regionValue}，入住酒店\n第二天：游览主要景点\n第三天：深度体验${typeValue}\n${Array.from({length: days-3}, (_, j) => `第${j+4}天：继续游览`).join('\n')}`,
        costDescription: '包含：酒店住宿、早餐、门票、导游服务\n不含：午餐、晚餐、个人消费'
      };
      return route;
    }

    return {
      data: routes,
      total: total
    };
  }

  // 生成线路分类模拟数据
  generateRouteCategories() {
    return [
      { id: 1, name: '文化古迹' },
      { id: 2, name: '自然风光' },
      { id: 3, name: '主题公园' },
      { id: 4, name: '海滨度假' },
      { id: 5, name: '山地探险' },
      { id: 6, name: '乡村体验' }
    ];
  }

  // 生成线路区域模拟数据
  generateRouteRegions() {
    return [
      { id: 1, name: '北京' },
      { id: 2, name: '上海' },
      { id: 3, name: '海南' },
      { id: 4, name: '四川' },
      { id: 5, name: '陕西' },
      { id: 6, name: '浙江' },
      { id: 7, name: '安徽' },
      { id: 8, name: '广西' }
    ];
  }

  // 生成区域模拟数据
  generateRegions() {
    return [
      { id: 1, name: '北京' },
      { id: 2, name: '上海' },
      { id: 3, name: '天津' },
      { id: 4, name: '重庆' },
      { id: 5, name: '河北' },
      { id: 6, name: '山西' },
      { id: 7, name: '辽宁' },
      { id: 8, name: '吉林' },
      { id: 9, name: '黑龙江' },
      { id: 10, name: '江苏' },
      { id: 11, name: '浙江' },
      { id: 12, name: '安徽' },
      { id: 13, name: '福建' },
      { id: 14, name: '江西' },
      { id: 15, name: '山东' },
      { id: 16, name: '河南' },
      { id: 17, name: '湖北' },
      { id: 18, name: '湖南' },
      { id: 19, name: '广东' },
      { id: 20, name: '海南' }
    ];
  }

  // 生成分类模拟数据
  generateCategories() {
    return [
      { id: 1, name: '景点' },
      { id: 2, name: '酒店' },
      { id: 3, name: '餐饮' },
      { id: 4, name: '线路' },
      { id: 5, name: '特产' }
    ];
  }

  // 生成设置模拟数据
  generateSettings() {
    return {
      siteName: '旅游平台',
      siteDescription: '提供景点、酒店、餐饮、线路等旅游相关信息',
      siteKeywords: '旅游,景点,酒店,餐饮,线路',
      siteCopyright: '© 2026 旅游平台 版权所有',
      contactEmail: 'contact@travel.com',
      contactPhone: '400-123-4567',
      defaultPageSize: 10,
      maxPageSize: 50,
      cacheExpiry: 300 // 5分钟
    };
  }
}

const mockDataService = new MockDataService();
export default mockDataService;
