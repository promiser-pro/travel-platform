package com.travel.recommendation.service;

import com.travel.recommendation.entity.RecommendResult;

import java.util.List;

public interface RecommendationService {
    List<RecommendResult> getRecommendations(Long userId, Integer count);
    List<RecommendResult> getHotRecommendations(Integer count);
    List<RecommendResult> getSimilarItems(Long itemId, Integer count);
    void recordBehavior(Long userId, Long itemId, String itemType, String behaviorType);
}
