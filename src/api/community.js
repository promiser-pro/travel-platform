import axios from '@/utils/axiosInstance';

// 获取游记列表
export const getPosts = async (page = 1, pageSize = 15, category = '') => {
  return await axios.get('/community/posts', {
    params: { page, pageSize, category }
  });
};

// 获取游记详情
export const getPostDetail = async (postId) => {
  return await axios.get(`/community/posts/${postId}`);
};

// 创建游记
export const createPost = async (title, content, images = [], category = '') => {
  return await axios.post('/community/posts', {
    title,
    content,
    images,
    category
  });
};

// 编辑游记
export const updatePost = async (postId, title, content, images = [], category = '') => {
  return await axios.put(`/community/posts/${postId}`, {
    title,
    content,
    images,
    category
  });
};

// 删除游记
export const deletePost = async (postId) => {
  return await axios.delete(`/community/posts/${postId}`);
};

// 点赞游记
export const likePost = async (postId) => {
  return await axios.post(`/community/posts/${postId}/like`);
};

// 评论游记
export const commentPost = async (postId, content) => {
  return await axios.post(`/community/posts/${postId}/comments`, { content });
};

// 获取问答列表
export const getQuestions = async (page = 1, pageSize = 15, status = '') => {
  return await axios.get('/community/questions', {
    params: { page, pageSize, status }
  });
};

// 获取问答详情
export const getQuestionDetail = async (questionId) => {
  return await axios.get(`/community/questions/${questionId}`);
};

// 创建问答
export const createQuestion = async (title, content) => {
  return await axios.post('/community/questions', { title, content });
};

// 回答问答
export const answerQuestion = async (questionId, content) => {
  return await axios.post(`/community/questions/${questionId}/answers`, { content });
};

// 点赞回答
export const likeAnswer = async (answerId) => {
  return await axios.post(`/community/answers/${answerId}/like`);
};