/**
 * 模块类型检测器
 * 根据配置文件和模块特征自动判断模块类型
 */
class ModuleTypeDetector {
  /**
   * 检测模块类型
   * @param {Object} config - 模块配置对象
   * @param {string} moduleName - 模块名称
   * @returns {string} 模块类型：static, quasi, dynamic
   */
  static detectModuleType(config, moduleName) {
    // 1. 首先检查开发者显式声明
    if (config.type) {
      return this.validateModuleType(config.type);
    }

    // 2. 根据命名约定推断
    const typeFromName = this.inferTypeFromName(moduleName);
    if (typeFromName) {
      return typeFromName;
    }

    // 3. 根据数据特征分析
    const typeFromFields = this.inferTypeFromFields(config.fields || []);
    if (typeFromFields) {
      return typeFromFields;
    }

    // 4. 默认类型
    return 'static';
  }

  /**
   * 验证模块类型是否有效
   * @param {string} type - 模块类型
   * @returns {string} 验证后的模块类型
   */
  static validateModuleType(type) {
    const validTypes = ['static', 'quasi', 'dynamic'];
    return validTypes.includes(type) ? type : 'static';
  }

  /**
   * 根据模块名称推断类型
   * @param {string} moduleName - 模块名称
   * @returns {string|null} 推断的模块类型
   */
  static inferTypeFromName(moduleName) {
    const name = moduleName.toLowerCase();
    
    // 静态模块命名模式
    if (name.includes('list') || name.includes('dictionary') || name.includes('recommend') || name.includes('hot')) {
      return 'static';
    }
    
    // 准静态模块命名模式
    if (name.includes('detail') || name.includes('review') || name.includes('info')) {
      return 'quasi';
    }
    
    // 动态模块命名模式
    if (name.includes('order') || name.includes('profile') || name.includes('payment') || name.includes('favorite')) {
      return 'dynamic';
    }
    
    return null;
  }

  /**
   * 根据字段特征推断类型
   * @param {Array} fields - 模块字段列表
   * @returns {string|null} 推断的模块类型
   */
  static inferTypeFromFields(fields) {
    const fieldSet = new Set(fields.map(f => f.toLowerCase()));
    
    // 动态模块特征字段
    if (fieldSet.has('userid') || fieldSet.has('status') || fieldSet.has('createdat') || fieldSet.has('updatedat')) {
      return 'dynamic';
    }
    
    // 准静态模块特征字段
    if (fieldSet.has('rating') || fieldSet.has('reviewcount') || fieldSet.has('comments')) {
      return 'quasi';
    }
    
    // 静态模块特征字段
    if (fieldSet.has('id') && fieldSet.has('name') && fieldSet.has('image')) {
      return 'static';
    }
    
    return null;
  }

  /**
   * 生成模块配置建议
   * @param {Object} config - 模块配置对象
   * @param {string} moduleName - 模块名称
   * @returns {Object} 增强后的模块配置
   */
  static generateModuleConfig(config, moduleName) {
    const type = this.detectModuleType(config, moduleName);
    
    // 根据类型生成默认配置
    const defaultConfig = {
      type,
      uiTemplate: config.uiTemplate || this.getDefaultUITemplate(type),
      pollingInterval: config.pollingInterval || this.getDefaultPollingInterval(type),
      dataSource: config.dataSource || this.getDefaultDataSource(type),
      api: config.api || this.getDefaultAPIConfig(type, moduleName),
      fields: config.fields || this.getDefaultFields(type)
    };
    
    return {
      ...config,
      ...defaultConfig
    };
  }

  /**
   * 获取默认UI模板
   * @param {string} type - 模块类型
   * @returns {string} 默认UI模板
   */
  static getDefaultUITemplate(type) {
    switch (type) {
      case 'static':
        return 'cardGrid';
      case 'quasi':
        return 'detailPage';
      case 'dynamic':
        return 'formList';
      default:
        return 'cardGrid';
    }
  }

  /**
   * 获取默认轮询间隔
   * @param {string} type - 模块类型
   * @returns {number} 默认轮询间隔（秒）
   */
  static getDefaultPollingInterval(type) {
    switch (type) {
      case 'static':
        return 7200; // 2小时
      case 'quasi':
        return 1800; // 30分钟
      case 'dynamic':
        return 0; // 动态模块不轮询
      default:
        return 7200;
    }
  }

  /**
   * 获取默认数据源
   * @param {string} type - 模块类型
   * @returns {string} 默认数据源
   */
  static getDefaultDataSource(type) {
    switch (type) {
      case 'static':
        return 'mock + polling';
      case 'quasi':
        return 'cache + polling';
      case 'dynamic':
        return 'api';
      default:
        return 'mock + polling';
    }
  }

  /**
   * 获取默认API配置
   * @param {string} type - 模块类型
   * @param {string} moduleName - 模块名称
   * @returns {Object} 默认API配置
   */
  static getDefaultAPIConfig(type, moduleName) {
    const normalizedName = moduleName.replace(/_/g, '/');
    return {
      list: `/api/v1/${normalizedName}`,
      detail: `/api/v1/${normalizedName}/{id}`
    };
  }

  /**
   * 获取默认字段
   * @param {string} type - 模块类型
   * @returns {Array} 默认字段列表
   */
  static getDefaultFields(type) {
    switch (type) {
      case 'static':
        return ['id', 'name', 'image', 'tags', 'price'];
      case 'quasi':
        return ['id', 'name', 'image', 'description', 'rating', 'reviewCount'];
      case 'dynamic':
        return ['id', 'name', 'status', 'createdAt', 'updatedAt'];
      default:
        return ['id', 'name', 'image'];
    }
  }
}

export default ModuleTypeDetector;