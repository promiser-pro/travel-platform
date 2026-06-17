// 服务管理模块
// 集中管理所有服务的初始化和访问，减少模块间依赖

class ServiceManager {
  constructor() {
    this.services = new Map();
    this.isInitialized = false;
  }

  // 注册服务
  register(name, service) {
    if (!name || !service) {
      throw new Error('服务名称和服务实例不能为空');
    }
    
    this.services.set(name, service);
    if (import.meta.env.DEV) {
      console.log(`服务已注册: ${name}`);
    }
  }

  // 获取服务
  get(name) {
    if (!this.services.has(name)) {
      throw new Error(`服务未注册: ${name}`);
    }
    return this.services.get(name);
  }

  // 检查服务是否注册
  has(name) {
    return this.services.has(name);
  }

  // 初始化所有服务
  async init() {
    if (this.isInitialized) {
      if (import.meta.env.DEV) {
        console.log('服务管理器已经初始化');
      }
      return;
    }

    if (import.meta.env.DEV) {
      console.log('开始初始化服务...');
    }

    // 按依赖顺序初始化服务
    const initOrder = [
      'logger',
      'error',
      'storage',
      'apiConfig',
      'apiHealth',
      'apiRateLimit',
      'requestQueue',
      'urlBuilder',
      'dataTransform',
      'validation',
      'api',
      'auth',
      'dataClassification',
      'dataServiceFactory',
      'mockData'
    ];

    let allServicesInitialized = true;

    for (const serviceName of initOrder) {
      try {
        const service = this.services.get(serviceName);
        if (service && typeof service.init === 'function') {
          await service.init();
          if (import.meta.env.DEV) {
            console.log(`服务初始化成功: ${serviceName}`);
          }
        }
      } catch (error) {
        if (import.meta.env.DEV) {
          console.error(`服务初始化失败: ${serviceName}`, error);
        }
        allServicesInitialized = false;
      }
    }

    this.isInitialized = allServicesInitialized;
    if (import.meta.env.DEV) {
      console.log(`服务初始化${allServicesInitialized ? '完成' : '部分失败'}`);
    }
  }

  // 销毁所有服务
  destroy() {
    if (import.meta.env.DEV) {
      console.log('开始销毁服务...');
    }
    
    this.services.forEach((service, name) => {
      if (typeof service.destroy === 'function') {
        try {
          service.destroy();
          if (import.meta.env.DEV) {
            console.log(`服务销毁成功: ${name}`);
          }
        } catch (error) {
          if (import.meta.env.DEV) {
            console.error(`服务销毁失败: ${name}`, error);
          }
        }
      }
    });

    this.services.clear();
    this.isInitialized = false;
    if (import.meta.env.DEV) {
      console.log('服务销毁完成');
    }
  }

  // 获取所有服务
  getAll() {
    return Object.fromEntries(this.services);
  }

  // 获取服务数量
  size() {
    return this.services.size;
  }
}

// 导出单例
const serviceManager = new ServiceManager();

export default serviceManager;