// 静态数据管理

// 景区类型列表
export const scenicSpotTypes = [
  '自然风光',
  '文化古迹',
  '主题公园',
  '园林',
  '动物园',
  '现代建筑',
  '海滨度假',
  '历史古镇',
  '生态公园',
  '博物馆',
  '纪念馆',
  '科技场馆',
  '艺术中心',
  '宗教场所'
]

// 地区列表
export const regions = [
  '北京',
  '上海',
  '海南',
  '四川',
  '陕西',
  '浙江',
  '安徽',
  '广西',
  '云南',
  '湖南',
  '江苏',
  '福建',
  '广东',
  '湖北'
]

// 景区特色标签
export const features = [
  '亲子游',
  '摄影胜地',
  '网红打卡',
  '历史文化',
  '自然风光',
  '休闲娱乐',
  '科普教育',
  '艺术欣赏',
  '宗教文化',
  '户外运动'
]

// 票种类型
export const ticketTypes = [
  '成人票',
  '学生票',
  '老人票',
  '儿童票',
  '团体票',
  '套票'
]

// 证件类型
export const idTypes = [
  '身份证',
  '护照',
  '港澳通行证',
  '台湾通行证'
]

// 交通方式
export const transportationMethods = [
  '自驾',
  '公交',
  '地铁',
  '出租车',
  '网约车',
  '旅游大巴'
]

// 实用信息模板
export const practicalInfoTemplates = {
  openingHours: '周一至周日 09:00-17:00',
  bestSeason: '春季（3-5月）和秋季（9-11月）',
  transportation: '建议乘坐公共交通或自驾前往',
  travelTips: '建议提前预订门票，避开节假日高峰期'
}

// 模拟图片配置
export const imageConfig = {
  defaultPlaceholder: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=scenic%20spot%20placeholder%20image&image_size=landscape_16_9',
  hotelPlaceholder: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=hotel%20placeholder%20image&image_size=landscape_16_9',
  foodPlaceholder: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=food%20placeholder%20image&image_size=landscape_16_9'
}

// 数据分类清单
export const dataClassification = {
  static: {
    scenicSpotTypes: {
      type: 'array',
      source: '本地静态数据',
      updateMechanism: '手动更新'
    },
    regions: {
      type: 'array',
      source: '本地静态数据',
      updateMechanism: '手动更新'
    },
    features: {
      type: 'array',
      source: '本地静态数据',
      updateMechanism: '手动更新'
    },
    ticketTypes: {
      type: 'array',
      source: '本地静态数据',
      updateMechanism: '手动更新'
    },
    idTypes: {
      type: 'array',
      source: '本地静态数据',
      updateMechanism: '手动更新'
    },
    transportationMethods: {
      type: 'array',
      source: '本地静态数据',
      updateMechanism: '手动更新'
    },
    practicalInfoTemplates: {
      type: 'object',
      source: '本地静态数据',
      updateMechanism: '手动更新'
    },
    imageConfig: {
      type: 'object',
      source: '本地静态数据',
      updateMechanism: '手动更新'
    }
  },
  dynamic: {
    scenicSpots: {
      type: 'array',
      source: 'API',
      updateMechanism: '实时获取'
    },
    reviews: {
      type: 'array',
      source: 'API',
      updateMechanism: '实时获取'
    },
    orders: {
      type: 'array',
      source: 'API',
      updateMechanism: '实时获取'
    },
    hotels: {
      type: 'array',
      source: 'API',
      updateMechanism: '实时获取'
    },
    food: {
      type: 'array',
      source: 'API',
      updateMechanism: '实时获取'
    },
    routes: {
      type: 'array',
      source: 'API',
      updateMechanism: '实时获取'
    },
    user: {
      type: 'object',
      source: 'API',
      updateMechanism: '实时获取'
    }
  }
}

export default {
  scenicSpotTypes,
  regions,
  features,
  ticketTypes,
  idTypes,
  transportationMethods,
  practicalInfoTemplates,
  imageConfig,
  dataClassification
}