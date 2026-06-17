package com.travel.service;

import com.baomidou.mybatisplus.extension.service.IService;
import com.travel.entity.ScenicSpot;

import java.util.List;

public interface ScenicSpotService extends IService<ScenicSpot> {
    List<ScenicSpot> findByCondition(String keyword, String region, String type, String sort, Integer page, Integer size);
    long countByCondition(String keyword, String region, String type);
    List<ScenicSpot> search(String keyword, Integer page, Integer size);
    List<ScenicSpot> getRecommendedByViewCount(Integer limit);
    void incrementViewCount(Long id);
    List<ScenicSpot> getUpdatedScenicSpots(Long lastSync);
    
    // 库存管理
    boolean checkStock(Long scenicSpotId, Integer quantity);
    boolean reduceStock(Long scenicSpotId, Integer quantity);
    boolean increaseStock(Long scenicSpotId, Integer quantity);
}