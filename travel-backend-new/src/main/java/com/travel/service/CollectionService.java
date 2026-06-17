package com.travel.service;

import com.baomidou.mybatisplus.extension.service.IService;
import com.travel.entity.Collection;

import java.util.List;

public interface CollectionService extends IService<Collection> {
    boolean addCollection(Collection collection);
    boolean deleteCollection(Long userId, Long scenicSpotId, Long hotelId, Long routeId);
    List<Collection> getUserCollections(Long userId, int page, int pageSize);
    long countUserCollections(Long userId);
    boolean checkCollection(Long userId, Long scenicSpotId, Long hotelId, Long routeId);
}
