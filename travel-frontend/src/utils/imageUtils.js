import { imageSizes, imageFormats, imageQuality, imageNamingConvention, altTextGuidelines } from '../assets/images/image-config.js';

// 图片URL生成器
export const generateImageUrl = (type, purpose, description, size, format = imageFormats.preferred) => {
  // 生成符合命名规范的图片文件名
  const fileName = imageNamingConvention.pattern
    .replace('${type}', type)
    .replace('${purpose}', purpose)
    .replace('${description}', description.toLowerCase().replace(/\s+/g, '-'))
    .replace('${size}', size)
    .replace('${format}', format);
  
  // 返回完整的图片URL
  return `/src/assets/images/${type}/${fileName}`;
};

// 生成响应式图片URL
export const generateResponsiveImageUrl = (type, purpose, description) => {
  const sizes = imageSizes[type];
  if (!sizes) return null;
  
  const urls = {};
  for (const [key, size] of Object.entries(sizes)) {
    urls[key] = generateImageUrl(type, purpose, description, size);
  }
  
  return urls;
};

// 生成图片Alt文本
export const generateAltText = (type, name, description = '') => {
  const example = altTextGuidelines.examples[type];
  if (!example) return `${type} - ${name}`;
  
  return example
    .replace('{name}', name)
    .replace('{description}', description)
    .replace('{username}', name);
};

// 图片加载优化 - 延迟加载
export const lazyLoadImage = (imgElement, src) => {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        imgElement.src = src;
        observer.unobserve(imgElement);
      }
    });
  });
  
  observer.observe(imgElement);
  return observer;
};

// 图片预加载
export const preloadImages = (imageUrls) => {
  imageUrls.forEach(url => {
    const img = new Image();
    img.src = url;
  });
};

// 生成图片尺寸信息
export const getImageSize = (type, purpose) => {
  const sizes = imageSizes[type];
  if (!sizes) return null;
  
  return sizes[purpose] || null;
};

// 验证图片格式
export const validateImageFormat = (format) => {
  const validFormats = ['webp', 'jpg', 'jpeg', 'png', 'gif'];
  return validFormats.includes(format.toLowerCase());
};

// 生成图片质量参数
export const getImageQuality = (format) => {
  return imageQuality[format.toLowerCase()] || 80;
};

// 图片压缩建议
export const getCompressionSuggestion = (fileSize, format) => {
  const thresholds = {
    webp: 200 * 1024, // 200KB
    jpg: 300 * 1024,  // 300KB
    png: 400 * 1024   // 400KB
  };
  
  const threshold = thresholds[format] || 300 * 1024;
  
  if (fileSize > threshold) {
    return {
      compressed: true,
      recommendedQuality: getImageQuality(format) - 10,
      message: `图片大小 ${(fileSize / 1024).toFixed(2)}KB 超过推荐阈值 ${(threshold / 1024).toFixed(2)}KB，建议压缩`
    };
  }
  
  return {
    compressed: false,
    recommendedQuality: getImageQuality(format),
    message: `图片大小 ${(fileSize / 1024).toFixed(2)}KB 在推荐范围内`
  };
};

// 生成图片占位符
export const generatePlaceholder = (width, height, text = '加载中...') => {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#f8f9fa';
  ctx.fillRect(0, 0, width, height);
  
  ctx.fillStyle = '#6c757d';
  ctx.font = '14px Arial';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, width / 2, height / 2);
  
  return canvas.toDataURL('image/png');
};

export default {
  generateImageUrl,
  generateResponsiveImageUrl,
  generateAltText,
  lazyLoadImage,
  preloadImages,
  getImageSize,
  validateImageFormat,
  getImageQuality,
  getCompressionSuggestion,
  generatePlaceholder
};