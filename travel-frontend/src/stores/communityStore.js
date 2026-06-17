import { defineStore } from 'pinia'

// 模拟游记数据
const mockPosts = [
  {
    id: 1,
    title: '冰岛极光之旅：追逐北欧夜空的精灵',
    coverImage: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Iceland%20aurora%20northern%20lights%2C%20scenic%20view%2C%20warm%20colors&image_size=landscape_16_9',
    excerpt: '在冰岛的寒冷冬夜，我终于看到了梦寐以求的极光。那绿色的光带在夜空中舞动，仿佛精灵在跳舞...',
    author: '旅行爱好者',
    createdAt: new Date('2025-03-15').toISOString(),
    views: 1234,
    comments: 45,
    likes: 234,
    category: '国外游'
  },
  {
    id: 2,
    title: '日本樱花季：东京与大阪的春日浪漫',
    coverImage: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Tokyo%20Japan%20cherry%20blossoms%2C%20scenic%20view%2C%20warm%20colors&image_size=landscape_16_9',
    excerpt: '三月的日本，樱花盛开。从东京的上野公园到大阪的大阪城，到处都是粉色的樱花...',
    author: '樱花控',
    createdAt: new Date('2025-03-10').toISOString(),
    views: 987,
    comments: 32,
    likes: 189,
    category: '国外游'
  },
  {
    id: 3,
    title: '云南大理：风花雪月的诗意之旅',
    coverImage: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Dali%20Yunnan%20China%20scenic%20view%2C%20warm%20colors&image_size=landscape_16_9',
    excerpt: '大理的风花雪月，是多少人心中的诗和远方。在洱海边散步，在苍山看云卷云舒...',
    author: '文艺青年',
    createdAt: new Date('2025-03-05').toISOString(),
    views: 1567,
    comments: 56,
    likes: 345,
    category: '国内游'
  },
  {
    id: 4,
    title: '三亚海滩：阳光沙滩的完美度假',
    coverImage: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Sanya%20beach%20tropical%20paradise%2C%20warm%20colors&image_size=landscape_16_9',
    excerpt: '三亚的阳光、沙滩、海浪，是冬季避寒的绝佳选择。在这里，我度过了一个完美的假期...',
    author: '度假达人',
    createdAt: new Date('2025-02-20').toISOString(),
    views: 1123,
    comments: 41,
    likes: 267,
    category: '国内游'
  },
  {
    id: 5,
    title: '杭州西湖：人间天堂的春日胜景',
    coverImage: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=West%20Lake%20Hangzhou%20China%20scenic%20view%2C%20warm%20colors&image_size=landscape_16_9',
    excerpt: '西湖的春日，杨柳依依，桃花盛开。泛舟湖上，仿佛置身于一幅水墨画中...',
    author: '江南游子',
    createdAt: new Date('2025-02-15').toISOString(),
    views: 876,
    comments: 28,
    likes: 178,
    category: '国内游'
  },
  {
    id: 6,
    title: '泰国清迈：泰北玫瑰的悠闲时光',
    coverImage: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Chiang%20Mai%20Thailand%20scenic%20view%2C%20warm%20colors&image_size=landscape_16_9',
    excerpt: '清迈的慢生活，是我所向往的。在古城里漫步，在夜市品尝美食，在寺庙里感受宁静...',
    author: '慢生活倡导者',
    createdAt: new Date('2025-02-10').toISOString(),
    views: 1045,
    comments: 37,
    likes: 223,
    category: '国外游'
  }
]

// 模拟问答数据
const mockQuestions = [
  {
    id: 1,
    title: '去日本旅游需要准备什么？',
    content: '第一次去日本，不知道需要准备哪些东西，有什么注意事项？',
    author: '旅行新手',
    createdAt: new Date('2025-03-15').toISOString(),
    views: 567,
    answers: 8,
    likes: 23,
    status: '已解决'
  },
  {
    id: 2,
    title: '冰岛旅游最佳时间是什么时候？',
    content: '想去冰岛看极光，什么时候去最合适？',
    author: '极光爱好者',
    createdAt: new Date('2025-03-10').toISOString(),
    views: 890,
    answers: 12,
    likes: 45,
    status: '已解决'
  },
  {
    id: 3,
    title: '云南自驾游路线推荐',
    content: '计划在云南自驾游，有什么经典路线推荐？',
    author: '自驾游爱好者',
    createdAt: new Date('2025-03-05').toISOString(),
    views: 456,
    answers: 6,
    likes: 18,
    status: '待回答'
  }
]

