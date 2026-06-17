// 错误处理工具
export const errorHandler = {
  // 处理API错误
  handleApiError: (error) => {
    const errorMessage = error.message || '网络请求失败';
    console.error('API错误:', errorMessage);
    return errorMessage;
  },
  
  // 处理表单验证错误
  handleFormError: (errors) => {
    const errorMessages = [];
    for (const field in errors) {
      if (errors[field]) {
        errorMessages.push(`${field}: ${errors[field]}`);
      }
    }
    return errorMessages.join('\n');
  }
};

// 本地存储工具
export const storage = {
  // 设置存储
  set: (key, value) => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      console.error('存储数据失败:', error);
    }
  },
  
  // 获取存储
  get: (key, defaultValue = null) => {
    try {
      const value = localStorage.getItem(key);
      return value ? JSON.parse(value) : defaultValue;
    } catch (error) {
      console.error('读取数据失败:', error);
      return defaultValue;
    }
  },
  
  // 删除存储
  remove: (key) => {
    try {
      localStorage.removeItem(key);
    } catch (error) {
      console.error('删除数据失败:', error);
    }
  },
  
  // 清空存储
  clear: () => {
    try {
      localStorage.clear();
    } catch (error) {
      console.error('清空数据失败:', error);
    }
  }
};

// 表单验证工具
export const validator = {
  // 验证必填项
  required: (value, message = '此字段为必填项') => {
    if (!value || (typeof value === 'string' && value.trim() === '')) {
      return message;
    }
    return '';
  },
  
  // 验证邮箱
  email: (value, message = '请输入有效的邮箱地址') => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (value && !emailRegex.test(value)) {
      return message;
    }
    return '';
  },
  
  // 验证手机号
  phone: (value, message = '请输入有效的手机号码') => {
    const phoneRegex = /^1[3-9]\d{9}$/;
    if (value && !phoneRegex.test(value)) {
      return message;
    }
    return '';
  },
  
  // 验证数字范围
  numberRange: (value, min, max, message = `请输入${min}到${max}之间的数字`) => {
    const num = Number(value);
    if (value && (isNaN(num) || num < min || num > max)) {
      return message;
    }
    return '';
  },
  
  // 验证字符串长度
  stringLength: (value, min, max, message = `长度应在${min}到${max}之间`) => {
    if (value && (value.length < min || value.length > max)) {
      return message;
    }
    return '';
  }
};

// 日期时间工具
export const dateUtil = {
  // 格式化日期
  formatDate: (date, format = 'YYYY-MM-DD') => {
    if (!date) return '';
    const d = new Date(date);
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
  },
  
  // 计算日期差
  daysBetween: (startDate, endDate) => {
    const start = new Date(startDate);
    const end = new Date(endDate);
    const diffTime = Math.abs(end - start);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  }
};

// 工具函数
export const utils = {
  // 生成随机ID
  generateId: () => {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
  },
  
  // 深拷贝
  deepClone: (obj) => {
    return JSON.parse(JSON.stringify(obj));
  },
  
  // 防抖
  debounce: (func, wait) => {
    let timeout;
    return function executedFunction(...args) {
      const later = () => {
        clearTimeout(timeout);
        func(...args);
      };
      clearTimeout(timeout);
      timeout = setTimeout(later, wait);
    };
  },
  
  // 节流
  throttle: (func, limit) => {
    let inThrottle;
    return function executedFunction(...args) {
      if (!inThrottle) {
        func.apply(this, args);
        inThrottle = true;
        setTimeout(() => inThrottle = false, limit);
      }
    };
  }
};

export default {
  errorHandler,
  storage,
  validator,
  dateUtil,
  utils
};