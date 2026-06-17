package com.travel.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.travel.entity.Collection;
import com.travel.mapper.CollectionMapper;
import com.travel.service.CollectionService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class CollectionServiceImpl extends ServiceImpl<CollectionMapper, Collection> implements CollectionService {

    @Autowired
    private CollectionMapper collectionMapper;

    @Override
    public boolean addCollection(Collection collection) {
        // 检查是否已经收藏
        Collection existing = collectionMapper.selectByUserIdAndTarget(
                collection.getUserId(),
                collection.getScenicSpotId(),
                collection.getHotelId(),
                collection.getRouteId()
        );
        if (existing != null) {
            return false; // 已经收藏过了
        }
        return save(collection);
    }

    @Override
    public boolean deleteCollection(Long userId, Long scenicSpotId, Long hotelId, Long routeId) {
        int result = collectionMapper.deleteByUserIdAndTarget(userId, scenicSpotId, hotelId, routeId);
        return result > 0;
    }

    @Override
    public List<Collection> getUserCollections(Long userId, int page, int pageSize) {
        Page<Collection> collectionPage = new Page<>(page, pageSize);
        LambdaQueryWrapper<Collection> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(Collection::getUserId, userId);
        wrapper.orderByDesc(Collection::getCreatedAt);
        return page(collectionPage, wrapper).getRecords();
    }

    @Override
    public long countUserCollections(Long userId) {
        return collectionMapper.countByUserId(userId);
    }

    @Override
    public boolean checkCollection(Long userId, Long scenicSpotId, Long hotelId, Long routeId) {
        Collection collection = collectionMapper.selectByUserIdAndTarget(userId, scenicSpotId, hotelId, routeId);
        return collection != null;
    }
}
