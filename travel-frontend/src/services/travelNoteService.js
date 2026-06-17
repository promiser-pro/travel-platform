// 旅游笔记数据服务

// 生成100篇完整的旅游笔记数据
const generateTravelNotes = () => {
  const notes = [];
  
  // 目的地列表
  const destinations = [
    '北京', '上海', '广州', '深圳', '杭州', '成都', '重庆', '西安', '南京', '武汉',
    '厦门', '青岛', '大连', '三亚', '丽江', '大理', '拉萨', '敦煌', '黄山', '张家界',
    '九寨沟', '桂林', '阳朔', '香港', '澳门', '台湾', '日本', '韩国', '泰国', '新加坡',
    '马来西亚', '菲律宾', '越南', '柬埔寨', '印度尼西亚', '澳大利亚', '新西兰', '美国', '欧洲', '非洲',
    '北京', '上海', '广州', '深圳', '杭州', '成都', '重庆', '西安', '南京', '武汉',
    '厦门', '青岛', '大连', '三亚', '丽江', '大理', '拉萨', '敦煌', '黄山', '张家界',
    '九寨沟', '桂林', '阳朔', '香港', '澳门', '台湾', '日本', '韩国', '泰国', '新加坡',
    '马来西亚', '菲律宾', '越南', '柬埔寨', '印度尼西亚', '澳大利亚', '新西兰', '美国', '欧洲', '非洲'
  ];
  
  // 标签列表
  const tagGroups = {
    '北京': ['北京', '文化古迹', '故宫', '长城', '颐和园'],
    '上海': ['上海', '现代化', '外滩', '迪士尼', '美食'],
    '广州': ['广州', '美食', '花城', '珠江', '历史'],
    '深圳': ['深圳', '现代化', '科技', '主题公园', '海滨'],
    '杭州': ['杭州', '西湖', '园林', '江南', '美食'],
    '成都': ['成都', '美食', '熊猫', '休闲', '历史'],
    '重庆': ['重庆', '山城', '火锅', '夜景', '历史'],
    '西安': ['西安', '古都', '兵马俑', '历史', '美食'],
    '南京': ['南京', '古都', '历史', '园林', '美食'],
    '武汉': ['武汉', '长江', '美食', '历史', '大学'],
    '厦门': ['厦门', '海滨', '小清新', '美食', '海岛'],
    '青岛': ['青岛', '海滨', '啤酒', '德式建筑', '美食'],
    '大连': ['大连', '海滨', '广场', '海鲜', '浪漫'],
    '三亚': ['三亚', '海滨', '度假', '海鲜', '热带'],
    '丽江': ['丽江', '古城', '纳西族', '雪山', '文艺'],
    '大理': ['大理', '古城', '洱海', '白族', '文艺'],
    '拉萨': ['拉萨', '藏区', '宗教', '高原', '文化'],
    '敦煌': ['敦煌', '莫高窟', '沙漠', '历史', '文化'],
    '黄山': ['黄山', '云海', '日出', '徒步', '自然风光'],
    '张家界': ['张家界', '奇峰', '峡谷', '徒步', '自然风光'],
    '九寨沟': ['九寨沟', '湖泊', '瀑布', '彩林', '自然风光'],
    '桂林': ['桂林', '山水', '喀斯特', '漓江', '自然风光'],
    '阳朔': ['阳朔', '山水', '骑行', '民宿', '自然风光'],
    '香港': ['香港', '购物', '美食', '夜景', '现代化'],
    '澳门': ['澳门', '赌场', '葡式建筑', '美食', '历史'],
    '台湾': ['台湾', '环岛', '美食', '文化', '自然风光'],
    '日本': ['日本', '樱花', '温泉', '美食', '文化'],
    '韩国': ['韩国', '首尔', '济州岛', '美食', '购物'],
    '泰国': ['泰国', '曼谷', '普吉岛', '美食', '海滩'],
    '新加坡': ['新加坡', '花园城市', '美食', '购物', '现代化'],
    '马来西亚': ['马来西亚', '吉隆坡', '沙巴', '美食', '海滩'],
    '菲律宾': ['菲律宾', '长滩岛', '宿务', '美食', '海滩'],
    '越南': ['越南', '河内', '胡志明市', '美食', '历史'],
    '柬埔寨': ['柬埔寨', '吴哥窟', '历史', '文化', '自然风光'],
    '印度尼西亚': ['印度尼西亚', '巴厘岛', '美食', '海滩', '文化'],
    '澳大利亚': ['澳大利亚', '悉尼', '大堡礁', '自然风光', '动物'],
    '新西兰': ['新西兰', '皇后镇', '自然风光', '徒步', '冒险'],
    '美国': ['美国', '纽约', '洛杉矶', '自然风光', '文化'],
    '欧洲': ['欧洲', '巴黎', '罗马', '文化', '历史'],
    '非洲': ['非洲', '肯尼亚', '南非', '野生动物', '自然风光']
  };
  
  // 作者列表
  const authors = [
    '旅行达人', '户外爱好者', '度假达人', '美食博主', '摄影爱好者',
    '背包客', '亲子游专家', '文化探索者', '自然爱好者', '城市探索者'
  ];
  
  // 生成笔记
  for (let i = 1; i <= 100; i++) {
    const destination = destinations[i - 1];
    const tags = tagGroups[destination] || [destination, '旅游', '攻略'];
    const author = authors[Math.floor(Math.random() * authors.length)];
    
    // 生成随机数据
    const viewCount = Math.floor(Math.random() * 5000) + 500;
    const likeCount = Math.floor(Math.random() * 500) + 50;
    const commentCount = Math.floor(Math.random() * 100) + 10;
    
    // 生成图片
    const images = [
      `https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=${encodeURIComponent(destination + ' travel photo, beautiful landscape, high quality')}&image_size=landscape_16_9`,
      `https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=${encodeURIComponent(destination + ' scenic view, travel destination, high quality')}&image_size=landscape_16_9`,
      `https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=${encodeURIComponent(destination + ' culture, local life, travel photo')}&image_size=landscape_16_9`
    ];
    
    // 生成内容
    const content = generateNoteContent(destination, tags);
    
    // 生成日期
    const date = new Date();
    date.setDate(date.getDate() - Math.floor(Math.random() * 90));
    
    notes.push({
      id: i,
      title: `${destination}${i % 5 === 0 ? '深度' : ''}${i % 3 === 0 ? '小众' : ''}游攻略`,
      content: content,
      images: images,
      tags: tags.join(','),
      views: viewCount,
      likes: likeCount,
      comments: commentCount,
      username: author,
      avatar: `https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=user%20avatar%2C%20travel%20enthusiast%2C%20simple%20design&image_size=square`,
      createTime: date.toISOString(),
      viewCount: viewCount,
      likeCount: likeCount,
      commentCount: commentCount
    });
  }
  
  return notes;
};

