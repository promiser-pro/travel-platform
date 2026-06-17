/**
 * 模块注册中心
 * 统一管理所有模块的注册和加载
 */
import { createRouter, createWebHistory } from 'vue-router'
import { createPinia } from 'pinia'

// 模块列表
const modules = {
  // 这里会自动注册所有模块
};

// 扫描并注册模块
function registerModules() {
  try {
    // 动态导入所有模块
    const moduleFiles = import.meta.glob('./**/index.js', { eager: true });
    
    for (const path in moduleFiles) {
      const moduleName = path.split('/')[1]; // 提取模块名称
      const module = moduleFiles[path];
      
      if (module && typeof module === 'object') {
        modules[moduleName] = module;
        console.log(`模块 ${moduleName} 注册成功`);
      }
    }
  } catch (error) {
    console.error('注册模块失败:', error);
  }
}

// 初始化路由
function initRouter() {
  const routes = [
    {
      path: '/',
      name: 'Home',
      component: () => import('../views/Home.vue')
    },
    {
      path: '/attractions',
      name: 'Attractions',
      component: () => import('../views/AttractionsList.vue')
    },
    {
      path: '/attraction/:id',
      name: 'AttractionDetail',
      component: () => import('../views/AttractionDetail.vue')
    },
    {
      path: '/orders',
      name: 'Orders',
      component: () => import('../views/Orders.vue')
    },
    {
      path: '/profile',
      name: 'Profile',
      component: () => import('../views/UserProfile.vue')
    },
    {
      path: '/login',
      name: 'Login',
      component: () => import('../views/Login.vue')
    },
    {
      path: '/register',
      name: 'Register',
      component: () => import('../views/Register.vue')
    }
  ];

  // 动态添加模块路由
  for (const moduleName in modules) {
    const module = modules[moduleName];
    // 这里可以根据模块类型添加对应的路由
  }

  const router = createRouter({
    history: createWebHistory(),
    routes
  });

  return router;
}

// 初始化 Pinia 状态管理
function initPinia() {
  const pinia = createPinia();
  
  // 这里可以根据需要注册模块的 Store
  
  return pinia;
}

// 初始化模块系统
export function initModules() {
  registerModules();
  const router = initRouter();
  const pinia = initPinia();
  
  return { router, pinia, modules };
}

// 导出模块系统
export { modules };