// URL构建服务
// 统一处理API URL的构建，确保URL格式的一致性

import serviceManager from './serviceManager.js';

// 延迟获取依赖服务
let apiConfigService;

class UrlBuilderService {
  constructor() {
    this.baseUrl = null;
    this.cache = new Map();
  }
  
  // 初始化
  async init() {
    try {
      apiConfigService = serviceManager.get('apiConfig');
      this.baseUrl = await apiConfigService.getApiBaseUrlRealTime();
      console.log('URL构建服务初始化成功，基础URL:', this.baseUrl);
    } catch (error) {
      console.error('URL构建服务初始化失败:', error);
      // 使用默认URL作为 fallback
      this.baseUrl = 'http://localhost:8080/api';
    }
  }
  
  // 获取API基础URL
  async getBaseUrl() {
    if (!this.baseUrl) {
      await this.init();
    }
    return this.baseUrl;
  }
  
  // 构建完整的API URL
  async buildUrl(endpoint, params = {}) {
    try {
      const baseUrl = await this.getBaseUrl();
      
      // 确保endpoint以斜杠开头
      if (!endpoint.startsWith('/')) {
        endpoint = `/${endpoint}`;
      }
      
      // 构建URL
      let url = `${baseUrl}${endpoint}`;
      
      // 添加查询参数
      if (Object.keys(params).length > 0) {
        const queryString = this.buildQueryString(params);
        url += `?${queryString}`;
      }
      
      return url;
    } catch (error) {
      console.error('构建URL失败:', error);
      throw error;
    }
  }
  
  // 构建查询字符串
  buildQueryString(params) {
    try {
      const searchParams = new URLSearchParams();
      
      // 递归处理嵌套对象
      const processParam = (key, value) => {
        if (value === null || value === undefined) {
          return;
        }
        
        if (Array.isArray(value)) {
          value.forEach(item => processParam(`${key}[]`, item));
        } else if (typeof value === 'object') {
          Object.keys(value).forEach(subKey => {
            processParam(`${key}.${subKey}`, value[subKey]);
          });
        } else {
          searchParams.append(key, value);
        }
      };
      
      Object.keys(params).forEach(key => {
        processParam(key, params[key]);
      });
      
      return searchParams.toString();
    } catch (error) {
      console.error('构建查询字符串失败:', error);
      return '';
    }
  }
  
  // 构建带缓存的URL
  async buildUrlWithCache(endpoint, params = {}) {
    try {
      // 生成缓存键
      const cacheKey = `${endpoint}_${JSON.stringify(params)}`;
      
      // 检查缓存
      if (this.cache.has(cacheKey)) {
        return this.cache.get(cacheKey);
      }
      
      // 构建URL
      const url = await this.buildUrl(endpoint, params);
      
      // 缓存URL
      this.cache.set(cacheKey, url);
      
      // 限制缓存大小
      if (this.cache.size > 100) {
        // 移除最早的缓存项
        const firstKey = this.cache.keys().next().value;
        this.cache.delete(firstKey);
      }
      
      return url;
    } catch (error) {
      console.error('构建带缓存的URL失败:', error);
      // 失败时回退到普通构建
      return this.buildUrl(endpoint, params);
    }
  }
  
  // 清除URL缓存
  clearCache() {
    this.cache.clear();
    console.log('URL缓存已清除');
  }
  
  // 获取缓存状态
  getCacheStatus() {
    return {
      size: this.cache.size,
      keys: Array.from(this.cache.keys())
    };
  }
  
  // 验证URL格式
  validateUrl(url) {
    try {
      new URL(url);
      return true;
    } catch (error) {
      return false;
    }
  }
  
  // 解析URL
  parseUrl(url) {
    try {
      const parsedUrl = new URL(url);
      return {
        protocol: parsedUrl.protocol,
        hostname: parsedUrl.hostname,
        port: parsedUrl.port,
        pathname: parsedUrl.pathname,
        search: parsedUrl.search,
        params: Object.fromEntries(parsedUrl.searchParams)
      };
    } catch (error) {
      console.error('解析URL失败:', error);
      return null;
    }
  }
  
  // 构建相对路径
  buildRelativePath(endpoint, params = {}) {
    try {
      // 确保endpoint以斜杠开头
      if (!endpoint.startsWith('/')) {
        endpoint = `/${endpoint}`;
      }
      
      // 构建路径
      let path = endpoint;
      
      // 添加查询参数
      if (Object.keys(params).length > 0) {
        const queryString = this.buildQueryString(params);
        path += `?${queryString}`;
      }
      
      return path;
    } catch (error) {
      console.error('构建相对路径失败:', error);
      return endpoint;
    }
  }
  
  // 构建完整的前端路由URL
  buildRouteUrl(route, params = {}) {
    try {
      // 确保路由以斜杠开头
      if (!route.startsWith('/')) {
        route = `/${route}`;
      }
      
      // 替换路由参数
      let url = route;
      Object.keys(params).forEach(key => {
        const placeholder = `:${key}`;
        if (url.includes(placeholder)) {
          url = url.replace(placeholder, params[key]);
        }
      });
      
      // 提取剩余的查询参数
      const queryParams = {};
      Object.keys(params).forEach(key => {
        const placeholder = `:${key}`;
        if (!route.includes(placeholder)) {
          queryParams[key] = params[key];
        }
      });
      
      // 添加查询参数
      if (Object.keys(queryParams).length > 0) {
        const queryString = this.buildQueryString(queryParams);
        url += `?${queryString}`;
      }
      
      return url;
    } catch (error) {
      console.error('构建路由URL失败:', error);
      return route;
    }
  }
}

// 导出单例
const urlBuilderService = new UrlBuilderService();

export default urlBuilderService;