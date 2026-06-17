// 数据转换服务
// 标准化数据格式，实现数据转换中间层

import serviceManager from './serviceManager.js';

// 延迟获取依赖服务
let loggerService;
let errorService;

class DataTransformService {
  constructor() {
    this.transformers = new Map();
    this.defaultTransformers = this._initDefaultTransformers();
  }
  
  // 初始化服务
  init() {
    try {
      loggerService = serviceManager.get('logger');
      errorService = serviceManager.get('error');
      if (loggerService) {
        loggerService.info('数据转换服务初始化成功', null, {
          type: 'data',
          action: 'init'
        });
      } else {
        console.log('数据转换服务初始化成功');
      }
    } catch (error) {
      console.error('数据转换服务初始化失败:', error);
    }
  }

  // 初始化默认转换器
  _initDefaultTransformers() {
    return {
      // 通用响应格式转换
      common: (data) => {
        if (!data) return null;
        
        // 标准化API响应格式
        if (data.code !== undefined && data.message !== undefined) {
          return {
            success: data.code === 200,
            data: data.data || null,
            message: data.message,
            code: data.code
          };
        }
        return data;
      },
      
      // 用户数据转换
      user: (data) => {
        if (!data) return null;
        
        if (Array.isArray(data)) {
          return data.map(user => this._transformUser(user));
        }
        return this._transformUser(data);
      },
      
      // 订单数据转换
      order: (data) => {
        if (!data) return null;
        
        if (Array.isArray(data)) {
          return data.map(order => this._transformOrder(order));
        }
        return this._transformOrder(data);
      },
      
      // 景点数据转换
      scenicSpot: (data) => {
        if (!data) return null;
        
        if (Array.isArray(data)) {
          return data.map(spot => this._transformScenicSpot(spot));
        }
        return this._transformScenicSpot(data);
      },
      
      // 酒店数据转换
      hotel: (data) => {
        if (!data) return null;
        
        if (Array.isArray(data)) {
          return data.map(hotel => this._transformHotel(hotel));
        }
        return this._transformHotel(data);
      }
    };
  }

  // 转换用户数据
  _transformUser(user) {
    return {
      id: user.id || user.userId || null,
      username: user.username || user.userName || '',
      email: user.email || '',
      phone: user.phone || user.phoneNumber || '',
      nickname: user.nickname || user.nickName || '',
      avatar: user.avatar || '',
      role: user.role || user.userRole || 'user',
      createTime: user.createTime || user.createdAt || null,
      lastLoginTime: user.lastLoginTime || user.lastLoginAt || null
    };
  }

  // 转换订单数据
  _transformOrder(order) {
    return {
      id: order.id || order.orderId || null,
      userId: order.userId || order.user_id || null,
      orderNo: order.orderNo || order.order_no || '',
      totalAmount: order.totalAmount || order.total_amount || 0,
      status: order.status || order.orderStatus || 'pending',
      createTime: order.createTime || order.createdAt || null,
      payTime: order.payTime || order.paidAt || null,
      items: order.items || order.orderItems || []
    };
  }

  // 转换景点数据
  _transformScenicSpot(spot) {
    return {
      id: spot.id || spot.spotId || null,
      name: spot.name || spot.spotName || '',
      description: spot.description || '',
      address: spot.address || '',
      price: spot.price || 0,
      rating: spot.rating || 0,
      images: spot.images || spot.imageUrls || [],
      openingHours: spot.openingHours || spot.openTime || ''
    };
  }

  // 转换酒店数据
  _transformHotel(hotel) {
    return {
      id: hotel.id || hotel.hotelId || null,
      name: hotel.name || hotel.hotelName || '',
      description: hotel.description || '',
      address: hotel.address || '',
      price: hotel.price || 0,
      rating: hotel.rating || 0,
      images: hotel.images || hotel.imageUrls || [],
      facilities: hotel.facilities || []
    };
  }

  // 注册自定义转换器
  registerTransformer(type, transformer) {
    if (typeof transformer !== 'function') {
      throw new Error('转换器必须是一个函数');
    }
    this.transformers.set(type, transformer);
    if (loggerService) {
      loggerService.info(`注册了自定义转换器: ${type}`, null, {
        type: 'data',
        action: 'transform'
      });
    }
  }

  // 转换数据
  transform(type, data) {
    try {
      // 优先使用自定义转换器
      if (this.transformers.has(type)) {
        const transformer = this.transformers.get(type);
        return transformer(data);
      }
      
      // 使用默认转换器
      if (this.defaultTransformers[type]) {
        return this.defaultTransformers[type](data);
      }
      
      // 使用通用转换器
      return this.defaultTransformers.common(data);
    } catch (error) {
      if (loggerService) {
        loggerService.error(`转换数据失败 (${type})`, {
          error: error.message,
          stack: error.stack
        }, {
          type: 'data',
          action: 'error'
        });
      }
      if (errorService) {
        errorService.handleError(error);
      }
      return data; // 转换失败时返回原始数据
    }
  }

  // 批量转换数据
  batchTransform(type, dataArray) {
    try {
      if (!Array.isArray(dataArray)) {
        return this.transform(type, dataArray);
      }
      
      return dataArray.map(item => this.transform(type, item));
    } catch (error) {
      if (loggerService) {
        loggerService.error(`批量转换数据失败 (${type})`, {
          error: error.message,
          stack: error.stack
        }, {
          type: 'data',
          action: 'error'
        });
      }
      if (errorService) {
        errorService.handleError(error);
      }
      return dataArray; // 转换失败时返回原始数据
    }
  }

