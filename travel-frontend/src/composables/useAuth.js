import { ref, computed } from 'vue'
import authService from '../services/authService'

export function useAuth() {
  const isLoggedIn = ref(localStorage.getItem('accessToken') !== null)
  const userInfo = ref(null)
  const loading = ref(false)
  const error = ref(null)

  // 初始化用户信息
  const initUserInfo = () => {
    const userStr = localStorage.getItem('user')
    if (userStr) {
      try {
        userInfo.value = JSON.parse(userStr)
      } catch (e) {
        console.error('解析用户信息失败:', e)
        userInfo.value = null
      }
    }
  }

  // 登录
  const login = async (username, password) => {
    loading.value = true
    error.value = null
    
    try {
      const result = await authService.login(username, password)
      isLoggedIn.value = true
      userInfo.value = result.user
      
      // 存储到本地存储
      localStorage.setItem('accessToken', result.token)
      localStorage.setItem('user', JSON.stringify(result.user))
      
      return result
    } catch (err) {
      error.value = err.message || '登录失败'
      throw err
    } finally {
      loading.value = false
    }
  }

  // 注册
  const register = async (userData) => {
    loading.value = true
    error.value = null
    
    try {
      const result = await authService.register(userData)
      return result
    } catch (err) {
      error.value = err.message || '注册失败'
      throw err
    } finally {
      loading.value = false
    }
  }

  // 登出
  const logout = () => {
    authService.logout()
    isLoggedIn.value = false
    userInfo.value = null
    localStorage.removeItem('accessToken')
    localStorage.removeItem('user')
  }

  // 检查登录状态
  const checkAuth = () => {
    isLoggedIn.value = localStorage.getItem('accessToken') !== null
    initUserInfo()
  }

  // 获取用户角色
  const userRole = computed(() => {
    return userInfo.value?.role || null
  })

  // 初始化
  initUserInfo()

  return {
    isLoggedIn,
    userInfo,
    loading,
    error,
    userRole,
    login,
    register,
    logout,
    checkAuth
  }
}