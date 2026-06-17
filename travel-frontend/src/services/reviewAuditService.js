// 评论审核服务 - 处理评论审核相关的API调用
import apiService from './api'

const reviewAuditService = {
  /**
   * 获取待审核评论列表
   * @param {number} page - 页码
   * @param {number} pageSize - 每页条数
   * @returns {Promise<{success: boolean, data: Array, message: string}>}
   */
  async getPendingReviews(page = 1, pageSize = 10) {
    try {
      console.log('获取待审核评论列表:', page, pageSize)
      
      const response = await apiService.get('/reviews/admin/pending', {
        params: {
          page,
          pageSize
        }
      })
      
      console.log('待审核评论列表响应:', response)
      
      if (response) {
        return {
          success: true,
          data: response,
          message: '获取待审核评论列表成功'
        }
      } else {
        return {
          success: false,
          data: [],
          message: '获取待审核评论列表失败'
        }
      }
    } catch (error) {
      console.error('获取待审核评论列表失败:', error)
      
      return {
        success: false,
        data: [],
        message: error.message || '获取待审核评论列表失败'
      }
    }
  },

  /**
   * 审核评论
   * @param {number} reviewId - 评论ID
   * @param {string} status - 审核状态（approved/rejected）
   * @param {string} reason - 审核原因
   * @returns {Promise<{success: boolean, message: string}>}
   */
  async updateReviewStatus(reviewId, status, reason = '') {
    try {
      console.log('审核评论:', reviewId, status, reason)
      
      // 获取当前管理员ID
      const userInfoStr = localStorage.getItem('userInfo') || localStorage.getItem('user')
      if (!userInfoStr) {
        return {
          success: false,
          message: '请先登录管理员账号'
        }
      }
      const user = JSON.parse(userInfoStr)
      
      const response = await apiService.put(`/reviews/admin/${reviewId}/status`, {}, {
        params: {
          status,
          reason
        },
        headers: {
          'X-Admin-Id': user.id
        }
      })
      
      console.log('审核评论响应:', response)
      
      return {
        success: true,
        message: '审核成功'
      }
    } catch (error) {
      console.error('审核评论失败:', error)
      
      // 根据错误类型返回不同的错误信息
      if (error.status === 401) {
        return {
          success: false,
          message: '登录已过期，请重新登录'
        }
      } else if (error.status === 403) {
        return {
          success: false,
          message: '没有权限审核评论'
        }
      } else if (error.status === 404) {
        return {
          success: false,
          message: '评论不存在'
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
   * 批量审核评论
   * @param {Array} reviewIds - 评论ID列表
   * @param {string} status - 审核状态（approved/rejected）
   * @param {string} reason - 审核原因
   * @returns {Promise<{success: boolean, message: string}>}
   */
  async batchUpdateReviewStatus(reviewIds, status, reason = '') {
    try {
      console.log('批量审核评论:', reviewIds, status, reason)
      
      // 获取当前管理员ID
      const userInfoStr = localStorage.getItem('userInfo') || localStorage.getItem('user')
      if (!userInfoStr) {
        return {
          success: false,
          message: '请先登录管理员账号'
        }
      }
      const user = JSON.parse(userInfoStr)
      
      const response = await apiService.put('/reviews/admin/batch/status', {}, {
        params: {
          reviewIds: reviewIds.join(','),
          status,
          reason
        },
        headers: {
          'X-Admin-Id': user.id
        }
      })
      
      console.log('批量审核评论响应:', response)
      
      return {
        success: true,
        message: '批量审核成功'
      }
    } catch (error) {
      console.error('批量审核评论失败:', error)
      
      // 根据错误类型返回不同的错误信息
      if (error.status === 401) {
        return {
          success: false,
          message: '登录已过期，请重新登录'
        }
      } else if (error.status === 403) {
        return {
          success: false,
          message: '没有权限审核评论'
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
  }
}

export default reviewAuditService