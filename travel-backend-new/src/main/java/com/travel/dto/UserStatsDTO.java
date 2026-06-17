package com.travel.dto;

import lombok.Data;
import java.util.List;
import com.travel.entity.UserBadge;

@Data
public class UserStatsDTO {
    private Long userId;
    private Integer totalCities;
    private Integer totalProvinces;
    private Integer totalAttractions;
    private Integer totalMiles;
    private Integer totalDays;
    private Integer userLevel;
    private Integer currentExp;
    private Integer nextLevelExp;
    private String title;
    private Integer badgeCount;
    private List<UserBadge> recentBadges;
    private List<String> visitedProvinces;
    private List<String> visitedCities;
    private Double completionRate;
}
