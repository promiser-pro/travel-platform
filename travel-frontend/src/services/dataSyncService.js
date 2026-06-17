import axios from 'axios'

class DataSyncService {
  constructor() {
    this.syncQueue = []
    this.isSyncing = false
    this.maxRetries = 3
    this.syncDelay = 3000 // 3秒同步延迟
  }

  /**
   * 添加数据同步任务到队列
   * @param {Object} task - 同步任务
   * @param {string} task.type - 操作类型 (create, update, delete)
   * @param {string} task.entity - 实体类型 (scenicSpot, hotel, route, order)
   * @param {Object} task.data - 数据
   * @param {string} task.id - 实体ID
   */
  addSyncTask(task) {
    this.syncQueue.push({
      ...task,
      retries: 0,
      timestamp: Date.now()
    })
    this.processQueue()
  }

  /**
   * 处理同步队列
   */
  async processQueue() {
    if (this.isSyncing || this.syncQueue.length === 0) {
      return
    }

    this.isSyncing = true

    while (this.syncQueue.length > 0) {
      const task = this.syncQueue.shift()
      await this.syncTask(task)
    }

    this.isSyncing = false
  }

  /**
   * 同步单个任务
   * @param {Object} task - 同步任务
   */
  async syncTask(task) {
    try {
      // 等待指定的同步延迟
      await new Promise(resolve => setTimeout(resolve, this.syncDelay))

      // 根据操作类型和实体类型构建API路径
      const apiPath = this.buildApiPath(task)
      const config = {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('accessToken')}`
        }
      }

      let response
      switch (task.type) {
        case 'create':
          response = await axios.post(apiPath, task.data, config)
          break
        case 'update':
          response = await axios.put(apiPath, task.data, config)
          break
        case 'delete':
          response = await axios.delete(apiPath, config)
          break
        default:
          console.error('未知的操作类型:', task.type)
          return
      }

      console.log(`同步成功: ${task.type} ${task.entity} ${task.id}`, response.data)
      this.notifySyncSuccess(task)
    } catch (error) {
      console.error(`同步失败: ${task.type} ${task.entity} ${task.id}`, error)
      
      if (task.retries < this.maxRetries) {
        task.retries++
        this.syncQueue.push(task)
        console.log(`重新尝试同步 (${task.retries}/${this.maxRetries}): ${task.type} ${task.entity} ${task.id}`)
      } else {
        console.error(`同步失败达到最大重试次数: ${task.type} ${task.entity} ${task.id}`)
        this.notifySyncFailure(task, error)
      }
    }
  }

  /**
   * 构建API路径
   * @param {Object} task - 同步任务
   * @returns {string} API路径
   */
  buildApiPath(task) {
    const entityMap = {
      scenicSpot: 'scenic-spot',
      hotel: 'hotel',
      route: 'route',
      order: 'order'
    }

    const entityPath = entityMap[task.entity] || task.entity
    
    if (task.type === 'delete') {
      return `/api/${entityPath}/admin/delete/${task.id}`
    } else if (task.type === 'update') {
      return `/api/${entityPath}/admin/update`
    } else if (task.type === 'create') {
      return `/api/${entityPath}/admin/add`
    }
    
    return `/api/${entityPath}/admin`
  }

  /**
   * 通知同步成功
   * @param {Object} task - 同步任务
   */
  notifySyncSuccess(task) {
    // 触发同步成功事件
    window.dispatchEvent(new CustomEvent('sync-success', { detail: task }))
  }

  /**
   * 通知同步失败
   * @param {Object} task - 同步任务
   * @param {Error} error - 错误信息
   */
  notifySyncFailure(task, error) {
    // 触发同步失败事件
    window.dispatchEvent(new CustomEvent('sync-failure', { 
      detail: { task, error: error.message } 
    }))
  }

  /**
   * 同步景点数据到前端
   * @param {Object} spot - 景点数据
   */
  syncScenicSpotToFrontend(spot) {
    // 触发景点数据同步事件
    window.dispatchEvent(new CustomEvent('scenic-spot-updated', { detail: spot }))
  }

  /**
   * 获取同步状态
   * @returns {Object} 同步状态
   */
  getSyncStatus() {
    return {
      queueLength: this.syncQueue.length,
      isSyncing: this.isSyncing,
      maxRetries: this.maxRetries,
      syncDelay: this.syncDelay
    }
  }

  /**
   * 清空同步队列
   */
  clearQueue() {
    this.syncQueue = []
  }
}

// 导出单例
const dataSyncService = new DataSyncService()
export default dataSyncService