// 评论点赞服务 - 处理评论点赞相关的API调用
import apiService from './api'

const reviewLikeService = {
  /**
   * 点赞评论
   * @param {number} reviewId - 评论ID
   * @returns {Promise<{success: boolean, message: string}>}
   */
  async likeReview(reviewId) {
    try {
      console.log('点赞评论:', reviewId)
      
      // 获取当前用户ID
      const userInfoStr = localStorage.getItem('userInfo') || localStorage.getItem('user')
      if (!userInfoStr) {
        return {
          success: false,
          message: '请先登录'
        }
      }
      const user = JSON.parse(userInfoStr)
      
      const response = await apiService.post(`/reviews/${reviewId}/like`, {}, {
        headers: {
          'X-User-Id': user.id
        }
      })
      
      console.log('点赞评论响应:', response)
      
      return {
        success: true,
        message: '点赞成功'
      }
    } catch (error) {
      console.error('点赞评论失败:', error)
      
      // 根据错误类型返回不同的错误信息
      if (error.status === 401) {
        return {
          success: false,
          message: '登录已过期，请重新登录'
        }
      } else if (error.status === 403) {
        return {
          success: false,
          message: '没有权限点赞'
        }
      } else if (error.status === 400) {
        return {
          success: false,
          message: '点赞数据格式错误'
        }
      } else if (error.status === 500) {
        return {
          success: false,
          message: '服务器内部错误，请稍后重试'
        }
      }
      
      return {
        success: false,
        message: error.message || '网络错误，请检查网络连接'
      }
    }
  },

  /**
   * 取消点赞
   * @param {number} reviewId - 评论ID
   * @returns {Promise<{success: boolean, message: string}>}
   */
  async unlikeReview(reviewId) {
    try {
      console.log('取消点赞:', reviewId)
      
      // 获取当前用户ID
      const userInfoStr = localStorage.getItem('userInfo') || localStorage.getItem('user')
      if (!userInfoStr) {
        return {
          success: false,
          message: '请先登录'
        }
      }
      const user = JSON.parse(userInfoStr)
      
      await apiService.delete(`/reviews/${reviewId}/like`, {
        headers: {
          'X-User-Id': user.id
        }
      })
      
      console.log('取消点赞成功')
      
      return {
        success: true,
        message: '取消点赞成功'
      }
    } catch (error) {
      console.error('取消点赞失败:', error)
      
      // 根据错误类型返回不同的错误信息
      if (error.status === 401) {
        return {
          success: false,
          message: '登录已过期，请重新登录'
        }
      } else if (error.status === 403) {
        return {
          success: false,
          message: '没有权限取消点赞'
        }
      } else if (error.status === 404) {
        return {
          success: false,
          message: '点赞记录不存在'
        }
      } else if (error.status === 500) {
        return {
          success: false,
          message: '服务器内部错误，请稍后重试'
        }
      }
      
      return {
        success: false,
        message: error.message || '网络错误，请检查网络连接'
      }
    }
  },

  /**
   * 获取点赞状态
   * @param {number} reviewId - 评论ID
   * @returns {Promise<{success: boolean, data: {isLiked: boolean}, message: string}>}
   */
  async getLikeStatus(reviewId) {
    try {
      console.log('获取点赞状态:', reviewId)
      
      // 获取当前用户ID
      const userInfoStr = localStorage.getItem('userInfo') || localStorage.getItem('user')
      if (!userInfoStr) {
        return {
          success: true,
          data: { isLiked: false },
          message: '用户未登录'
        }
      }
      const user = JSON.parse(userInfoStr)
      
      const response = await apiService.get(`/reviews/${reviewId}/like/status`, {
        headers: {
          'X-User-Id': user.id
        }
      })
      
      console.log('点赞状态响应:', response)
      
      return {
        success: true,
        data: {
          isLiked: response.isLiked || false
        },
        message: '获取点赞状态成功'
      }
    } catch (error) {
      console.error('获取点赞状态失败:', error)
      
      // 如果是404错误，说明用户未点赞
      if (error.status === 404) {
        return {
          success: true,
          data: { isLiked: false },
          message: '用户未点赞'
        }
      }
      
      return {
        success: false,
        data: { isLiked: false },
        message: error.message || '获取点赞状态失败'
      }
    }
  },

  /**
   * 批量获取点赞状态
   * @param {Array} reviewIds - 评论ID列表
   * @returns {Promise<{success: boolean, data: Array, message: string}>}
   */
  async getLikeStatuses(reviewIds) {
    try {
      console.log('批量获取点赞状态:', reviewIds)
      
      // 获取当前用户ID
      const userInfoStr = localStorage.getItem('userInfo') || localStorage.getItem('user')
      if (!userInfoStr) {
        return {
          success: true,
          data: [],
          message: '用户未登录'
        }
      }
      const user = JSON.parse(userInfoStr)
      
      const response = await apiService.get('/reviews/likes/statuses', {
        params: {
          reviewIds: reviewIds.join(',')
        },
        headers: {
          'X-User-Id': user.id
        }
      })
      
      console.log('批量获取点赞状态响应:', response)
      
      return {
        success: true,
        data: response.likedIds || [],
        message: '批量获取点赞状态成功'
      }
    } catch (error) {
      console.error('批量获取点赞状态失败:', error)
      
      return {
        success: false,
        data: [],
        message: error.message || '批量获取点赞状态失败'
      }
    }
  }
}

export default reviewLikeService