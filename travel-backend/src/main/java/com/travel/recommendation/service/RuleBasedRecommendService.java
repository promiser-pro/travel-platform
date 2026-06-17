package com.travel.recommendation.service;

import com.travel.recommendation.entity.RecommendResult;

import java.util.List;

public interface RuleBasedRecommendService {
    List<RecommendResult> recommend(Long userId, int count);
    List<RecommendResult> recommendByHot(int count);
    List<RecommendResult> recommendByRegion(Long userId, int count);
    List<RecommendResult> recommendByType(Long userId, int count);
}