  // 转换请求数据
  transformRequest(type, data) {
    try {
      // 这里可以根据需要实现请求数据的转换
      // 例如将前端格式转换为后端期望的格式
      return data;
    } catch (error) {
      if (loggerService) {
        loggerService.error(`转换请求数据失败 (${type})`, {
          error: error.message,
          stack: error.stack
        }, {
          type: 'data',
          action: 'error'
        });
      }
      if (errorService) {
        errorService.handleError(error);
      }
      return data; // 转换失败时返回原始数据
    }
  }

  // 验证数据格式
  validateData(type, data) {
    try {
      switch (type) {
        case 'user':
          return this._validateUser(data);
        case 'order':
          return this._validateOrder(data);
        case 'scenicSpot':
          return this._validateScenicSpot(data);
        case 'hotel':
          return this._validateHotel(data);
        default:
          return { valid: true, errors: [] };
      }
    } catch (error) {
      if (loggerService) {
        loggerService.error(`验证数据失败 (${type})`, {
          error: error.message,
          stack: error.stack
        }, {
          type: 'data',
          action: 'error'
        });
      }
      if (errorService) {
        errorService.handleError(error);
      }
      return { valid: false, errors: [error.message] };
    }
  }

  // 验证用户数据
  _validateUser(user) {
    const errors = [];
    
    if (!user.username || typeof user.username !== 'string') {
      errors.push('用户名必须是字符串');
    }
    
    if (user.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(user.email)) {
      errors.push('邮箱格式不正确');
    }
    
    return {
      valid: errors.length === 0,
      errors
    };
  }

  // 验证订单数据
  _validateOrder(order) {
    const errors = [];
    
    if (!order.userId) {
      errors.push('订单必须关联用户');
    }
    
    if (order.totalAmount === undefined || order.totalAmount < 0) {
      errors.push('订单金额必须大于等于0');
    }
    
    return {
      valid: errors.length === 0,
      errors
    };
  }

  // 验证景点数据
  _validateScenicSpot(spot) {
    const errors = [];
    
    if (!spot.name || typeof spot.name !== 'string') {
      errors.push('景点名称必须是字符串');
    }
    
    if (spot.price === undefined || spot.price < 0) {
      errors.push('景点价格必须大于等于0');
    }
    
    return {
      valid: errors.length === 0,
      errors
    };
  }

  // 验证酒店数据
  _validateHotel(hotel) {
    const errors = [];
    
    if (!hotel.name || typeof hotel.name !== 'string') {
      errors.push('酒店名称必须是字符串');
    }
    
    if (hotel.price === undefined || hotel.price < 0) {
      errors.push('酒店价格必须大于等于0');
    }
    
    return {
      valid: errors.length === 0,
      errors
    };
  }

  // 格式化日期
  formatDate(date, format = 'YYYY-MM-DD HH:mm:ss') {
    try {
      if (!date) return null;
      
      const d = new Date(date);
      if (isNaN(d.getTime())) return null;
      
      const year = d.getFullYear();
      const month = String(d.getMonth() + 1).padStart(2, '0');
      const day = String(d.getDate()).padStart(2, '0');
      const hours = String(d.getHours()).padStart(2, '0');
      const minutes = String(d.getMinutes()).padStart(2, '0');
      const seconds = String(d.getSeconds()).padStart(2, '0');
      
      return format
        .replace('YYYY', year)
        .replace('MM', month)
        .replace('DD', day)
        .replace('HH', hours)
        .replace('mm', minutes)
        .replace('ss', seconds);
    } catch (error) {
      if (loggerService) {
        loggerService.error('格式化日期失败', {
          error: error.message,
          stack: error.stack
        }, {
          type: 'data',
          action: 'error'
        });
      }
      return date;
    }
  }

  // 格式化金额
  formatCurrency(amount, currency = '¥') {
    try {
      if (amount === undefined || amount === null) return `${currency}0.00`;
      
      const num = parseFloat(amount);
      if (isNaN(num)) return `${currency}0.00`;
      
      return `${currency}${num.toFixed(2)}`;
    } catch (error) {
      if (loggerService) {
        loggerService.error('格式化金额失败', {
          error: error.message,
          stack: error.stack
        }, {
          type: 'data',
          action: 'error'
        });
      }
      return amount;
    }
  }

  // 深拷贝数据
  deepClone(data) {
    try {
      return JSON.parse(JSON.stringify(data));
    } catch (error) {
      if (loggerService) {
        loggerService.error('深拷贝数据失败', {
          error: error.message,
          stack: error.stack
        }, {
          type: 'data',
          action: 'error'
        });
      }
      return data;
    }
  }

  // 合并数据
  mergeData(target, source) {
    try {
      if (!source) return target;
      
      const result = this.deepClone(target) || {};
      
      Object.keys(source).forEach(key => {
        if (source[key] !== undefined && source[key] !== null) {
          if (typeof source[key] === 'object' && !Array.isArray(source[key])) {
            result[key] = this.mergeData(result[key], source[key]);
          } else {
            result[key] = source[key];
          }
        }
      });
      
      return result;
    } catch (error) {
      if (loggerService) {
        loggerService.error('合并数据失败', {
          error: error.message,
          stack: error.stack
        }, {
          type: 'data',
          action: 'error'
        });
      }
      return target;
    }
  }

  // 提取数据中的特定字段
  extractFields(data, fields) {
    try {
      if (!data) return null;
      
      if (Array.isArray(data)) {
        return data.map(item => this.extractFields(item, fields));
      }
      
      const result = {};
      fields.forEach(field => {
        if (data[field] !== undefined) {
          result[field] = data[field];
        }
      });
      
      return result;
    } catch (error) {
      if (loggerService) {
        loggerService.error('提取字段失败', {
          error: error.message,
          stack: error.stack
        }, {
          type: 'data',
          action: 'error'
        });
      }
      return data;
    }
  }
}

// 导出单例
const dataTransformService = new DataTransformService();

export default dataTransformService;