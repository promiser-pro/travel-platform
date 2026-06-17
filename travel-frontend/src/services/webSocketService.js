// WebSocket服务
class WebSocketService {
  constructor() {
    this.socket = null;
    this.isConnected = false;
    this.reconnectAttempts = 0;
    this.maxReconnectAttempts = 5;
    this.reconnectDelay = 3000;
    this.listeners = new Map();
  }

  // 初始化WebSocket连接
  init() {
    if (this.socket && this.isConnected) {
      return;
    }

    try {
      this.socket = new WebSocket('ws://localhost:8082/ws');

      this.socket.onopen = () => {
        console.log('WebSocket连接成功');
        this.isConnected = true;
        this.reconnectAttempts = 0;
      };

      this.socket.onmessage = (event) => {
        try {
          const message = JSON.parse(event.data);
          this.handleMessage(message);
        } catch (error) {
          console.error('WebSocket消息解析失败:', error);
        }
      };

      this.socket.onclose = () => {
        console.log('WebSocket连接关闭');
        this.isConnected = false;
        this.attemptReconnect();
      };

      this.socket.onerror = (error) => {
        console.error('WebSocket错误:', error);
        this.isConnected = false;
      };
    } catch (error) {
      console.error('WebSocket初始化失败:', error);
      this.attemptReconnect();
    }
  }

  // 尝试重连
  attemptReconnect() {
    if (this.reconnectAttempts < this.maxReconnectAttempts) {
      this.reconnectAttempts++;
      console.log(`尝试重连WebSocket (${this.reconnectAttempts}/${this.maxReconnectAttempts})...`);
      setTimeout(() => {
        this.init();
      }, this.reconnectDelay * this.reconnectAttempts);
    } else {
      console.error('WebSocket重连失败，已达到最大尝试次数');
    }
  }

  // 处理接收到的消息
  handleMessage(message) {
    if (message.type === 'dataChange') {
      const { tableName, action, data } = message;
      console.log(`收到数据变更通知: ${tableName} - ${action}`, data);
      
      // 触发对应表的监听器
      const tableListeners = this.listeners.get(tableName) || [];
      tableListeners.forEach(listener => {
        try {
          listener(action, data);
        } catch (error) {
          console.error('监听器执行失败:', error);
        }
      });
    } else if (message.type === 'db_change') {
      // 处理数据库变更事件
      console.log('收到数据库变更通知:', message.data);
      
      // 触发酒店表的监听器
      const hotelListeners = this.listeners.get('hotel') || [];
      hotelListeners.forEach(listener => {
        try {
          listener('update', message.data);
        } catch (error) {
          console.error('监听器执行失败:', error);
        }
      });
    }
  }

  // 订阅表的数据变更
  subscribe(tableName, callback) {
    if (!this.listeners.has(tableName)) {
      this.listeners.set(tableName, []);
    }
    this.listeners.get(tableName).push(callback);
    return () => {
      const listeners = this.listeners.get(tableName) || [];
      this.listeners.set(tableName, listeners.filter(l => l !== callback));
    };
  }

  // 发送消息
  send(message) {
    if (this.socket && this.isConnected) {
      try {
        this.socket.send(JSON.stringify(message));
      } catch (error) {
        console.error('WebSocket发送消息失败:', error);
      }
    } else {
      console.warn('WebSocket未连接，无法发送消息');
    }
  }

  // 关闭连接
  close() {
    if (this.socket) {
      this.socket.close();
      this.socket = null;
      this.isConnected = false;
      this.listeners.clear();
    }
  }
}

const webSocketService = new WebSocketService();

export default webSocketService;
