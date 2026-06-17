package com.travel.recommendation.service;

import com.travel.recommendation.entity.RecommendResult;

import java.util.List;

public interface FallbackRecommendService {
    List<RecommendResult> recommend(int count);
}
