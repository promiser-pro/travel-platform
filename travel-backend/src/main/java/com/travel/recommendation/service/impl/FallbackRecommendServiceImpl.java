package com.travel.recommendation.service.impl;

import com.travel.recommendation.entity.RecommendResult;
import com.travel.recommendation.service.FallbackRecommendService;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.Arrays;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class FallbackRecommendServiceImpl implements FallbackRecommendService {

    private static final List<RecommendResult.FallbackItem> FIXED_RECOMMENDATIONS = Arrays.asList(
            new RecommendResult.FallbackItem(1L, "故宫博物院", "北京", "历史文化",
                    "https://images.unsplash.com/photo-1508804185872-d7badad00f7d?w=400",
                    4.8, 50000, "中国明清两代的皇家宫殿，世界上现存规模最大的宫殿型建筑"),
            new RecommendResult.FallbackItem(2L, "万里长城", "北京", "历史遗迹",
                    "https://images.unsplash.com/photo-1508804185872-d7badad00f7d?w=400",
                    4.9, 80000, "世界文化遗产，中国古代的军事防御工程"),
            new RecommendResult.FallbackItem(3L, "杭州西湖", "杭州", "自然风光",
                    "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400",
                    4.7, 60000, "世界文化遗产，中国著名的风景名胜区"),
            new RecommendResult.FallbackItem(4L, "三亚海滩", "三亚", "海滨度假",
                    "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=400",
                    4.6, 45000, "中国最南端的热带滨海旅游城市"),
            new RecommendResult.FallbackItem(5L, "九寨沟", "四川", "自然风光",
                    "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=400",
                    4.8, 55000, "世界自然遗产，以高山湖泊群和瀑布群著称"),
            new RecommendResult.FallbackItem(6L, "张家界", "湖南", "自然风光",
                    "https://images.unsplash.com/photo-1519681393784-d120267933ba?w=400",
                    4.7, 40000, "世界地质公园，独特的石英砂岩峰林地貌"),
            new RecommendResult.FallbackItem(7L, "黄山", "安徽", "自然风光",
                    "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=400",
                    4.8, 35000, "世界文化与自然双重遗产，以奇松怪石云海温泉著称"),
            new RecommendResult.FallbackItem(8L, "桂林山水", "广西", "自然风光",
                    "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=400",
                    4.6, 38000, "桂林山水甲天下，典型的喀斯特地貌")
    );

    @Override
    public List<RecommendResult> recommend(int count) {
        return FIXED_RECOMMENDATIONS.stream()
                .limit(count)
                .map(item -> RecommendResult.builder()
                        .itemId(item.getId())
                        .itemType("SCENIC_SPOT")
                        .score(BigDecimal.valueOf(item.getViewCount()))
                        .source("FIXED_FALLBACK")
                        .fallbackItem(item)
                        .build())
                .collect(Collectors.toList());
    }
}
