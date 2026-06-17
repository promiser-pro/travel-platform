import { describe, it, expect, vi } from 'vitest';

// 模拟serviceManager
vi.mock('../../src/services/serviceManager', () => ({
  default: {
    get: vi.fn((name) => {
      if (name === 'logger') {
        return {
          info: vi.fn(),
          error: vi.fn(),
          warn: vi.fn()
        };
      }
      return null;
    }),
    register: vi.fn(),
    init: vi.fn()
  }
}));

import validationService from '../../src/services/validationService';

describe('validationService', () => {
  describe('isValidEmail', () => {
    it('should return true for valid email', () => {
      const result = validationService.isValidEmail('test@example.com');
      expect(result).toBe(true);
    });

    it('should return false for invalid email', () => {
      const result = validationService.isValidEmail('invalid-email');
      expect(result).toBe(false);
    });

    it('should return false for empty email', () => {
      const result = validationService.isValidEmail('');
      expect(result).toBe(false);
    });
  });

  describe('isValidPhone', () => {
    it('should return true for valid phone number', () => {
      const result = validationService.isValidPhone('13812345678');
      expect(result).toBe(true);
    });

    it('should return false for invalid phone number', () => {
      const result = validationService.isValidPhone('123456789');
      expect(result).toBe(false);
    });

    it('should return false for empty phone number', () => {
      const result = validationService.isValidPhone('');
      expect(result).toBe(false);
    });
  });

  describe('isValidUrl', () => {
    it('should return true for valid URL', () => {
      const result = validationService.isValidUrl('https://example.com');
      expect(result).toBe(true);
    });

    it('should return false for invalid URL', () => {
      const result = validationService.isValidUrl('invalid-url');
      expect(result).toBe(false);
    });

    it('should return false for empty string', () => {
      const result = validationService.isValidUrl('');
      expect(result).toBe(false);
    });
  });

  describe('isEmpty', () => {
    it('should return false for non-empty string', () => {
      const result = validationService.isEmpty('test');
      expect(result).toBe(false);
    });

    it('should return true for empty string', () => {
      const result = validationService.isEmpty('');
      expect(result).toBe(true);
    });

    it('should return true for null', () => {
      const result = validationService.isEmpty(null);
      expect(result).toBe(true);
    });

    it('should return true for undefined', () => {
      const result = validationService.isEmpty(undefined);
      expect(result).toBe(true);
    });

    it('should return true for empty array', () => {
      const result = validationService.isEmpty([]);
      expect(result).toBe(true);
    });

    it('should return true for empty object', () => {
      const result = validationService.isEmpty({});
      expect(result).toBe(true);
    });
  });

  describe('isValidJSON', () => {
    it('should return true for valid JSON string', () => {
      const result = validationService.isValidJSON('{"name": "test"}');
      expect(result).toBe(true);
    });

    it('should return false for invalid JSON string', () => {
      const result = validationService.isValidJSON('invalid-json');
      expect(result).toBe(false);
    });
  });

  describe('isValidIdCard', () => {
    it('should return true for valid ID card', () => {
      const result = validationService.isValidIdCard('110101199001011234');
      expect(result).toBe(true);
    });

    it('should return false for invalid ID card', () => {
      const result = validationService.isValidIdCard('123456');
      expect(result).toBe(false);
    });
  });

  describe('validateValue', () => {
    it('should validate required field', () => {
      const result = validationService.validateValue('', ['required']);
      expect(result.valid).toBe(false);
      expect(result.errors).toHaveLength(1);
    });

    it('should validate email format', () => {
      const result = validationService.validateValue('invalid-email', ['email']);
      expect(result.valid).toBe(false);
      expect(result.errors).toHaveLength(1);
    });

    it('should validate min length', () => {
      const result = validationService.validateValue('test', [['minLength', 5]]);
      expect(result.valid).toBe(false);
      expect(result.errors).toHaveLength(1);
    });

    it('should pass all validations', () => {
      const result = validationService.validateValue('test@example.com', ['required', 'email']);
      expect(result.valid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });
  });

  describe('validateObject', () => {
    it('should validate object with rules', () => {
      const obj = {
        email: 'test@example.com',
        password: 'pass'
      };
      const rules = {
        email: ['required', 'email'],
        password: [['minLength', 6]]
      };
      const result = validationService.validateObject(obj, rules);
      expect(result.valid).toBe(false);
      expect(result.errors.password).toHaveLength(1);
    });

    it('should pass object validation', () => {
      const obj = {
        email: 'test@example.com',
        password: 'Password123'
      };
      const rules = {
        email: ['required', 'email'],
        password: [['minLength', 6]]
      };
      const result = validationService.validateObject(obj, rules);
      expect(result.valid).toBe(true);
      expect(Object.keys(result.errors)).toHaveLength(0);
    });
  });

  describe('sanitizeValue', () => {
    it('should sanitize string value', () => {
      const result = validationService.sanitizeValue('  test  ', 'string');
      expect(result).toBe('test');
    });

    it('should sanitize number value', () => {
      const result = validationService.sanitizeValue('123', 'number');
      expect(result).toBe(123);
    });

    it('should sanitize boolean value', () => {
      const result = validationService.sanitizeValue('true', 'boolean');
      expect(result).toBe(true);
    });

    it('should sanitize array value', () => {
      const result = validationService.sanitizeValue('not array', 'array');
      expect(Array.isArray(result)).toBe(true);
      expect(result).toHaveLength(0);
    });

    it('should sanitize object value', () => {
      const result = validationService.sanitizeValue('not object', 'object');
      expect(typeof result).toBe('object');
      expect(Object.keys(result)).toHaveLength(0);
    });
  });

  describe('sanitizeObject', () => {
    it('should sanitize object according to schema', () => {
      const obj = {
        name: '  test  ',
        age: '25',
        active: 'true'
      };
      const schema = {
        name: 'string',
        age: 'number',
        active: 'boolean'
      };
      const result = validationService.sanitizeObject(obj, schema);
      expect(result.name).toBe('test');
      expect(result.age).toBe(25);
      expect(result.active).toBe(true);
    });
  });

  describe('generateRules', () => {
    it('should generate rules for text field', () => {
      const rules = validationService.generateRules('text', {
        required: true,
        minLength: 3,
        maxLength: 10
      });
      expect(rules).toContain('required');
      expect(rules).toContainEqual(['minLength', 3]);
      expect(rules).toContainEqual(['maxLength', 10]);
    });

    it('should generate rules for email field', () => {
      const rules = validationService.generateRules('email', {
        required: true
      });
      expect(rules).toContain('required');
      expect(rules).toContain('email');
    });

    it('should generate rules for password field', () => {
      const rules = validationService.generateRules('password', {
        required: true,
        minLength: 6
      });
      expect(rules).toContain('required');
      expect(rules).toContain('password');
      expect(rules).toContainEqual(['minLength', 6]);
    });
  });

  describe('registerValidator', () => {
    it('should register custom validator', () => {
      const validator = (value) => value > 5 ? null : 'Value must be greater than 5';
      validationService.registerValidator('customValidator', validator);
      const result = validationService.validateValue(3, ['customValidator']);
      expect(result.valid).toBe(false);
      expect(result.errors).toHaveLength(1);
    });
  });
});
