// 测试环境设置
import { expect, vi } from 'vitest'
import { config } from '@vue/test-utils'

// 配置Vue Test Utils
config.global.stubs = {
  transition: false,
  'transition-group': false
}

// 模拟全局对象
global.window = {
  ...global.window,
  localStorage: {
    getItem: vi.fn(),
    setItem: vi.fn(),
    removeItem: vi.fn(),
    clear: vi.fn()
  },
  navigator: {
    ...global.navigator,
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
  }
}

// 模拟fetch
global.fetch = vi.fn()

// 模拟console
global.console = {
  ...global.console,
  log: vi.fn(),
  warn: vi.fn(),
  error: vi.fn()
}

// 扩展expect
expect.extend({
  toBeWithinRange(received, floor, ceiling) {
    const pass = received >= floor && received <= ceiling
    if (pass) {
      return {
        message: () => `expected ${received} not to be within range ${floor} - ${ceiling}`,
        pass: true
      }
    } else {
      return {
        message: () => `expected ${received} to be within range ${floor} - ${ceiling}`,
        pass: false
      }
    }
  }
})