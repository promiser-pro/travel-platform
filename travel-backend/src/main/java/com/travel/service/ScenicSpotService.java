package com.travel.service;

import com.baomidou.mybatisplus.extension.service.IService;
import com.travel.entity.ScenicSpot;

import java.util.List;

public interface ScenicSpotService extends IService<ScenicSpot> {
    List<ScenicSpot> findByCondition(String region, String type, Double minPrice, Double maxPrice, String sort, Integer page, Integer size);
    long countByCondition(String region, String type, Double minPrice, Double maxPrice);
    List<ScenicSpot> search(String keyword, Integer page, Integer size);
    List<ScenicSpot> getRecommendedByViewCount(Integer limit);
    void incrementViewCount(String projectId, String userId, String userAgent, String ipAddress);
    ScenicSpot getByProjectId(String projectId);
}