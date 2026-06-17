import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

// 搜索状态管理
export const useSearchStore = defineStore('search', () => {
  
  // 状态
  const keyword = ref('')
  const dateRange = ref({ start: null, end: null })
  const travelers = ref({ adults: 2, children: 0, infants: 0, rooms: 1 })
  const suggestions = ref([])
  const loadingSuggestions = ref(false)
  const history = ref([])
  const hotSearches = ref(['故宫', '长城', '西湖', '北京5日游', '三亚酒店', '成都美食'])
  const filters = ref({
    priceMin: 0,
    priceMax: 10000,
    ratingMin: 0,
    categories: []
  })
  
  // 防抖计时器
  let debounceTimer = null
  
  // 缓存
  const suggestionCache = ref(new Map())
  const cacheExpiry = 5 * 60 * 1000 // 5分钟缓存
  
  // 计算属性
  const travelersText = computed(() => {
    return `${travelers.value.adults}成人 · ${travelers.value.children}儿童 · ${travelers.value.rooms}间房`
  })
  
  const dateRangeText = computed(() => {
    if (!dateRange.value.start || !dateRange.value.end) {
      return '入住 → 退房'
    }
    return `${dateRange.value.start} - ${dateRange.value.end}`
  })
  
  // 方法
  const fetchSuggestions = async (query) => {
    if (!query || query.length < 2) {
      suggestions.value = []
      return
    }
    
    // 检查缓存
    const cacheKey = query.toLowerCase()
    const cached = suggestionCache.value.get(cacheKey)
    if (cached && Date.now() - cached.timestamp < cacheExpiry) {
      suggestions.value = cached.data
      return
    }
    
    loadingSuggestions.value = true
    try {
      // 模拟API调用
      // const response = await apiService.get(`/api/search/suggest?q=${encodeURIComponent(query)}`)
      // suggestions.value = response.data
      
      // 模拟数据
      const mockSuggestions = [
        { type: 'destination', id: 101, name: '北京', icon: '📍', heat: 9800 },
        { type: 'attraction', id: 201, name: '故宫博物院', parent: '北京', icon: '🏛️' },
        { type: 'attraction', id: 202, name: '长城', parent: '北京', icon: '🏯' },
        { type: 'trip', id: 301, name: '北京5日游', icon: '✈️' },
        { type: 'hotel', id: 401, name: '北京国贸大酒店', icon: '🏨' }
      ].filter(item => item.name.includes(query) || item.parent?.includes(query))
      
      suggestions.value = mockSuggestions
      
      // 缓存结果
      suggestionCache.value.set(cacheKey, {
        data: mockSuggestions,
        timestamp: Date.now()
      })
    } catch (error) {
      console.error('获取搜索建议失败:', error)
      suggestions.value = []
    } finally {
      loadingSuggestions.value = false
    }
  }
  
  const debouncedFetchSuggestions = (query) => {
    if (debounceTimer) {
      clearTimeout(debounceTimer)
    }
    debounceTimer = setTimeout(() => {
      fetchSuggestions(query)
    }, 300)
  }
  
  const addToHistory = (searchKeyword) => {
    if (!searchKeyword) return
    
    // 移除重复项
    history.value = history.value.filter(item => item !== searchKeyword)
    
    // 添加到开头
    history.value.unshift(searchKeyword)
    
    // 限制历史记录数量
    if (history.value.length > 5) {
      history.value = history.value.slice(0, 5)
    }
    
    // 保存到本地存储
    localStorage.setItem('searchHistory', JSON.stringify(history.value))
  }
  
  const clearHistory = () => {
    history.value = []
    localStorage.removeItem('searchHistory')
  }
  
  const loadHistory = () => {
    const savedHistory = localStorage.getItem('searchHistory')
    if (savedHistory) {
      try {
        history.value = JSON.parse(savedHistory)
      } catch (error) {
        console.error('加载搜索历史失败:', error)
        history.value = []
      }
    }
  }
  
  const performSearch = async () => {
    if (!keyword.value) return
    
    // 添加到历史记录
    addToHistory(keyword.value)
    
    // 构建搜索参数
    const searchParams = {
      keyword: keyword.value,
      dateStart: dateRange.value.start,
      dateEnd: dateRange.value.end,
      travelers: travelers.value,
      filters: filters.value,
      sortBy: 'relevance',
      page: 1,
      pageSize: 20
    }
    
    try {
      // 模拟API调用
      // const response = await apiService.post('/api/search', searchParams)
      // 处理搜索结果
      
      // 跳转到搜索结果页（使用 window.location 避免循环依赖）
      const queryStr = new URLSearchParams({
        keyword: keyword.value,
        dateStart: dateRange.value.start || '',
        dateEnd: dateRange.value.end || '',
        adults: travelers.value.adults,
        children: travelers.value.children,
        rooms: travelers.value.rooms
      }).toString()
      window.location.href = `/#/search?${queryStr}`
    } catch (error) {
      console.error('搜索失败:', error)
      // 显示错误提示
    }
  }
  
  const fetchHotSearches = async () => {
    try {
      // 模拟API调用
      // const response = await apiService.get('/api/search/hot')
      // hotSearches.value = response.data
      
      // 模拟数据
      hotSearches.value = ['故宫', '长城', '西湖', '北京5日游', '三亚酒店', '成都美食']
    } catch (error) {
      console.error('获取热门搜索失败:', error)
    }
  }
  
  // 初始化
  const init = () => {
    loadHistory()
    fetchHotSearches()
  }
  
  return {
    // 状态
    keyword,
    dateRange,
    travelers,
    suggestions,
    loadingSuggestions,
    history,
    hotSearches,
    filters,
    
    // 计算属性
    travelersText,
    dateRangeText,
    
    // 方法
    debouncedFetchSuggestions,
    addToHistory,
    clearHistory,
    loadHistory,
    performSearch,
    fetchHotSearches,
    init
  }
})
