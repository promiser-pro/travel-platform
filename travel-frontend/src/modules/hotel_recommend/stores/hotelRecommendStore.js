import { defineStore } from 'pinia'
import pollingManager from '../../utils/PollingManager'

// 模拟 API 函数
const api = {
  getHotel_recommend: async () => {
    // 模拟网络延迟
    await new Promise(resolve => setTimeout(resolve, 500))
    return {
      code: 0,
      message: 'success',
      data: mockHotel_recommend,
      timestamp: Date.now()
    }
  }
}

// 模拟数据
const mockHotel_recommend = [
  {
    id: "id1",
    name: "酒店推荐 1",
    image: "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=hotel%201%2C%20scenic%20view%2C%20warm%20colors&image_size=landscape_16_9",
    price: 588,
    rating: "4.5",
    tags: ["标签1", "标签2", "标签3"]
  },
  {
    id: "id2",
    name: "酒店推荐 2",
    image: "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=hotel%202%2C%20scenic%20view%2C%20warm%20colors&image_size=landscape_16_9",
    price: 688,
    rating: "4.8",
    tags: ["标签1", "标签2", "标签3"]
  },
  {
    id: "id3",
    name: "酒店推荐 3",
    image: "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=hotel%203%2C%20scenic%20view%2C%20warm%20colors&image_size=landscape_16_9",
    price: 788,
    rating: "4.6",
    tags: ["标签1", "标签2", "标签3"]
  },
  {
    id: "id4",
    name: "酒店推荐 4",
    image: "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=hotel%204%2C%20scenic%20view%2C%20warm%20colors&image_size=landscape_16_9",
    price: 888,
    rating: "4.9",
    tags: ["标签1", "标签2", "标签3"]
  },
  {
    id: "id5",
    name: "酒店推荐 5",
    image: "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=hotel%205%2C%20scenic%20view%2C%20warm%20colors&image_size=landscape_16_9",
    price: 988,
    rating: "4.7",
    tags: ["标签1", "标签2", "标签3"]
  }
]

export const useHotel_recommendStore = defineStore('hotelRecommend', {
  state: () => ({
    data: [],
    loading: false,
    pollingTaskKey: null
  }),
  
  actions: {
    async initialize() {
      // 首次使用模拟数据
      this.data = mockHotel_recommend
      // 启动轮询
      this.startPolling()
    },
    
    startPolling() {
      this.pollingTaskKey = pollingManager.register(
        'hotelRecommend',
        api.getHotel_recommend,
        7200 * 1000,
        (response) => {
          if (response.code === 0) {
            this.data = response.data
          }
        },
        {
          immediate: false
        }
      )
    },
    
    stopPolling() {
      if (this.pollingTaskKey) {
        pollingManager.unregister(this.pollingTaskKey)
        this.pollingTaskKey = null
      }
    },
    
    async fetchData() {
      this.loading = true
      try {
        const response = await api.getHotel_recommend()
        if (response.code === 0) {
          this.data = response.data
        }
      } catch (error) {
        console.error('获取hotel_recommend数据失败:', error)
      } finally {
        this.loading = false
      }
    }
  }
})
