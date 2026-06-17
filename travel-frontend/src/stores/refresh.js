import { defineStore } from 'pinia';

export const useRefreshStore = defineStore('refresh', {
  state: () => ({
    ordersRefreshKey: 0,
    favoritesRefreshKey: 0,
    postsRefreshKey: 0,
    profileRefreshKey: 0
  }),
  
  actions: {
    /**
     * 触发订单列表刷新
     */
    triggerOrdersRefresh() {
      this.ordersRefreshKey++;
    },
    
    /**
     * 触发收藏夹刷新
     */
    triggerFavoritesRefresh() {
      this.favoritesRefreshKey++;
    },
    
    /**
     * 触发游记刷新
     */
    triggerPostsRefresh() {
      this.postsRefreshKey++;
    },
    
    /**
     * 触发个人资料刷新
     */
    triggerProfileRefresh() {
      this.profileRefreshKey++;
    }
  }
});