// 输入验证服务
// 实现全面的参数验证，确保数据的有效性和安全性

import serviceManager from './serviceManager.js';

class ValidationService {
  constructor() {
    this.rules = this._initRules();
    this.customValidators = new Map();
    this.loggerService = null;
    this.errorService = null;
  }

  // 初始化服务
  init() {
    try {
      this.loggerService = serviceManager.get('logger');
      this.errorService = serviceManager.get('error');
      if (this.loggerService) {
        this.loggerService.info('验证服务初始化成功', null, {
          type: 'validation',
          action: 'init'
        });
      }
    } catch (error) {
      console.error('验证服务初始化失败:', error);
    }
  }

  // 初始化验证规则
  _initRules() {
    return {
      // 必需字段
      required: (value, message) => {
        if (value === undefined || value === null || value === '') {
          return message || '此字段为必填项';
        }
        if (Array.isArray(value) && value.length === 0) {
          return message || '此字段为必填项';
        }
        return null;
      },

      // 最小长度
      minLength: (value, min, message) => {
        if (value && value.length < min) {
          return message || `最少需要${min}个字符`;
        }
        return null;
      },

      // 最大长度
      maxLength: (value, max, message) => {
        if (value && value.length > max) {
          return message || `最多允许${max}个字符`;
        }
        return null;
      },

      // 最小值
      min: (value, min, message) => {
        const num = parseFloat(value);
        if (!isNaN(num) && num < min) {
          return message || `最小值为${min}`;
        }
        return null;
      },

      // 最大值
      max: (value, max, message) => {
        const num = parseFloat(value);
        if (!isNaN(num) && num > max) {
          return message || `最大值为${max}`;
        }
        return null;
      },

      // 邮箱格式
      email: (value, message) => {
        if (value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
          return message || '请输入有效的邮箱地址';
        }
        return null;
      },

      // 手机号格式
      phone: (value, message) => {
        if (value && !/^1[3-9]\d{9}$/.test(value)) {
          return message || '请输入有效的手机号';
        }
        return null;
      },

      // 密码强度
      password: (value, message) => {
        if (value) {
          if (value.length < 6) {
            return message || '密码长度至少为6位';
          }
          if (!/^[a-zA-Z0-9!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]+$/.test(value)) {
            return message || '密码包含非法字符';
          }
        }
        return null;
      },

      // 数字
      number: (value, message) => {
        if (value !== '' && isNaN(value)) {
          return message || '请输入有效的数字';
        }
        return null;
      },

      // 整数
      integer: (value, message) => {
        if (value !== '' && !Number.isInteger(Number(value))) {
          return message || '请输入有效的整数';
        }
        return null;
      },

      // 正整数
      positiveInteger: (value, message) => {
        const num = Number(value);
        if (value !== '' && (!Number.isInteger(num) || num <= 0)) {
          return message || '请输入有效的正整数';
        }
        return null;
      },

      // 非负数
      nonNegative: (value, message) => {
        const num = parseFloat(value);
        if (value !== '' && (!isNaN(num) && num < 0)) {
          return message || '请输入非负数';
        }
        return null;
      },

      // URL格式
      url: (value, message) => {
        if (value) {
          try {
            new URL(value);
          } catch {
            return message || '请输入有效的URL';
          }
        }
        return null;
      },

      // 身份证号
      idCard: (value, message) => {
        if (value && !/^[1-9]\d{5}(18|19|20)\d{2}(0[1-9]|1[0-2])(0[1-9]|[12]\d|3[01])\d{3}[\dXx]$/.test(value)) {
          return message || '请输入有效的身份证号';
        }
        return null;
      },

      // 日期格式
      date: (value, message) => {
        if (value) {
          const date = new Date(value);
          if (isNaN(date.getTime())) {
            return message || '请输入有效的日期';
          }
        }
        return null;
      },

      // 时间格式
      time: (value, message) => {
        if (value && !/^([01]?[0-9]|2[0-3]):[0-5][0-9](:[0-5][0-9])?$/.test(value)) {
          return message || '请输入有效的时间格式';
        }
        return null;
      },

      // 日期时间格式
      datetime: (value, message) => {
        if (value) {
          const date = new Date(value);
          if (isNaN(date.getTime())) {
            return message || '请输入有效的日期时间';
          }
        }
        return null;
      },

      // 正则表达式
      pattern: (value, pattern, message) => {
        if (value && !pattern.test(value)) {
          return message || '输入格式不正确';
        }
        return null;
      },

      // 数组长度
      arrayLength: (value, min, max, message) => {
        if (Array.isArray(value)) {
          if (min !== undefined && value.length < min) {
            return message || `最少需要${min}个元素`;
          }
          if (max !== undefined && value.length > max) {
            return message || `最多允许${max}个元素`;
          }
        }
        return null;
      },

      // 唯一性（用于表单中不重复的字段）
      unique: (value, items, field, message) => {
        if (value && items && Array.isArray(items)) {
          const exists = items.some(item => item[field] === value);
          if (exists) {
            return message || '该值已存在';
          }
        }
        return null;
      },

      // 确认密码
      confirm: (value, confirmValue, message) => {
        if (value !== confirmValue) {
          return message || '两次输入不一致';
        }
        return null;
      }
    };
  }

