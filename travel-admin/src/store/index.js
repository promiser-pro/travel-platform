import { reactive, readonly, computed } from 'vue';

// 全局状态
const state = reactive({
  // 用户状态
  user: {
    isLoggedIn: false,
    userInfo: null,
    token: null
  },
  
  // 应用状态
  app: {
    loading: false,
    error: null,
    success: null,
    sidebarCollapsed: false
  },
  
  // 模块状态
  modules: {
    scenic: {
      list: [],
      current: null,
      loading: false
    },
    order: {
      list: [],
      current: null,
      loading: false
    },
    hotel: {
      list: [],
      current: null,
      loading: false
    },
    route: {
      list: [],
      current: null,
      loading: false
    },
    comment: {
      list: [],
      current: null,
      loading: false
    },
    user: {
      list: [],
      current: null,
      loading: false
    },
    recommended: {
      list: [],
      current: null,
      loading: false
    }
  }
});

// Getters
const getters = {
  // 用户相关
  isLoggedIn: computed(() => state.user.isLoggedIn),
  userInfo: computed(() => state.user.userInfo),
  token: computed(() => state.user.token),
  
  // 应用相关
  isLoading: computed(() => state.app.loading),
  error: computed(() => state.app.error),
  success: computed(() => state.app.success),
  sidebarCollapsed: computed(() => state.app.sidebarCollapsed),
  
  // 模块相关
  scenicList: computed(() => state.modules.scenic.list),
  currentScenic: computed(() => state.modules.scenic.current),
  isScenicLoading: computed(() => state.modules.scenic.loading),
  
  orderList: computed(() => state.modules.order.list),
  currentOrder: computed(() => state.modules.order.current),
  isOrderLoading: computed(() => state.modules.order.loading),
  
  hotelList: computed(() => state.modules.hotel.list),
  currentHotel: computed(() => state.modules.hotel.current),
  isHotelLoading: computed(() => state.modules.hotel.loading),
  
  routeList: computed(() => state.modules.route.list),
  currentRoute: computed(() => state.modules.route.current),
  isRouteLoading: computed(() => state.modules.route.loading),
  
  commentList: computed(() => state.modules.comment.list),
  currentComment: computed(() => state.modules.comment.current),
  isCommentLoading: computed(() => state.modules.comment.loading),
  
  userList: computed(() => state.modules.user.list),
  currentUser: computed(() => state.modules.user.current),
  isUserLoading: computed(() => state.modules.user.loading),
  
  // 推荐数据模块
  recommendedList: computed(() => state.modules.recommended.list),
  currentRecommended: computed(() => state.modules.recommended.current),
  isRecommendedLoading: computed(() => state.modules.recommended.loading)
};

