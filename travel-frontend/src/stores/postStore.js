import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import axios from 'axios'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080'

export const usePostStore = defineStore('post', () => {
  // State
  const posts = ref([])
  const currentPost = ref(null)
  const comments = ref([])
  const loading = ref(false)
  const error = ref(null)
  const pagination = ref({
    current: 1,
    size: 12,
    total: 0,
    pages: 0
  })

  // Getters
  const postList = computed(() => posts.value)
  const isLoading = computed(() => loading.value)
  const hasError = computed(() => error.value !== null)

  // 获取游记列表
  const getPostList = async (params = {}) => {
    loading.value = true
    error.value = null
    
    try {
      const response = await axios.get(`${API_BASE_URL}/api/posts`, {
        params: {
          page: params.page || 1,
          size: params.size || 12,
          category: params.category || '',
          sort: params.sort || 'newest'
        }
      })
      
      if (response.data.code === 200) {
        posts.value = response.data.data.records || []
        pagination.value = {
          current: response.data.data.current || 1,
          size: response.data.data.size || 12,
          total: response.data.data.total || 0,
          pages: response.data.data.pages || 0
        }
        return posts.value
      } else {
        throw new Error(response.data.message || '获取游记列表失败')
      }
    } catch (err) {
      error.value = err.message
      console.error('获取游记列表失败:', err)
      throw err
    } finally {
      loading.value = false
    }
  }

  // 获取游记详情
  const getPostDetail = async (id) => {
    loading.value = true
    error.value = null
    
    try {
      const response = await axios.get(`${API_BASE_URL}/api/posts/${id}`)
      
      if (response.data.code === 200) {
        currentPost.value = response.data.data
        return response.data.data
      } else {
        throw new Error(response.data.message || '获取游记详情失败')
      }
    } catch (err) {
      error.value = err.message
      console.error('获取游记详情失败:', err)
      throw err
    } finally {
      loading.value = false
    }
  }

  // 创建游记
  const createPost = async (postData) => {
    loading.value = true
    error.value = null
    
    try {
      // 如果有新图片，先上传图片
      let imageUrls = postData.images || []
      
      if (postData.newImages && postData.newImages.length > 0) {
        const uploadPromises = postData.newImages.map(file => uploadImage(file))
        const uploadedUrls = await Promise.all(uploadPromises)
        imageUrls = [...imageUrls, ...uploadedUrls]
      }
      
      const response = await axios.post(`${API_BASE_URL}/api/posts`, {
        title: postData.title,
        content: postData.content,
        category: postData.category,
        images: imageUrls,
        locationIds: postData.locationIds || []
      }, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('accessToken')}`
        }
      })
      
      if (response.data.code === 200) {
        return response.data.data
      } else {
        throw new Error(response.data.message || '发布游记失败')
      }
    } catch (err) {
      error.value = err.message
      console.error('发布游记失败:', err)
      throw err
    } finally {
      loading.value = false
    }
  }

  // 更新游记
  const updatePost = async (id, postData) => {
    loading.value = true
    error.value = null
    
    try {
      // 如果有新图片，先上传图片
      let imageUrls = postData.images || []
      
      if (postData.newImages && postData.newImages.length > 0) {
        const uploadPromises = postData.newImages.map(file => uploadImage(file))
        const uploadedUrls = await Promise.all(uploadPromises)
        imageUrls = [...imageUrls, ...uploadedUrls]
      }
      
      const response = await axios.put(`${API_BASE_URL}/api/posts/${id}`, {
        title: postData.title,
        content: postData.content,
        category: postData.category,
        images: imageUrls,
        locationIds: postData.locationIds || []
      }, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('accessToken')}`
        }
      })
      
      if (response.data.code === 200) {
        return response.data.data
      } else {
        throw new Error(response.data.message || '更新游记失败')
      }
    } catch (err) {
      error.value = err.message
      console.error('更新游记失败:', err)
      throw err
    } finally {
      loading.value = false
    }
  }

  // 删除游记
  const deletePost = async (id) => {
    loading.value = true
    error.value = null
    
    try {
      const response = await axios.delete(`${API_BASE_URL}/api/posts/${id}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('accessToken')}`
        }
      })
      
      if (response.data.code === 200) {
        // 从列表中移除
        posts.value = posts.value.filter(p => p.id !== id)
        return true
      } else {
        throw new Error(response.data.message || '删除游记失败')
      }
    } catch (err) {
      error.value = err.message
      console.error('删除游记失败:', err)
      throw err
    } finally {
      loading.value = false
    }
  }

  // 上传图片
  const uploadImage = async (file) => {
    const formData = new FormData()
    formData.append('file', file)
    
    try {
      const response = await axios.post(`${API_BASE_URL}/api/upload/image`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
          'Authorization': `Bearer ${localStorage.getItem('accessToken')}`
        }
      })
      
      if (response.data.code === 200) {
        return response.data.data
      } else {
        throw new Error(response.data.message || '上传图片失败')
      }
    } catch (err) {
      console.error('上传图片失败:', err)
      throw err
    }
  }

  // 点赞/取消点赞
  const toggleLike = async (id) => {
    try {
      const response = await axios.post(`${API_BASE_URL}/api/posts/${id}/like`, {}, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('accessToken')}`
        }
      })
      
      if (response.data.code === 200) {
        // 更新当前游记的点赞状态
        if (currentPost.value && currentPost.value.id === id) {
          currentPost.value.isLiked = response.data.data.isLiked
          currentPost.value.likes = response.data.data.likes
        }
        return response.data.data
      } else {
        throw new Error(response.data.message || '操作失败')
      }
    } catch (err) {
      console.error('点赞操作失败:', err)
      throw err
    }
  }

  // 获取评论列表
  const getComments = async (postId, params = {}) => {
    try {
      const response = await axios.get(`${API_BASE_URL}/api/posts/${postId}/comments`, {
        params: {
          page: params.page || 1,
          size: params.size || 10
        }
      })
      
      if (response.data.code === 200) {
        comments.value = response.data.data.records || []
        return response.data.data
      } else {
        throw new Error(response.data.message || '获取评论失败')
      }
    } catch (err) {
      console.error('获取评论失败:', err)
      throw err
    }
  }

  // 发表评论
  const createComment = async (postId, content, parentId = null) => {
    try {
      const response = await axios.post(`${API_BASE_URL}/api/posts/${postId}/comments`, {
        content,
        parentId
      }, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('accessToken')}`
        }
      })
      
      if (response.data.code === 200) {
        // 添加到评论列表
        comments.value.unshift(response.data.data)
        // 更新评论数
        if (currentPost.value) {
          currentPost.value.commentsCount = (currentPost.value.commentsCount || 0) + 1
        }
        return response.data.data
      } else {
        throw new Error(response.data.message || '发表评论失败')
      }
    } catch (err) {
      console.error('发表评论失败:', err)
      throw err
    }
  }

  // 删除评论
  const deleteComment = async (postId, commentId) => {
    try {
      const response = await axios.delete(`${API_BASE_URL}/api/posts/${postId}/comments/${commentId}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('accessToken')}`
        }
      })
      
      if (response.data.code === 200) {
        // 从列表中移除
        comments.value = comments.value.filter(c => c.id !== commentId)
        // 更新评论数
        if (currentPost.value) {
          currentPost.value.commentsCount = Math.max(0, (currentPost.value.commentsCount || 0) - 1)
        }
        return true
      } else {
        throw new Error(response.data.message || '删除评论失败')
      }
    } catch (err) {
      console.error('删除评论失败:', err)
      throw err
    }
  }

  // 获取用户的游记列表
  const getUserPosts = async (userId, params = {}) => {
    loading.value = true
    error.value = null
    
    try {
      const response = await axios.get(`${API_BASE_URL}/api/posts/user/${userId}`, {
        params: {
          page: params.page || 1,
          size: params.size || 10
        },
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('accessToken')}`
        }
      })
      
      if (response.data.code === 200) {
        return response.data.data
      } else {
        throw new Error(response.data.message || '获取用户游记失败')
      }
    } catch (err) {
      error.value = err.message
      console.error('获取用户游记失败:', err)
      throw err
    } finally {
      loading.value = false
    }
  }

  // 清除错误
  const clearError = () => {
    error.value = null
  }

  // 重置状态
  const resetState = () => {
    posts.value = []
    currentPost.value = null
    comments.value = []
    loading.value = false
    error.value = null
    pagination.value = {
      current: 1,
      size: 12,
      total: 0,
      pages: 0
    }
  }

  return {
    // State
    posts,
    currentPost,
    comments,
    loading,
    error,
    pagination,
    // Getters
    postList,
    isLoading,
    hasError,
    // Actions
    getPostList,
    getPostDetail,
    createPost,
    updatePost,
    deletePost,
    toggleLike,
    getComments,
    createComment,
    deleteComment,
    getUserPosts,
    clearError,
    resetState
  }
})