  // 注册自定义验证器
  registerValidator(name, validator) {
    if (typeof validator !== 'function') {
      throw new Error('验证器必须是一个函数');
    }
    this.customValidators.set(name, validator);
    if (this.loggerService) {
      this.loggerService.info(`注册了自定义验证器: ${name}`, null, {
        type: 'validation',
        action: 'register'
      });
    }
  }

  // 验证单个值
  validateValue(value, rules = []) {
    const errors = [];

    rules.forEach(rule => {
      let ruleName, params, message;

      if (typeof rule === 'string') {
        ruleName = rule;
        params = [];
        message = null;
      } else if (Array.isArray(rule)) {
        [ruleName, ...params] = rule;
        message = typeof params[params.length - 1] === 'string' ? params.pop() : null;
      } else if (typeof rule === 'object') {
        ruleName = Object.keys(rule)[0];
        const ruleConfig = rule[ruleName];
        if (Array.isArray(ruleConfig)) {
          [params, message] = ruleConfig;
          if (typeof message !== 'string') {
            message = null;
          }
        } else if (typeof ruleConfig === 'string') {
          params = [];
          message = ruleConfig;
        } else {
          params = [];
          message = null;
        }
      }

      let error;
      if (this.rules[ruleName]) {
        error = this.rules[ruleName](value, ...params, message);
      } else if (this.customValidators.has(ruleName)) {
        const validator = this.customValidators.get(ruleName);
        error = validator(value, ...params, message);
      } else {
        if (this.loggerService) {
          this.loggerService.warn(`未知的验证规则: ${ruleName}`, null, {
            type: 'validation',
            action: 'unknown_rule'
          });
        }
      }

      if (error) {
        errors.push(error);
      }
    });

    return {
      valid: errors.length === 0,
      errors
    };
  }

  // 验证对象
  validateObject(obj, rules = {}) {
    const errors = {};
    let isValid = true;

    Object.keys(rules).forEach(field => {
      const fieldRules = rules[field];
      const value = obj[field];
      const validationResult = this.validateValue(value, fieldRules);

      if (!validationResult.valid) {
        errors[field] = validationResult.errors;
        isValid = false;
      }
    });

    return {
      valid: isValid,
      errors
    };
  }

  // 验证表单
  validateForm(formData, rules = {}) {
    try {
      const result = this.validateObject(formData, rules);
      
      if (!result.valid && this.loggerService) {
        this.loggerService.info('表单验证失败', { errors: result.errors }, {
          type: 'validation',
          action: 'form_validation_failed'
        });
      }
      
      return result;
    } catch (error) {
      if (this.loggerService) {
        this.loggerService.error('表单验证错误', { error: error.message }, {
          type: 'validation',
          action: 'error'
        });
      }
      if (this.errorService) {
        this.errorService.handleError(error);
      }
      return {
        valid: false,
        errors: { form: ['验证过程中发生错误'] }
      };
    }
  }

  // 验证API请求参数
  validateRequestParams(params, rules = {}) {
    try {
      const result = this.validateObject(params, rules);
      
      if (!result.valid && this.loggerService) {
        this.loggerService.info('请求参数验证失败', { errors: result.errors }, {
          type: 'validation',
          action: 'request_validation_failed'
        });
      }
      
      return result;
    } catch (error) {
      if (this.loggerService) {
        this.loggerService.error('请求参数验证错误', { error: error.message }, {
          type: 'validation',
          action: 'error'
        });
      }
      if (this.errorService) {
        this.errorService.handleError(error);
      }
      return {
        valid: false,
        errors: { params: ['参数验证过程中发生错误'] }
      };
    }
  }

