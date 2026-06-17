// 评论统计服务 - 处理评论统计相关的API调用
import apiService from './api'

const reviewStatsService = {
  /**
   * 获取评论统计数据
   * @returns {Promise<{success: boolean, data: Object, message: string}>}
   */
  async getReviewStatistics() {
    try {
      console.log('获取评论统计数据')
      
      const response = await apiService.get('/reviews/admin/statistics')
      
      console.log('评论统计数据响应:', response)
      
      if (response) {
        return {
          success: true,
          data: response,
          message: '获取评论统计数据成功'
        }
      } else {
        return {
          success: false,
          data: null,
          message: '获取评论统计数据失败'
        }
      }
    } catch (error) {
      console.error('获取评论统计数据失败:', error)
      
      return {
        success: false,
        data: null,
        message: error.message || '获取评论统计数据失败'
      }
    }
  },

  /**
   * 获取评论趋势数据
   * @param {number} days - 天数
   * @returns {Promise<{success: boolean, data: Array, message: string}>}
   */
  async getReviewTrends(days = 30) {
    try {
      console.log('获取评论趋势数据:', days)
      
      const response = await apiService.get('/reviews/admin/trends', {
        params: {
          days
        }
      })
      
      console.log('评论趋势数据响应:', response)
      
      if (response) {
        return {
          success: true,
          data: response,
          message: '获取评论趋势数据成功'
        }
      } else {
        return {
          success: false,
          data: [],
          message: '获取评论趋势数据失败'
        }
      }
    } catch (error) {
      console.error('获取评论趋势数据失败:', error)
      
      return {
        success: false,
        data: [],
        message: error.message || '获取评论趋势数据失败'
      }
    }
  },

  /**
   * 获取评论情感分析数据
   * @returns {Promise<{success: boolean, data: Object, message: string}>}
   */
  async getReviewSentimentAnalysis() {
    try {
      console.log('获取评论情感分析数据')
      
      const response = await apiService.get('/reviews/admin/sentiment')
      
      console.log('评论情感分析数据响应:', response)
      
      if (response) {
        return {
          success: true,
          data: response,
          message: '获取评论情感分析数据成功'
        }
      } else {
        return {
          success: false,
          data: null,
          message: '获取评论情感分析数据失败'
        }
      }
    } catch (error) {
      console.error('获取评论情感分析数据失败:', error)
      
      return {
        success: false,
        data: null,
        message: error.message || '获取评论情感分析数据失败'
      }
    }
  },

  /**
   * 获取热门评论
   * @param {number} limit - 数量限制
   * @returns {Promise<{success: boolean, data: Array, message: string}>}
   */
  async getTopLikedReviews(limit = 10) {
    try {
      console.log('获取热门评论:', limit)
      
      const response = await apiService.get('/reviews/admin/top', {
        params: {
          limit
        }
      })
      
      console.log('热门评论响应:', response)
      
      if (response) {
        return {
          success: true,
          data: response,
          message: '获取热门评论成功'
        }
      } else {
        return {
          success: false,
          data: [],
          message: '获取热门评论失败'
        }
      }
    } catch (error) {
      console.error('获取热门评论失败:', error)
      
      return {
        success: false,
        data: [],
        message: error.message || '获取热门评论失败'
      }
    }
  }
}

export default reviewStatsService