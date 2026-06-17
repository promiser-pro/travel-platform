// 图片管理服务
const imageService = {
  // 图片分辨率配置
  resolutions: {
    small: { width: 300, height: 200 },
    medium: { width: 600, height: 400 },
    large: { width: 1200, height: 800 }
  },
  
  // 图片缓存
  cache: new Map(),
  
  // 图片加载状态
  loadingImages: new Set(),
  
  // 生成图片URL
  generateImageUrl(route, resolution = 'medium') {
    const { width, height } = this.resolutions[resolution] || this.resolutions.medium;
    
    if (route.images) {
      if (typeof route.images === 'string' && route.images.includes(',')) {
        return route.images.split(',')[0];
      }
      return route.images;
    }
    
    // 根据地区和类型生成专属配图
    const prompt = `${route.region} ${route.type} travel route`;
    return `https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=${encodeURIComponent(prompt)}&image_size=landscape_16_9`;
  },
  
  // 生成不同分辨率的图片URL
  generateResponsiveImageUrls(route) {
    return {
      small: this.generateImageUrl(route, 'small'),
      medium: this.generateImageUrl(route, 'medium'),
      large: this.generateImageUrl(route, 'large')
    };
  },
  
  // 加载图片
  async loadImage(url) {
    // 检查缓存
    if (this.cache.has(url)) {
      return this.cache.get(url);
    }
    
    // 检查是否正在加载
    if (this.loadingImages.has(url)) {
      // 等待图片加载完成
      return new Promise((resolve) => {
        const checkLoading = () => {
          if (!this.loadingImages.has(url)) {
            resolve(this.cache.get(url) || url);
          } else {
            setTimeout(checkLoading, 100);
          }
        };
        checkLoading();
      });
    }
    
    // 标记为正在加载
    this.loadingImages.add(url);
    
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        this.cache.set(url, url);
        this.loadingImages.delete(url);
        resolve(url);
      };
      img.onerror = () => {
        // 加载失败，使用默认图片
        const defaultUrl = 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=travel%20route%20scenery&image_size=landscape_16_9';
        this.cache.set(url, defaultUrl);
        this.loadingImages.delete(url);
        resolve(defaultUrl);
      };
      img.src = url;
    });
  },
  
  // 批量加载图片
  async loadImages(urls) {
    const promises = urls.map(url => this.loadImage(url));
    return Promise.all(promises);
  },
  
  // 预加载线路图片
  async preloadRouteImages(routes) {
    const imageUrls = routes.map(route => this.generateImageUrl(route));
    return this.loadImages(imageUrls);
  },
  
  // 清除缓存
  clearCache() {
    this.cache.clear();
  },
  
  // 获取缓存大小
  getCacheSize() {
    return this.cache.size;
  }
};

export default imageService;