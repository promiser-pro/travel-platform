/**
 * 轮询管理器
 * 支持：
 * 1. 注册轮询任务（key, 请求函数, 间隔, 回调）
 * 2. 页面可见性变化时自动暂停/恢复
 * 3. 组件卸载时取消注册
 */
class PollingManager {
  constructor() {
    this.tasks = new Map();
    this.isPageVisible = document.visibilityState === 'visible';
    this.initVisibilityListener();
  }

  /**
   * 初始化页面可见性监听器
   */
  initVisibilityListener() {
    document.addEventListener('visibilitychange', () => {
      this.isPageVisible = document.visibilityState === 'visible';
      this.updateTasksVisibility();
    });
  }

  /**
   * 根据页面可见性更新任务状态
   */
  updateTasksVisibility() {
    this.tasks.forEach((task) => {
      if (this.isPageVisible && !task.isRunning) {
        this.startTask(task);
      } else if (!this.isPageVisible && task.isRunning) {
        this.pauseTask(task);
      }
    });
  }

  /**
   * 注册轮询任务
   * @param {string} key - 任务唯一标识
   * @param {Function} requestFn - 请求函数，返回 Promise
   * @param {number} interval - 轮询间隔（毫秒）
   * @param {Function} callback - 回调函数，接收请求结果
   * @param {Object} options - 可选配置
   * @param {boolean} options.immediate - 是否立即执行
   * @param {Function} options.errorCallback - 错误回调
   */
  register(key, requestFn, interval, callback, options = {}) {
    // 先取消已存在的任务
    this.unregister(key);

    const task = {
      key,
      requestFn,
      interval,
      callback,
      immediate: options.immediate || false,
      errorCallback: options.errorCallback || null,
      isRunning: false,
      timer: null
    };

    this.tasks.set(key, task);

    // 立即执行一次
    if (task.immediate) {
      this.executeTask(task);
    }

    // 如果页面可见，启动任务
    if (this.isPageVisible) {
      this.startTask(task);
    }

    return key;
  }

  /**
   * 执行任务
   * @param {Object} task - 任务对象
   */
  async executeTask(task) {
    try {
      const result = await task.requestFn();
      if (task.callback) {
        task.callback(result);
      }
    } catch (error) {
      if (task.errorCallback) {
        task.errorCallback(error);
      } else {
        if (import.meta.env.DEV) {
          console.error(`Polling task ${task.key} error:`, error);
        }
      }
    }
  }

  /**
   * 启动任务
   * @param {Object} task - 任务对象
   */
  startTask(task) {
    if (task.isRunning) return;

    task.isRunning = true;

    const run = () => {
      if (!task.isRunning) return;

      this.executeTask(task);

      task.timer = setTimeout(run, task.interval);
    };

    task.timer = setTimeout(run, task.interval);
  }

  /**
   * 暂停任务
   * @param {Object} task - 任务对象
   */
  pauseTask(task) {
    if (!task.isRunning) return;

    task.isRunning = false;
    if (task.timer) {
      clearTimeout(task.timer);
      task.timer = null;
    }
  }

  /**
   * 取消注册任务
   * @param {string} key - 任务唯一标识
   */
  unregister(key) {
    const task = this.tasks.get(key);
    if (task) {
      this.pauseTask(task);
      this.tasks.delete(key);
    }
  }

  /**
   * 取消所有任务
   */
  unregisterAll() {
    this.tasks.forEach((task) => {
      this.pauseTask(task);
    });
    this.tasks.clear();
  }

  /**
   * 获取任务状态
   * @param {string} key - 任务唯一标识
   * @returns {Object|null} 任务对象或 null
   */
  getTask(key) {
    return this.tasks.get(key) || null;
  }

  /**
   * 获取所有任务
   * @returns {Array} 任务列表
   */
  getAllTasks() {
    return Array.from(this.tasks.values());
  }
}

// 导出单例实例
const pollingManager = new PollingManager();
export default pollingManager;
