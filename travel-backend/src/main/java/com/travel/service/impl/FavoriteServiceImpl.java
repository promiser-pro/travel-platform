package com.travel.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.travel.config.GlobalExceptionHandler;
import com.travel.entity.Favorite;
import com.travel.mapper.FavoriteMapper;
import com.travel.service.FavoriteService;
import com.travel.utils.LogUtils;
import org.slf4j.Logger;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class FavoriteServiceImpl extends ServiceImpl<FavoriteMapper, Favorite> implements FavoriteService {

    private static final Logger logger = LogUtils.getLogger(FavoriteServiceImpl.class);

    @Override
    @Transactional(rollbackFor = Exception.class)
    public Favorite addFavorite(Long userId, Long scenicSpotId, Long routeId, Long hotelId, Long foodId) {
        LogUtils.info(logger, "开始添加收藏，用户ID: {}, 景点ID: {}, 线路ID: {}, 酒店ID: {}, 餐饮ID: {}",
                userId, scenicSpotId, routeId, hotelId, foodId);
        
        // 验证参数
        if (userId == null) {
            LogUtils.error(logger, "添加收藏失败：用户ID不能为空");
            throw new GlobalExceptionHandler.ValidationException("用户ID不能为空");
        }
        
        // 确保至少有一个目标ID
        if (scenicSpotId == null && routeId == null && hotelId == null && foodId == null) {
            LogUtils.error(logger, "添加收藏失败：至少需要指定一个收藏目标");
            throw new GlobalExceptionHandler.ValidationException("至少需要指定一个收藏目标");
        }
        
        // 检查是否已收藏
        boolean isFavorited = isFavorited(userId, scenicSpotId, routeId, hotelId, foodId);
        if (isFavorited) {
            LogUtils.error(logger, "添加收藏失败：已经收藏过该项目");
            throw new GlobalExceptionHandler.BusinessException("已经收藏过该项目");
        }
        
        // 创建收藏记录
        Favorite favorite = new Favorite();
        favorite.setUserId(userId);
        favorite.setScenicSpotId(scenicSpotId);
        favorite.setRouteId(routeId);
        favorite.setHotelId(hotelId);
        favorite.setFoodId(foodId);
        
        // 保存收藏记录
        boolean saved = save(favorite);
        if (!saved) {
            LogUtils.error(logger, "添加收藏失败：保存失败");
            throw new GlobalExceptionHandler.DatabaseException("添加收藏失败");
        }
        
        LogUtils.info(logger, "添加收藏成功，收藏ID: {}", favorite.getId());
        return favorite;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean removeFavorite(Long id, Long userId) {
        LogUtils.info(logger, "开始取消收藏，收藏ID: {}, 用户ID: {}", id, userId);
        
        // 验证参数
        if (id == null) {
            LogUtils.error(logger, "取消收藏失败：收藏ID不能为空");
            throw new GlobalExceptionHandler.ValidationException("收藏ID不能为空");
        }
        if (userId == null) {
            LogUtils.error(logger, "取消收藏失败：用户ID不能为空");
            throw new GlobalExceptionHandler.ValidationException("用户ID不能为空");
        }
        
        // 检查收藏是否存在且属于当前用户
        LambdaQueryWrapper<Favorite> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(Favorite::getId, id)
                .eq(Favorite::getUserId, userId);
        Favorite favorite = baseMapper.selectOne(wrapper);
        if (favorite == null) {
            LogUtils.error(logger, "取消收藏失败：收藏不存在或不属于当前用户，收藏ID: {}, 用户ID: {}", id, userId);
            throw new GlobalExceptionHandler.BusinessException("收藏不存在或不属于当前用户");
        }
        
        // 删除收藏
        boolean deleted = removeById(id);
        if (!deleted) {
            LogUtils.error(logger, "取消收藏失败：删除失败，收藏ID: {}", id);
            throw new GlobalExceptionHandler.DatabaseException("取消收藏失败");
        }
        
        LogUtils.info(logger, "取消收藏成功，收藏ID: {}", id);
        return true;
    }

    @Override
    public List<Favorite> getFavoritesByUserId(Long userId) {
        LogUtils.info(logger, "查询用户收藏列表，用户ID: {}", userId);
        
        if (userId == null) {
            LogUtils.error(logger, "查询收藏失败：用户ID不能为空");
            throw new GlobalExceptionHandler.ValidationException("用户ID不能为空");
        }
        
        LambdaQueryWrapper<Favorite> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(Favorite::getUserId, userId);
        List<Favorite> favorites = baseMapper.selectList(wrapper);
        
        LogUtils.info(logger, "查询用户收藏列表成功，用户ID: {}, 收藏数量: {}", userId, favorites.size());
        return favorites;
    }

    @Override
    public boolean isFavorited(Long userId, Long scenicSpotId, Long routeId, Long hotelId, Long foodId) {
        LambdaQueryWrapper<Favorite> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(Favorite::getUserId, userId);
        if (scenicSpotId != null) {
            wrapper.eq(Favorite::getScenicSpotId, scenicSpotId);
        } else {
            wrapper.isNull(Favorite::getScenicSpotId);
        }
        if (routeId != null) {
            wrapper.eq(Favorite::getRouteId, routeId);
        } else {
            wrapper.isNull(Favorite::getRouteId);
        }
        if (hotelId != null) {
            wrapper.eq(Favorite::getHotelId, hotelId);
        } else {
            wrapper.isNull(Favorite::getHotelId);
        }
        if (foodId != null) {
            wrapper.eq(Favorite::getFoodId, foodId);
        } else {
            wrapper.isNull(Favorite::getFoodId);
        }
        return baseMapper.selectCount(wrapper) > 0;
    }
}
