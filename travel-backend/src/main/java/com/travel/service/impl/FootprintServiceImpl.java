package com.travel.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.QueryWrapper;
import com.travel.entity.Footprint;
import com.travel.entity.UserBadge;
import com.travel.entity.UserStats;
import com.travel.mapper.FootprintMapper;
import com.travel.mapper.UserBadgeMapper;
import com.travel.mapper.UserStatsMapper;
import com.travel.service.FootprintService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.*;

@Service
public class FootprintServiceImpl implements FootprintService {

    @Autowired
    private FootprintMapper footprintMapper;
    
    @Autowired
    private UserBadgeMapper userBadgeMapper;
    
    @Autowired
    private UserStatsMapper userStatsMapper;

    @Override
    public UserStats getUserStats(Long userId) {
        UserStats stats = userStatsMapper.findByUserId(userId);
        if (stats == null) {
            initUserStats(userId);
            stats = userStatsMapper.findByUserId(userId);
        }
        return stats;
    }

    @Override
    public List<Footprint> getUserFootprints(Long userId) {
        QueryWrapper<Footprint> wrapper = new QueryWrapper<>();
        wrapper.eq("user_id", userId).orderByDesc("visit_date");
        return footprintMapper.selectList(wrapper);
    }

    @Override
    public List<UserBadge> getUserBadges(Long userId) {
        QueryWrapper<UserBadge> wrapper = new QueryWrapper<>();
        wrapper.eq("user_id", userId).orderByDesc("earned_at");
        return userBadgeMapper.selectList(wrapper);
    }

    @Override
    public Footprint addFootprint(Footprint footprint) {
        if (footprint.getCreatedAt() == null) {
            footprint.setCreatedAt(new Date());
        }
        if (footprint.getVisitDate() == null) {
            footprint.setVisitDate(new Date());
        }
        footprintMapper.insert(footprint);
        updateUserStats(footprint.getUserId());
        checkAndAwardBadges(footprint.getUserId());
        return footprint;
    }

    @Override
    public boolean removeFootprint(Long footprintId, Long userId) {
        QueryWrapper<Footprint> wrapper = new QueryWrapper<>();
        wrapper.eq("id", footprintId).eq("user_id", userId);
        int deleted = footprintMapper.delete(wrapper);
        if (deleted > 0) {
            updateUserStats(userId);
            return true;
        }
        return false;
    }

    @Override
    public Map<String, Object> getFootprintMapData(Long userId) {
        Map<String, Object> result = new HashMap<>();
        
        List<String> visitedProvinces = footprintMapper.findVisitedProvinces(userId);
        List<Footprint> footprints = getUserFootprints(userId);
        
        List<Map<String, Object>> markers = new ArrayList<>();
        for (Footprint fp : footprints) {
            if (fp.getLatitude() != null && fp.getLongitude() != null) {
                Map<String, Object> marker = new HashMap<>();
                marker.put("id", fp.getId());
                marker.put("province", fp.getProvince());
                marker.put("city", fp.getCity());
                marker.put("scenicSpot", fp.getScenicSpot());
                marker.put("latitude", fp.getLatitude());
                marker.put("longitude", fp.getLongitude());
                marker.put("visitDate", fp.getVisitDate());
                markers.add(marker);
            }
        }
        
        result.put("visitedProvinces", visitedProvinces);
        result.put("markers", markers);
        result.put("totalFootprints", footprints.size());
        
        return result;
    }

    @Override
    public void initUserStats(Long userId) {
        UserStats stats = new UserStats();
        stats.setUserId(userId);
        stats.setUserLevel(1);
        stats.setCurrentExp(0);
        stats.setNextLevelExp(100);
        stats.setTotalMiles(0);
        stats.setProvinceCount(0);
        stats.setCityCount(0);
        stats.setSpotCount(0);
        stats.setBadgeCount(0);
        stats.setUpdatedAt(new Date());
        userStatsMapper.insert(stats);
    }
    