export const useCommunityStore = defineStore('community', {
  state: () => ({
    posts: [],
    questions: [],
    totalPosts: 0,
    totalQuestions: 0,
    loading: false
  }),
  
  actions: {
    async fetchPosts(params) {
      this.loading = true
      try {
        // 模拟 API 请求延迟
        await new Promise(resolve => setTimeout(resolve, 500))
        
        // 模拟数据过滤和排序
        let filteredPosts = [...mockPosts]
        
        if (params.category) {
          filteredPosts = filteredPosts.filter(post => post.category === params.category)
        }
        
        if (params.sort === 'latest') {
          filteredPosts.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        } else if (params.sort === 'popular') {
          filteredPosts.sort((a, b) => b.likes - a.likes)
        } else if (params.sort === 'comments') {
          filteredPosts.sort((a, b) => b.comments - a.comments)
        }
        
        // 模拟分页
        const start = (params.page - 1) * params.pageSize
        const end = start + params.pageSize
        
        this.posts = filteredPosts.slice(start, end)
        this.totalPosts = filteredPosts.length
      } catch (error) {
        console.error('获取游记列表失败:', error)
      } finally {
        this.loading = false
      }
    },
    
    async fetchQuestions(params) {
      this.loading = true
      try {
        // 模拟 API 请求延迟
        await new Promise(resolve => setTimeout(resolve, 500))
        
        // 模拟数据过滤和排序
        let filteredQuestions = [...mockQuestions]
        
        if (params.status) {
          filteredQuestions = filteredQuestions.filter(question => question.status === params.status)
        }
        
        // 模拟分页
        const start = (params.page - 1) * params.pageSize
        const end = start + params.pageSize
        
        this.questions = filteredQuestions.slice(start, end)
        this.totalQuestions = filteredQuestions.length
      } catch (error) {
        console.error('获取问答列表失败:', error)
      } finally {
        this.loading = false
      }
    },
    
    async getPostDetail(id) {
      this.loading = true
      try {
        // 模拟 API 请求延迟
        await new Promise(resolve => setTimeout(resolve, 300))
        
        // 模拟获取游记详情
        const post = mockPosts.find(p => p.id === parseInt(id))
        return post
      } catch (error) {
        console.error('获取游记详情失败:', error)
        return null
      } finally {
        this.loading = false
      }
    },
    
    async getQuestionDetail(id) {
      this.loading = true
      try {
        // 模拟 API 请求延迟
        await new Promise(resolve => setTimeout(resolve, 300))
        
        // 模拟获取问答详情
        const question = mockQuestions.find(q => q.id === parseInt(id))
        return question
      } catch (error) {
        console.error('获取问答详情失败:', error)
        return null
      } finally {
        this.loading = false
      }
    },
    
    async createPost(postData) {
      this.loading = true
      try {
        // 模拟 API 请求延迟
        await new Promise(resolve => setTimeout(resolve, 500))
        
        // 模拟创建游记
        const newPost = {
          id: mockPosts.length + 1,
          title: postData.title,
          coverImage: postData.coverImage || 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=travel%20scenic%20view%2C%20warm%20colors&image_size=landscape_16_9',
          excerpt: postData.content.substring(0, 100) + '...',
          content: postData.content,
          author: '当前用户',
          createdAt: new Date().toISOString(),
          views: 0,
          comments: 0,
          likes: 0,
          category: postData.category
        }
        
        mockPosts.unshift(newPost)
        return newPost
      } catch (error) {
        console.error('创建游记失败:', error)
        return null
      } finally {
        this.loading = false
      }
    },
    
    async createQuestion(questionData) {
      this.loading = true
      try {
        // 模拟 API 请求延迟
        await new Promise(resolve => setTimeout(resolve, 500))
        
        // 模拟创建问答
        const newQuestion = {
          id: mockQuestions.length + 1,
          title: questionData.title,
          content: questionData.content,
          author: '当前用户',
          createdAt: new Date().toISOString(),
          views: 0,
          answers: 0,
          likes: 0,
          status: '待回答'
        }
        
        mockQuestions.unshift(newQuestion)
        return newQuestion
      } catch (error) {
        console.error('创建问答失败:', error)
        return null
      } finally {
        this.loading = false
      }
    },
    
    async likePost(postId) {
      try {
        // 模拟 API 请求延迟
        await new Promise(resolve => setTimeout(resolve, 200))
        
        // 模拟点赞
        const post = mockPosts.find(p => p.id === postId)
        if (post) {
          post.likes += 1
          return true
        }
        return false
      } catch (error) {
        console.error('点赞失败:', error)
        return false
      }
    },
    
    async likeQuestion(questionId) {
      try {
        // 模拟 API 请求延迟
        await new Promise(resolve => setTimeout(resolve, 200))
        
        // 模拟点赞
        const question = mockQuestions.find(q => q.id === questionId)
        if (question) {
          question.likes += 1
          return true
        }
        return false
      } catch (error) {
        console.error('点赞失败:', error)
        return false
      }
    }
  }
})