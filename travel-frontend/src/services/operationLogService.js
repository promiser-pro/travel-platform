import axios from 'axios'

class OperationLogService {
  constructor() {
    this.logQueue = []
    this.isLogging = false
  }

  /**
   * 记录操作日志
   * @param {Object} logData - 日志数据
   * @param {string} logData.operation - 操作类型
   * @param {string} logData.entity - 操作实体
   * @param {string} logData.action - 具体动作
   * @param {Object} logData.data - 操作数据
   * @param {string} logData.result - 操作结果
   */
  async logOperation(logData) {
    const log = {
      ...logData,
      userId: this.getUserId(),
      username: this.getUsername(),
      ip: await this.getClientIP(),
      timestamp: new Date().toISOString(),
      userAgent: navigator.userAgent
    }

    this.logQueue.push(log)
    this.processLogQueue()

    // 同时存储到本地，确保日志不丢失
    this.storeLogLocally(log)

    return log
  }

  /**
   * 处理日志队列
   */
  async processLogQueue() {
    if (this.isLogging || this.logQueue.length === 0) {
      return
    }

    this.isLogging = true

    while (this.logQueue.length > 0) {
      const log = this.logQueue.shift()
      await this.sendLog(log)
    }

    this.isLogging = false
  }

  /**
   * 发送日志到后端
   * @param {Object} log - 日志数据
   */
  async sendLog(log) {
    try {
      const response = await axios.post('/api/admin/logs', log, {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('accessToken')}`
        }
      })
      console.log('日志记录成功:', response.data)
      
      // 日志发送成功后，从本地存储中删除
      this.removeLogFromLocal(log.timestamp)
    } catch (error) {
      console.error('日志记录失败:', error)
      // 日志发送失败，保留在本地存储中
    }
  }

  /**
   * 获取用户ID
   * @returns {string} 用户ID
   */
  getUserId() {
    const userStr = localStorage.getItem('user')
    if (userStr) {
      try {
        const user = JSON.parse(userStr)
        return user.id || user.userId || 'unknown'
      } catch (e) {
        return 'unknown'
      }
    }
    return 'unknown'
  }

  /**
   * 获取用户名
   * @returns {string} 用户名
   */
  getUsername() {
    const userStr = localStorage.getItem('user')
    if (userStr) {
      try {
        const user = JSON.parse(userStr)
        return user.username || user.name || 'unknown'
      } catch (e) {
        return 'unknown'
      }
    }
    return 'unknown'
  }

  /**
   * 获取客户端IP地址
   * @returns {Promise<string>} IP地址
   */
  async getClientIP() {
    try {
      const response = await axios.get('https://api.ipify.org?format=json')
      return response.data.ip
    } catch (error) {
      console.error('获取IP地址失败:', error)
      return 'unknown'
    }
  }

  /**
   * 本地存储日志
   * @param {Object} log - 日志数据
   */
  storeLogLocally(log) {
    try {
      const logs = JSON.parse(localStorage.getItem('operationLogs') || '[]')
      logs.push(log)
      // 只保留最近100条日志
      const recentLogs = logs.slice(-100)
      localStorage.setItem('operationLogs', JSON.stringify(recentLogs))
    } catch (error) {
      console.error('本地存储日志失败:', error)
    }
  }

  /**
   * 从本地存储中删除日志
   * @param {string} timestamp - 日志时间戳
   */
  removeLogFromLocal(timestamp) {
    try {
      const logs = JSON.parse(localStorage.getItem('operationLogs') || '[]')
      const filteredLogs = logs.filter(log => log.timestamp !== timestamp)
      localStorage.setItem('operationLogs', JSON.stringify(filteredLogs))
    } catch (error) {
      console.error('删除本地日志失败:', error)
    }
  }

  /**
   * 获取本地存储的日志
   * @returns {Array} 日志列表
   */
  getLocalLogs() {
    try {
      return JSON.parse(localStorage.getItem('operationLogs') || '[]')
    } catch (error) {
      console.error('获取本地日志失败:', error)
      return []
    }
  }

  /**
   * 清空本地存储的日志
   */
  clearLocalLogs() {
    try {
      localStorage.removeItem('operationLogs')
    } catch (error) {
      console.error('清空本地日志失败:', error)
    }
  }

  /**
   * 批量记录操作日志
   * @param {Array} logs - 日志列表
   */
  async logBatchOperations(logs) {
    for (const log of logs) {
      await this.logOperation(log)
    }
  }

  /**
   * 记录登录操作
   * @param {string} result - 登录结果
   */
  async logLogin(result) {
    return this.logOperation({
      operation: 'auth',
      entity: 'user',
      action: 'login',
      data: { ip: await this.getClientIP() },
      result
    })
  }

  /**
   * 记录登出操作
   * @param {string} result - 登出结果
   */
  async logLogout(result) {
    return this.logOperation({
      operation: 'auth',
      entity: 'user',
      action: 'logout',
      data: {},
      result
    })
  }

  /**
   * 记录数据修改操作
   * @param {string} entity - 实体类型
   * @param {string} action - 具体动作
   * @param {Object} data - 操作数据
   * @param {string} result - 操作结果
   */
  async logDataModification(entity, action, data, result) {
    return this.logOperation({
      operation: 'data',
      entity,
      action,
      data,
      result
    })
  }
}

// 导出单例
const operationLogService = new OperationLogService()
export default operationLogService