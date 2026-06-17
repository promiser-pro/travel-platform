import api from './api'

const recommendationService = {
  async getRecommendedAttractions(limit = 5) {
    try {
      const response = await api.get('/scenic-spots/recommended/detail', {
        params: { limit }
      })
      if (response.data && response.data.success && response.data.data) {
        return response.data.data.spots.map(item => ({
          id: item.spot.id,
          slug: item.spot.projectId || item.spot.id,
          name: item.spot.name,
          image: item.spot.imageUrl,
          cover_image: item.spot.imageUrl,
          rating: item.spot.rating || 4.5,
          reviewCount: item.spot.viewCount || 0,
          price: item.spot.price || 0,
          price_start: item.spot.price || 0,
          city: item.spot.region || '',
          type: '景点',
          product_type: 'attraction',
          hot: item.spot.viewCount > 100,
          reason: item.reason,
          rank: item.rank
        }))
      }
      return []
    } catch (error) {
      console.error('获取推荐景点失败:', error)
      return []
    }
  },

  async getRecommendedHotels(limit = 5) {
    try {
      const response = await api.get('/hotels/recommended', {
        params: { limit }
      })
      if (response.data && response.data.success && response.data.data) {
        return response.data.data.map(hotel => ({
          id: hotel.id,
          slug: hotel.slug || hotel.id,
          name: hotel.name,
          image: hotel.coverImage || hotel.cover_image,
          cover_image: hotel.coverImage || hotel.cover_image,
          rating: hotel.rating || 4.5,
          reviewCount: hotel.reviewCount || 0,
          price: hotel.priceStart || hotel.price_start || 0,
          price_start: hotel.priceStart || hotel.price_start || 0,
          city: hotel.city || '',
          type: '酒店',
          product_type: 'hotel',
          starLevel: hotel.starLevel || 4
        }))
      }
      return []
    } catch (error) {
      console.error('获取推荐酒店失败:', error)
      return []
    }
  },

  async getPersonalizedRecommendations(limit = 8) {
    try {
      const [attractions, hotels] = await Promise.all([
        this.getRecommendedAttractions(Math.ceil(limit / 2)),
        this.getRecommendedHotels(Math.floor(limit / 2))
      ])
      
      const recommendations = [...attractions, ...hotels]
      
      recommendations.sort((a, b) => {
        const scoreA = (a.rating || 0) * 20 + (a.reviewCount || 0) * 0.01
        const scoreB = (b.rating || 0) * 20 + (b.reviewCount || 0) * 0.01
        return scoreB - scoreA
      })
      
      return recommendations.slice(0, limit)
    } catch (error) {
      console.error('获取个性化推荐失败:', error)
      return []
    }
  }
}

export default recommendationService
