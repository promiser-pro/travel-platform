import { imageFormats, imageQuality } from '../assets/images/image-config.js';

// 图片优化服务
const imageOptimizationService = {
  // 检查浏览器是否支持WebP格式
  isWebPSupported() {
    const elem = document.createElement('canvas');
    return !!(elem.getContext && elem.getContext('2d')) && elem.toDataURL('image/webp').indexOf('data:image/webp') === 0;
  },

  // 获取最佳图片格式
  getBestImageFormat() {
    return this.isWebPSupported() ? imageFormats.preferred : imageFormats.fallback;
  },

  // 生成优化的图片URL
  generateOptimizedImageUrl(url, options = {}) {
    const {
      width,
      height,
      quality = imageQuality.webp,
      format = this.getBestImageFormat()
    } = options;

    // 如果是外部API生成的图片，确保使用正确的尺寸和格式
    if (url.includes('trae-api-cn.mchost.guru')) {
      // 提取现有的prompt
      const promptMatch = url.match(/prompt=([^&]+)/);
      const prompt = promptMatch ? promptMatch[1] : 'travel destination';
      
      // 构建新的URL
      const imageSize = width && height ? `${width}x${height}` : 'landscape_16_9';
      return `https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=${prompt}&image_size=${imageSize}`;
    }

    // 对于本地图片，可以添加压缩参数
    if (url.startsWith('/src/assets/images/')) {
      // 这里可以添加本地图片压缩逻辑
      return url;
    }

    return url;
  },

  // 压缩图片
  async compressImage(file, options = {}) {
    const {
      maxWidth = 1920,
      maxHeight = 1080,
      quality = imageQuality.webp,
      format = 'webp'
    } = options;

    return new Promise((resolve, reject) => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      const img = new Image();

      img.onload = () => {
        // 计算缩放比例
        let { width, height } = img;
        if (width > maxWidth || height > maxHeight) {
          const ratio = Math.min(maxWidth / width, maxHeight / height);
          width *= ratio;
          height *= ratio;
        }

        // 设置画布尺寸
        canvas.width = width;
        canvas.height = height;

        // 绘制图片
        ctx.drawImage(img, 0, 0, width, height);

        // 转换为指定格式
        canvas.toBlob(
          (blob) => {
            if (blob) {
              resolve(blob);
            } else {
              reject(new Error('压缩图片失败'));
            }
          },
          `image/${format}`,
          quality / 100
        );
      };

      img.onerror = () => {
        reject(new Error('加载图片失败'));
      };

      if (file instanceof File) {
        img.src = URL.createObjectURL(file);
      } else {
        img.src = file;
      }
    });
  },

  // 批量优化图片
  async batchOptimizeImages(images, options = {}) {
    const optimizedImages = [];

    for (const image of images) {
      try {
        const optimized = await this.compressImage(image, options);
        optimizedImages.push(optimized);
      } catch (error) {
        console.error('优化图片失败:', error);
        // 如果优化失败，使用原始图片
        optimizedImages.push(image);
      }
    }

    return optimizedImages;
  },

  // 计算图片大小
  calculateImageSize(url) {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        resolve({
          width: img.naturalWidth,
          height: img.naturalHeight,
          aspectRatio: img.naturalWidth / img.naturalHeight
        });
      };
      img.onerror = () => {
        resolve(null);
      };
      img.src = url;
    });
  },

  // 生成响应式图片源集
  generateSrcSet(url, sizes = []) {
    const srcSet = sizes.map(size => {
      const [width, height] = size.split('x');
      const optimizedUrl = this.generateOptimizedImageUrl(url, {
        width,
        height
      });
      return `${optimizedUrl} ${width}w`;
    }).join(', ');

    return srcSet;
  }
};

export default imageOptimizationService;