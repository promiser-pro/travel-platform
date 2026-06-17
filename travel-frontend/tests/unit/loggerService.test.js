// loggerService 单元测试
import { describe, it, expect, vi, beforeEach } from 'vitest'

// 模拟window和navigator
vi.stubGlobal('window', {
  location: { href: 'http://localhost:3000' },
  addEventListener: vi.fn(),
  removeEventListener: vi.fn()
});

vi.stubGlobal('navigator', {
  userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
});

// 模拟localStorage
vi.stubGlobal('localStorage', {
  getItem: vi.fn(),
  setItem: vi.fn(),
  removeItem: vi.fn(),
  clear: vi.fn()
});

import loggerService from '../../src/services/loggerService.js'

describe('LoggerService', () => {
  beforeEach(() => {
    // 重置日志服务
    loggerService.clearLogs()
  })

  it('should initialize logger service', () => {
    expect(loggerService).toBeDefined()
  })

  it('should log info messages', () => {
    const message = 'Test info message'
    const data = { test: 'data' }
    const context = { type: 'test' }

    loggerService.info(message, data, context)

    const logs = loggerService.getLogs()
    expect(logs.length).toBe(1)
    expect(logs[0].message).toBe(message)
    expect(logs[0].data).toEqual(data)
    expect(logs[0].context).toEqual(context)
    expect(logs[0].level).toBe('INFO')
  })

  it('should log error messages', () => {
    const message = 'Test error message'
    const data = { error: 'details' }
    const context = { type: 'test' }

    loggerService.error(message, data, context)

    const logs = loggerService.getLogs()
    expect(logs.length).toBe(1)
    expect(logs[0].message).toBe(message)
    expect(logs[0].data).toEqual(data)
    expect(logs[0].context).toEqual(context)
    expect(logs[0].level).toBe('ERROR')
  })

  it('should log warn messages', () => {
    const message = 'Test warn message'
    const data = { warning: 'details' }
    const context = { type: 'test' }

    loggerService.warn(message, data, context)

    const logs = loggerService.getLogs()
    expect(logs.length).toBe(1)
    expect(logs[0].message).toBe(message)
    expect(logs[0].data).toEqual(data)
    expect(logs[0].context).toEqual(context)
    expect(logs[0].level).toBe('WARN')
  })

  it('should log API requests', () => {
    const method = 'GET'
    const url = 'http://localhost/api/test'
    const params = { id: 1 }
    const data = { name: 'test' }

    loggerService.logApiRequest(method, url, params, data)

    const logs = loggerService.getLogs()
    expect(logs.length).toBe(1)
    expect(logs[0].message).toBe('API Request')
    expect(logs[0].data).toEqual({ method, url, params, data })
    expect(logs[0].context.type).toBe('api')
    expect(logs[0].context.action).toBe('request')
  })

  it('should log API responses', () => {
    const method = 'GET'
    const url = 'http://localhost/api/test'
    const status = 200
    const data = { success: true }
    const duration = 100

    loggerService.logApiResponse(method, url, status, data, duration)

    const logs = loggerService.getLogs()
    expect(logs.length).toBe(1)
    expect(logs[0].message).toBe('API Response')
    expect(logs[0].data).toEqual({ method, url, status, data, duration })
    expect(logs[0].context.type).toBe('api')
    expect(logs[0].context.action).toBe('response')
  })

  it('should log API errors', () => {
    const method = 'GET'
    const url = 'http://localhost/api/test'
    const error = new Error('Test error')
    const duration = 150

    loggerService.logApiError(method, url, error, duration)

    const logs = loggerService.getLogs()
    expect(logs.length).toBe(1)
    expect(logs[0].message).toBe('API Error')
    expect(logs[0].data.error).toBe('Test error')
    expect(logs[0].data.duration).toBe(duration)
    expect(logs[0].context.type).toBe('api')
    expect(logs[0].context.action).toBe('error')
  })

  it('should get log stats', () => {
    loggerService.info('Test info')
    loggerService.error('Test error')
    loggerService.warn('Test warn')

    const stats = loggerService.getLogStats()
    expect(stats.total).toBe(3)
    expect(stats.byLevel.INFO).toBe(1)
    expect(stats.byLevel.ERROR).toBe(1)
    expect(stats.byLevel.WARN).toBe(1)
  })

  it('should clear logs', () => {
    loggerService.info('Test info')
    expect(loggerService.getLogs().length).toBe(1)

    loggerService.clearLogs()
    expect(loggerService.getLogs().length).toBe(0)
  })

  it('should search logs', () => {
    loggerService.info('Test info 1')
    loggerService.info('Test info 2')
    loggerService.error('Test error')

    const results = loggerService.searchLogs('error')
    expect(results.length).toBe(1)
    expect(results[0].message).toBe('Test error')
  })
})
