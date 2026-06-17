import { defineStore } from 'pinia'
import api from '../services/api'

export const useProductStore = defineStore('product', {
  state: () => ({
    productsMap: {},
    hotAttractions: [],
    hotHotels: [],
    hotRestaurants: [],
    hotTours: [],
    domesticAttractions: [],
    internationalAttractions: [],
    loading: false,
    error: null,
    total: 0
  }),

  getters: {
    getProductBySlug: (state) => (slug) => {
      return state.productsMap[slug]
    },
    getAllProducts: (state) => {
      return Object.values(state.productsMap)
    },
    getProductsByType: (state) => (type) => {
      return Object.values(state.productsMap).filter(product => product.product_type === type)
    },
    getHotAttractions: (state) => {
      return state.hotAttractions
    },
    getHotHotels: (state) => {
      return state.hotHotels
    },
    getHotRestaurants: (state) => {
      return state.hotRestaurants
    },
    getHotTours: (state) => {
      return state.hotTours
    },
    getDomesticAttractions: (state) => {
      return state.domesticAttractions
    },
    getInternationalAttractions: (state) => {
      return state.internationalAttractions
    }
  },

  actions: {
    async fetchProducts(type = null, page = 1, size = 12) {
      this.loading = true
      this.error = null
      this.total = 0
      try {
        let response
        let products = []
        
        if (type === 'hotel') {
          response = await api.get('/hotel/list', {
            params: { page, size }
          })
          
          if (response.data && response.data.data) {
            const data = response.data.data
            products = Array.isArray(data) ? data : (data.data || data.list || data.records || [])
            this.total = data.total || products.length
            
            products.forEach(product => {
              const images = product.images ? product.images.split(',') : []
              const firstImage = images[0] || 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=400'
              const slug = product.projectId || `hotel-${product.id}`
              
              this.productsMap[slug] = {
                ...product,
                slug: slug,
                product_type: 'hotel',
                type: 'hotel',
                image: firstImage,
                cover_image: firstImage,
                coverImage: firstImage,
                price: product.minPrice || 0,
                priceStart: product.minPrice || 0,
                unit: '/晚',
                city: product.region || '',
                reviewCount: product.reviewCount || 0,
                tags: [product.type, product.region].filter(Boolean)
              }
            })
          }
        } else if (type === 'restaurant') {
          response = await api.get('/food/list', {
            params: { page, size }
          })
          
          console.log('[Restaurant API Response]', response.data)
          
          if (response.data && response.data.data) {
            const data = response.data.data
            console.log('[Restaurant Inner Data]', data)
            products = Array.isArray(data) ? data : (data.data || data.list || data.records || [])
            console.log('[Restaurant Products]', products)
            this.total = data.total || products.length
            
            products.forEach(product => {
              const slug = `restaurant-${product.id}`
              
              this.productsMap[slug] = {
                ...product,
                slug: slug,
                product_type: 'restaurant',
                type: 'restaurant',
                image: product.imageUrl || 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=400',
                cover_image: product.imageUrl,
                coverImage: product.imageUrl,
                price: product.price || 0,
                priceStart: product.price || 0,
                unit: '/人',
                city: product.region || '',
                reviewCount: product.viewCount || 0,
                tags: [product.type, product.region].filter(Boolean)
              }
            })
            console.log('[Restaurant productsMap]', this.productsMap)
          }
        } else if (type === 'attraction') {
          response = await api.get('/scenic-spot/list', {
            params: { page, size }
          })
          
          if (response.data && response.data.data) {
            const data = response.data.data
            products = Array.isArray(data) ? data : (data.data || data.list || data.records || [])
            this.total = data.total || products.length
            
            products.forEach(product => {
              const slug = product.projectId || `attraction-${product.id}`
              
              this.productsMap[slug] = {
                ...product,
                slug: slug,
                product_type: 'attraction',
                type: 'attraction',
                image: product.imageUrl,
                cover_image: product.imageUrl,
                coverImage: product.imageUrl,
                price: product.price || 0,
                priceStart: product.price || 0,
                city: product.region || '',
                reviewCount: product.viewCount || 0,
                tags: [product.type, product.region].filter(Boolean)
              }
            })
          }
        } else {
          response = await api.get('/products', {
            params: { type, page, size }
          })
          
          if (!response.data || !response.data.success) {
            console.error('获取产品列表失败: 响应格式错误', response.data)
            this.error = '获取产品列表失败: 响应格式错误'
            return
          }
          
          const data = response.data.data
          products = data.products || data.list || []
          this.total = data.total || products.length
          
          products.forEach(product => {
            this.productsMap[product.slug] = {
              ...product,
              product_type: product.type,
              image: product.cover_image || product.coverImage,
              price: product.price_start || product.priceStart,
              reviewCount: product.review_count || product.reviewCount
            }
          })
        }
      } catch (error) {
        this.error = '获取产品列表失败'
        console.error('获取产品列表失败:', error)
      } finally {
        this.loading = false
      }
    },

    async fetchProductBySlug(slug) {
      if (this.productsMap[slug]) {
        return this.productsMap[slug]
      }

      this.loading = true
      this.error = null
      try {
        // 首先尝试从热门产品中获取产品类型
        let productType = 'attraction'
        
        // 遍历热门产品列表，查找匹配的slug
        const allHotProducts = [...this.hotAttractions, ...this.hotHotels, ...this.hotRestaurants, ...this.hotTours]
        const existingProduct = allHotProducts.find(p => p.slug === slug)
        
        if (existingProduct) {
          productType = existingProduct.type || 'attraction'
        }
        
        // 根据产品类型发送请求
        let response
        if (productType === 'attraction') {
          response = await api.get(`/attractions/${slug}`)
        } else {
          response = await api.get(`/products/${slug}`)
        }
        
        const product = response.data.data
        console.log('[fetchProductBySlug] 原始产品数据:', product)
        console.log('[fetchProductBySlug] imageUrl:', product.imageUrl)
        console.log('[fetchProductBySlug] images:', product.images)
        
        let images = []
        if (product.images) {
          if (Array.isArray(product.images)) {
            images = product.images.filter(img => img && img.trim())
          } else if (typeof product.images === 'string') {
            images = product.images.split(',').map(img => img.trim()).filter(img => img)
          }
        }
        if (images.length === 0 && product.imageUrl && product.imageUrl.trim()) {
          images = [product.imageUrl.trim()]
        }
        if (images.length === 0 && product.cover_image && product.cover_image.trim()) {
          images = [product.cover_image.trim()]
        }
        if (images.length === 0 && product.coverImage && product.coverImage.trim()) {
          images = [product.coverImage.trim()]
        }
        if (images.length === 0) {
          const defaultImage = `https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=${encodeURIComponent(product.name || 'scenic landscape')}&image_size=landscape_16_9`
          images = [defaultImage]
        }
        
        console.log('[fetchProductBySlug] 处理后的图片数组:', images)
        
        const mappedProduct = {
          ...product,
          product_type: product.type || productType,
          image: images[0],
          cover_image: images[0],
          coverImage: images[0],
          imageUrl: images[0],
          images: images,
          price: product.price_start || product.priceStart || product.price || 0,
          review_count: product.review_count || product.reviewCount || product.viewCount || 0,
          reviews: product.reviews || [],
          related_posts: product.related_posts || [],
          nearby_hotels: product.nearby_hotels || [],
          nearby_restaurants: product.nearby_restaurants || [],
          related_tours: product.related_tours || [],
          recommended_attractions: product.recommended_attractions || [],
          favorite: product.favorite || false
        }
        
        this.productsMap[slug] = mappedProduct
        return mappedProduct
      } catch (error) {
        this.error = '获取产品详情失败'
        console.error('获取产品详情失败:', error)
        return null
      } finally {
        this.loading = false
      }
    },

    updateProduct(slug, updatedData) {
      if (this.productsMap[slug]) {
        this.productsMap[slug] = { ...this.productsMap[slug], ...updatedData }
      }
    },

    updateProductImage(slug, newImageUrl) {
      if (this.productsMap[slug]) {
        this.productsMap[slug].coverImage = newImageUrl
        this.productsMap[slug].image = newImageUrl // 同时更新image字段
      }
    },
    async fetchHotProducts(type, limit = 6) {
      this.loading = true
      this.error = null
      
      try {
        if (type === 'hotel') {
          const response = await api.get('/hotel/list', {
            params: { page: 1, size: limit }
          })
          
          if (response.data && response.data.data) {
            const data = response.data.data
            const products = Array.isArray(data) ? data : (data.list || [])
            
            const hotels = products.map(product => {
              const images = product.images ? product.images.split(',') : []
              const firstImage = images[0] || 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=400'
              const slug = product.projectId || `hotel-${product.id}`
              
              return {
                ...product,
                slug: slug,
                product_type: 'hotel',
                type: 'hotel',
                image: firstImage,
                cover_image: firstImage,
                coverImage: firstImage,
                price: product.minPrice || 0,
                priceStart: product.minPrice || 0,
                unit: '/晚',
                city: product.region || '',
                reviewCount: product.reviewCount || 0,
                tags: [product.type, product.region].filter(Boolean)
              }
            })
            
            hotels.forEach(hotel => {
              this.productsMap[hotel.slug] = hotel
            })
            
            this.hotHotels = hotels.slice(0, limit)
          } else {
            this.hotHotels = this.getDefaultHotels(limit)
          }
          this.loading = false
          return
        }
        
        if (type === 'restaurant') {
          const response = await api.get('/food/list', {
            params: { page: 1, size: limit }
          })
          
          if (response.data && response.data.data) {
            const data = response.data.data
            const products = Array.isArray(data) ? data : (data.data || data.list || [])
            
            const restaurants = products.map(product => {
              const slug = `restaurant-${product.id}`
              
              return {
                ...product,
                slug: slug,
                product_type: 'restaurant',
                type: 'restaurant',
                image: product.imageUrl || 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=400',
                cover_image: product.imageUrl,
                coverImage: product.imageUrl,
                price: product.price || 0,
                priceStart: product.price || 0,
                unit: '/人',
                city: product.region || '',
                reviewCount: product.viewCount || 0,
                tags: [product.type, product.region].filter(Boolean)
              }
            })
            
            restaurants.forEach(restaurant => {
              this.productsMap[restaurant.slug] = restaurant
            })
            
            this.hotRestaurants = restaurants.slice(0, limit)
          } else {
            this.hotRestaurants = this.getDefaultRestaurants(limit)
          }
          this.loading = false
          return
        }
        
        const response = await api.get(`/scenic-spot/recommended`, {
          params: { limit }
        })
        
        if (response.data) {
          const products = response.data
          
          products.forEach(product => {
            this.productsMap[product.projectId || product.id] = {
              ...product,
              slug: product.projectId || product.id,
              product_type: 'attraction',
              type: 'attraction',
              image: product.imageUrl,
              cover_image: product.imageUrl,
              coverImage: product.imageUrl,
              price: product.price,
              priceStart: product.price,
              reviewCount: product.viewCount || 0
            }
          })
          
          if (type === 'attraction') {
            this.hotAttractions = products.map(product => ({
              ...product,
              slug: product.projectId || product.id,
              product_type: 'attraction',
              type: 'attraction',
              image: product.imageUrl,
              cover_image: product.imageUrl,
              coverImage: product.imageUrl,
              price: product.price,
              priceStart: product.price,
              reviewCount: product.viewCount || 0
            }))
          } else if (type === 'tour') {
            this.hotTours = products.map(product => ({
              ...product,
              slug: product.projectId || product.id,
              product_type: 'tour',
              type: 'tour',
              image: product.imageUrl,
              cover_image: product.imageUrl,
              coverImage: product.imageUrl,
              price: product.price,
              priceStart: product.price,
              reviewCount: product.viewCount || 0
            }))
          }
        }
      } catch (error) {
        console.warn('获取热门产品失败，使用默认数据')
        this.setFallbackHotProducts(type, limit)
      } finally {
        this.loading = false
      }
    },
    
    getDefaultHotels(limit = 6) {
      const hotels = [
        { id: 1, slug: 'grand-hotel-beijing', name: '北京王府井大酒店', type: 'hotel', product_type: 'hotel', city: '北京', rating: 4.8, price: 688, priceStart: 688, starLevel: 5, reviewCount: 2560, image: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=400', cover_image: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=400', coverImage: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=400' },
        { id: 2, slug: 'shanghai-bund-hotel', name: '上海外滩华尔道夫酒店', type: 'hotel', product_type: 'hotel', city: '上海', rating: 4.9, price: 1288, priceStart: 1288, starLevel: 5, reviewCount: 1890, image: 'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=400', cover_image: 'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=400', coverImage: 'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=400' },
        { id: 3, slug: 'hangzhou-westlake-resort', name: '杭州西湖国宾馆', type: 'hotel', product_type: 'hotel', city: '杭州', rating: 4.7, price: 858, priceStart: 858, starLevel: 5, reviewCount: 1230, image: 'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=400', cover_image: 'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=400', coverImage: 'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=400' },
        { id: 4, slug: 'sanya-beach-resort', name: '三亚亚龙湾瑞吉度假酒店', type: 'hotel', product_type: 'hotel', city: '三亚', rating: 4.9, price: 1688, priceStart: 1688, starLevel: 5, reviewCount: 2100, image: 'https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=400', cover_image: 'https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=400', coverImage: 'https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=400' },
        { id: 5, slug: 'chengdu-panda-hotel', name: '成都香格里拉大酒店', type: 'hotel', product_type: 'hotel', city: '成都', rating: 4.6, price: 598, priceStart: 598, starLevel: 5, reviewCount: 1680, image: 'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=400', cover_image: 'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=400', coverImage: 'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=400' },
        { id: 6, slug: 'xian-ancient-hotel', name: '西安威斯汀大酒店', type: 'hotel', product_type: 'hotel', city: '西安', rating: 4.7, price: 728, priceStart: 728, starLevel: 5, reviewCount: 1450, image: 'https://images.unsplash.com/photo-1564501049412-61c2a3083791?w=400', cover_image: 'https://images.unsplash.com/photo-1564501049412-61c2a3083791?w=400', coverImage: 'https://images.unsplash.com/photo-1564501049412-61c2a3083791?w=400' }
      ]
      return hotels.slice(0, limit)
    },
    
    getDefaultRestaurants(limit = 6) {
      const restaurants = [
        { id: 1, slug: 'beijing-duck-quanjude', name: '全聚德烤鸭店（前门店）', type: 'restaurant', product_type: 'restaurant', city: '北京', rating: 4.6, price: 168, priceStart: 168, cuisine: '京菜', reviewCount: 5680, image: 'https://images.unsplash.com/photo-1518492104633-130d0cc84637?w=400', cover_image: 'https://images.unsplash.com/photo-1518492104633-130d0cc84637?w=400', coverImage: 'https://images.unsplash.com/photo-1518492104633-130d0cc84637?w=400' },
        { id: 2, slug: 'chengdu-hotpot-haidilao', name: '海底捞火锅（春熙路店）', type: 'restaurant', product_type: 'restaurant', city: '成都', rating: 4.8, price: 128, priceStart: 128, cuisine: '川菜', reviewCount: 8920, image: 'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=400', cover_image: 'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=400', coverImage: 'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=400' },
        { id: 3, slug: 'guangzhou-dimsum', name: '广州酒家（文昌店）', type: 'restaurant', product_type: 'restaurant', city: '广州', rating: 4.7, price: 98, priceStart: 98, cuisine: '粤菜', reviewCount: 4560, image: 'https://images.unsplash.com/photo-1582878826629-29b7ad1cdc43?w=400', cover_image: 'https://images.unsplash.com/photo-1582878826629-29b7ad1cdc43?w=400', coverImage: 'https://images.unsplash.com/photo-1582878826629-29b7ad1cdc43?w=400' },
        { id: 4, slug: 'hangzhou-longjing', name: '楼外楼（西湖店）', type: 'restaurant', product_type: 'restaurant', city: '杭州', rating: 4.5, price: 188, priceStart: 188, cuisine: '浙菜', reviewCount: 3280, image: 'https://images.unsplash.com/photo-1552566626-52f8b828add9?w=400', cover_image: 'https://images.unsplash.com/photo-1552566626-52f8b828add9?w=400', coverImage: 'https://images.unsplash.com/photo-1552566626-52f8b828add9?w=400' },
        { id: 5, slug: 'xian-roujiamo', name: '老孙家羊肉泡馍', type: 'restaurant', product_type: 'restaurant', city: '西安', rating: 4.4, price: 58, priceStart: 58, cuisine: '陕菜', reviewCount: 2150, image: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=400', cover_image: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=400', coverImage: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=400' },
        { id: 6, slug: 'shanghai-xiaolongbao', name: '南翔馒头店（豫园店）', type: 'restaurant', product_type: 'restaurant', city: '上海', rating: 4.6, price: 48, priceStart: 48, cuisine: '沪菜', reviewCount: 6890, image: 'https://images.unsplash.com/photo-1496116218417-1a781b1c416c?w=400', cover_image: 'https://images.unsplash.com/photo-1496116218417-1a781b1c416c?w=400', coverImage: 'https://images.unsplash.com/photo-1496116218417-1a781b1c416c?w=400' }
      ]
      return restaurants.slice(0, limit)
    },
    
    setFallbackHotProducts(type, limit) {
      const fallbackData = [
        { id: 1, slug: 'forbidden-city', name: '故宫博物院', type: 'attraction', product_type: 'attraction', province: '北京市', rating: 4.9, price: 60, priceStart: 60, reviewCount: 10000, image: 'https://images.unsplash.com/photo-1508804185872-d7badad00f7d?w=400', cover_image: 'https://images.unsplash.com/photo-1508804185872-d7badad00f7d?w=400', coverImage: 'https://images.unsplash.com/photo-1508804185872-d7badad00f7d?w=400' },
        { id: 2, slug: 'west-lake', name: '西湖风景区', type: 'attraction', product_type: 'attraction', province: '浙江省', rating: 4.8, price: 0, priceStart: 0, reviewCount: 8000, image: 'https://images.unsplash.com/photo-1599571234909-29ed5d1321d6?w=400', cover_image: 'https://images.unsplash.com/photo-1599571234909-29ed5d1321d6?w=400', coverImage: 'https://images.unsplash.com/photo-1599571234909-29ed5d1321d6?w=400' },
        { id: 3, slug: 'great-wall', name: '八达岭长城', type: 'attraction', product_type: 'attraction', province: '北京市', rating: 4.9, price: 40, priceStart: 40, reviewCount: 12000, image: 'https://images.unsplash.com/photo-1508804052814-cd3ba865a116?w=400', cover_image: 'https://images.unsplash.com/photo-1508804052814-cd3ba865a116?w=400', coverImage: 'https://images.unsplash.com/photo-1508804052814-cd3ba865a116?w=400' },
        { id: 4, slug: 'zhangjiajie', name: '张家界国家森林公园', type: 'attraction', product_type: 'attraction', province: '湖南省', rating: 4.7, price: 225, priceStart: 225, reviewCount: 6000, image: 'https://images.unsplash.com/photo-1513415756790-2ac1db1297d0?w=400', cover_image: 'https://images.unsplash.com/photo-1513415756790-2ac1db1297d0?w=400', coverImage: 'https://images.unsplash.com/photo-1513415756790-2ac1db1297d0?w=400' },
        { id: 5, slug: 'jiuzhaigou', name: '九寨沟风景区', type: 'attraction', product_type: 'attraction', province: '四川省', rating: 4.8, price: 169, priceStart: 169, reviewCount: 7000, image: 'https://images.unsplash.com/photo-1470004914212-05527e49370b?w=400', cover_image: 'https://images.unsplash.com/photo-1470004914212-05527e49370b?w=400', coverImage: 'https://images.unsplash.com/photo-1470004914212-05527e49370b?w=400' },
        { id: 6, slug: 'huangshan', name: '黄山风景区', type: 'attraction', product_type: 'attraction', province: '安徽省', rating: 4.8, price: 190, priceStart: 190, reviewCount: 5000, image: 'https://images.unsplash.com/photo-1545569341-9eb8b30979d9?w=400', cover_image: 'https://images.unsplash.com/photo-1545569341-9eb8b30979d9?w=400', coverImage: 'https://images.unsplash.com/photo-1545569341-9eb8b30979d9?w=400' }
      ]
      
      if (type === 'attraction') {
        this.hotAttractions = fallbackData.slice(0, limit)
      } else if (type === 'hotel') {
        this.hotHotels = this.getDefaultHotels(limit)
      } else if (type === 'restaurant') {
        this.hotRestaurants = this.getDefaultRestaurants(limit)
      } else if (type === 'tour') {
        this.hotTours = fallbackData.slice(0, limit)
      }
    },
    clearProducts() {
      this.productsMap = {}
      this.hotAttractions = []
      this.hotHotels = []
      this.hotRestaurants = []
      this.hotTours = []
      this.domesticAttractions = []
      this.internationalAttractions = []
    },
    async fetchDomesticAttractions(limit = 6) {
      this.loading = true
      this.error = null
      try {
        const response = await api.get(`/scenic-spot/recommended`, {
          params: { limit }
        })
        
        if (response.data) {
          const products = response.data
          this.domesticAttractions = products.map(product => ({
            ...product,
            slug: product.projectId || product.id,
            product_type: 'attraction',
            type: 'attraction',
            image: product.imageUrl,
            cover_image: product.imageUrl,
            coverImage: product.imageUrl,
            price: product.price,
            priceStart: product.price,
            reviewCount: product.viewCount || 0
          }))
          
          products.forEach(product => {
            this.productsMap[product.projectId || product.id] = {
              ...product,
              slug: product.projectId || product.id,
              product_type: 'attraction',
              type: 'attraction',
              image: product.imageUrl,
              cover_image: product.imageUrl,
              coverImage: product.imageUrl,
              price: product.price,
              priceStart: product.price,
              reviewCount: product.viewCount || 0
            }
          })
        }
      } catch (error) {
        console.warn('获取国内热门景点失败，使用默认数据')
        this.domesticAttractions = [
          { id: 1, slug: 'forbidden-city', name: '故宫博物院', type: 'attraction', product_type: 'attraction', province: '北京市', rating: 4.9, price: 60, priceStart: 60, reviewCount: 10000, image: 'https://images.unsplash.com/photo-1508804185872-d7badad00f7d?w=400', cover_image: 'https://images.unsplash.com/photo-1508804185872-d7badad00f7d?w=400', coverImage: 'https://images.unsplash.com/photo-1508804185872-d7badad00f7d?w=400' },
          { id: 2, slug: 'west-lake', name: '西湖风景区', type: 'attraction', product_type: 'attraction', province: '浙江省', rating: 4.8, price: 0, priceStart: 0, reviewCount: 8000, image: 'https://images.unsplash.com/photo-1599571234909-29ed5d1321d6?w=400', cover_image: 'https://images.unsplash.com/photo-1599571234909-29ed5d1321d6?w=400', coverImage: 'https://images.unsplash.com/photo-1599571234909-29ed5d1321d6?w=400' },
          { id: 3, slug: 'great-wall', name: '八达岭长城', type: 'attraction', product_type: 'attraction', province: '北京市', rating: 4.9, price: 40, priceStart: 40, reviewCount: 12000, image: 'https://images.unsplash.com/photo-1508804052814-cd3ba865a116?w=400', cover_image: 'https://images.unsplash.com/photo-1508804052814-cd3ba865a116?w=400', coverImage: 'https://images.unsplash.com/photo-1508804052814-cd3ba865a116?w=400' },
          { id: 4, slug: 'zhangjiajie', name: '张家界国家森林公园', type: 'attraction', product_type: 'attraction', province: '湖南省', rating: 4.7, price: 225, priceStart: 225, reviewCount: 6000, image: 'https://images.unsplash.com/photo-1513415756790-2ac1db1297d0?w=400', cover_image: 'https://images.unsplash.com/photo-1513415756790-2ac1db1297d0?w=400', coverImage: 'https://images.unsplash.com/photo-1513415756790-2ac1db1297d0?w=400' },
          { id: 5, slug: 'jiuzhaigou', name: '九寨沟风景区', type: 'attraction', product_type: 'attraction', province: '四川省', rating: 4.8, price: 169, priceStart: 169, reviewCount: 7000, image: 'https://images.unsplash.com/photo-1470004914212-05527e49370b?w=400', cover_image: 'https://images.unsplash.com/photo-1470004914212-05527e49370b?w=400', coverImage: 'https://images.unsplash.com/photo-1470004914212-05527e49370b?w=400' },
          { id: 6, slug: 'huangshan', name: '黄山风景区', type: 'attraction', product_type: 'attraction', province: '安徽省', rating: 4.8, price: 190, priceStart: 190, reviewCount: 5000, image: 'https://images.unsplash.com/photo-1545569341-9eb8b30979d9?w=400', cover_image: 'https://images.unsplash.com/photo-1545569341-9eb8b30979d9?w=400', coverImage: 'https://images.unsplash.com/photo-1545569341-9eb8b30979d9?w=400' }
        ].slice(0, limit)
      } finally {
        this.loading = false
      }
    },
    async fetchInternationalAttractions(limit = 6) {
      this.loading = true
      this.error = null
      
      const fallbackInternationalAttractions = [
        {
          id: 1002,
          slug: 'phuket-beach-resort',
          name: '泰国普吉岛阳光海滩',
          type: 'attraction',
          product_type: 'attraction',
          country: '泰国',
          region: 'international',
          city: '普吉岛',
          image: 'https://images.unsplash.com/photo-1519451241324-20b4ea2c4220?w=400',
          cover_image: 'https://images.unsplash.com/photo-1519451241324-20b4ea2c4220?w=400',
          rating: 4.8,
          review_count: 0,
          price_start: 2999,
          price: 2999,
          reviewCount: 0,
          tags: ['海岛度假', '阳光沙滩', '免签'],
          description: '东南亚最受欢迎的海岛度假胜地，碧海蓝天、细软沙滩、丰富水上活动，是放松身心的绝佳选择。'
        },
        {
          id: 1003,
          slug: 'maldives-honeymoon',
          name: '马尔代夫蜜月天堂',
          type: 'attraction',
          product_type: 'attraction',
          country: '马尔代夫',
          region: 'international',
          city: '马累',
          image: 'https://images.unsplash.com/photo-1514282401047-d79a71a590e8?w=400',
          cover_image: 'https://images.unsplash.com/photo-1514282401047-d79a71a590e8?w=400',
          rating: 4.95,
          review_count: 0,
          price_start: 12999,
          price: 12999,
          reviewCount: 0,
          tags: ['蜜月首选', '私人岛屿', '水上别墅'],
          description: '全球顶级海岛度假胜地，一岛一酒店的独特体验，水晶般清澈的海水，洁白细腻的沙滩。'
        },
        {
          id: 1004,
          slug: 'swiss-alps-adventure',
          name: '瑞士阿尔卑斯雪山之旅',
          type: 'attraction',
          product_type: 'attraction',
          country: '瑞士',
          region: 'international',
          city: '因特拉肯',
          image: 'https://images.unsplash.com/photo-1531366936337-7c912a4589a7?w=400',
          cover_image: 'https://images.unsplash.com/photo-1531366936337-7c912a4589a7?w=400',
          rating: 4.9,
          review_count: 0,
          price_start: 15999,
          price: 15999,
          reviewCount: 0,
          tags: ['雪山奇景', '滑雪胜地', '火车旅行'],
          description: '欧洲屋脊阿尔卑斯山脉的壮美风光，少女峰、马特洪峰，乘坐全景列车穿越童话世界。'
        },
        {
          id: 1005,
          slug: 'iceland-aurora-adventure',
          name: '冰岛极光探险之旅',
          type: 'attraction',
          product_type: 'attraction',
          country: '冰岛',
          region: 'international',
          city: '雷克雅未克',
          image: 'https://images.unsplash.com/photo-1483347756197-71ef80e95f73?w=400',
          cover_image: 'https://images.unsplash.com/photo-1483347756197-71ef80e95f73?w=400',
          rating: 4.85,
          review_count: 0,
          price_start: 18999,
          price: 18999,
          reviewCount: 0,
          tags: ['极光观测', '冰川探险', '自然奇观'],
          description: '世界最北端的国家，追逐北极光、探索冰川蓝冰洞、泡地热温泉，感受地球最原始的自然力量。'
        },
        {
          id: 1006,
          slug: 'paris-romantic-tour',
          name: '法国巴黎浪漫之旅',
          type: 'attraction',
          product_type: 'attraction',
          country: '法国',
          region: 'international',
          city: '巴黎',
          image: 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=400',
          cover_image: 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=400',
          rating: 4.88,
          review_count: 0,
          price_start: 12999,
          price: 12999,
          reviewCount: 0,
          tags: ['浪漫之都', '艺术殿堂', '美食天堂'],
          description: '埃菲尔铁塔、卢浮宫、塞纳河畔，感受世界浪漫之都的独特魅力。'
        }
      ]
      
      try {
        const response = await api.get(`/products/hot`, {
          params: { type: 'attraction', region: 'international', limit }
        })
        
        if (response.data && response.data.success && response.data.data && response.data.data.length > 0) {
          const products = response.data.data
          const isInternational = (p) => {
            const country = p.country || ''
            const region = p.region || ''
            if (region === 'international') return true
            if (region === 'domestic') return false
            return country !== '中国' && country !== '' && !!country
          }
          const filtered = products.filter(isInternational)
          
          if (filtered.length > 0) {
            this.internationalAttractions = filtered.map(product => ({
              ...product,
              product_type: product.type,
              image: product.cover_image || product.coverImage,
              price: product.price_start || product.priceStart,
              reviewCount: product.review_count || product.reviewCount
            }))
            filtered.forEach(product => {
              this.productsMap[product.slug] = {
                ...product,
                product_type: product.type,
                image: product.cover_image || product.coverImage,
                price: product.price_start || product.priceStart,
                reviewCount: product.review_count || product.reviewCount
              }
            })
          } else {
            this.internationalAttractions = fallbackInternationalAttractions.slice(0, limit)
          }
        } else {
          this.internationalAttractions = fallbackInternationalAttractions.slice(0, limit)
          console.log('使用备用国际景点数据')
        }
      } catch (error) {
        this.internationalAttractions = fallbackInternationalAttractions.slice(0, limit)
        console.log('API请求失败，使用备用国际景点数据:', error.message)
      } finally {
        this.loading = false
      }
    },
    
    async fetchPersonalizedRecommendations(limit = 8) {
      this.loading = true
      this.error = null
      
      try {
        const response = await api.get('/scenic-spot/recommended', {
          params: { limit }
        })
        
        const recommendations = []
        
        if (response.data) {
          const attractions = response.data.map(item => {
            const imageUrl = item.imageUrl || `https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=${encodeURIComponent(item.name || 'scenic')}&image_size=landscape_4_3`
            return {
              id: item.id,
              slug: item.projectId || item.id,
              name: item.name,
              image: imageUrl,
              coverImage: imageUrl,
              cover_image: imageUrl,
              imageUrl: imageUrl,
              rating: item.rating || 4.5,
              reviewCount: item.viewCount || 0,
              price: item.price || 0,
              priceStart: item.price || 0,
              city: item.region || '',
              type: '景点',
              product_type: 'attraction',
              hot: (item.viewCount || 0) > 100
            }
          })
          recommendations.push(...attractions)
        }
        
        recommendations.forEach(item => {
          if (item.slug) {
            this.productsMap[item.slug] = item
          }
        })
        
        return recommendations.slice(0, limit)
      } catch (error) {
        console.warn('获取个性化推荐失败，使用默认数据')
        return this.getFallbackRecommendations(limit)
      } finally {
        this.loading = false
      }
    },
    
    getFallbackRecommendations(limit = 8) {
      return [
        {
          id: 1,
          name: '黄山风景区',
          type: '景点',
          product_type: 'attraction',
          slug: 'huangshan',
          image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Huangshan%20Yellow%20Mountain%20peaks%20clouds%20sunrise&image_size=landscape_4_3',
          coverImage: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Huangshan%20Yellow%20Mountain%20peaks%20clouds%20sunrise&image_size=landscape_4_3',
          rating: 4.9,
          reviewCount: 0,
          price: 230,
          hot: true,
          city: '黄山'
        },
        {
          id: 2,
          name: '故宫博物院',
          type: '景点',
          product_type: 'attraction',
          slug: 'forbidden-city',
          image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Forbidden%20City%20Beijing%20ancient%20palace&image_size=landscape_4_3',
          coverImage: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Forbidden%20City%20Beijing%20ancient%20palace&image_size=landscape_4_3',
          rating: 4.8,
          reviewCount: 0,
          price: 60,
          hot: true,
          city: '北京'
        },
        {
          id: 3,
          name: '三亚亚龙湾',
          type: '景点',
          product_type: 'attraction',
          slug: 'sanya',
          image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Sanya%20tropical%20beach%20Hainan%20resort&image_size=landscape_4_3',
          coverImage: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Sanya%20tropical%20beach%20Hainan%20resort&image_size=landscape_4_3',
          rating: 4.9,
          reviewCount: 0,
          price: 150,
          hot: true,
          city: '三亚'
        },
        {
          id: 4,
          name: '丽江古城',
          type: '景点',
          product_type: 'attraction',
          slug: 'lijiang',
          image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Lijiang%20ancient%20town%20Yunnan%20China&image_size=landscape_4_3',
          coverImage: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Lijiang%20ancient%20town%20Yunnan%20China&image_size=landscape_4_3',
          rating: 4.7,
          reviewCount: 0,
          price: 80,
          hot: false,
          city: '丽江'
        }
      ].slice(0, limit)
    }
  }
})
