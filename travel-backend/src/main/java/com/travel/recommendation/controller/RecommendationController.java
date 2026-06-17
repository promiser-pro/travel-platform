package com.travel.recommendation.controller;

import com.travel.entity.ApiResponse;
import com.travel.recommendation.entity.RecommendResult;
import com.travel.recommendation.service.RecommendationService;
import com.travel.utils.JwtUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/recommendations")
public class RecommendationController {

    @Autowired
    private RecommendationService recommendationService;

    @Autowired
    private JwtUtils jwtUtils;

    @GetMapping
    public ApiResponse<List<RecommendResult>> getRecommendations(
            @RequestParam(required = false) Integer count,
            @RequestHeader(value = "Authorization", required = false) String token) {

        Long userId = extractUserId(token);
        List<RecommendResult> results = recommendationService.getRecommendations(userId, count);
        return ApiResponse.success(results);
    }

    @GetMapping("/hot")
    public ApiResponse<List<RecommendResult>> getHotRecommendations(
            @RequestParam(defaultValue = "10") Integer count) {
        List<RecommendResult> results = recommendationService.getHotRecommendations(count);
        return ApiResponse.success(results);
    }

    @GetMapping("/similar/{itemId}")
    public ApiResponse<List<RecommendResult>> getSimilarItems(
            @PathVariable Long itemId,
            @RequestParam(defaultValue = "10") Integer count) {
        List<RecommendResult> results = recommendationService.getSimilarItems(itemId, count);
        return ApiResponse.success(results);
    }

    @PostMapping("/behavior")
    public ApiResponse<Void> recordBehavior(
            @RequestParam Long itemId,
            @RequestParam(defaultValue = "SCENIC_SPOT") String itemType,
            @RequestParam String behaviorType,
            @RequestHeader("Authorization") String token) {

        Long userId = extractUserId(token);
        if (userId == null) {
            return ApiResponse.error(401, "未登录");
        }

        recommendationService.recordBehavior(userId, itemId, itemType, behaviorType);
        return ApiResponse.success(null);
    }

    private Long extractUserId(String token) {
        if (token == null || token.isEmpty()) {
            return null;
        }

        try {
            String actualToken = token.startsWith("Bearer ") ? token.substring(7) : token;
            return jwtUtils.getUserIdFromToken(actualToken);
        } catch (Exception e) {
            return null;
        }
    }
}
