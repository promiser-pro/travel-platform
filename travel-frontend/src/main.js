import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import router from './router'
import './assets/styles/global.css'
import './assets/styles/font-effects.css'
// 全局注册ProductCard
import ProductCard from './components/ProductCard.vue'

// 导入服务管理器
import serviceManager from './services/index.js'

// 延迟加载性能监控服务，非关键路径
setTimeout(() => {
  import('./services/performanceService')
}, 1000)

// 按需导入Element Plus组件和样式
import 'element-plus/dist/index.css'
import { ElButton, ElInput, ElIcon, ElMessage, ElLoading, ElSkeleton, ElEmpty, ElCard, ElTabs, ElTabPane, ElTable, ElTableColumn, ElTag, ElRow, ElCol, ElDivider, ElDescriptions, ElDescriptionsItem, ElAlert, ElPopover, ElTimeline, ElTimelineItem } from 'element-plus'
import { Search, ArrowLeft, ArrowRight, MapLocation, Tickets, Camera, Phone, View, Star, Timer, ChatLineRound, Promotion, Message, Position } from '@element-plus/icons-vue'

const app = createApp(App)

// 配置axios
import axios from 'axios'
app.config.globalProperties.$axios = axios
app.config.globalProperties.$message = ElMessage
app.config.globalProperties.$loading = ElLoading.service

// 注册Element Plus组件
app.component('ElButton', ElButton)
app.component('ElInput', ElInput)
app.component('ElIcon', ElIcon)
app.component('ElSkeleton', ElSkeleton)
app.component('ElEmpty', ElEmpty)
app.component('ElCard', ElCard)
app.component('ElTabs', ElTabs)
app.component('ElTabPane', ElTabPane)
app.component('ElTable', ElTable)
app.component('ElTableColumn', ElTableColumn)
app.component('ElTag', ElTag)
app.component('ElRow', ElRow)
app.component('ElCol', ElCol)
app.component('ElDivider', ElDivider)
app.component('ElDescriptions', ElDescriptions)
app.component('ElDescriptionsItem', ElDescriptionsItem)
app.component('ElAlert', ElAlert)
app.component('ElPopover', ElPopover)
app.component('ElTimeline', ElTimeline)
app.component('ElTimelineItem', ElTimelineItem)

// 注册Element Plus图标
app.component('Search', Search)
app.component('ArrowLeft', ArrowLeft)
app.component('ArrowRight', ArrowRight)
app.component('MapLocation', MapLocation)
app.component('Tickets', Tickets)
app.component('Camera', Camera)
app.component('Phone', Phone)
app.component('View', View)
app.component('Star', Star)
app.component('Timer', Timer)
app.component('ChatLineRound', ChatLineRound)
app.component('Promotion', Promotion)
app.component('Message', Message)
app.component('Position', Position)

// 全局注册ProductCard组件
app.component('ProductCard', ProductCard)

const pinia = createPinia()
app.use(pinia)
app.use(router)

// 导入并初始化 stores
import { useUserStore } from './stores/user'
import { useStaticDataStore } from './stores/staticData'

const userStore = useUserStore()
const staticDataStore = useStaticDataStore()

// 初始化用户状态
userStore.initialize()

// 初始化静态数据
staticDataStore.initialize()

// 初始化服务管理器 - 后台执行，不阻塞页面渲染
setTimeout(async () => {
  try {
    await serviceManager.init();
    if (import.meta.env.DEV) {
      console.log('服务初始化完成');
    }
  } catch (error) {
    if (import.meta.env.DEV) {
      console.error('服务初始化失败', error);
    }
  }
}, 0)

// 生产环境禁用 devtools
if (import.meta.env.PROD) {
  app.config.devtools = false;
  app.config.performance = false;
  app.config.productionTip = false;
}

// 直接挂载应用
app.mount('#app')

// 存储app实例到window对象，用于全局错误捕获
window.app = app;

// 存储服务管理器到window对象，用于全局访问
window.serviceManager = serviceManager;

if (import.meta.env.DEV) {
  console.log('应用已挂载')
}