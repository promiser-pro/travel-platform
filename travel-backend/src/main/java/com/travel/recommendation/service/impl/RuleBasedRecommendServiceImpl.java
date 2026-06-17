package com.travel.recommendation.service.impl;

import com.travel.entity.BrowsingHistory;
import com.travel.entity.ScenicSpot;
import com.travel.mapper.BrowsingHistoryMapper;
import com.travel.mapper.ScenicSpotMapper;
import com.travel.recommendation.entity.RecommendResult;
import com.travel.recommendation.service.RuleBasedRecommendService;
import com.travel.service.RedisService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class RuleBasedRecommendServiceImpl implements RuleBasedRecommendService {

    private static final String HOT_SCENIC_CACHE_KEY = "recommend:hot_scenic_spots";
    private static final int CACHE_EXPIRE_SECONDS = 3600;

    @Autowired
    private ScenicSpotMapper scenicSpotMapper;

    @Autowired
    private BrowsingHistoryMapper browsingHistoryMapper;

    @Autowired
    private RedisService redisService;

    @Override
    public List<RecommendResult> recommend(Long userId, int count) {
        List<RecommendResult> results = new ArrayList<>();

        List<RecommendResult> hotResults = recommendByHot(count / 2 + 1);
        results.addAll(hotResults);

        if (userId != null) {
            List<RecommendResult> regionResults = recommendByRegion(userId, count / 4 + 1);
            results.addAll(regionResults);

            List<RecommendResult> typeResults = recommendByType(userId, count - results.size());
            results.addAll(typeResults);
        }

        return deduplicateAndSort(results, count);
    }

    @Override
    public List<RecommendResult> recommendByHot(int count) {
        try {
            Object cached = redisService.get(HOT_SCENIC_CACHE_KEY);
            if (cached != null) {
                @SuppressWarnings("unchecked")
                List<RecommendResult> results = (List<RecommendResult>) cached;
                return results.stream().limit(count).collect(Collectors.toList());
            }
        } catch (Exception ignored) {}

        List<ScenicSpot> hotSpots = scenicSpotMapper.selectList(
                new com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper<ScenicSpot>()
                        .isNotNull(ScenicSpot::getViewCount)
                        .orderByDesc(ScenicSpot::getViewCount)
                        .last("LIMIT " + count * 2)
        );

        List<RecommendResult> results = hotSpots.stream()
                .map(spot -> RecommendResult.builder()
                        .itemId(spot.getId())
                        .itemType("SCENIC_SPOT")
                        .score(BigDecimal.valueOf(spot.getViewCount() != null ? spot.getViewCount() : 0))
                        .source("HOT_RULE")
                        .item(spot)
                        .build())
                .collect(Collectors.toList());

        try {
            redisService.set(HOT_SCENIC_CACHE_KEY, results, CACHE_EXPIRE_SECONDS);
        } catch (Exception ignored) {}

        return results.stream().limit(count).collect(Collectors.toList());
    }

    @Override
    public List<RecommendResult> recommendByRegion(Long userId, int count) {
        if (userId == null || count <= 0) {
            return Collections.emptyList();
        }

        List<BrowsingHistory> history = browsingHistoryMapper.selectList(
                new com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper<BrowsingHistory>()
                        .eq(BrowsingHistory::getUserId, userId)
                        .eq(BrowsingHistory::getTargetType, "SCENIC_SPOT")
                        .orderByDesc(BrowsingHistory::getViewTime)
                        .last("LIMIT 10")
        );

        if (history.isEmpty()) {
            return Collections.emptyList();
        }

        Map<String, Integer> regionCount = new HashMap<>();
        for (BrowsingHistory h : history) {
            ScenicSpot spot = scenicSpotMapper.selectById(h.getTargetId());
            if (spot != null && spot.getRegion() != null) {
                regionCount.merge(spot.getRegion(), 1, Integer::sum);
            }
        }

        if (regionCount.isEmpty()) {
            return Collections.emptyList();
        }

        String topRegion = regionCount.entrySet().stream()
                .max(Map.Entry.comparingByValue())
                .map(Map.Entry::getKey)
                .orElse(null);

        if (topRegion == null) {
            return Collections.emptyList();
        }

        List<ScenicSpot> regionSpots = scenicSpotMapper.selectList(
                new com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper<ScenicSpot>()
                        .eq(ScenicSpot::getRegion, topRegion)
                        .last("LIMIT " + count)
        );

        return regionSpots.stream()
                .map(spot -> RecommendResult.builder()
                        .itemId(spot.getId())
                        .itemType("SCENIC_SPOT")
                        .score(BigDecimal.valueOf(spot.getViewCount() != null ? spot.getViewCount() * 0.8 : 0))
                        .source("REGION_RULE")
                        .item(spot)
                        .build())
                .collect(Collectors.toList());
    }

    @Override
    public List<RecommendResult> recommendByType(Long userId, int count) {
        if (userId == null || count <= 0) {
            return Collections.emptyList();
        }

        List<BrowsingHistory> history = browsingHistoryMapper.selectList(
                new com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper<BrowsingHistory>()
                        .eq(BrowsingHistory::getUserId, userId)
                        .eq(BrowsingHistory::getTargetType, "SCENIC_SPOT")
                        .orderByDesc(BrowsingHistory::getViewTime)
                        .last("LIMIT 10")
        );

        if (history.isEmpty()) {
            return Collections.emptyList();
        }

        Map<String, Integer> typeCount = new HashMap<>();
        for (BrowsingHistory h : history) {
            ScenicSpot spot = scenicSpotMapper.selectById(h.getTargetId());
            if (spot != null && spot.getType() != null) {
                typeCount.merge(spot.getType(), 1, Integer::sum);
            }
        }

        if (typeCount.isEmpty()) {
            return Collections.emptyList();
        }

        String topType = typeCount.entrySet().stream()
                .max(Map.Entry.comparingByValue())
                .map(Map.Entry::getKey)
                .orElse(null);

        if (topType == null) {
            return Collections.emptyList();
        }

        List<ScenicSpot> typeSpots = scenicSpotMapper.selectList(
                new com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper<ScenicSpot>()
                        .eq(ScenicSpot::getType, topType)
                        .last("LIMIT " + count)
        );

        return typeSpots.stream()
                .map(spot -> RecommendResult.builder()
                        .itemId(spot.getId())
                        .itemType("SCENIC_SPOT")
                        .score(BigDecimal.valueOf(spot.getViewCount() != null ? spot.getViewCount() * 0.7 : 0))
                        .source("TYPE_RULE")
                        .item(spot)
                        .build())
                .collect(Collectors.toList());
    }

    private List<RecommendResult> deduplicateAndSort(List<RecommendResult> results, int count) {
        Map<Long, RecommendResult> uniqueResults = new LinkedHashMap<>();
        for (RecommendResult result : results) {
            uniqueResults.putIfAbsent(result.getItemId(), result);
        }
        return uniqueResults.values().stream()
                .sorted(Comparator.comparing(RecommendResult::getScore).reversed())
                .limit(count)
                .collect(Collectors.toList());
    }
}
