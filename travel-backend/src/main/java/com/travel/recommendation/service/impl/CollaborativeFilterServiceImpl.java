package com.travel.recommendation.service.impl;

import com.travel.recommendation.algorithm.CosineSimilarity;
import com.travel.recommendation.algorithm.PearsonSimilarity;
import com.travel.entity.ScenicSpot;
import com.travel.mapper.ScenicSpotMapper;
import com.travel.recommendation.entity.RecommendResult;
import com.travel.recommendation.entity.UserItemRating;
import com.travel.recommendation.mapper.UserItemRatingMapper;
import com.travel.recommendation.service.CollaborativeFilterService;
import com.travel.service.RedisService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class CollaborativeFilterServiceImpl implements CollaborativeFilterService {

    private static final int MIN_USER_BEHAVIORS = 5;
    private static final int SIMILAR_USER_COUNT = 10;
    private static final int SIMILAR_ITEM_COUNT = 10;
    private static final double MIN_SIMILARITY_THRESHOLD = 0.3;

    @Autowired
    private UserItemRatingMapper ratingMapper;

    @Autowired
    private ScenicSpotMapper scenicSpotMapper;

    @Autowired
    private RedisService redisService;

    @Autowired
    private PearsonSimilarity userSimilarity;

    @Autowired
    private CosineSimilarity itemSimilarity;

    @Override
    public List<RecommendResult> recommend(Long userId, int count) {
        List<RecommendResult> results = new ArrayList<>();

        try {
            List<RecommendResult> userBasedResults = userBasedRecommend(userId, count / 2 + 1);
            results.addAll(userBasedResults);

            List<RecommendResult> itemBasedResults = itemBasedRecommend(userId, count - results.size());
            results.addAll(itemBasedResults);
        } catch (Exception e) {
            e.printStackTrace();
        }

        return deduplicateAndSort(results, count);
    }

    @Override
    public boolean hasEnoughData(Long userId) {
        if (userId == null) return false;
        return ratingMapper.countByUserId(userId) >= MIN_USER_BEHAVIORS;
    }

    private List<RecommendResult> userBasedRecommend(Long userId, int count) {
        if (count <= 0) return Collections.emptyList();

        List<Long> similarUsers = findSimilarUsers(userId, SIMILAR_USER_COUNT);
        if (similarUsers.isEmpty()) {
            return Collections.emptyList();
        }

        Map<Long, Double> itemScores = new HashMap<>();
        List<UserItemRating> targetUserItems = ratingMapper.selectByUserId(userId);
        Set<Long> userItemIds = targetUserItems.stream()
                .map(UserItemRating::getItemId)
                .collect(Collectors.toSet());

        for (Long similarUserId : similarUsers) {
            double similarity = getUserSimilarityFromCache(userId, similarUserId);
            if (similarity < MIN_SIMILARITY_THRESHOLD) continue;

            List<UserItemRating> similarUserItems = ratingMapper.selectByUserId(similarUserId);
            for (UserItemRating rating : similarUserItems) {
                if (!userItemIds.contains(rating.getItemId())) {
                    double score = rating.getRating().doubleValue() * similarity;
                    itemScores.merge(rating.getItemId(), score, Double::sum);
                }
            }
        }

        return itemScores.entrySet().stream()
                .sorted(Map.Entry.<Long, Double>comparingByValue().reversed())
                .limit(count)
                .map(entry -> buildRecommendResult(entry.getKey(), entry.getValue(), "USER_CF"))
                .filter(Objects::nonNull)
                .collect(Collectors.toList());
    }

    private List<RecommendResult> itemBasedRecommend(Long userId, int count) {
        if (count <= 0) return Collections.emptyList();

        List<UserItemRating> userItems = ratingMapper.selectByUserId(userId);
        if (userItems.isEmpty()) {
            return Collections.emptyList();
        }

        Map<Long, Double> itemScores = new HashMap<>();
        Set<Long> userItemIds = userItems.stream()
                .map(UserItemRating::getItemId)
                .collect(Collectors.toSet());

        for (UserItemRating userItem : userItems) {
            List<Long> similarItems = findSimilarItems(userItem.getItemId(), SIMILAR_ITEM_COUNT);
            for (Long similarItemId : similarItems) {
                if (!userItemIds.contains(similarItemId)) {
                    double similarity = getItemSimilarityFromCache(userItem.getItemId(), similarItemId);
                    double score = userItem.getRating().doubleValue() * similarity;
                    itemScores.merge(similarItemId, score, Double::sum);
                }
            }
        }

        return itemScores.entrySet().stream()
                .sorted(Map.Entry.<Long, Double>comparingByValue().reversed())
                .limit(count)
                .map(entry -> buildRecommendResult(entry.getKey(), entry.getValue(), "ITEM_CF"))
                .filter(Objects::nonNull)
                .collect(Collectors.toList());
    }

    private List<Long> findSimilarUsers(Long userId, int count) {
        String cacheKey = "recommend:similar_users:" + userId;
        try {
            Object cached = redisService.get(cacheKey);
            if (cached != null) {
                @SuppressWarnings("unchecked")
                List<Long> result = (List<Long>) cached;
                return result;
            }
        } catch (Exception ignored) {}

        List<UserItemRating> targetUserRatings = ratingMapper.selectByUserId(userId);
        if (targetUserRatings.isEmpty()) {
            return Collections.emptyList();
        }

        Map<Long, Double> userSimilarities = new HashMap<>();
        List<Long> allUserIds = ratingMapper.selectAllUserIds();

        for (Long otherUserId : allUserIds) {
            if (otherUserId.equals(userId)) continue;

            List<UserItemRating> otherUserRatings = ratingMapper.selectByUserId(otherUserId);
            double similarity = calculateUserSimilarity(targetUserRatings, otherUserRatings);

            if (similarity > MIN_SIMILARITY_THRESHOLD) {
                userSimilarities.put(otherUserId, similarity);
            }
        }

        List<Long> similarUsers = userSimilarities.entrySet().stream()
                .sorted(Map.Entry.<Long, Double>comparingByValue().reversed())
                .limit(count)
                .map(Map.Entry::getKey)
                .collect(Collectors.toList());

        try {
            redisService.set(cacheKey, similarUsers, 3600);
        } catch (Exception ignored) {}

        return similarUsers;
    }

    private List<Long> findSimilarItems(Long itemId, int count) {
        String cacheKey = "recommend:similar_items:" + itemId;
        try {
            Object cached = redisService.get(cacheKey);
            if (cached != null) {
                @SuppressWarnings("unchecked")
                List<Long> result = (List<Long>) cached;
                return result;
            }
        } catch (Exception ignored) {}

        List<UserItemRating> targetItemRatings = ratingMapper.selectByItemId(itemId, "SCENIC_SPOT");
        if (targetItemRatings.isEmpty()) {
            return Collections.emptyList();
        }

        Map<Long, Double> itemSimilarities = new HashMap<>();
        List<Long> allItemIds = ratingMapper.selectAllItemIds("SCENIC_SPOT");

        for (Long otherItemId : allItemIds) {
            if (otherItemId.equals(itemId)) continue;

            List<UserItemRating> otherItemRatings = ratingMapper.selectByItemId(otherItemId, "SCENIC_SPOT");
            double similarity = calculateItemSimilarity(targetItemRatings, otherItemRatings);

            if (similarity > MIN_SIMILARITY_THRESHOLD) {
                itemSimilarities.put(otherItemId, similarity);
            }
        }

        List<Long> similarItems = itemSimilarities.entrySet().stream()
                .sorted(Map.Entry.<Long, Double>comparingByValue().reversed())
                .limit(count)
                .map(Map.Entry::getKey)
                .collect(Collectors.toList());

        try {
            redisService.set(cacheKey, similarItems, 3600);
        } catch (Exception ignored) {}

        return similarItems;
    }

    private double calculateUserSimilarity(List<UserItemRating> ratings1, List<UserItemRating> ratings2) {
        Map<Long, Double> map1 = ratings1.stream()
                .collect(Collectors.toMap(UserItemRating::getItemId, r -> r.getRating().doubleValue()));
        Map<Long, Double> map2 = ratings2.stream()
                .collect(Collectors.toMap(UserItemRating::getItemId, r -> r.getRating().doubleValue()));

        Set<Long> commonItems = new HashSet<>(map1.keySet());
        commonItems.retainAll(map2.keySet());

        if (commonItems.size() < 2) {
            return 0;
        }

        List<Double> vector1 = commonItems.stream().map(map1::get).collect(Collectors.toList());
        List<Double> vector2 = commonItems.stream().map(map2::get).collect(Collectors.toList());

        return userSimilarity.calculate(vector1, vector2);
    }

    private double calculateItemSimilarity(List<UserItemRating> ratings1, List<UserItemRating> ratings2) {
        Map<Long, Double> map1 = ratings1.stream()
                .collect(Collectors.toMap(UserItemRating::getUserId, r -> r.getRating().doubleValue()));
        Map<Long, Double> map2 = ratings2.stream()
                .collect(Collectors.toMap(UserItemRating::getUserId, r -> r.getRating().doubleValue()));

        Set<Long> commonUsers = new HashSet<>(map1.keySet());
        commonUsers.retainAll(map2.keySet());

        if (commonUsers.size() < 2) {
            return 0;
        }

        List<Double> vector1 = commonUsers.stream().map(map1::get).collect(Collectors.toList());
        List<Double> vector2 = commonUsers.stream().map(map2::get).collect(Collectors.toList());

        return itemSimilarity.calculate(vector1, vector2);
    }

    private double getUserSimilarityFromCache(Long userIdA, Long userIdB) {
        String cacheKey = "recommend:user_sim:" + userIdA + ":" + userIdB;
        try {
            Object cached = redisService.get(cacheKey);
            if (cached != null) {
                return ((Number) cached).doubleValue();
            }
        } catch (Exception ignored) {}

        List<UserItemRating> ratings1 = ratingMapper.selectByUserId(userIdA);
        List<UserItemRating> ratings2 = ratingMapper.selectByUserId(userIdB);
        double similarity = calculateUserSimilarity(ratings1, ratings2);

        try {
            redisService.set(cacheKey, similarity, 3600);
        } catch (Exception ignored) {}

        return similarity;
    }

    private double getItemSimilarityFromCache(Long itemIdA, Long itemIdB) {
        String cacheKey = "recommend:item_sim:" + itemIdA + ":" + itemIdB;
        try {
            Object cached = redisService.get(cacheKey);
            if (cached != null) {
                return ((Number) cached).doubleValue();
            }
        } catch (Exception ignored) {}

        List<UserItemRating> ratings1 = ratingMapper.selectByItemId(itemIdA, "SCENIC_SPOT");
        List<UserItemRating> ratings2 = ratingMapper.selectByItemId(itemIdB, "SCENIC_SPOT");
        double similarity = calculateItemSimilarity(ratings1, ratings2);

        try {
            redisService.set(cacheKey, similarity, 3600);
        } catch (Exception ignored) {}

        return similarity;
    }

    private RecommendResult buildRecommendResult(Long itemId, double score, String source) {
        ScenicSpot spot = scenicSpotMapper.selectById(itemId);
        if (spot == null) return null;

        return RecommendResult.builder()
                .itemId(itemId)
                .itemType("SCENIC_SPOT")
                .score(BigDecimal.valueOf(score))
                .source(source)
                .item(spot)
                .build();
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
