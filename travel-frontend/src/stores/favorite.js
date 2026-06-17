import { defineStore } from 'pinia'
import { mockDestinations } from '../mock/destinations'

// 模拟 API 函数
const api = {
  // 获取收藏列表
  getFavorites: async () => {
    // 模拟网络延迟
    await new Promise(resolve => setTimeout(resolve, 500))
    // 从 localStorage 获取收藏的景点 ID
    const favoriteIds = JSON.parse(localStorage.getItem('favorites') || '[]')
    // 从模拟数据中获取收藏的景点详情
    const favoriteDestinations = mockDestinations.filter(dest => 
      favoriteIds.includes(dest.id)
    )
    return {
      code: 0,
      message: 'success',
      data: {
        total: favoriteDestinations.length,
        page: 1,
        pageSize: 10,
        list: favoriteDestinations
      },
      timestamp: Date.now()
    }
  },
  
  // 添加收藏
  addFavorite: async (destinationId) => {
    // 模拟网络延迟
    await new Promise(resolve => setTimeout(resolve, 500))
    // 获取当前收藏列表
    const favoriteIds = JSON.parse(localStorage.getItem('favorites') || '[]')
    // 如果不在收藏列表中，添加
    if (!favoriteIds.includes(destinationId)) {
      favoriteIds.push(destinationId)
      localStorage.setItem('favorites', JSON.stringify(favoriteIds))
    }
    return {
      code: 0,
      message: 'success',
      data: null,
      timestamp: Date.now()
    }
  },
  
  // 取消收藏
  removeFavorite: async (destinationId) => {
    // 模拟网络延迟
    await new Promise(resolve => setTimeout(resolve, 500))
    // 获取当前收藏列表
    let favoriteIds = JSON.parse(localStorage.getItem('favorites') || '[]')
    // 从收藏列表中移除
    favoriteIds = favoriteIds.filter(id => id !== destinationId)
    localStorage.setItem('favorites', JSON.stringify(favoriteIds))
    return {
      code: 0,
      message: 'success',
      data: null,
      timestamp: Date.now()
    }
  }
}

export const useFavoriteStore = defineStore('favorite', {
  state: () => ({
    // 收藏列表
    favorites: [],
    // 分页信息
    pagination: {
      total: 0,
      page: 1,
      pageSize: 10
    },
    // 加载状态
    loading: false,
    // 错误信息
    error: null
  }),
  
  getters: {
    // 收藏数量
    favoriteCount: (state) => state.favorites.length,
    // 是否收藏
    isFavorite: (state) => (destinationId) => {
      return state.favorites.some(item => item.id === destinationId)
    }
  },
  
  actions: {
    /**
     * 获取收藏列表
     */
    async fetchFavorites() {
      this.loading = true
      try {
        const response = await api.getFavorites()
        if (response.code === 0) {
          this.favorites = response.data.list
          this.pagination = {
            total: response.data.total,
            page: response.data.page,
            pageSize: response.data.pageSize
          }
        } else {
          this.error = response.message
        }
      } catch (error) {
        this.error = '获取收藏列表失败'
        console.error('获取收藏列表失败:', error)
      } finally {
        this.loading = false
      }
    },
    
    /**
     * 添加收藏
     * @param {string} destinationId - 景点 ID
     */
    async addFavorite(destinationId) {
      this.loading = true
      try {
        const response = await api.addFavorite(destinationId)
        if (response.code === 0) {
          // 重新获取收藏列表
          await this.fetchFavorites()
          return true
        } else {
          this.error = response.message
          return false
        }
      } catch (error) {
        this.error = '添加收藏失败'
        console.error('添加收藏失败:', error)
        return false
      } finally {
        this.loading = false
      }
    },
    
    /**
     * 取消收藏
     * @param {string} destinationId - 景点 ID
     */
    async removeFavorite(destinationId) {
      this.loading = true
      try {
        const response = await api.removeFavorite(destinationId)
        if (response.code === 0) {
          // 重新获取收藏列表
          await this.fetchFavorites()
          return true
        } else {
          this.error = response.message
          return false
        }
      } catch (error) {
        this.error = '取消收藏失败'
        console.error('取消收藏失败:', error)
        return false
      } finally {
        this.loading = false
      }
    },
    
    /**
     * 切换收藏状态
     * @param {string} destinationId - 景点 ID
     */
    async toggleFavorite(destinationId) {
      if (this.isFavorite(destinationId)) {
        return await this.removeFavorite(destinationId)
      } else {
        return await this.addFavorite(destinationId)
      }
    },
    
    /**
     * 清除错误信息
     */
    clearError() {
      this.error = null
    }
  }
})