// Mutations
const mutations = {
  // 用户相关
  setUserInfo(state, userInfo) {
    state.user.userInfo = userInfo;
    state.user.isLoggedIn = true;
  },
  
  setToken(state, token) {
    state.user.token = token;
  },
  
  logout(state) {
    state.user.isLoggedIn = false;
    state.user.userInfo = null;
    state.user.token = null;
  },
  
  // 应用相关
  setLoading(state, loading) {
    state.app.loading = loading;
  },
  
  setError(state, error) {
    state.app.error = error;
    if (error) {
      state.app.success = null;
    }
  },
  
  setSuccess(state, success) {
    state.app.success = success;
    if (success) {
      state.app.error = null;
    }
  },
  
  toggleSidebar(state) {
    state.app.sidebarCollapsed = !state.app.sidebarCollapsed;
  },
  
  // 景点模块
  setScenicList(state, list) {
    state.modules.scenic.list = list;
  },
  
  setCurrentScenic(state, scenic) {
    state.modules.scenic.current = scenic;
  },
  
  setScenicLoading(state, loading) {
    state.modules.scenic.loading = loading;
  },
  
  // 订单模块
  setOrderList(state, list) {
    state.modules.order.list = list;
  },
  
  setCurrentOrder(state, order) {
    state.modules.order.current = order;
  },
  
  setOrderLoading(state, loading) {
    state.modules.order.loading = loading;
  },
  
  // 酒店模块
  setHotelList(state, list) {
    state.modules.hotel.list = list;
  },
  
  setCurrentHotel(state, hotel) {
    state.modules.hotel.current = hotel;
  },
  
  setHotelLoading(state, loading) {
    state.modules.hotel.loading = loading;
  },
  
  // 线路模块
  setRouteList(state, list) {
    state.modules.route.list = list;
  },
  
  setCurrentRoute(state, route) {
    state.modules.route.current = route;
  },
  
  setRouteLoading(state, loading) {
    state.modules.route.loading = loading;
  },
  
  // 评论模块
  setCommentList(state, list) {
    state.modules.comment.list = list;
  },
  
  setCurrentComment(state, comment) {
    state.modules.comment.current = comment;
  },
  
  setCommentLoading(state, loading) {
    state.modules.comment.loading = loading;
  },
  
  // 用户模块
  setUserList(state, list) {
    state.modules.user.list = list;
  },
  
  setCurrentUser(state, user) {
    state.modules.user.current = user;
  },
  
  setUserLoading(state, loading) {
    state.modules.user.loading = loading;
  },
  
  // 推荐数据模块
  setRecommendedList(state, list) {
    state.modules.recommended.list = list;
  },
  
  setCurrentRecommended(state, recommended) {
    state.modules.recommended.current = recommended;
  },
  
  setRecommendedLoading(state, loading) {
    state.modules.recommended.loading = loading;
  }
};

// Actions
const actions = {
  // 登录
  async login({ commit }, credentials) {
    try {
      commit('setLoading', true);
      commit('setError', null);
      
      // 这里应该调用API
      // const response = await authApi.login(credentials);
      // const { token, user } = response;
      
      // 模拟登录
      const token = 'mock_token_' + Date.now();
      const user = {
        id: 1,
        username: 'admin',
        role: 'admin'
      };
      
      commit('setToken', token);
      commit('setUserInfo', user);
      commit('setSuccess', '登录成功');
      
      // 存储token到本地
      localStorage.setItem('token', token);
      
      return true;
    } catch (error) {
      commit('setError', error.message || '登录失败');
      return false;
    } finally {
      commit('setLoading', false);
    }
  },
  
  // 登出
  logout({ commit }) {
    commit('logout');
    localStorage.removeItem('token');
    commit('setSuccess', '登出成功');
  },
  
  // 清除消息
  clearMessages({ commit }) {
    commit('setError', null);
    commit('setSuccess', null);
  },
  
  // 加载景点列表
  async loadScenicList({ commit }, params) {
    try {
      commit('setScenicLoading', true);
      // 这里应该调用API
      // const response = await scenicApi.list(params);
      // commit('setScenicList', response.data);
      
      // 模拟数据
      commit('setScenicList', []);
    } catch (error) {
      commit('setError', error.message || '加载景点列表失败');
    } finally {
      commit('setScenicLoading', false);
    }
  },
  
  // 加载订单列表
  async loadOrderList({ commit }, params) {
    try {
      commit('setOrderLoading', true);
      // 这里应该调用API
      // const response = await orderApi.list(params);
      // commit('setOrderList', response.data);
      
      // 模拟数据
      commit('setOrderList', []);
    } catch (error) {
      commit('setError', error.message || '加载订单列表失败');
    } finally {
      commit('setOrderLoading', false);
    }
  },
  
  // 加载推荐数据列表
  async loadRecommendedList({ commit }, params) {
    try {
      commit('setRecommendedLoading', true);
      // 这里应该调用API
      // const response = await recommendedApi.list(params);
      // commit('setRecommendedList', response.data);
      
      // 模拟数据
      commit('setRecommendedList', []);
    } catch (error) {
      commit('setError', error.message || '加载推荐数据列表失败');
    } finally {
      commit('setRecommendedLoading', false);
    }
  }
};

// 导出store
export const store = {
  state: readonly(state),
  getters,
  mutations,
  actions
};

export default store;