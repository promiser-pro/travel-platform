package com.travel.service;

import com.travel.dto.FootprintDTO;
import com.travel.dto.UserStatsDTO;
import com.travel.entity.UserBadge;
import com.travel.entity.UserFootprint;

import java.util.List;
import java.util.Map;

public interface FootprintService {
    
    UserStatsDTO getUserStats(Long userId);
    
    List<UserFootprint> getUserFootprints(Long userId);
    
    UserFootprint addFootprint(Long userId, FootprintDTO dto);
    
    void removeFootprint(Long userId, Long footprintId);
    
    List<UserBadge> getUserBadges(Long userId);
    
    List<UserBadge> checkAndAwardBadges(Long userId);
    
    Map<String, Object> getFootprintMapData(Long userId);
    
    byte[] generateSharePoster(Long userId);
    
    Map<String, Object> getLeaderboard(String type, int limit);
    
    Integer calculateLevel(Integer totalExp);
    
    String calculateTitle(Integer level);
}
