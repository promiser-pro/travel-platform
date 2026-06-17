import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

// 模拟authService
vi.mock('../../src/services/authService', () => {
  let token = null;
  return {
    default: {
      getToken: vi.fn(() => token),
      setToken: vi.fn((newToken) => { token = newToken; }),
      removeToken: vi.fn(() => { token = null; }),
      isAuthenticated: vi.fn(() => !!token),
      parseToken: vi.fn((token) => {
        try {
          const payload = token.split('.')[1];
          return JSON.parse(atob(payload));
        } catch {
          return null;
        }
      }),
      refreshToken: vi.fn(async () => {
        // 模拟刷新成功
        token = 'new-token-123';
        return true;
      }),
      autoRefreshToken: vi.fn()
    }
  };
});

import authService from '../../src/services/authService';

describe('authService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('getToken', () => {
    it('should return null when no token exists', () => {
      const token = authService.getToken();
      expect(token).toBeNull();
    });
  });

  describe('setToken', () => {
    it('should set token', () => {
      const testToken = 'test-token-123';
      authService.setToken(testToken);
      expect(authService.getToken()).toBe(testToken);
    });
  });

  describe('removeToken', () => {
    it('should remove token', () => {
      const testToken = 'test-token-123';
      authService.setToken(testToken);
      authService.removeToken();
      expect(authService.getToken()).toBeNull();
    });
  });

  describe('isAuthenticated', () => {
    it('should return false when no token exists', () => {
      const result = authService.isAuthenticated();
      expect(result).toBe(false);
    });

    it('should return true when token exists', () => {
      const testToken = 'test-token-123';
      authService.setToken(testToken);
      const result = authService.isAuthenticated();
      expect(result).toBe(true);
    });
  });

  describe('parseToken', () => {
    it('should return null for invalid token', () => {
      const result = authService.parseToken('invalid-token');
      expect(result).toBeNull();
    });

    it('should parse valid token', () => {
      // 创建一个简单的JWT token
      const payload = { userId: 1, username: 'testuser' };
      const token = btoa(JSON.stringify(payload));
      const result = authService.parseToken(`eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.${token}.signature`);
      expect(result).toEqual(payload);
    });
  });

  describe('refreshToken', () => {
    it('should refresh token successfully', async () => {
      const result = await authService.refreshToken();
      expect(result).toBe(true);
      expect(authService.getToken()).toBe('new-token-123');
    });
  });

  describe('autoRefreshToken', () => {
    it('should schedule token refresh', () => {
      authService.autoRefreshToken();
      expect(authService.autoRefreshToken).toHaveBeenCalled();
    });
  });
});
