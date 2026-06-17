import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'
import store from './store'
import { syncService } from './services/syncService'
import { validationService } from './services/validationService'
import apiConfigService from './services/apiConfig.js'

const app = createApp(App)
app.use(router)
app.use(ElementPlus)
app.provide('store', store)
app.provide('syncService', syncService)
app.provide('validationService', validationService)

// 初始化API配置服务
apiConfigService.init()

// 初始化数据同步服务
syncService.init()

// 初始数据验证
setTimeout(() => {
  validationService.validateAllData()
}, 3000)

app.mount('#app')