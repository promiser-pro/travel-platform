import { defineStore } from 'pinia'
import apiConfigService from '../services/apiConfig.js'

// 实际 API 函数
const api = {
  // 获取 API 基础 URL
  getApiBaseUrl: () => {
    return apiConfigService.getApiBaseUrl()
  },
  
  // 获取用户信息
  getUserProfile: async (userId) => {
    const apiBaseUrl = apiConfigService.getApiBaseUrl()
    const response = await fetch(`${apiBaseUrl}/user/info?userId=${userId}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json'
      }
    })
    return response.json()
  },
  
  // 修改用户名
  updateUsername: async (userId, newUsername) => {
    const apiBaseUrl = apiConfigService.getApiBaseUrl()
    const response = await fetch(`${apiBaseUrl}/user/update`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        id: userId,
        username: newUsername
      })
    })
    return response.json()
  },
  
  // 修改密码
  updatePassword: async (userId, oldPassword, newPassword) => {
    const apiBaseUrl = apiConfigService.getApiBaseUrl()
    const response = await fetch(`${apiBaseUrl}/user/change-password`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        userId,
        oldPassword,
        newPassword
      })
    })
    return response.json()
  },
  
  // 上传头像
  uploadAvatar: async (userId, file) => {
    const apiBaseUrl = apiConfigService.getApiBaseUrl()
    const formData = new FormData()
    formData.append('file', file)
    
    const response = await fetch(`${apiBaseUrl}/user/update-avatar?userId=${userId}`, {
      method: 'PUT',
      body: formData
    })
    return response.json()
  },
  
  // 绑定手机
  bindPhone: async (userId, phone, code) => {
    const apiBaseUrl = apiConfigService.getApiBaseUrl()
    const response = await fetch(`${apiBaseUrl}/user/bind-phone`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        userId,
        phone,
        code
      })
    })
    return response.json()
  }
}

export const useUserStore = defineStore('user', {
  state: () => ({
    // 用户信息
    user: null,
    // Token
    token: null,
    // 加载状态
    loading: false,
    // 错误信息
    error: null
  }),
  
  getters: {
    // 是否已登录
    isLoggedIn: (state) => !!state.token,
    // 用户名
    username: (state) => state.user?.username || '',
    // 邮箱
    email: (state) => state.user?.email || '',
    // 手机号
    phone: (state) => state.user?.phone || '',
    // 头像 URL (统一字段)
    avatarUrl: (state) => state.user?.avatar || state.user?.avatarUrl || ''
  },
  
  actions: {
    /**
     * 初始化用户状态
     */
    async init() {
      // 1. 从 localStorage 获取 token
      const token = localStorage.getItem('accessToken');
      if (!token) {
        this.user = null;
        this.token = null;
        return; // 未登录，不做任何事，由路由守卫处理
      }

      // 2. 获取当前激活的用户 ID
      const activeUserId = localStorage.getItem('activeUserId');
      
      // 3. 尝试从 localStorage 恢复用户信息（用于快速渲染）
      if (activeUserId) {
        const cachedUser = localStorage.getItem(`user_${activeUserId}`);
        if (cachedUser) {
          try {
            this.user = JSON.parse(cachedUser);
            this.token = token;
          } catch (e) {
            // 缓存损坏，清除
            localStorage.removeItem(`user_${activeUserId}`);
            this.user = null;
          }
        }
      }

      // 4. 调用后端接口验证 token 并拉取最新用户信息（必须）
      try {
        const apiBaseUrl = apiConfigService.getApiBaseUrl();
        const response = await fetch(`${apiBaseUrl}/user/info`, {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          timeout: 5000 // 设置 5 秒超时
        });
        
        const data = await response.json();
        if (data.success || data.id) {
          const userData = data.data || data;
          this.user = userData;
          this.token = token;
          // 更新缓存
          localStorage.setItem(`user_${userData.id}`, JSON.stringify(userData));
          localStorage.setItem('activeUserId', userData.id);
        } else {
          // token 无效或用户不存在
          this.logout();
          throw new Error('用户信息获取失败');
        }
      } catch (error) {
        // 区分网络错误与认证错误
        if (error.response?.status === 401) {
          // 只有明确的认证失败才登出
          console.error('认证失败，登出:', error);
          this.logout();
          throw error;
        } else {
          // 网络错误或服务器 5xx，保留本地缓存，仅提示用户，不强制退出
          console.warn('获取用户信息失败，使用缓存数据:', error);
          // 可显示“网络异常，显示离线数据”提示
          import('element-plus').then(({ ElMessage }) => {
            ElMessage.warning('网络异常，显示离线数据');
          });
          // 不抛出错误，保持当前状态
        }
      }
    },
    
    /**
     * 初始化用户状态（同步版本，用于路由守卫）
     */
    initialize() {
      // 从 localStorage 加载 Token
      this.token = localStorage.getItem('accessToken')
      // 从 localStorage 加载当前激活用户 ID
      const activeId = localStorage.getItem('activeUserId')
      if (activeId) {
        // 以用户 ID 为 key 加载用户信息
        const userStr = localStorage.getItem(`user_${activeId}`)
        if (userStr) {
          try {
            this.user = JSON.parse(userStr)
          } catch (error) {
            console.error('解析用户信息失败:', error)
            this.user = null
          }
        }
      }
      
      // 监听同源标签页的头像更新
      this.setupBroadcastChannel()
      
      // 监听 storage 事件，防止多标签页存储竞争
      this.setupStorageListener()
    },
    
    /**
     * 设置 storage 事件监听器
     */
    setupStorageListener() {
      window.addEventListener('storage', (e) => {
        if (e.key === 'activeUserId' && e.newValue !== e.oldValue) {
          // 提示用户账号状态已变更
          if (this.isLoggedIn) {
            import('element-plus').then(({ ElMessage }) => {
              ElMessage.warning('账号状态已在其他标签页变更，即将刷新');
              setTimeout(() => location.reload(), 1000);
            });
          }
        }
      });
    },
    
    /**
     * 设置 BroadcastChannel 监听
     */
    setupBroadcastChannel() {
      const bc = new BroadcastChannel('avatar')
      bc.onmessage = (event) => {
        if (event.data && event.data.userId && this.user && this.user.id === event.data.userId) {
          // 更新本地用户头像
          this.user.avatar = event.data.newAvatarUrl
          this.user.avatarUrl = event.data.newAvatarUrl
          // 以用户 ID 为 key 保存用户信息
          if (this.user.id) {
            localStorage.setItem(`user_${this.user.id}`, JSON.stringify(this.user))
          } else {
            localStorage.setItem('user', JSON.stringify(this.user))
          }
          console.log('头像已从其他标签页同步')
        }
      }
    },
    
    /**
     * 登录
     * @param {string} username - 用户名
     * @param {string} password - 密码
     */
    async login(username, password) {
      this.loading = true
      this.error = null
      try {
        // 调用后端登录 API
        const response = await fetch('/api/auth/login', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            account: username,
            password,
            remember: true
          })
        })
        
        const data = await response.json()
        if (data.success) {
          const responseData = data.data || data
          const userData = responseData.user
          const accessToken = responseData.accessToken
          const refreshToken = responseData.refreshToken
          
          if (!userData || !userData.id) {
            this.error = '登录响应数据格式错误'
            return false
          }
          
          const oldActiveId = localStorage.getItem('activeUserId')
          if (oldActiveId && oldActiveId !== String(userData.id)) {
            const { ElMessageBox } = await import('element-plus')
            try {
              await ElMessageBox.confirm('当前浏览器已有其他账号登录，继续将切换账号？', '提示')
            } catch (e) {
              this.loading = false
              return false
            }
          }
          
          localStorage.removeItem('activeUserId')
          for (let key in localStorage) {
            if (key.startsWith('user_')) {
              localStorage.removeItem(key)
            }
          }
          
          this.token = accessToken
          localStorage.setItem('accessToken', accessToken)
          if (refreshToken) {
            localStorage.setItem('refreshToken', refreshToken)
          }
          this.user = userData
          localStorage.setItem(`user_${userData.id}`, JSON.stringify(userData))
          localStorage.setItem('activeUserId', userData.id)
          return true
        } else {
          this.error = data.message
          return false
        }
      } catch (error) {
        this.error = error.message || '登录失败'
        return false
      } finally {
        this.loading = false
      }
    },
    
    /**
     * 注册
     * @param {object} userData - 注册数据 {username, email, password}
     */
    async register(userData) {
      this.loading = true
      this.error = null
      try {
        const response = await fetch('/api/auth/register', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(userData)
        })
        
        const data = await response.json()
        if (data.success) {
          return { success: true, message: data.message || '注册成功' }
        } else {
          this.error = data.message || '注册失败'
          return { success: false, message: data.message || '注册失败' }
        }
      } catch (error) {
        this.error = error.message || '注册失败'
        return { success: false, message: error.message || '注册失败' }
      } finally {
        this.loading = false
      }
    },
    
    /**
     * 登出
     */
    async logout() {
      try {
        // 1. 先发送登出请求（通知后端清除 refresh_token 等）
        const apiBaseUrl = apiConfigService.getApiBaseUrl()
        const headers = {
          'Content-Type': 'application/json'
        };
        // 添加 Authorization 头
        if (this.token) {
          headers['Authorization'] = `Bearer ${this.token}`;
        }
        await fetch(`${apiBaseUrl}/auth/logout`, {
          method: 'POST',
          headers: headers
        })
      } catch (error) {
        // 即使后端接口失败，也继续执行前端清除（确保用户能退出）
        console.warn('登出接口调用失败，继续清除前端状态', error);
      }
      // 2. 清除前端存储和状态
      this.token = null
      this.user = null
      this.error = null
      // 3. 清除 localStorage 和 sessionStorage
      localStorage.removeItem('accessToken')
      localStorage.removeItem('refreshToken')
      localStorage.removeItem('user')
      localStorage.removeItem('activeUserId')
      // 清除所有以 user_ 开头的存储项
      for (let key in localStorage) {
        if (key.startsWith('user_')) {
          localStorage.removeItem(key)
        }
      }
      sessionStorage.clear()
      // 4. 使用 window.location 跳转到登录页（避免循环依赖）
      window.location.href = '/#/login'
    },
    
    /**
     * 获取用户信息
     */
    async fetchUserProfile() {
      this.loading = true
      try {
        if (!this.user || !this.user.id) {
          this.error = '用户信息不存在'
          return
        }
        const response = await api.getUserProfile(this.user.id)
        if (response.success) {
          this.user = response
          // 以用户 ID 为 key 保存用户信息
          if (response.id) {
            localStorage.setItem(`user_${response.id}`, JSON.stringify(response))
          } else {
            localStorage.setItem('user', JSON.stringify(response))
          }
        } else {
          this.error = response.message
        }
      } catch (error) {
        this.error = '获取用户信息失败'
        console.error('获取用户信息失败:', error)
      } finally {
        this.loading = false
      }
    },
    
    /**
     * 修改用户名
     * @param {string} newUsername - 新用户名
     */
    async updateUsername(newUsername) {
      this.loading = true
      try {
        if (!this.user || !this.user.id) {
          this.error = '用户信息不存在'
          return false
        }
        const response = await api.updateUsername(this.user.id, newUsername)
        if (response.success) {
          if (this.user) {
            this.user.username = newUsername
            // 以用户 ID 为 key 保存用户信息
            if (this.user.id) {
              localStorage.setItem(`user_${this.user.id}`, JSON.stringify(this.user))
            } else {
              localStorage.setItem('user', JSON.stringify(this.user))
            }
          }
          return true
        } else {
          this.error = response.message
          return false
        }
      } catch (error) {
        this.error = '修改用户名失败'
        console.error('修改用户名失败:', error)
        return false
      } finally {
        this.loading = false
      }
    },
    
    /**
     * 修改密码
     * @param {string} oldPassword - 旧密码
     * @param {string} newPassword - 新密码
     */
    async updatePassword(oldPassword, newPassword) {
      this.loading = true
      try {
        if (!this.user || !this.user.id) {
          this.error = '用户信息不存在'
          return false
        }
        const response = await api.updatePassword(this.user.id, oldPassword, newPassword)
        if (response.success) {
          return true
        } else {
          this.error = response.message
          return false
        }
      } catch (error) {
        this.error = '修改密码失败'
        console.error('修改密码失败:', error)
        return false
      } finally {
        this.loading = false
      }
    },
    
    /**
     * 上传头像（带重试机制）
     * @param {File} file - 头像文件
     * @param {Function} progressCallback - 进度回调函数
     * @param {number} maxRetries - 最大重试次数
     */
    async uploadAvatar(file, progressCallback, maxRetries = 3) {
      this.loading = true
      
      if (!this.user || !this.user.id) {
        this.error = '用户信息不存在，请重新登录'
        this.loading = false
        return { success: false, message: '用户信息不存在，请重新登录' }
      }
      
      const validation = this.validateAvatarFile(file)
      if (!validation.valid) {
        this.error = validation.message
        this.loading = false
        return { success: false, message: validation.message }
      }
      
      let lastError = null
      
      for (let attempt = 1; attempt <= maxRetries; attempt++) {
        console.log(`[头像上传] 第 ${attempt}/${maxRetries} 次尝试`)
        
        try {
          const result = await this.doUploadAvatar(file, progressCallback, attempt)
          
          if (result.success) {
            this.loading = false
            return result
          }
          
          lastError = result.message
          
          if (attempt < maxRetries) {
            await this.delay(1000 * attempt)
          }
        } catch (error) {
          lastError = error.message || '上传失败'
          console.error(`[头像上传] 第 ${attempt} 次尝试失败:`, error)
          
          if (attempt < maxRetries) {
            await this.delay(1000 * attempt)
          }
        }
      }
      
      this.error = lastError || '上传失败，请稍后重试'
      this.loading = false
      return { success: false, message: this.error }
    },
    
    validateAvatarFile(file) {
      if (!file) {
        return { valid: false, message: '请选择要上传的文件' }
      }
      
      const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif']
      if (!allowedTypes.includes(file.type)) {
        return { valid: false, message: '不支持的图片格式，仅支持 JPG、PNG、WEBP、GIF' }
      }
      
      const maxSize = 10 * 1024 * 1024
      if (file.size > maxSize) {
        return { valid: false, message: '文件大小不能超过 10MB' }
      }
      
      if (file.size === 0) {
        return { valid: false, message: '文件内容为空' }
      }
      
      return { valid: true }
    },
    
    async doUploadAvatar(file, progressCallback, attempt) {
      return new Promise((resolve, reject) => {
        const formData = new FormData()
        formData.append('file', file)
        formData.append('userId', String(this.user.id))
        
        const uploadUrl = `${apiConfigService.getApiBaseUrl()}/user/avatar/upload`
        console.log(`[头像上传-尝试${attempt}] URL:`, uploadUrl, '用户ID:', this.user.id, '文件:', file.name, file.size, 'bytes')
        
        const xhr = new XMLHttpRequest()
        xhr.open('POST', uploadUrl)
        
        const token = localStorage.getItem('accessToken')
        if (token) {
          xhr.setRequestHeader('Authorization', `Bearer ${token}`)
        }
        
        if (progressCallback) {
          xhr.upload.onprogress = (e) => {
            if (e.lengthComputable) {
              const percent = Math.round((e.loaded / e.total) * 100)
              progressCallback(percent)
            }
          }
        }
        
        xhr.onload = async () => {
          console.log(`[头像上传-尝试${attempt}] 响应状态:`, xhr.status)
          
          if (xhr.status >= 200 && xhr.status < 300) {
            try {
              const result = JSON.parse(xhr.responseText)
              
              if (result.success && result.data && result.data.avatarUrl) {
                await this.updateAvatarAfterUpload(result.data.avatarUrl)
                resolve({ success: true, avatarUrl: result.data.avatarUrl })
              } else {
                resolve({ success: false, message: result.message || '服务器返回数据格式错误' })
              }
            } catch (e) {
              console.error(`[头像上传-尝试${attempt}] 解析响应失败:`, e)
              resolve({ success: false, message: '解析服务器响应失败' })
            }
          } else if (xhr.status === 400) {
            try {
              const result = JSON.parse(xhr.responseText)
              resolve({ success: false, message: result.message || '文件验证失败' })
            } catch {
              resolve({ success: false, message: '请求参数错误' })
            }
          } else if (xhr.status === 401) {
            resolve({ success: false, message: '登录已过期，请重新登录' })
          } else if (xhr.status === 413) {
            resolve({ success: false, message: '文件大小超过服务器限制' })
          } else if (xhr.status >= 500) {
            resolve({ success: false, message: '服务器内部错误，请稍后重试' })
          } else {
            resolve({ success: false, message: `请求失败 (${xhr.status})` })
          }
        }
        
        xhr.onerror = () => {
          console.error(`[头像上传-尝试${attempt}] 网络错误`)
          reject(new Error('网络连接失败，请检查网络'))
        }
        
        xhr.ontimeout = () => {
          console.error(`[头像上传-尝试${attempt}] 请求超时`)
          reject(new Error('请求超时，请检查网络连接'))
        }
        
        xhr.timeout = 60000
        xhr.send(formData)
      })
    },
    
    async updateAvatarAfterUpload(avatarUrl) {
      if (this.user) {
        this.user.avatar = avatarUrl
        this.user.avatarUrl = avatarUrl
        
        if (this.user.id) {
          localStorage.setItem(`user_${this.user.id}`, JSON.stringify(this.user))
        }
        
        try {
          const bc = new BroadcastChannel('avatar')
          bc.postMessage({ userId: this.user.id, newAvatarUrl: avatarUrl })
        } catch (e) {
          console.warn('[头像上传] BroadcastChannel 发送失败:', e)
        }
        
        try {
          const apiBaseUrl = apiConfigService.getApiBaseUrl()
          const response = await fetch(`${apiBaseUrl}/user/info?userId=${this.user.id}`, {
            headers: { 'Content-Type': 'application/json' }
          })
          const data = await response.json()
          if (data.success || data.id) {
            const freshUser = data.data || data
            this.user = { ...this.user, ...freshUser }
            if (this.user.id) {
              localStorage.setItem(`user_${this.user.id}`, JSON.stringify(this.user))
            }
          }
        } catch (e) {
          console.warn('[头像上传] 刷新用户信息失败:', e)
        }
      }
    },
    
    delay(ms) {
      return new Promise(resolve => setTimeout(resolve, ms))
    },
    
    /**
     * 绑定手机
     * @param {string} phone - 手机号
     * @param {string} code - 验证码
     */
    async bindPhone(phone, code) {
      this.loading = true
      try {
        if (!this.user || !this.user.id) {
          this.error = '用户信息不存在'
          return false
        }
        const response = await api.bindPhone(this.user.id, phone, code)
        if (response.success) {
          if (this.user) {
            this.user.phone = phone
            // 以用户 ID 为 key 保存用户信息
            if (this.user.id) {
              localStorage.setItem(`user_${this.user.id}`, JSON.stringify(this.user))
            } else {
              localStorage.setItem('user', JSON.stringify(this.user))
            }
          }
          return true
        } else {
          this.error = response.message
          return false
        }
      } catch (error) {
        this.error = '绑定手机失败'
        console.error('绑定手机失败:', error)
        return false
      } finally {
        this.loading = false
      }
    },
    
    /**
     * 清除错误信息
     */
    clearError() {
      this.error = null
    },
    
    /**
     * 更新用户信息
     * @param {Object} userInfo - 用户信息对象
     */
    async updateUserInfo(userInfo) {
      this.loading = true
      try {
        if (!this.user || !this.user.id) {
          this.error = '用户信息不存在'
          return false
        }
        
        // 模拟更新用户信息
        // 实际项目中应该调用后端API
        await new Promise(resolve => setTimeout(resolve, 1000))
        
        // 更新用户信息
        this.user = {
          ...this.user,
          ...userInfo
        }
        
        // 保存到localStorage，以用户 ID 为 key
        if (this.user.id) {
          localStorage.setItem(`user_${this.user.id}`, JSON.stringify(this.user))
        } else {
          localStorage.setItem('user', JSON.stringify(this.user))
        }
        
        return true
      } catch (error) {
        this.error = '更新用户信息失败'
        console.error('更新用户信息失败:', error)
        return false
      } finally {
        this.loading = false
      }
    }
  },
  
  // 持久化到 localStorage
  persist: {
    enabled: true,
    strategies: [
      {
        key: 'user',
        storage: localStorage,
        paths: ['token', 'user']
      }
    ]
  }
})
