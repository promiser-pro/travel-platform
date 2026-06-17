package com.travel.recommendation.service;

import com.travel.recommendation.entity.RecommendResult;

import java.util.List;

public interface CollaborativeFilterService {
    List<RecommendResult> recommend(Long userId, int count);
    boolean hasEnoughData(Long userId);
}
