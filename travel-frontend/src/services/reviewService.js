// 评论服务 - 处理评论相关的API调用
import apiService from './api'
import { validateCommentContent, cleanCommentContent } from '../utils/xssUtils'

const reviewService = {
  /**
   * 获取景点的评论列表
   * @param {number} scenicSpotId - 景点ID
   * @param {number} page - 页码
   * @param {number} pageSize - 每页条数
   * @returns {Promise<{success: boolean, data: Array, message: string}>}
   */
  async getReviewsByScenicSpotId(scenicSpotId, page = 1, pageSize = 10) {
    try {
      console.log('获取景点评论列表:', scenicSpotId, page, pageSize)
      
      const response = await apiService.get(`/reviews/scenic-spot/${scenicSpotId}`, {
          page,
          pageSize
      })
      
      console.log('评论列表响应:', response)
      
      if (response) {
        return {
          success: true,
          data: response,
          message: '获取评论列表成功'
        }
      } else {
        return {
          success: false,
          data: [],
          message: '获取评论列表失败'
        }
      }
    } catch (error) {
      console.error('获取评论列表失败:', error)
      
      // 如果是404错误，说明该景点暂无评论
      if (error.status === 404) {
        return {
          success: true,
          data: [],
          message: '该景点暂无评论'
        }
      }
      
      return {
        success: false,
        data: [],
        message: error.message || '获取评论列表失败'
      }
    }
  },

  /**
   * 获取评论的回复列表
   * @param {number} reviewId - 评论ID
   * @returns {Promise<{success: boolean, data: Array, message: string}>}
   */
  async getReplies(reviewId) {
    try {
      console.log('获取评论回复列表:', reviewId)
      
      const response = await apiService.get(`/reviews/${reviewId}/replies`)
      
      console.log('回复列表响应:', response)
      
      if (response) {
        return {
          success: true,
          data: response,
          message: '获取回复列表成功'
        }
      } else {
        return {
          success: false,
          data: [],
          message: '获取回复列表失败'
        }
      }
    } catch (error) {
      console.error('获取回复列表失败:', error)
      
      // 如果是404错误，说明该评论暂无回复
      if (error.status === 404) {
        return {
          success: true,
          data: [],
          message: '该评论暂无回复'
        }
      }
      
      return {
        success: false,
        data: [],
        message: error.message || '获取回复列表失败'
      }
    }
  },

  /**
   * 提交评论
   * @param {Object} reviewData - 评论数据
   * @returns {Promise<{success: boolean, data: Object, message: string}>}
   */
  async submitReview(reviewData) {
    try {
      console.log('提交评论:', reviewData)
      
      // 数据验证
      if (!reviewData.scenicSpotId) {
        return {
          success: false,
          message: '景点ID不能为空'
        }
      }
      
      if (!reviewData.userId) {
        return {
          success: false,
          message: '用户ID不能为空'
        }
      }
      
      if (!reviewData.content || reviewData.content.trim() === '') {
        return {
          success: false,
          message: '评论内容不能为空'
        }
      }
      
      if (reviewData.scoreOverall < 1 || reviewData.scoreOverall > 5) {
        return {
          success: false,
          message: '评分必须在1-5之间'
        }
      }
      
      // XSS防护 - 验证评论内容
      const validation = validateCommentContent(reviewData.content)
      if (!validation.valid) {
        return {
          success: false,
          message: validation.message
        }
      }
      
      // XSS防护 - 清理评论内容
      reviewData.content = cleanCommentContent(reviewData.content)
      
      // XSS防护 - 清理用户名
      if (reviewData.username) {
        reviewData.username = cleanCommentContent(reviewData.username)
      }
      
      const response = await apiService.post('/reviews', reviewData, {
        headers: {
          'X-User-Id': reviewData.userId
        }
      })
      
      console.log('提交评论响应:', response)
      
      if (response) {
        return {
          success: true,
          data: response,
          message: '评论提交成功'
        }
      } else {
        return {
          success: false,
          message: '评论提交失败'
        }
      }
    } catch (error) {
      console.error('提交评论失败:', error)
      
      // 根据错误类型返回不同的错误信息
      if (error.status === 401) {
        return {
          success: false,
          message: '登录已过期，请重新登录'
        }
      } else if (error.status === 403) {
        return {
          success: false,
          message: '没有权限提交评论'
        }
      } else if (error.status === 400) {
        return {
          success: false,
          message: '评论数据格式错误'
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
   * 获取景点的平均评分
   * @param {number} scenicSpotId - 景点ID
   * @returns {Promise<{success: boolean, data: Object, message: string}>}
   */
  async getAverageScores(scenicSpotId) {
    try {
      console.log('获取景点平均评分:', scenicSpotId)
      
      const response = await apiService.get(`/reviews/average-scores/${scenicSpotId}`)
      
      console.log('平均评分响应:', response)
      
      if (response) {
        return {
          success: true,
          data: response,
          message: '获取平均评分成功'
        }
      } else {
        return {
          success: false,
          data: null,
          message: '获取平均评分失败'
        }
      }
    } catch (error) {
      console.error('获取平均评分失败:', error)
      
      return {
        success: false,
        data: null,
        message: error.message || '获取平均评分失败'
      }
    }
  },

  /**
   * 获取评论详情
   * @param {number} reviewId - 评论ID
   * @returns {Promise<{success: boolean, data: Object, message: string}>}
   */
  async getReviewById(reviewId) {
    try {
      console.log('获取评论详情:', reviewId)
      
      const response = await apiService.get(`/reviews/${reviewId}`)
      
      console.log('评论详情响应:', response)
      
      if (response) {
        return {
          success: true,
          data: response,
          message: '获取评论详情成功'
        }
      } else {
        return {
          success: false,
          data: null,
          message: '获取评论详情失败'
        }
      }
    } catch (error) {
      console.error('获取评论详情失败:', error)
      
      return {
        success: false,
        data: null,
        message: error.message || '获取评论详情失败'
      }
    }
  },

  /**
   * 更新评论
   * @param {number} reviewId - 评论ID
   * @param {Object} reviewData - 评论数据
   * @returns {Promise<{success: boolean, message: string}>}
   */
  async updateReview(reviewId, reviewData) {
    try {
      console.log('更新评论:', reviewId, reviewData)
      
      // 获取当前用户ID
      const userInfoStr = localStorage.getItem('userInfo') || localStorage.getItem('user')
      if (!userInfoStr) {
        return {
          success: false,
          message: '请先登录'
        }
      }
      const user = JSON.parse(userInfoStr)
      
      // XSS防护 - 验证评论内容
      if (reviewData.content) {
        const validation = validateCommentContent(reviewData.content)
        if (!validation.valid) {
          return {
            success: false,
            message: validation.message
          }
        }
        
        // XSS防护 - 清理评论内容
        reviewData.content = cleanCommentContent(reviewData.content)
      }
      
      // XSS防护 - 清理用户名
      if (reviewData.username) {
        reviewData.username = cleanCommentContent(reviewData.username)
      }
      
      const response = await apiService.put('/reviews', {
        id: reviewId,
        ...reviewData
      }, {
        headers: {
          'X-User-Id': user.id
        }
      })
      
      console.log('更新评论响应:', response)
      
      return {
        success: true,
        message: '评论更新成功'
      }
    } catch (error) {
      console.error('更新评论失败:', error)
      
      return {
        success: false,
        message: error.message || '更新评论失败'
      }
    }
  },

  /**
   * 删除评论
   * @param {number} reviewId - 评论ID
   * @returns {Promise<{success: boolean, message: string}>}
   */
  async deleteReview(reviewId) {
    try {
      console.log('删除评论:', reviewId)
      
      // 获取当前用户ID
      const userInfoStr = localStorage.getItem('userInfo') || localStorage.getItem('user')
      if (!userInfoStr) {
        return {
          success: false,
          message: '请先登录'
        }
      }
      const user = JSON.parse(userInfoStr)
      
      await apiService.delete(`/reviews/${reviewId}`, {
        headers: {
          'X-User-Id': user.id
        }
      })
      
      console.log('删除评论成功')
      
      return {
        success: true,
        message: '评论删除成功'
      }
    } catch (error) {
      console.error('删除评论失败:', error)
      
      return {
        success: false,
        message: error.message || '删除评论失败'
      }
    }
  },

  /**
   * 获取评论列表（带筛选条件）
   * @param {Object} filters - 筛选条件
   * @param {number} filters.page - 页码
   * @param {number} filters.pageSize - 每页条数
   * @param {string} filters.search - 搜索关键词
   * @param {string} filters.status - 状态筛选
   * @returns {Promise<{success: boolean, data: Array, total: number, message: string}>}
   */
  async getReviewsWithFilters(filters) {
    try {
      console.log('获取评论列表（带筛选条件）:', filters)
      
      // 获取当前管理员ID
      const userInfoStr = localStorage.getItem('userInfo') || localStorage.getItem('user')
      if (!userInfoStr) {
        return {
          success: false,
          data: [],
          total: 0,
          message: '请先登录管理员账号'
        }
      }
      const user = JSON.parse(userInfoStr)
      
      const response = await apiService.get('/reviews/admin/list', {
        params: {
          page: filters.page || 1,
          pageSize: filters.pageSize || 10,
          search: filters.search || '',
          status: filters.status || ''
        },
        headers: {
          'X-Admin-Id': user.id
        }
      })
      
      console.log('获取评论列表响应:', response)
      
      if (response) {
        return {
          success: true,
          data: response.records || [],
          total: response.total || 0,
          message: '获取评论列表成功'
        }
      } else {
        return {
          success: false,
          data: [],
          total: 0,
          message: '获取评论列表失败'
        }
      }
    } catch (error) {
      console.error('获取评论列表失败:', error)
      
      // 根据错误类型返回不同的错误信息
      if (error.status === 401) {
        return {
          success: false,
          data: [],
          total: 0,
          message: '登录已过期，请重新登录'
        }
      } else if (error.status === 403) {
        return {
          success: false,
          data: [],
          total: 0,
          message: '没有权限查看评论列表'
        }
      } else if (error.status === 500) {
        return {
          success: false,
          data: [],
          total: 0,
          message: '服务器内部错误，请稍后重试'
        }
      }
      
      return {
        success: false,
        data: [],
        total: 0,
        message: error.message || '网络错误，请检查网络连接'
      }
    }
  }
}

export default reviewService