package com.travel.recommendation.service.impl;

import com.travel.recommendation.entity.RecommendLog;
import com.travel.recommendation.entity.RecommendResult;
import com.travel.recommendation.entity.UserItemRating;
import com.travel.recommendation.mapper.RecommendLogMapper;
import com.travel.recommendation.mapper.UserItemRatingMapper;
import com.travel.recommendation.service.CollaborativeFilterService;
import com.travel.recommendation.service.FallbackRecommendService;
import com.travel.recommendation.service.RecommendationService;
import com.travel.recommendation.service.RuleBasedRecommendService;
import com.travel.service.RedisService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class RecommendationServiceImpl implements RecommendationService {

    private static final int DEFAULT_RECOMMEND_COUNT = 10;
    private static final int MIN_BEHAVIORS_FOR_CF = 5;

    @Autowired
    private CollaborativeFilterService collaborativeFilterService;

    @Autowired
    private RuleBasedRecommendService ruleBasedRecommendService;

    @Autowired
    private FallbackRecommendService fallbackRecommendService;

    @Autowired
    private UserItemRatingMapper ratingMapper;

    @Autowired
    private RecommendLogMapper recommendLogMapper;

    @Autowired
    private RedisService redisService;

    @Override
    public List<RecommendResult> getRecommendations(Long userId, Integer count) {
        int requestCount = count != null ? count : DEFAULT_RECOMMEND_COUNT;
        long startTime = System.currentTimeMillis();

        String cacheKey = "recommend:result:" + (userId != null ? userId : "anonymous") + ":" + requestCount;
        try {
            Object cached = redisService.get(cacheKey);
            if (cached != null) {
                @SuppressWarnings("unchecked")
                List<RecommendResult> results = (List<RecommendResult>) cached;
                return results;
            }
        } catch (Exception ignored) {}

        List<RecommendResult> results = tryGetRecommendations(userId, requestCount);

        int responseTime = (int) (System.currentTimeMillis() - startTime);
        logRecommend(userId, results.isEmpty() ? "EMPTY" : results.get(0).getSource(), results.size(), responseTime);

        try {
            redisService.set(cacheKey, results, 300);
        } catch (Exception ignored) {}

        return results;
    }

    @Override
    public List<RecommendResult> getHotRecommendations(Integer count) {
        int requestCount = count != null ? count : DEFAULT_RECOMMEND_COUNT;
        return ruleBasedRecommendService.recommendByHot(requestCount);
    }

    @Override
    public List<RecommendResult> getSimilarItems(Long itemId, Integer count) {
        int requestCount = count != null ? count : DEFAULT_RECOMMEND_COUNT;
        List<RecommendResult> results = new ArrayList<>();

        try {
            List<UserItemRating> itemRatings = ratingMapper.selectByItemId(itemId, "SCENIC_SPOT");
            if (!itemRatings.isEmpty()) {
                Map<Long, Double> userRatings = itemRatings.stream()
                        .collect(Collectors.toMap(UserItemRating::getUserId, r -> r.getRating().doubleValue()));

                List<Long> allItemIds = ratingMapper.selectAllItemIds("SCENIC_SPOT");
                Map<Long, Double> itemScores = new HashMap<>();

                for (Long otherItemId : allItemIds) {
                    if (otherItemId.equals(itemId)) continue;

                    List<UserItemRating> otherRatings = ratingMapper.selectByItemId(otherItemId, "SCENIC_SPOT");
                    double similarity = calculateItemSimilarity(userRatings, otherRatings);

                    if (similarity > 0.3) {
                        itemScores.put(otherItemId, similarity);
                    }
                }

                results = itemScores.entrySet().stream()
                        .sorted(Map.Entry.<Long, Double>comparingByValue().reversed())
                        .limit(requestCount)
                        .map(entry -> RecommendResult.builder()
                                .itemId(entry.getKey())
                                .itemType("SCENIC_SPOT")
                                .score(BigDecimal.valueOf(entry.getValue() * 100))
                                .source("SIMILAR_ITEM")
                                .build())
                        .collect(Collectors.toList());
            }
        } catch (Exception e) {
            e.printStackTrace();
        }

        if (results.isEmpty()) {
            return fallbackRecommendService.recommend(requestCount);
        }

        return results;
    }

    @Override
    @Async
    public void recordBehavior(Long userId, Long itemId, String itemType, String behaviorType) {
        if (userId == null || itemId == null) return;

        double score = getBehaviorScore(behaviorType);
        if (score <= 0) return;

        UserItemRating rating = ratingMapper.selectByUserAndItem(userId, itemId, itemType);

        if (rating == null) {
            rating = new UserItemRating(userId, itemId, itemType, BigDecimal.valueOf(score));
            ratingMapper.insert(rating);
        } else {
            double newRating = calculateWeightedRating(
                    rating.getRating().doubleValue(),
                    score,
                    rating.getBehaviorCount()
            );
            rating.setRating(BigDecimal.valueOf(newRating));
            rating.setBehaviorCount(rating.getBehaviorCount() + 1);
            rating.setLastBehaviorTime(new Date());
            ratingMapper.updateById(rating);
        }

        clearUserRecommendCache(userId);
    }

    private List<RecommendResult> tryGetRecommendations(Long userId, int count) {
        if (userId != null && collaborativeFilterService.hasEnoughData(userId)) {
            try {
                List<RecommendResult> cfResults = collaborativeFilterService.recommend(userId, count);
                if (!cfResults.isEmpty()) {
                    return cfResults;
                }
            } catch (Exception e) {
                e.printStackTrace();
            }
        }

        if (userId != null) {
            try {
                List<RecommendResult> ruleResults = ruleBasedRecommendService.recommend(userId, count);
                if (!ruleResults.isEmpty()) {
                    return ruleResults;
                }
            } catch (Exception e) {
                e.printStackTrace();
            }
        }

        return fallbackRecommendService.recommend(count);
    }

    private double getBehaviorScore(String behaviorType) {
        if (behaviorType == null) return 1.0;
        switch (behaviorType.toUpperCase()) {
            case "ORDER": return 5.0;
            case "FAVORITE": return 4.0;
            case "BROWSE_LONG": return 3.0;
            case "BROWSE_SHORT": return 1.0;
            case "COMMENT_POSITIVE": return 4.5;
            case "COMMENT_NEGATIVE": return 1.5;
            default: return 1.0;
        }
    }

    private double calculateWeightedRating(double oldRating, double newScore, int count) {
        return (oldRating * count + newScore) / (count + 1);
    }

    private double calculateItemSimilarity(Map<Long, Double> ratings1, List<UserItemRating> ratings2) {
        Map<Long, Double> map2 = ratings2.stream()
                .collect(Collectors.toMap(UserItemRating::getUserId, r -> r.getRating().doubleValue()));

        Set<Long> commonUsers = new HashSet<>(ratings1.keySet());
        commonUsers.retainAll(map2.keySet());

        if (commonUsers.size() < 2) return 0;

        double dotProduct = 0, norm1 = 0, norm2 = 0;
        for (Long userId : commonUsers) {
            double v1 = ratings1.get(userId);
            double v2 = map2.get(userId);
            dotProduct += v1 * v2;
            norm1 += v1 * v1;
            norm2 += v2 * v2;
        }

        if (norm1 == 0 || norm2 == 0) return 0;
        return dotProduct / (Math.sqrt(norm1) * Math.sqrt(norm2));
    }

    private void logRecommend(Long userId, String source, int count, int responseTime) {
        try {
            RecommendLog log = new RecommendLog(userId, source, count, responseTime);
            recommendLogMapper.insert(log);
        } catch (Exception ignored) {}
    }

    private void clearUserRecommendCache(Long userId) {
        try {
            String pattern = "recommend:result:" + userId + ":*";
            redisService.deleteByPattern(pattern);
            redisService.delete("recommend:similar_users:" + userId);
        } catch (Exception ignored) {}
    }
}
