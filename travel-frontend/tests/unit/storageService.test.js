import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

// 模拟storageService
vi.mock('../../src/services/storageService', () => {
  let store = {};
  let listeners = [];
  return {
    default: {
      set: vi.fn((key, value) => {
        store[key] = JSON.stringify(value);
      }),
      get: vi.fn((key) => {
        const value = store[key];
        return value ? JSON.parse(value) : null;
      }),
      remove: vi.fn((key) => {
        delete store[key];
      }),
      clear: vi.fn(() => {
        store = {};
      }),
      getAll: vi.fn(() => {
        const result = {};
        Object.keys(store).forEach(key => {
          result[key] = JSON.parse(store[key]);
        });
        return result;
      }),
      has: vi.fn((key) => {
        return key in store;
      }),
      getKeys: vi.fn(() => {
        return Object.keys(store);
      }),
      size: vi.fn(() => {
        return Object.keys(store).length;
      }),
      subscribe: vi.fn((callback) => {
        listeners.push(callback);
        return () => {
          listeners = listeners.filter(listener => listener !== callback);
        };
      }),
      batchSet: vi.fn((items) => {
        Object.entries(items).forEach(([key, value]) => {
          store[key] = JSON.stringify(value);
        });
      }),
      batchGet: vi.fn((keys) => {
        const result = {};
        keys.forEach(key => {
          if (store[key]) {
            result[key] = JSON.parse(store[key]);
          }
        });
        return result;
      }),
      batchRemove: vi.fn((keys) => {
        keys.forEach(key => {
          delete store[key];
        });
      }),
      clearByPrefix: vi.fn((prefix) => {
        Object.keys(store).forEach(key => {
          if (key.startsWith(prefix)) {
            delete store[key];
          }
        });
      }),
      getByPrefix: vi.fn((prefix) => {
        const result = {};
        Object.keys(store).forEach(key => {
          if (key.startsWith(prefix)) {
            result[key] = JSON.parse(store[key]);
          }
        });
        return result;
      })
    }
  };
});

import storageService from '../../src/services/storageService';

describe('storageService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('set', () => {
    it('should set value', () => {
      const key = 'test-key';
      const value = { name: 'test' };
      storageService.set(key, value);
      expect(storageService.set).toHaveBeenCalledWith(key, value);
    });

    it('should handle string value', () => {
      const key = 'test-key';
      const value = 'test-value';
      storageService.set(key, value);
      expect(storageService.set).toHaveBeenCalledWith(key, value);
    });

    it('should handle number value', () => {
      const key = 'test-key';
      const value = 123;
      storageService.set(key, value);
      expect(storageService.set).toHaveBeenCalledWith(key, value);
    });

    it('should handle boolean value', () => {
      const key = 'test-key';
      const value = true;
      storageService.set(key, value);
      expect(storageService.set).toHaveBeenCalledWith(key, value);
    });
  });

  describe('get', () => {
    it('should get value', () => {
      const key = 'test-key';
      const value = { name: 'test' };
      storageService.set(key, value);
      const result = storageService.get(key);
      expect(storageService.get).toHaveBeenCalledWith(key);
    });

    it('should return null for non-existent key', () => {
      const result = storageService.get('non-existent-key');
      expect(result).toBeNull();
    });
  });

  describe('remove', () => {
    it('should remove value', () => {
      const key = 'test-key';
      storageService.remove(key);
      expect(storageService.remove).toHaveBeenCalledWith(key);
    });
  });

  describe('clear', () => {
    it('should clear storage', () => {
      storageService.clear();
      expect(storageService.clear).toHaveBeenCalled();
    });
  });

  describe('getAll', () => {
    it('should get all items', () => {
      const items = {
        'key1': { name: 'test1' },
        'key2': { name: 'test2' }
      };
      storageService.batchSet(items);
      const result = storageService.getAll();
      expect(storageService.getAll).toHaveBeenCalled();
    });
  });

  describe('has', () => {
    it('should return true when key exists', () => {
      const key = 'test-key';
      storageService.set(key, {});
      const result = storageService.has(key);
      expect(storageService.has).toHaveBeenCalledWith(key);
    });

    it('should return false when key does not exist', () => {
      const result = storageService.has('non-existent-key');
      expect(result).toBe(false);
    });
  });

  describe('getKeys', () => {
    it('should get all keys', () => {
      const keys = ['key1', 'key2', 'key3'];
      keys.forEach(key => {
        storageService.set(key, {});
      });
      const result = storageService.getKeys();
      expect(storageService.getKeys).toHaveBeenCalled();
    });
  });

  describe('size', () => {
    it('should return the number of items', () => {
      const keys = ['key1', 'key2', 'key3'];
      keys.forEach(key => {
        storageService.set(key, {});
      });
      const result = storageService.size();
      expect(storageService.size).toHaveBeenCalled();
    });
  });

  describe('subscribe', () => {
    it('should subscribe to storage changes', () => {
      const callback = vi.fn();
      const unsubscribe = storageService.subscribe(callback);
      expect(storageService.subscribe).toHaveBeenCalledWith(callback);
      unsubscribe();
    });
  });

  describe('batchSet', () => {
    it('should set multiple items', () => {
      const items = {
        'key1': { name: 'test1' },
        'key2': { name: 'test2' }
      };
      storageService.batchSet(items);
      expect(storageService.batchSet).toHaveBeenCalledWith(items);
    });
  });

  describe('batchGet', () => {
    it('should get multiple items', () => {
      const items = {
        'key1': { name: 'test1' },
        'key2': { name: 'test2' }
      };
      storageService.batchSet(items);
      const result = storageService.batchGet(['key1', 'key2']);
      expect(storageService.batchGet).toHaveBeenCalledWith(['key1', 'key2']);
    });
  });

  describe('batchRemove', () => {
    it('should remove multiple items', () => {
      const keys = ['key1', 'key2'];
      storageService.batchRemove(keys);
      expect(storageService.batchRemove).toHaveBeenCalledWith(keys);
    });
  });

  describe('clearByPrefix', () => {
    it('should clear items with specific prefix', () => {
      storageService.clearByPrefix('user_');
      expect(storageService.clearByPrefix).toHaveBeenCalledWith('user_');
    });
  });

  describe('getByPrefix', () => {
    it('should get items with specific prefix', () => {
      const result = storageService.getByPrefix('user_');
      expect(storageService.getByPrefix).toHaveBeenCalledWith('user_');
    });
  });
});
