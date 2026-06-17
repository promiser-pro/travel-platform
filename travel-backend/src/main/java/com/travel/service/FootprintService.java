package com.travel.service;

import com.travel.entity.Footprint;
import com.travel.entity.UserBadge;
import com.travel.entity.UserStats;

import java.util.List;
import java.util.Map;

public interface FootprintService {
    
    UserStats getUserStats(Long userId);
    
    List<Footprint> getUserFootprints(Long userId);
    
    List<UserBadge> getUserBadges(Long userId);
    
    Footprint addFootprint(Footprint footprint);
    
    boolean removeFootprint(Long footprintId, Long userId);
    
    Map<String, Object> getFootprintMapData(Long userId);
    
    void initUserStats(Long userId);
    
    List<UserBadge> checkAndAwardBadges(Long userId);
    
    List<Map<String, Object>> getLeaderboard(String type, int limit);
}
