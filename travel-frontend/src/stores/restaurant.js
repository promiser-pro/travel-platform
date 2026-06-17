import { defineStore } from 'pinia'
import api from '../services/api'

export const useRestaurantStore = defineStore('restaurant', {
  state: () => ({
    list: [],
    total: 0,
    currentPage: 1,
    pageSize: 12,
    loading: false,
    filters: {
      priceMin: null,
      priceMax: null,
      rating: null,
      city: null,
      cuisine: null, // 菜系
      averagePrice: null, // 人均价格区间
      openingHours: null // 营业时段
    },
    sort: 'default'
  }),
  
  getters: {
    // 计算总页数
    totalPages: (state) => {
      return Math.ceil(state.total / state.pageSize)
    }
  },
  
  actions: {
    // 获取餐饮列表
    async fetchList() {
      this.loading = true
      try {
        const params = {
          page: this.currentPage,
          pageSize: this.pageSize,
          ...this.filters,
          sort: this.sort
        }
        
        // 移除值为 null 的参数
        Object.keys(params).forEach(key => {
          if (params[key] === null || params[key] === undefined) {
            delete params[key]
          }
        })
        
        const res = await api.get('/food/list', { params })
        this.list = res.data?.data || []
        this.total = res.data?.total || 0
      } catch (error) {
        console.error('获取餐饮列表失败:', error)
        this.list = []
        this.total = 0
      } finally {
        this.loading = false
      }
    },
    
    // 设置页码
    setPage(page) {
      this.currentPage = page
      this.fetchList()
    },
    
    // 设置筛选条件
    setFilters(newFilters) {
      this.filters = { ...newFilters }
      this.currentPage = 1
      this.fetchList()
    },
    
    // 设置排序方式
    setSort(newSort) {
      this.sort = newSort
      this.currentPage = 1
      this.fetchList()
    },
    
    // 重置筛选条件
    resetFilters() {
      this.filters = {
        priceMin: null,
        priceMax: null,
        rating: null,
        city: null,
        cuisine: null,
        averagePrice: null,
        openingHours: null
      }
      this.currentPage = 1
      this.sort = 'default'
      this.fetchList()
    }
  }
})