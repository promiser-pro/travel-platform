// 图片资源管理配置

// 图片尺寸规范
export const imageSizes = {
  // 首页banner
  banner: {
    desktop: '1920x800',
    mobile: '768x400'
  },
  // 景点图片
  scenic: {
    list: '400x300',
    detail: '800x600',
    thumbnail: '150x150'
  },
  // 酒店图片
  hotel: {
    list: '400x300',
    detail: '800x600',
    thumbnail: '150x150'
  },
  // 线路图片
  route: {
    list: '400x300',
    detail: '800x600',
    thumbnail: '150x150'
  },
  // 餐饮图片
  food: {
    list: '400x300',
    detail: '800x600',
    thumbnail: '150x150'
  },
  // 用户头像
  avatar: {
    small: '50x50',
    medium: '100x100',
    large: '200x200'
  },
  // 图标
  icon: {
    small: '24x24',
    medium: '48x48',
    large: '96x96'
  }
};

// 图片格式规范
export const imageFormats = {
  // 优先使用WebP格式
  preferred: 'webp',
  // 降级格式
  fallback: 'jpg',
  // 透明图片使用PNG
  transparent: 'png'
};

// 图片质量设置
export const imageQuality = {
  // WebP格式质量
  webp: 80,
  // JPG格式质量
  jpg: 75,
  // PNG格式质量
  png: 85
};

// 图片风格指南
export const imageStyleGuide = {
  // 色彩体系
  colors: {
    primary: '#007bff',
    secondary: '#6c757d',
    success: '#28a745',
    danger: '#dc3545',
    warning: '#ffc107',
    info: '#17a2b8',
    light: '#f8f9fa',
    dark: '#343a40'
  },
  // 构图建议
  composition: {
    ruleOfThirds: true,
    goldenRatio: true,
    symmetry: false
  },
  // 风格一致性
  style: {
    saturation: 1.1,
    brightness: 1.0,
    contrast: 1.05,
    warmth: 0.95
  }
};

// 图片命名规范
export const imageNamingConvention = {
  // 命名格式: type_purpose_description_size.format
  // 示例: scenic_list_forbidden-city_400x300.webp
  pattern: '${type}_${purpose}_${description}_${size}.${format}',
  // 类型前缀
  types: {
    banner: 'banner',
    scenic: 'scenic',
    hotel: 'hotel',
    route: 'route',
    food: 'food',
    avatar: 'avatar',
    icon: 'icon'
  },
  // 用途后缀
  purposes: {
    list: 'list',
    detail: 'detail',
    thumbnail: 'thumbnail',
    banner: 'banner',
    logo: 'logo',
    icon: 'icon'
  }
};

// 图片加载优化
export const imageOptimization = {
  // 延迟加载
  lazyLoading: true,
  // 预加载
  preload: ['banner'],
  // 响应式图片
  responsive: true,
  // 缓存策略
  cache: 'max-age=31536000'
};

// 图片Alt文本规范
export const altTextGuidelines = {
  // 基本格式: 类型 + 名称 + 描述
  format: '${type} - ${name} - ${description}',
  // 示例: 景点 - 故宫博物院 - 北京故宫全景图
  examples: {
    scenic: '景点 - {name} - {description}',
    hotel: '酒店 - {name} - {description}',
    route: '线路 - {name} - {description}',
    food: '餐饮 - {name} - {description}',
    avatar: '用户头像 - {username}',
    banner: '首页banner - {description}'
  }
};

export default {
  imageSizes,
  imageFormats,
  imageQuality,
  imageStyleGuide,
  imageNamingConvention,
  imageOptimization,
  altTextGuidelines
};