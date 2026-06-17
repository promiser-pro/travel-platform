import axios from 'axios'

const API_BASE_URL = '/api/route-recommendation'

export const routeRecommendationService = {
  async getScenicSpotDetailWithRoutes(scenicSpotId, routeLimit = 5) {
    try {
      const response = await axios.get(`${API_BASE_URL}/scenic-spot/${scenicSpotId}`, {
        params: { routeLimit }
      })
      return response.data
    } catch (error) {
      console.error('获取景点详情和路线推荐失败:', error)
      throw error
    }
  },

  async getRecommendedRoutes(scenicSpotId, limit = 5) {
    try {
      const response = await axios.get(`${API_BASE_URL}/scenic-spot/${scenicSpotId}/routes`, {
        params: { limit }
      })
      return response.data
    } catch (error) {
      console.error('获取路线推荐失败:', error)
      throw error
    }
  },

  async getPersonalizedRoutes(scenicSpotId, userPreference = null, limit = 5) {
    try {
      const params = { limit }
      if (userPreference) {
        params.userPreference = userPreference
      }
      const response = await axios.get(`${API_BASE_URL}/scenic-spot/${scenicSpotId}/personalized`, {
        params
      })
      return response.data
    } catch (error) {
      console.error('获取个性化路线推荐失败:', error)
      throw error
    }
  }
}

export default routeRecommendationService
