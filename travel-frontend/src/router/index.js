import { createRouter, createWebHashHistory } from 'vue-router'
import { useUserStore } from '../stores/user'

// 路由懒加载配置
const routes = [
  // 公共路由
  {
    path: '/',
    name: 'Home',
    component: () => import('../views/home/HomeView.vue'),
    meta: { title: '旅行家 - 首页', public: true }
  },
  {
    path: '/login',
    name: 'Login',
    component: () => import('../views/auth/LoginView.vue'),
    meta: { title: '旅行家 - 登录', guestOnly: true }
  },
  {
    path: '/register',
    name: 'Register',
    component: () => import('../views/auth/LoginView.vue'),
    meta: { title: '旅行家 - 注册', guestOnly: true }
  },
  
  // 产品相关路由
  {
    path: '/attractions',
    name: 'Attractions',
    component: () => import('../views/product/ProductListView.vue'),
    meta: { title: '旅行家 - 景点', public: true }
  },
  {
    path: '/attraction/:slug',
    name: 'AttractionDetail',
    component: () => import('../views/product/ProductDetailView.vue'),
    meta: { title: '旅行家 - 景点详情', public: true }
  },
  {
    path: '/hotels',
    name: 'Hotels',
    component: () => import('../views/product/ProductListView.vue'),
    meta: { title: '旅行家 - 酒店', public: true }
  },
  {
    path: '/hotel/:slug',
    name: 'HotelDetail',
    component: () => import('../views/product/ProductDetailView.vue'),
    meta: { title: '旅行家 - 酒店详情', public: true }
  },
  {
    path: '/restaurants',
    name: 'Restaurants',
    component: () => import('../views/product/ProductListView.vue'),
    meta: { title: '旅行家 - 餐饮', public: true }
  },
  {
    path: '/restaurant/:slug',
    name: 'RestaurantDetail',
    component: () => import('../views/product/ProductDetailView.vue'),
    meta: { title: '旅行家 - 餐饮详情', public: true }
  },

  // 购物车相关路由
  {
    path: '/cart',
    name: 'Cart',
    component: () => import('../views/cart/CartView.vue'),
    meta: { title: '旅行家 - 购物车', requiresAuth: true }
  },
  
  // 预订相关路由
  {
    path: '/booking',
    name: 'BookingList',
    component: () => import('../views/booking/BookingListView.vue'),
    meta: { title: '旅行家 - 我的预订', requiresAuth: true }
  },
  
  // 消息通知相关路由
  {
    path: '/notifications',
    name: 'Notifications',
    component: () => import('../views/notification/NotificationView.vue'),
    meta: { title: '旅行家 - 消息中心', requiresAuth: true }
  },
  
  // 订单相关路由
  {
    path: '/orders',
    name: 'Orders',
    component: () => import('../views/order/OrderListView.vue'),
    meta: { title: '旅行家 - 我的订单', requiresAuth: true }
  },
  {
    path: '/order/:id',
    name: 'OrderDetail',
    component: () => import('../views/order/OrderDetailView.vue'),
    meta: { title: '旅行家 - 订单详情', requiresAuth: true }
  },
  
  // 社区相关路由
  {
    path: '/posts',
    name: 'Posts',
    component: () => import('../views/community/PostListView.vue'),
    meta: { title: '旅行家 - 游记列表', public: true }
  },
  {
    path: '/post/:id',
    name: 'PostDetail',
    component: () => import('../views/community/PostDetailView.vue'),
    meta: { title: '旅行家 - 游记详情', public: true }
  },
  {
    path: '/post/create',
    name: 'PostCreate',
    component: () => import('../views/community/PostCreateView.vue'),
    meta: { title: '旅行家 - 撰写游记', requiresAuth: true }
  },
  {
    path: '/questions',
    name: 'Questions',
    component: () => import('../views/community/QuestionListView.vue'),
    meta: { title: '旅行家 - 问答列表', public: true }
  },
  {
    path: '/question/:id',
    name: 'QuestionDetail',
    component: () => import('../views/community/QuestionDetailView.vue'),
    meta: { title: '旅行家 - 问答详情', public: true }
  },
  {
    path: '/question/create',
    name: 'QuestionCreate',
    component: () => import('../views/community/QuestionCreateView.vue'),
    meta: { title: '旅行家 - 发布问题', requiresAuth: true }
  },
  
  // 个人中心路由
  {
    path: '/profile',
    component: () => import('../views/user/ProfileLayout.vue'),
    meta: { title: '旅行家 - 个人中心', requiresAuth: true },
    children: [
      { path: '', redirect: '/profile/info' },
      { path: 'info', name: 'ProfileInfo', component: () => import('../views/user/ProfileInfo.vue'), meta: { title: '旅行家 - 个人资料' } },
      { path: 'security', name: 'ProfileSecurity', component: () => import('../views/user/SecurityView.vue'), meta: { title: '旅行家 - 账户安全' } },
      { path: 'orders', name: 'ProfileOrders', component: () => import('../views/order/OrderListView.vue'), meta: { title: '旅行家 - 我的订单' } },
      { path: 'favorites', name: 'ProfileFavorites', component: () => import('../views/user/FavoriteView.vue'), meta: { title: '旅行家 - 收藏夹' } },
      { path: 'posts', name: 'ProfilePosts', component: () => import('../views/user/MyPostsView.vue'), meta: { title: '旅行家 - 我的游记' } },
      { path: 'achievements', name: 'ProfileAchievements', component: () => import('../views/user/AchievementView.vue'), meta: { title: '旅行家 - 成就墙' } },
      { path: 'footprint', name: 'ProfileFootprint', component: () => import('../views/user/FootprintView.vue'), meta: { title: '旅行家 - 旅行足迹' } },
      { path: 'itineraries', name: 'ProfileItineraries', component: () => import('../views/user/ItineraryView.vue'), meta: { title: '旅行家 - 行程规划' } }
    ]
  },
  
  // 后台管理路由
  {
    path: '/admin',
    name: 'AdminLogin',
    component: () => import('../views/auth/AdminLogin.vue'),
    meta: { title: '旅行家 - 管理后台登录', adminOnly: true }
  },
  {
    path: '/admin/dashboard',
    name: 'AdminDashboard',
    component: () => import('../views/admin/AdminDashboard.vue'),
    meta: { title: '旅行家 - 后台仪表盘', adminOnly: true }
  },
  {
    path: '/admin/posts',
    name: 'AdminPostAudit',
    component: () => import('../views/admin/PostAuditView.vue'),
    meta: { title: '旅行家 - 游记审核', adminOnly: true }
  },
  
  // 搜索路由
  { path: '/search', name: 'Search', component: () => import('../views/Search.vue'), meta: { title: '旅行家 - 搜索结果', public: true } },
  
  // 2D中国地图页面
  { path: '/china-map', name: 'ChinaMap', component: () => import('../views/ChinaMap.vue'), meta: { title: '旅行家 - 中国旅游地图', public: true } },
  
  // 404页面
  { 
    path: '/:pathMatch(.*)*', 
    name: 'NotFound', 
    component: () => import('../views/NotFound.vue'), 
    meta: { title: '旅行家 - 页面不存在', public: true } 
  }
]

