import { createRouter, createWebHistory } from 'vue-router'

const routes = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('../views/Login.vue'),
    meta: {
      requiresAuth: false,
      title: '登录'
    }
  },
  {
    path: '/',
    name: 'Home',
    component: () => import('../views/Home.vue'),
    meta: {
      requiresAuth: true,
      title: '首页'
    },
    children: [
      {
        path: 'dashboard',
        name: 'Dashboard',
        component: () => import('../views/Dashboard.vue'),
        meta: {
          title: '仪表盘'
        }
      },
      {
        path: 'scenic-spot',
        name: 'ScenicSpot',
        component: () => import('../views/ScenicSpot.vue'),
        meta: {
          title: '景点管理'
        }
      },
      {
        path: 'order',
        name: 'Order',
        component: () => import('../views/Order.vue'),
        meta: {
          title: '订单管理'
        }
      },
      {
        path: 'comment',
        name: 'Comment',
        component: () => import('../views/Comment.vue'),
        meta: {
          title: '评论管理'
        }
      },
      {
        path: 'user',
        name: 'User',
        component: () => import('../views/User.vue'),
        meta: {
          title: '用户管理'
        }
      },
      {
        path: 'settings',
        name: 'Settings',
        component: () => import('../views/Settings.vue'),
        meta: {
          title: '系统设置'
        }
      },
      {
        path: 'api-config',
        name: 'ApiConfig',
        component: () => import('../views/ApiConfig.vue'),
        meta: {
          title: 'API配置管理'
        }
      },
      {
        path: 'state-sync',
        name: 'StateSync',
        component: () => import('../views/StateSync.vue'),
        meta: {
          title: '状态同步管理'
        }
      }
    ]
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

// 路由守卫
router.beforeEach((to, from, next) => {
  // 设置页面标题
  if (to.meta.title) {
    document.title = `${to.meta.title} - 旅游管理系统`
  } else {
    document.title = '旅游管理系统'
  }
  
  // 检查用户是否已登录
  const token = localStorage.getItem('token')
  
  // 检查用户角色
  const userRole = localStorage.getItem('userRole')
  
  // 如果访问登录页面，正常放行
  if (to.path === '/login') {
    next()
    return
  }
  
  // 检查是否需要认证
  if (to.meta.requiresAuth !== false && !token) {
    next('/login')
    return
  }
  
  // 检查用户角色
  if (token && userRole !== 'admin') {
    // 非管理员角色禁止访问后台服务
    alert('权限不足，普通用户账号不能访问旅游管理后台')
    next('/login')
    return
  }
  
  next()
})

export default router