// 生成笔记内容
const generateNoteContent = (destination, tags) => {
  const contentParts = [
    `<h2>行程规划</h2>
    <p>第一天：抵达${destination}，入住酒店，休息调整</p>
    <p>第二天：主要景点游览</p>
    <p>第三天：深度体验当地文化</p>
    <p>第四天：美食探索</p>
    <p>第五天：购物和返程</p>`,
    
    `<h2>交通建议</h2>
    <p>当地交通非常便利，可以选择公共交通或租车。</p>
    <p>建议购买当地交通卡，享受优惠价格。</p>`,
    
    `<h2>美食推荐</h2>
    <p>当地特色美食包括：特色小吃、当地菜系等。</p>
    <p>推荐餐厅：当地知名餐厅。</p>`,
    
    `<h2>住宿建议</h2>
    <p>根据预算选择不同档次的住宿：</p>
    <p>高端：五星级酒店</p>
    <p>中端：精品酒店或民宿</p>
    <p>经济型：青年旅社</p>`,
    
    `<h2>景点推荐</h2>
    <p>必去景点：当地著名景点。</p>
    <p>小众景点：当地特色景点。</p>`,
    
    `<h2>最佳时间</h2>
    <p>建议${tags.includes('海滩') ? '夏季' : tags.includes('滑雪') ? '冬季' : '春秋季节'}前往，气候适宜。</p>`,
    
    `<h2>旅行贴士</h2>
    <p>1. 提前预订住宿和门票</p>
    <p>2. 准备好常用药品</p>
    <p>3. 尊重当地文化和习俗</p>
    <p>4. 注意安全，保管好个人财物</p>`
  ];
  
  return contentParts.join('\n\n');
};

// 生成评论数据
const generateComments = (noteId) => {
  const commenters = ['旅行爱好者', '美食达人', '摄影爱好者', '背包客', '当地居民'];
  const comments = [];
  
  const commentCount = Math.floor(Math.random() * 10) + 5;
  
  for (let i = 1; i <= commentCount; i++) {
    const commenter = commenters[Math.floor(Math.random() * commenters.length)];
    const date = new Date();
    date.setDate(date.getDate() - Math.floor(Math.random() * 30));
    
    const comment = {
      id: `${noteId}-${i}`,
      username: commenter,
      avatar: `https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=user%20avatar%2C%20travel%20enthusiast%2C%20simple%20design&image_size=square`,
      createTime: date.toISOString(),
      content: `这篇关于${noteId % 40 + 1}的游记写得很详细，对我很有帮助，谢谢分享！`,
      likeCount: Math.floor(Math.random() * 20),
      isLiked: false,
      replies: i % 3 === 0 ? [
        {
          id: `${noteId}-${i}-1`,
          username: '游记作者',
          avatar: `https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=user%20avatar%2C%20profile%20picture%2C%20simple%20design&image_size=square`,
          createTime: new Date(date.getTime() + 86400000).toISOString(),
          content: '不客气，希望对你的旅行有所帮助！',
          likeCount: Math.floor(Math.random() * 10),
          isLiked: false
        }
      ] : []
    };
    
    comments.push(comment);
  }
  
  return comments;
};