const router = createRouter({
  history: createWebHashHistory(),
  routes,
  scrollBehavior(to, from, savedPosition) {
    if (savedPosition) {
      return savedPosition
    } else {
      return { top: 0 }
    }
  }
})



// 全局路由守卫，设置页面标题和登录状态检查
router.beforeEach(async (to, from, next) => {
  // 开发环境路由调试信息
  if (import.meta.env.DEV) {
    console.log('[路由调试]', {
      from: from.fullPath,
      to: to.fullPath,
      name: to.name,
      meta: to.meta,
      timestamp: new Date().toISOString()
    })
  }
  
  // 设置页面标题
  document.title = to.meta.title || '旅行家 - 旅游景点预订平台'
  
  // 检查用户是否已登录
  const userStore = useUserStore()
  
  // 确保用户状态已初始化
  if (!userStore.token) {
    userStore.initialize()
  }
  
  // 若 store 中无用户信息，但 token 存在，先尝试初始化
  if (!userStore.user && localStorage.getItem('accessToken')) {
    try {
      await userStore.init();
    } catch (e) {
      // 初始化失败（token 过期等），跳转登录
      if (to.path !== '/login') {
        next('/login');
      } else {
        next();
      }
      return;
    }
  }
  
  const isLoggedIn = userStore.isLoggedIn
  
  // 检查用户角色
  let userRole = userStore.user?.role || null
  
  // 开发环境调试信息
  if (import.meta.env.DEV) {
    console.log('[路由守卫] 用户状态:', {
      isLoggedIn,
      userRole,
      userId: userStore.user?.id,
      username: userStore.user?.username
    })
  }
  
  // 检查权限
  if (isLoggedIn) {
    if (userRole === 'admin') {
      // 管理员角色：只允许访问管理员后台
      if (!to.meta.adminOnly) {
        // 禁止管理员访问旅游家网站
        if (import.meta.env.DEV) {
          console.log('权限验证失败:', {
            username: userStore.user ? userStore.user.username : 'unknown',
            system: '旅行家网站',
            timestamp: new Date().toISOString(),
            reason: '管理员角色只能访问管理后台'
          })
          // 开发环境下允许管理员访问用户端页面，方便测试
          next()
          return
        }
        alert('权限不足，管理员账号只能访问管理后台')
        next(false)
        return
      }
    } else if (userRole === 'user') {
      // 普通用户角色：只允许访问旅行家网站
      if (to.meta.adminOnly) {
        // 禁止普通用户访问管理员后台
        if (import.meta.env.DEV) {
          console.log('权限验证失败:', {
            username: userStore.user ? userStore.user.username : 'unknown',
            system: '旅游管理后台',
            timestamp: new Date().toISOString(),
            reason: '普通用户角色只能访问旅行家网站'
          })
        }
        alert('权限不足，普通用户账号只能访问旅行家网站')
        next(false)
        return
      }
    }
  }
  
  // 如果页面标记为公共页面，直接放行
  if (to.meta.public) {
    next()
    return
  }
  
  // 如果用户访问需要登录的页面但未登录，重定向到登录页
  if (to.meta.requiresAuth && !isLoggedIn) {
    if (import.meta.env.DEV) {
      console.log('未登录，重定向到登录页:', to.fullPath)
    }
    next('/login')
  } 
  // 如果用户访问管理员后台但未登录，重定向到管理后台登录页面
  else if (to.meta.adminOnly && !isLoggedIn) {
    next('/admin')
  }
  // 如果用户已登录但访问登录页面，重定向到相应的首页
  else if ((to.meta.guestOnly && isLoggedIn)) {
    if (userRole === 'admin') {
      next('/admin/dashboard')
    } else {
      next('/')
    }
  } 
  // 其他情况正常放行
  else {
    if (import.meta.env.DEV) {
      console.log('正常放行:', to.fullPath)
    }
    next()
  }
})

// 全局路由错误处理
router.onError((error) => {
  if (import.meta.env.DEV) {
    console.error('[路由错误]', error)
    
    // 开发环境显示详细错误
    console.error('路由加载失败，可能原因：')
    console.error('1. 组件文件不存在或路径错误')
    console.error('2. 组件导出语法错误')
    console.error('3. 网络请求失败')
    console.error('请检查浏览器控制台 Network 标签页')
  }
})

// 全局后置钩子 - 用于开发环境路由调试
router.afterEach((to, from) => {
  if (import.meta.env.DEV) {
    console.log('[路由完成]', {
      path: to.fullPath,
      matched: to.matched.map(r => r.path),
      components: to.matched.map(r => r.components?.default?.name || '匿名组件')
    })
  }
})

export default router