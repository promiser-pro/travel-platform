package com.travel.service;

import com.travel.entity.Favorite;
import java.util.List;

public interface FavoriteService {
    // 添加收藏
    Favorite addFavorite(Long userId, Long scenicSpotId, Long routeId, Long hotelId, Long foodId);
    
    // 取消收藏
    boolean removeFavorite(Long id, Long userId);
    
    // 获取用户的收藏列表
    List<Favorite> getFavoritesByUserId(Long userId);
    
    // 检查是否已收藏
    boolean isFavorited(Long userId, Long scenicSpotId, Long routeId, Long hotelId, Long foodId);
}
