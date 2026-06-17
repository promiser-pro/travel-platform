import { defineStore } from 'pinia'
import pollingManager from '../utils/PollingManager'
import { mockDestinations, hotDestinations } from '../mock/destinations'

// 模拟 API 函数
const api = {
  // 获取热门目的地
  getHotDestinations: async () => {
    // 模拟网络延迟
    await new Promise(resolve => setTimeout(resolve, 500))
    return {
      code: 0,
      message: 'success',
      data: hotDestinations,
      timestamp: Date.now()
    }
  },
  
  // 获取景点列表
  getDestinations: async (params) => {
    // 模拟网络延迟
    await new Promise(resolve => setTimeout(resolve, 500))
    
    let filteredDestinations = [...mockDestinations]
    
    // 根据关键词筛选
    if (params.keyword) {
      const keyword = params.keyword.toLowerCase()
      filteredDestinations = filteredDestinations.filter(dest => 
        dest.name.toLowerCase().includes(keyword) ||
        dest.city.toLowerCase().includes(keyword) ||
        dest.tags.some(tag => tag.toLowerCase().includes(keyword))
      )
    }
    
    // 根据分类筛选
    if (params.category) {
      filteredDestinations = filteredDestinations.filter(dest => 
        dest.tags.includes(params.category)
      )
    }
    
    // 排序
    if (params.sort) {
      switch (params.sort) {
        case 'price_asc':
          filteredDestinations.sort((a, b) => a.priceStart - b.priceStart)
          break
        case 'price_desc':
          filteredDestinations.sort((a, b) => b.priceStart - a.priceStart)
          break
        case 'rating_desc':
          filteredDestinations.sort((a, b) => b.rating - a.rating)
          break
      }
    }
    
    // 分页
    const start = (params.page - 1) * params.pageSize
    const end = start + params.pageSize
    const paginatedDestinations = filteredDestinations.slice(start, end)
    
    return {
      code: 0,
      message: 'success',
      data: {
        total: filteredDestinations.length,
        page: params.page,
        pageSize: params.pageSize,
        list: paginatedDestinations
      },
      timestamp: Date.now()
    }
  }
}

export const useStaticDataStore = defineStore('staticData', {
  state: () => ({
    // 热门目的地
    hotDestinations: [],
    // 景点列表
    destinations: [],
    // 分页信息
    pagination: {
      total: 0,
      page: 1,
      pageSize: 10
    },
    // 筛选条件
    filters: {
      keyword: '',
      category: '',
      sort: ''
    },
    // 加载状态
    loading: false,
    // 轮询任务标识
    pollingTaskKey: null
  }),
  
  actions: {
    /**
     * 初始化静态数据
     */
    async initialize() {
      // 首次使用模拟数据
      this.hotDestinations = hotDestinations
      this.destinations = mockDestinations
      this.pagination.total = mockDestinations.length
      
      // 启动轮询
      this.startPolling()
    },
    
    /**
     * 启动轮询
     */
    startPolling() {
      // 注册热门目的地轮询任务（2小时）
      this.pollingTaskKey = pollingManager.register(
        'hotDestinations',
        api.getHotDestinations,
        2 * 60 * 60 * 1000, // 2小时
        (response) => {
          if (response.code === 0) {
            this.hotDestinations = response.data
          }
        },
        {
          immediate: false // 不立即执行，使用模拟数据
        }
      )
    },
    
    /**
     * 停止轮询
     */
    stopPolling() {
      if (this.pollingTaskKey) {
        pollingManager.unregister(this.pollingTaskKey)
        this.pollingTaskKey = null
      }
    },
    
    /**
     * 获取热门目的地
     */
    async fetchHotDestinations() {
      try {
        const response = await api.getHotDestinations()
        if (response.code === 0) {
          this.hotDestinations = response.data
        }
      } catch (error) {
        if (import.meta.env.DEV) {
          console.error('获取热门目的地失败:', error)
        }
      }
    },
    
    /**
     * 获取景点列表
     */
    async fetchDestinations() {
      this.loading = true
      try {
        const response = await api.getDestinations({
          keyword: this.filters.keyword,
          category: this.filters.category,
          sort: this.filters.sort,
          page: this.pagination.page,
          pageSize: this.pagination.pageSize
        })
        if (response.code === 0) {
          this.destinations = response.data.list
          this.pagination.total = response.data.total
        }
      } catch (error) {
        if (import.meta.env.DEV) {
          console.error('获取景点列表失败:', error)
        }
      } finally {
        this.loading = false
      }
    },
    
    /**
     * 设置筛选条件
     */
    setFilters(filters) {
      this.filters = { ...this.filters, ...filters }
      this.pagination.page = 1
      this.fetchDestinations()
    },
    
    /**
     * 设置分页
     */
    setPage(page) {
      this.pagination.page = page
      this.fetchDestinations()
    },
    
    /**
     * 重置筛选条件
     */
    resetFilters() {
      this.filters = {
        keyword: '',
        category: '',
        sort: ''
      }
      this.pagination.page = 1
      this.fetchDestinations()
    }
  },
  
  // 持久化到 sessionStorage
  persist: {
    enabled: true,
    strategies: [
      {
        key: 'staticData',
        storage: sessionStorage,
        paths: ['hotDestinations', 'destinations', 'pagination', 'filters']
      }
    ]
  }
})
