import { defineStore } from 'pinia';
import { ref, computed } from 'vue';

export const useCommunityStore = defineStore('community', () => {
  // 状态
  const posts = ref([]);
  const currentPost = ref(null);
  const questions = ref([]);
  const currentQuestion = ref(null);
  const comments = ref([]);
  const pagination = ref({
    currentPage: 1,
    pageSize: 15,
    total: 0
  });
  const isLoading = ref(false);
  const error = ref(null);

  // 计算属性
  const paginatedPosts = computed(() => {
    const start = (pagination.value.currentPage - 1) * pagination.value.pageSize;
    const end = start + pagination.value.pageSize;
    return posts.value.slice(start, end);
  });

  const paginatedQuestions = computed(() => {
    const start = (pagination.value.currentPage - 1) * pagination.value.pageSize;
    const end = start + pagination.value.pageSize;
    return questions.value.slice(start, end);
  });

  // Actions
  const fetchPosts = async (page = 1, pageSize = 15) => {
    isLoading.value = true;
    error.value = null;
    try {
      // 模拟API调用
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // 模拟游记数据
      const mockPosts = generateMockPosts(page, pageSize);
      
      posts.value = mockPosts.items;
      pagination.value = {
        currentPage: page,
        pageSize: pageSize,
        total: mockPosts.total
      };
      
      return mockPosts;
    } catch (err) {
      error.value = err.message || '获取游记列表失败';
      return null;
    } finally {
      isLoading.value = false;
    }
  };

  const fetchPostDetail = async (postId) => {
    isLoading.value = true;
    error.value = null;
    try {
      // 模拟API调用
      await new Promise(resolve => setTimeout(resolve, 500));
      
      // 模拟游记详情数据
      const mockPost = generateMockPostDetail(postId);
      currentPost.value = mockPost;
      
      return mockPost;
    } catch (err) {
      error.value = err.message || '获取游记详情失败';
      return null;
    } finally {
      isLoading.value = false;
    }
  };

  const createPost = async (title, content, images) => {
    isLoading.value = true;
    error.value = null;
    try {
      // 模拟API调用
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // 模拟创建游记
      const newPost = {
        id: Date.now(),
        title: title,
        content: content,
        images: images || [],
        author: {
          id: 1,
          username: '当前用户',
          avatar: ''
        },
        views: 0,
        likes: 0,
        comments: 0,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      
      posts.value.unshift(newPost);
      pagination.value.total++;
      
      return newPost;
    } catch (err) {
      error.value = err.message || '创建游记失败';
      return null;
    } finally {
      isLoading.value = false;
    }
  };

  const likePost = async (postId) => {
    isLoading.value = true;
    error.value = null;
    try {
      // 模拟API调用
      await new Promise(resolve => setTimeout(resolve, 300));
      
      // 更新点赞数
      const post = posts.value.find(p => p.id === postId);
      if (post) {
        post.likes++;
      }
      
      if (currentPost.value && currentPost.value.id === postId) {
        currentPost.value.likes++;
      }
      
      return true;
    } catch (err) {
      error.value = err.message || '点赞失败';
      return false;
    } finally {
      isLoading.value = false;
    }
  };

  const fetchQuestions = async (page = 1, pageSize = 15) => {
    isLoading.value = true;
    error.value = null;
    try {
      // 模拟API调用
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // 模拟问答数据
      const mockQuestions = generateMockQuestions(page, pageSize);
      
      questions.value = mockQuestions.items;
      pagination.value = {
        currentPage: page,
        pageSize: pageSize,
        total: mockQuestions.total
      };
      
      return mockQuestions;
    } catch (err) {
      error.value = err.message || '获取问答列表失败';
      return null;
    } finally {
      isLoading.value = false;
    }
  };

  const fetchQuestionDetail = async (questionId) => {
    isLoading.value = true;
    error.value = null;
    try {
      // 模拟API调用
      await new Promise(resolve => setTimeout(resolve, 500));
      
      // 模拟问答详情数据
      const mockQuestion = generateMockQuestionDetail(questionId);
      currentQuestion.value = mockQuestion;
      
      return mockQuestion;
    } catch (err) {
      error.value = err.message || '获取问答详情失败';
      return null;
    } finally {
      isLoading.value = false;
    }
  };

  const createAnswer = async (questionId, content) => {
    isLoading.value = true;
    error.value = null;
    try {
      // 模拟API调用
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // 模拟创建回答
      const newAnswer = {
        id: Date.now(),
        content: content,
        author: {
          id: 1,
          username: '当前用户',
          avatar: ''
        },
        likes: 0,
        createdAt: new Date().toISOString()
      };
      
      if (currentQuestion.value && currentQuestion.value.id === questionId) {
        currentQuestion.value.answers.push(newAnswer);
        currentQuestion.value.answerCount++;
      }
      
      return newAnswer;
    } catch (err) {
      error.value = err.message || '创建回答失败';
      return null;
    } finally {
      isLoading.value = false;
    }
  };

  // 辅助函数：生成模拟游记数据
  const generateMockPosts = (page, pageSize) => {
    const items = [];
    const total = 50;
    const titles = [
      '北京五日游攻略',
      '上海迪士尼游玩指南',
      '成都美食之旅',
      '西安历史文化之旅',
      '杭州西湖一日游',
      '重庆山城探索',
      '广州美食地图',
      '深圳现代都市游',
      '南京六朝古都之旅',
      '武汉长江风光'
    ];
    const authors = [
      { id: 1, username: '旅行达人', avatar: '' },
      { id: 2, username: '美食爱好者', avatar: '' },
      { id: 3, username: '历史迷', avatar: '' },
      { id: 4, username: '摄影爱好者', avatar: '' }
    ];

    for (let i = (page - 1) * pageSize + 1; i <= page * pageSize && i <= total; i++) {
      const title = titles[Math.floor(Math.random() * titles.length)];
      const author = authors[Math.floor(Math.random() * authors.length)];
      const views = Math.floor(100 + Math.random() * 9900);
      const likes = Math.floor(10 + Math.random() * 990);
      const comments = Math.floor(0 + Math.random() * 100);
      const createdAt = new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString();
      
      items.push({
        id: i,
        title: title + ' ' + i,
        content: '这是一篇关于' + title + '的详细游记，包含了行程安排、景点推荐、美食攻略等内容。',
        images: [
          'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=travel%20blog%20photo%2C%20beautiful%20landscape%2C%20scenic%20view&image_size=landscape_16_9'
        ],
        author: author,
        views: views,
        likes: likes,
        comments: comments,
        createdAt: createdAt,
        updatedAt: createdAt
      });
    }

    return { items, total };
  };

  // 辅助函数：生成模拟游记详情数据
  const generateMockPostDetail = (postId) => {
    const titles = [
      '北京五日游攻略',
      '上海迪士尼游玩指南',
      '成都美食之旅',
      '西安历史文化之旅',
      '杭州西湖一日游'
    ];
    const authors = [
      { id: 1, username: '旅行达人', avatar: '' },
      { id: 2, username: '美食爱好者', avatar: '' },
      { id: 3, username: '历史迷', avatar: '' }
    ];

    const title = titles[Math.floor(Math.random() * titles.length)];
    const author = authors[Math.floor(Math.random() * authors.length)];
    const views = Math.floor(100 + Math.random() * 9900);
    const likes = Math.floor(10 + Math.random() * 990);
    const comments = Math.floor(0 + Math.random() * 100);
    const createdAt = new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString();
    
    return {
      id: postId,
      title: title,
      content: '这是一篇关于' + title + '的详细游记，包含了行程安排、景点推荐、美食攻略等内容。\n\n第一天：抵达目的地，入住酒店，简单浏览周边环境。\n\n第二天：参观主要景点，品尝当地美食。\n\n第三天：深度体验当地文化，参加特色活动。\n\n第四天：购物和休闲，准备返程。\n\n第五天：返回温馨的家。',
      images: [
        'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=travel%20blog%20photo%2C%20beautiful%20landscape%2C%20scenic%20view&image_size=landscape_16_9',
        'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=local%20food%20in%20china%2C%20delicious%20cuisine&image_size=landscape_16_9',
        'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=historical%20site%20in%20china%2C%20ancient%20building&image_size=landscape_16_9'
      ],
      author: author,
      views: views,
      likes: likes,
      comments: comments,
      createdAt: createdAt,
      updatedAt: createdAt,
      commentList: [
        {
          id: 1,
          content: '非常详细的攻略，感谢分享！',
          author: { id: 4, username: '旅行新手', avatar: '' },
          createdAt: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000).toISOString()
        },
        {
          id: 2,
          content: '请问酒店是在哪里预订的？价格如何？',
          author: { id: 5, username: '计划出行', avatar: '' },
          createdAt: new Date(Date.now() - Math.random() * 3 * 24 * 60 * 60 * 1000).toISOString()
        }
      ]
    };
  };

  // 辅助函数：生成模拟问答数据
  const generateMockQuestions = (page, pageSize) => {
    const items = [];
    const total = 50;
    const questions = [
      '北京有哪些必去的景点？',
      '上海迪士尼游玩需要多长时间？',
      '成都有哪些好吃的火锅推荐？',
      '西安兵马俑门票多少钱？',
      '杭州西湖周边有哪些性价比高的酒店？',
      '重庆的交通方便吗？',
      '广州的早茶哪里最正宗？',
      '深圳有哪些适合亲子游的地方？',
      '南京的最佳旅游季节是什么时候？',
      '武汉长江大桥什么时候看夜景最好？'
    ];
    const authors = [
      { id: 1, username: '旅行新手', avatar: '' },
      { id: 2, username: '计划出行', avatar: '' },
      { id: 3, username: '好奇宝宝', avatar: '' }
    ];

    for (let i = (page - 1) * pageSize + 1; i <= page * pageSize && i <= total; i++) {
      const question = questions[Math.floor(Math.random() * questions.length)];
      const author = authors[Math.floor(Math.random() * authors.length)];
      const views = Math.floor(50 + Math.random() * 4950);
      const answers = Math.floor(1 + Math.random() * 20);
      const createdAt = new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString();
      
      items.push({
        id: i,
        title: question,
        content: '请问' + question + '希望有经验的朋友能分享一下。',
        author: author,
        views: views,
        answerCount: answers,
        createdAt: createdAt,
        updatedAt: createdAt
      });
    }

    return { items, total };
  };

  // 辅助函数：生成模拟问答详情数据
  const generateMockQuestionDetail = (questionId) => {
    const questions = [
      '北京有哪些必去的景点？',
      '上海迪士尼游玩需要多长时间？',
      '成都有哪些好吃的火锅推荐？',
      '西安兵马俑门票多少钱？',
      '杭州西湖周边有哪些性价比高的酒店？'
    ];
    const authors = [
      { id: 1, username: '旅行新手', avatar: '' },
      { id: 2, username: '计划出行', avatar: '' },
      { id: 3, username: '好奇宝宝', avatar: '' }
    ];
    const answerAuthors = [
      { id: 4, username: '旅行达人', avatar: '' },
      { id: 5, username: '当地居民', avatar: '' },
      { id: 6, username: '旅游顾问', avatar: '' }
    ];

    const question = questions[Math.floor(Math.random() * questions.length)];
    const author = authors[Math.floor(Math.random() * authors.length)];
    const views = Math.floor(50 + Math.random() * 4950);
    const answerCount = Math.floor(1 + Math.random() * 20);
    const createdAt = new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString();
    
    const answers = [];
    for (let i = 0; i < answerCount; i++) {
      const answerAuthor = answerAuthors[Math.floor(Math.random() * answerAuthors.length)];
      answers.push({
        id: i + 1,
        content: '关于' + question + '的回答，我认为...',
        author: answerAuthor,
        likes: Math.floor(0 + Math.random() * 100),
        createdAt: new Date(Date.now() - Math.random() * 20 * 24 * 60 * 60 * 1000).toISOString()
      });
    }
    
    return {
      id: questionId,
      title: question,
      content: '请问' + question + '希望有经验的朋友能分享一下。',
      author: author,
      views: views,
      answerCount: answerCount,
      createdAt: createdAt,
      updatedAt: createdAt,
      answers: answers
    };
  };

  return {
    // 状态
    posts,
    currentPost,
    questions,
    currentQuestion,
    comments,
    pagination,
    isLoading,
    error,
    // 计算属性
    paginatedPosts,
    paginatedQuestions,
    // Actions
    fetchPosts,
    fetchPostDetail,
    createPost,
    likePost,
    fetchQuestions,
    fetchQuestionDetail,
    createAnswer
  };
});