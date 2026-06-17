import { createApp } from 'vue'
import App from './App.vue'
import router from './router'

// 导入服务管理器
import serviceManager from './services/index.js'

const app = createApp(App)
app.use(router)

// 初始化服务管理器
async function initServices() {
  try {
    await serviceManager.init();
    console.log('服务初始化完成');
  } catch (error) {
    console.error('服务初始化失败', error);
  }
}

// 初始化并挂载应用
async function initAndMount() {
  try {
    await initServices();
    console.log('服务初始化完成，开始挂载应用');
    
    // 存储app实例到window对象，用于全局错误捕获
    window.app = app;
    
    // 挂载应用
    app.mount('#app');
    
    // 存储服务管理器到window对象，用于全局访问
    window.serviceManager = serviceManager;
    
    console.log('应用已挂载');
  } catch (error) {
    console.error('初始化失败', error);
  }
}

// 初始化并挂载应用
initAndMount();