    private void updateUserStats(Long userId) {
        UserStats stats = userStatsMapper.findByUserId(userId);
        if (stats == null) {
            initUserStats(userId);
            stats = userStatsMapper.findByUserId(userId);
        }
        
        int spotCount = footprintMapper.countByUserId(userId);
        int provinceCount = footprintMapper.countProvincesByUserId(userId);
        int cityCount = footprintMapper.countCitiesByUserId(userId);
        
        stats.setSpotCount(spotCount);
        stats.setProvinceCount(provinceCount);
        stats.setCityCount(cityCount);
        stats.setTotalMiles(spotCount * 50);
        
        int exp = spotCount * 10 + provinceCount * 50;
        stats.setCurrentExp(exp);
        
        int level = calculateLevel(exp);
        stats.setUserLevel(level);
        stats.setNextLevelExp(level * 100);
        
        stats.setUpdatedAt(new Date());
        userStatsMapper.updateById(stats);
    }
    
    private int calculateLevel(int exp) {
        if (exp >= 5000) return 10;
        if (exp >= 4000) return 9;
        if (exp >= 3000) return 8;
        if (exp >= 2500) return 7;
        if (exp >= 2000) return 6;
        if (exp >= 1500) return 5;
        if (exp >= 1000) return 4;
        if (exp >= 500) return 3;
        if (exp >= 200) return 2;
        return 1;
    }
    
    @Override
    public List<UserBadge> checkAndAwardBadges(Long userId) {
        List<UserBadge> newBadges = new ArrayList<>();
        UserStats stats = userStatsMapper.findByUserId(userId);
        if (stats == null) return newBadges;
        
        if (stats.getProvinceCount() >= 1) {
            UserBadge badge = awardBadge(userId, "first_province", "初次探索", "踏出第一步，探索第一个省份", "🗺️", 1, 10);
            if (badge != null) newBadges.add(badge);
        }
        if (stats.getProvinceCount() >= 5) {
            UserBadge badge = awardBadge(userId, "explorer_5", "初级探索者", "探索5个不同省份", "🧭", 2, 50);
            if (badge != null) newBadges.add(badge);
        }
        if (stats.getProvinceCount() >= 10) {
            UserBadge badge = awardBadge(userId, "explorer_10", "资深探索者", "探索10个不同省份", "🏆", 3, 100);
            if (badge != null) newBadges.add(badge);
        }
        if (stats.getSpotCount() >= 10) {
            UserBadge badge = awardBadge(userId, "collector_10", "景点收藏家", "记录10个景点足迹", "📸", 2, 50);
            if (badge != null) newBadges.add(badge);
        }
        
        return newBadges;
    }
    
    @Override
    public List<Map<String, Object>> getLeaderboard(String type, int limit) {
        List<Map<String, Object>> leaderboard = new ArrayList<>();
        List<UserStats> topUsers = userStatsMapper.findTopByOrderByField(type, limit);
        
        int rank = 1;
        for (UserStats stats : topUsers) {
            Map<String, Object> entry = new HashMap<>();
            entry.put("rank", rank++);
            entry.put("userId", stats.getUserId());
            entry.put("level", stats.getUserLevel());
            entry.put("provinces", stats.getProvinceCount());
            entry.put("cities", stats.getCityCount());
            entry.put("spots", stats.getSpotCount());
            leaderboard.add(entry);
        }
        
        return leaderboard;
    }
    
    private UserBadge awardBadge(Long userId, String code, String name, String description, String icon, int level, int points) {
        QueryWrapper<UserBadge> wrapper = new QueryWrapper<>();
        wrapper.eq("user_id", userId).eq("badge_code", code);
        if (userBadgeMapper.selectCount(wrapper) > 0) {
            return null;
        }
        
        UserBadge badge = new UserBadge();
        badge.setUserId(userId);
        badge.setBadgeCode(code);
        badge.setBadgeName(name);
        badge.setBadgeDescription(description);
        badge.setBadgeIcon(icon);
        badge.setBadgeLevel(level);
        badge.setBadgePoints(points);
        badge.setEarnedAt(new Date());
        userBadgeMapper.insert(badge);
        
        UserStats stats = userStatsMapper.findByUserId(userId);
        if (stats != null) {
            stats.setBadgeCount(stats.getBadgeCount() + 1);
            userStatsMapper.updateById(stats);
        }
        
        return badge;
    }
}
