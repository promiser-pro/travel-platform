// 产品线条艺术组件库
// 用于将产品卡片中的实景照片替换为手绘线条风格的矢量图形

import AttractionLineArt from './AttractionLineArt.vue'
import HotelLineArt from './HotelLineArt.vue'
import RestaurantLineArt from './RestaurantLineArt.vue'
import TourLineArt from './TourLineArt.vue'
import ForbiddenCityPanorama from './ForbiddenCityPanorama.vue'

export {
  AttractionLineArt,
  HotelLineArt,
  RestaurantLineArt,
  TourLineArt,
  ForbiddenCityPanorama
}

// 产品类型到SVG组件的映射
export const productTypeMap = {
  'attraction': AttractionLineArt,
  '景点': AttractionLineArt,
  'hotel': HotelLineArt,
  '酒店': HotelLineArt,
  'restaurant': RestaurantLineArt,
  '餐饮': RestaurantLineArt,
  'tour': TourLineArt,
  '线路': TourLineArt,
  'route': TourLineArt
}

// 根据产品slug获取特定变体
export const getVariantBySlug = (slug, productType) => {
  if (!slug) return 'default'
  
  // 景点变体映射
  if (productType === 'attraction' || productType === '景点') {
    const attractionVariants = {
      'forbidden-city': 'forbidden-city',
      '故宫': 'forbidden-city',
      'great-wall': 'great-wall',
      '长城': 'great-wall',
      'huangshan': 'mountain',
      '黄山': 'mountain',
      'west-lake': 'lake',
      '西湖': 'lake',
      'sanya': 'beach',
      '三亚': 'beach',
      'lijiang': 'ancient-town',
      '丽江': 'ancient-town'
    }
    return attractionVariants[slug] || 'default'
  }
  
  // 酒店变体映射
  if (productType === 'hotel' || productType === '酒店') {
    const hotelVariants = {
      'resort': 'resort',
      '度假村': 'resort',
      'boutique': 'boutique',
      '精品酒店': 'boutique'
    }
    return hotelVariants[slug] || 'default'
  }
  
  // 餐饮变体映射
  if (productType === 'restaurant' || productType === '餐饮') {
    const restaurantVariants = {
      'chinese': 'chinese',
      '中餐': 'chinese',
      'western': 'western',
      '西餐': 'western',
      'cafe': 'cafe',
      '咖啡厅': 'cafe'
    }
    return restaurantVariants[slug] || 'default'
  }
  
  // 线路变体映射
  if (productType === 'tour' || productType === '线路' || productType === 'route') {
    const tourVariants = {
      'hiking': 'hiking',
      '徒步': 'hiking',
      'driving': 'driving',
      '自驾': 'driving',
      'flight': 'flight',
      '飞行': 'flight'
    }
    return tourVariants[slug] || 'default'
  }
  
  return 'default'
}

// 获取产品对应的SVG组件
export const getProductLineArt = (product) => {
  const type = product.product_type || product.type || 'attraction'
  return productTypeMap[type] || AttractionLineArt
}
