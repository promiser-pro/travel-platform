// 导入必要的依赖
import { ElLoading } from 'element-plus';
import errorService from './errorService';

// 加载状态管理服务
class LoadingService {
  constructor() {
    this.loadingInstances = new Map();
    this.loadingCount = 0;
  }

  // 显示加载状态
  showLoading(options = {}) {
    const {
      target = document.body,
      text = '加载中...',
      fullscreen = true,
      background = 'rgba(0, 0, 0, 0.7)'
    } = options;

    const loadingKey = target === document.body ? 'fullscreen' : target;
    
    // 如果已经存在相同目标的加载实例，先关闭
    if (this.loadingInstances.has(loadingKey)) {
      this.hideLoading(loadingKey);
    }

    const loadingInstance = ElLoading.service({
      target,
      text,
      fullscreen,
      background
    });

    this.loadingInstances.set(loadingKey, loadingInstance);
    this.loadingCount++;

    return loadingKey;
  }

  // 隐藏加载状态
  hideLoading(loadingKey = 'fullscreen') {
    if (this.loadingInstances.has(loadingKey)) {
      const loadingInstance = this.loadingInstances.get(loadingKey);
      loadingInstance.close();
      this.loadingInstances.delete(loadingKey);
      this.loadingCount = Math.max(0, this.loadingCount - 1);
    }
  }

  // 隐藏所有加载状态
  hideAllLoading() {
    // 确保 loadingInstances 是一个有效的 Map 对象
    if (this.loadingInstances && typeof this.loadingInstances.entries === 'function') {
      for (const [key, instance] of this.loadingInstances.entries()) {
        try {
          instance.close();
        } catch (error) {
          console.error('关闭加载实例失败:', error);
        }
      }
      this.loadingInstances.clear();
    }
    this.loadingCount = 0;
  }

  // 执行带加载状态的异步操作
  async withLoading(asyncFunction, options = {}) {
    const loadingKey = this.showLoading(options);
    
    try {
      const result = await asyncFunction();
      this.hideLoading(loadingKey);
      return result;
    } catch (error) {
      this.hideLoading(loadingKey);
      throw error;
    }
  }

  // 执行带加载状态和错误处理的异步操作
  async withLoadingAndErrorHandling(asyncFunction, options = {}) {
    const {
      errorCallback,
      retryCallback,
      ...loadingOptions
    } = options;

    try {
      return await this.withLoading(asyncFunction, loadingOptions);
    } catch (error) {
      // 处理错误
      if (error.name === 'AbortError' || error.message.includes('timeout')) {
        errorService.handleTimeoutError();
      } else {
        errorService.handleError(error);
      }

      // 执行错误回调
      if (errorCallback) {
        errorCallback(error);
      }

      // 如果提供了重试回调，直接执行重试，不显示弹窗
      if (retryCallback) {
        retryCallback();
      }

      throw error;
    }
  }
}

const loadingService = new LoadingService();
export default loadingService;