  // 批量验证
  validateBatch(items, rules = {}) {
    const results = [];
    let allValid = true;

    items.forEach((item, index) => {
      const result = this.validateObject(item, rules);
      results.push({
        index,
        ...result
      });
      if (!result.valid) {
        allValid = false;
      }
    });

    return {
      valid: allValid,
      results
    };
  }

  // 清理输入值
  sanitizeValue(value, type = 'string') {
    try {
      switch (type) {
        case 'string':
          return value ? String(value).trim() : '';
        case 'number':
          return parseFloat(value) || 0;
        case 'integer':
          return parseInt(value) || 0;
        case 'boolean':
          return Boolean(value);
        case 'array':
          return Array.isArray(value) ? value : [];
        case 'object':
          return typeof value === 'object' && value !== null ? value : {};
        default:
          return value;
      }
    } catch (error) {
      if (this.loggerService) {
        this.loggerService.error('清理输入值错误', { error: error.message, type }, {
          type: 'validation',
          action: 'sanitize_error'
        });
      }
      return value;
    }
  }

  // 清理对象
  sanitizeObject(obj, schema = {}) {
    const result = {};

    Object.keys(schema).forEach(key => {
      const type = schema[key];
      const value = obj[key];
      result[key] = this.sanitizeValue(value, type);
    });

    return result;
  }

  // 检查是否为空
  isEmpty(value) {
    if (value === undefined || value === null || value === '') {
      return true;
    }
    if (Array.isArray(value) && value.length === 0) {
      return true;
    }
    if (typeof value === 'object' && Object.keys(value).length === 0) {
      return true;
    }
    return false;
  }

  // 检查是否为有效的JSON
  isValidJSON(str) {
    try {
      JSON.parse(str);
      return true;
    } catch {
      return false;
    }
  }

  // 检查是否为有效的邮箱
  isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  // 检查是否为有效的手机号
  isValidPhone(phone) {
    return /^1[3-9]\d{9}$/.test(phone);
  }

  // 检查是否为有效的URL
  isValidUrl(url) {
    try {
      new URL(url);
      return true;
    } catch {
      return false;
    }
  }

  // 检查是否为有效的身份证号
  isValidIdCard(idCard) {
    return /^[1-9]\d{5}(18|19|20)\d{2}(0[1-9]|1[0-2])(0[1-9]|[12]\d|3[01])\d{3}[\dXx]$/.test(idCard);
  }

  // 生成验证规则
  generateRules(fieldType, options = {}) {
    const rules = [];

    if (options.required) {
      rules.push('required');
    }

    switch (fieldType) {
      case 'text':
      case 'textarea':
        if (options.minLength) {
          rules.push(['minLength', options.minLength]);
        }
        if (options.maxLength) {
          rules.push(['maxLength', options.maxLength]);
        }
        break;

      case 'email':
        rules.push('email');
        break;

      case 'phone':
        rules.push('phone');
        break;

      case 'password':
        rules.push('password');
        if (options.minLength) {
          rules.push(['minLength', options.minLength]);
        }
        break;

      case 'number':
        rules.push('number');
        if (options.min) {
          rules.push(['min', options.min]);
        }
        if (options.max) {
          rules.push(['max', options.max]);
        }
        break;

      case 'integer':
        rules.push('integer');
        if (options.min) {
          rules.push(['min', options.min]);
        }
        if (options.max) {
          rules.push(['max', options.max]);
        }
        break;

      case 'url':
        rules.push('url');
        break;

      case 'idCard':
        rules.push('idCard');
        break;

      case 'date':
        rules.push('date');
        break;

      case 'time':
        rules.push('time');
        break;

      case 'datetime':
        rules.push('datetime');
        break;

      case 'array':
        if (options.minLength) {
          rules.push(['arrayLength', options.minLength]);
        }
        if (options.maxLength) {
          rules.push(['arrayLength', options.minLength, options.maxLength]);
        }
        break;
    }

    return rules;
  }


}

// 导出单例
const validationService = new ValidationService();

export default validationService;