// 存储笔记数据
let travelNotes = generateTravelNotes();
let comments = {};

// 从localStorage加载数据
const loadFromLocalStorage = () => {
  try {
    const savedComments = localStorage.getItem('travelNoteComments');
    if (savedComments) {
      comments = JSON.parse(savedComments);
    }
  } catch (error) {
    console.error('从localStorage加载评论失败:', error);
    // 加载失败时使用默认数据
    travelNotes.forEach(note => {
      if (!comments[note.id]) {
        comments[note.id] = generateComments(note.id);
      }
    });
  }
};

// 保存数据到localStorage
const saveToLocalStorage = () => {
  try {
    localStorage.setItem('travelNoteComments', JSON.stringify(comments));
  } catch (error) {
    console.error('保存评论到localStorage失败:', error);
  }
};

// 初始化数据
const initData = () => {
  travelNotes = generateTravelNotes();
  loadFromLocalStorage();
  // 确保所有笔记都有评论数据
  travelNotes.forEach(note => {
    if (!comments[note.id]) {
      comments[note.id] = generateComments(note.id);
    }
  });
};

// 初始化数据
initData();

// 旅游笔记服务
const travelNoteService = {
  // 获取所有笔记
  getAllNotes() {
    return travelNotes;
  },
  
  // 获取笔记列表（分页）
  getNotes(page = 1, pageSize = 9, region = '', tag = '') {
    let filteredNotes = travelNotes;
    
    // 按地区筛选
    if (region) {
      filteredNotes = filteredNotes.filter(note => note.tags.includes(region));
    }
    
    // 按标签筛选
    if (tag) {
      filteredNotes = filteredNotes.filter(note => note.tags.includes(tag));
    }
    
    // 分页
    const start = (page - 1) * pageSize;
    const end = start + pageSize;
    const paginatedNotes = filteredNotes.slice(start, end);
    
    return {
      notes: paginatedNotes,
      total: filteredNotes.length
    };
  },
  
  // 获取笔记详情
  getNoteById(id) {
    return travelNotes.find(note => note.id === parseInt(id));
  },
  
  // 获取评论
  getComments(noteId, page = 1, pageSize = 10) {
    const noteComments = comments[noteId] || [];
    const start = (page - 1) * pageSize;
    const end = start + pageSize;
    
    return {
      comments: noteComments.slice(start, end),
      total: noteComments.length
    };
  },
  
  // 点赞笔记
  likeNote(noteId) {
    const note = travelNotes.find(n => n.id === parseInt(noteId));
    if (note) {
      note.likes += 1;
      note.likeCount = note.likes;
    }
    return note ? note.likes : 0;
  },
  
  // 取消点赞笔记
  unlikeNote(noteId) {
    const note = travelNotes.find(n => n.id === parseInt(noteId));
    if (note && note.likes > 0) {
      note.likes -= 1;
      note.likeCount = note.likes;
    }
    return note ? note.likes : 0;
  },
  
  // 增加浏览量
  increaseViewCount(noteId) {
    const note = travelNotes.find(n => n.id === parseInt(noteId));
    if (note) {
      note.views += 1;
      note.viewCount = note.views;
    }
    return note ? note.views : 0;
  },
  
  // 添加评论
  addComment(noteId, content, userId = 1, parentId = null) {
    const commentId = `${noteId}-${Date.now()}`;
    const comment = {
      id: commentId,
      username: '当前用户',
      avatar: `https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=user%20avatar%2C%20profile%20picture%2C%20simple%20design&image_size=square`,
      createTime: new Date().toISOString(),
      content: content,
      likeCount: 0,
      isLiked: false,
      replies: []
    };
    
    if (!comments[noteId]) {
      comments[noteId] = [];
    }
    
    if (parentId) {
      // 添加回复
      const parentComment = comments[noteId].find(c => c.id === parentId);
      if (parentComment) {
        if (!parentComment.replies) {
          parentComment.replies = [];
        }
        parentComment.replies.push(comment);
      }
    } else {
      // 添加新评论
      comments[noteId].unshift(comment);
    }
    
    // 更新评论数
    const note = travelNotes.find(n => n.id === parseInt(noteId));
    if (note) {
      note.comments = comments[noteId].length;
      note.commentCount = note.comments;
    }
    
    // 保存到localStorage
    saveToLocalStorage();
    
    return comment;
  },
  
  // 点赞评论
  likeComment(noteId, commentId) {
    const noteComments = comments[noteId] || [];
    
    // 查找评论
    let comment = noteComments.find(c => c.id === commentId);
    
    // 如果没找到，查找回复
    if (!comment) {
      for (const c of noteComments) {
        if (c.replies) {
          comment = c.replies.find(r => r.id === commentId);
          if (comment) break;
        }
      }
    }
    
    if (comment) {
      comment.isLiked = !comment.isLiked;
      comment.likeCount += comment.isLiked ? 1 : -1;
      
      // 保存到localStorage
      saveToLocalStorage();
    }
    
    return comment;
  }
};

export default travelNoteService;