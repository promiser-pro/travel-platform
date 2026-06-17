package com.travel.service.impl;

import com.travel.dto.FootprintDTO;
import com.travel.dto.UserStatsDTO;
import com.travel.entity.UserBadge;
import com.travel.entity.UserFootprint;
import com.travel.entity.UserTravelStats;
import com.travel.mapper.UserBadgeMapper;
import com.travel.mapper.UserFootprintMapper;
import com.travel.mapper.UserTravelStatsMapper;
import com.travel.service.FootprintService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.*;

@Service
public class FootprintServiceImpl implements FootprintService {

    private static final Logger logger = LoggerFactory.getLogger(FootprintServiceImpl.class);

    private static final int[] LEVEL_EXP = {
        0, 100, 300, 600, 1000, 1500, 2100, 2800, 3600, 4500,
        5500, 6600, 7800, 9100, 10500, 12000, 13600, 15300, 17100, 19000
    };

    private static final String[] TITLES = {
        "旅行小白", "背包客", "驴友", "旅行达人", "环球旅行家",
        "探险家", "旅行大师", "旅行家", "资深旅行家", "旅行传奇"
    };

    private static final Map<String, BadgeDefinition> BADGE_DEFINITIONS = new LinkedHashMap<>();
    
    static {
        BADGE_DEFINITIONS.put("first_step", new BadgeDefinition("第一步", "🚀", "记录第一个足迹", "bronze", 10));
        BADGE_DEFINITIONS.put("city_explorer_5", new BadgeDefinition("城市探索者", "🏙️", "打卡5个城市", "bronze", 20));
        BADGE_DEFINITIONS.put("city_explorer_10", new BadgeDefinition("城市达人", "🌆", "打卡10个城市", "silver", 50));
        BADGE_DEFINITIONS.put("city_explorer_25", new BadgeDefinition("城市大师", "🌃", "打卡25个城市", "gold", 100));
        BADGE_DEFINITIONS.put("province_master_5", new BadgeDefinition("省份探索者", "🗺️", "探索5个省份", "bronze", 30));
        BADGE_DEFINITIONS.put("province_master_10", new BadgeDefinition("省份达人", "🇨🇳", "探索10个省份", "silver", 60));
        BADGE_DEFINITIONS.put("province_master_all", new BadgeDefinition("走遍中国", "🏆", "探索所有省份", "diamond", 500));
        BADGE_DEFINITIONS.put("mileage_100", new BadgeDefinition("百公里", "🚗", "累计旅行100公里", "bronze", 15));
        BADGE_DEFINITIONS.put("mileage_1000", new BadgeDefinition("千里之行", "✈️", "累计旅行1000公里", "silver", 40));
        BADGE_DEFINITIONS.put("mileage_10000", new BadgeDefinition("万里长征", "🛫", "累计旅行10000公里", "gold", 80));
        BADGE_DEFINITIONS.put("nature_lover", new BadgeDefinition("自然爱好者", "🌲", "打卡5个自然景点", "bronze", 25));
        BADGE_DEFINITIONS.put("history_buff", new BadgeDefinition("历史迷", "🏛️", "打卡5个历史景点", "bronze", 25));
        BADGE_DEFINITIONS.put("foodie", new BadgeDefinition("美食家", "🍜", "打卡5个美食城市", "bronze", 25));
        BADGE_DEFINITIONS.put("photographer", new BadgeDefinition("摄影师", "📷", "上传10张照片", "silver", 35));
        BADGE_DEFINITIONS.put("weekend_warrior", new BadgeDefinition("周末战士", "📅", "连续4周有旅行记录", "silver", 45));
    }

    @Autowired
    private UserFootprintMapper footprintMapper;

    @Autowired
    private UserBadgeMapper badgeMapper;

    @Autowired
    private UserTravelStatsMapper statsMapper;

    @Override
    public UserStatsDTO getUserStats(Long userId) {
        UserStatsDTO dto = new UserStatsDTO();
        dto.setUserId(userId);

        UserTravelStats stats = statsMapper.findByUserId(userId);
        if (stats != null) {
            dto.setTotalCities(stats.getTotalCities());
            dto.setTotalProvinces(stats.getTotalProvinces());
            dto.setTotalAttractions(stats.getTotalAttractions());
            dto.setTotalMiles(stats.getTotalMiles());
            dto.setTotalDays(stats.getTotalDays());
            dto.setUserLevel(stats.getUserLevel());
            dto.setCurrentExp(stats.getCurrentExp());
            dto.setNextLevelExp(stats.getNextLevelExp());
            dto.setTitle(stats.getTitle());
        } else {
            dto.setTotalCities(0);
            dto.setTotalProvinces(0);
            dto.setTotalAttractions(0);
            dto.setTotalMiles(0);
            dto.setTotalDays(0);
            dto.setUserLevel(1);
            dto.setCurrentExp(0);
            dto.setNextLevelExp(LEVEL_EXP[1]);
            dto.setTitle(TITLES[0]);
        }

        dto.setBadgeCount(badgeMapper.countByUserId(userId));
        dto.setRecentBadges(getUserBadges(userId).stream().limit(3).toList());
        dto.setVisitedProvinces(footprintMapper.findProvincesByUserId(userId));
        dto.setVisitedCities(footprintMapper.findCitiesByUserId(userId));
        
        int totalProvinces = 34;
        dto.setCompletionRate(dto.getTotalProvinces() * 100.0 / totalProvinces);

        return dto;
    }

    @Override
    public List<UserFootprint> getUserFootprints(Long userId) {
        return footprintMapper.findByUserId(userId);
    }

    @Override
    @Transactional
    public UserFootprint addFootprint(Long userId, FootprintDTO dto) {
        UserFootprint existing = footprintMapper.findByUserAndSlug(userId, dto.getAttractionSlug());
        if (existing != null) {
            logger.info("[添加足迹] 足迹已存在: userId={}, slug={}", userId, dto.getAttractionSlug());
            return existing;
        }

        UserFootprint footprint = new UserFootprint();
        footprint.setUserId(userId);
        footprint.setAttractionName(dto.getAttractionName());
        footprint.setAttractionSlug(dto.getAttractionSlug());
        footprint.setProvince(dto.getProvince());
        footprint.setCity(dto.getCity());
        footprint.setLatitude(dto.getLatitude());
        footprint.setLongitude(dto.getLongitude());
        footprint.setNotes(dto.getNotes());
        footprint.setRating(dto.getRating());
        footprint.setPhotos(dto.getPhotos());
        footprint.setCreatedAt(LocalDateTime.now());

        if (dto.getVisitDate() != null && !dto.getVisitDate().isEmpty()) {
            footprint.setVisitDate(LocalDateTime.parse(dto.getVisitDate() + "T00:00:00"));
        } else {
            footprint.setVisitDate(LocalDateTime.now());
        }

        footprint.setTravelMiles(calculateMiles(dto.getLatitude(), dto.getLongitude()));
        
        footprintMapper.insert(footprint);
        logger.info("[添加足迹] 成功: userId={}, attraction={}", userId, dto.getAttractionName());

        updateUserStats(userId);
        checkAndAwardBadges(userId);

        return footprint;
    }

    @Override
    @Transactional
    public void removeFootprint(Long userId, Long footprintId) {
        UserFootprint footprint = footprintMapper.selectById(footprintId);
        if (footprint != null && footprint.getUserId().equals(userId)) {
            footprintMapper.deleteById(footprintId);
            updateUserStats(userId);
            logger.info("[删除足迹] 成功: userId={}, footprintId={}", userId, footprintId);
        }
    }

    @Override
    public List<UserBadge> getUserBadges(Long userId) {
        return badgeMapper.findByUserId(userId);
    }

    @Override
    @Transactional
    public List<UserBadge> checkAndAwardBadges(Long userId) {
        List<UserBadge> newBadges = new ArrayList<>();
        UserStatsDTO stats = getUserStats(userId);

        for (Map.Entry<String, BadgeDefinition> entry : BADGE_DEFINITIONS.entrySet()) {
            String code = entry.getKey();
            BadgeDefinition def = entry.getValue();

            if (badgeMapper.findByUserAndCode(userId, code) != null) {
                continue;
            }

            boolean shouldAward = false;
            switch (code) {
                case "first_step":
                    shouldAward = stats.getTotalAttractions() >= 1;
                    break;
                case "city_explorer_5":
                    shouldAward = stats.getTotalCities() >= 5;
                    break;
                case "city_explorer_10":
                    shouldAward = stats.getTotalCities() >= 10;
                    break;
                case "city_explorer_25":
                    shouldAward = stats.getTotalCities() >= 25;
                    break;
                case "province_master_5":
                    shouldAward = stats.getTotalProvinces() >= 5;
                    break;
                case "province_master_10":
                    shouldAward = stats.getTotalProvinces() >= 10;
                    break;
                case "province_master_all":
                    shouldAward = stats.getTotalProvinces() >= 34;
                    break;
                case "mileage_100":
                    shouldAward = stats.getTotalMiles() >= 100;
                    break;
                case "mileage_1000":
                    shouldAward = stats.getTotalMiles() >= 1000;
                    break;
                case "mileage_10000":
                    shouldAward = stats.getTotalMiles() >= 10000;
                    break;
            }

            if (shouldAward) {
                UserBadge badge = new UserBadge();
                badge.setUserId(userId);
                badge.setBadgeCode(code);
                badge.setBadgeName(def.name);
                badge.setBadgeIcon(def.icon);
                badge.setBadgeDescription(def.description);
                badge.setBadgeLevel(def.level);
                badge.setBadgePoints(def.points);
                badge.setEarnedAt(LocalDateTime.now());
                badge.setIsDisplayed(true);
                
                badgeMapper.insert(badge);
                newBadges.add(badge);
                logger.info("[获得徽章] userId={}, badge={}", userId, def.name);
            }
        }

        if (!newBadges.isEmpty()) {
            updateUserStats(userId);
        }

        return newBadges;
    }

    @Override
    public Map<String, Object> getFootprintMapData(Long userId) {
        Map<String, Object> result = new HashMap<>();
        
        List<UserFootprint> footprints = getUserFootprints(userId);
        List<Map<String, Object>> markers = new ArrayList<>();
        
        for (UserFootprint fp : footprints) {
            Map<String, Object> marker = new HashMap<>();
            marker.put("name", fp.getAttractionName());
            marker.put("slug", fp.getAttractionSlug());
            marker.put("coord", Arrays.asList(fp.getLongitude(), fp.getLatitude()));
            marker.put("province", fp.getProvince());
            marker.put("city", fp.getCity());
            marker.put("visitDate", fp.getVisitDate() != null ? fp.getVisitDate().toString() : null);
            marker.put("rating", fp.getRating());
            markers.add(marker);
        }
        
        result.put("markers", markers);
        result.put("visitedProvinces", footprintMapper.findProvincesByUserId(userId));
        result.put("visitedCities", footprintMapper.findCitiesByUserId(userId));
        result.put("stats", getUserStats(userId));
        
        return result;
    }

    @Override
    public byte[] generateSharePoster(Long userId) {
        return new byte[0];
    }

    @Override
    public Map<String, Object> getLeaderboard(String type, int limit) {
        Map<String, Object> result = new HashMap<>();
        List<Map<String, Object>> rankings = new ArrayList<>();
        
        result.put("type", type);
        result.put("rankings", rankings);
        
        return result;
    }

    @Override
    public Integer calculateLevel(Integer totalExp) {
        for (int i = LEVEL_EXP.length - 1; i >= 0; i--) {
            if (totalExp >= LEVEL_EXP[i]) {
                return i + 1;
            }
        }
        return 1;
    }

    @Override
    public String calculateTitle(Integer level) {
        int index = Math.min(level - 1, TITLES.length - 1);
        return TITLES[Math.max(0, index)];
    }

    private void updateUserStats(Long userId) {
        UserTravelStats stats = statsMapper.findByUserId(userId);
        if (stats == null) {
            stats = new UserTravelStats();
            stats.setUserId(userId);
            stats.setTotalCities(0);
            stats.setTotalProvinces(0);
            stats.setTotalAttractions(0);
            stats.setTotalMiles(0);
            stats.setTotalDays(0);
            stats.setUserLevel(1);
            stats.setCurrentExp(0);
            stats.setNextLevelExp(LEVEL_EXP[1]);
            stats.setTitle(TITLES[0]);
            stats.setUpdatedAt(LocalDateTime.now());
            statsMapper.insert(stats);
        }

        stats.setTotalCities(footprintMapper.countDistinctCities(userId));
        stats.setTotalProvinces(footprintMapper.countDistinctProvinces(userId));
        stats.setTotalAttractions(footprintMapper.findByUserId(userId).size());
        stats.setTotalMiles(footprintMapper.sumTravelMiles(userId) != null ? 
            footprintMapper.sumTravelMiles(userId) : 0);
        
        Integer badgePoints = badgeMapper.sumPointsByUserId(userId);
        int totalExp = (badgePoints != null ? badgePoints : 0) + stats.getTotalAttractions() * 5;
        stats.setCurrentExp(totalExp);
        
        int level = calculateLevel(totalExp);
        stats.setUserLevel(level);
        stats.setTitle(calculateTitle(level));
        stats.setNextLevelExp(level < LEVEL_EXP.length ? LEVEL_EXP[level] : LEVEL_EXP[LEVEL_EXP.length - 1] + 1000);
        stats.setUpdatedAt(LocalDateTime.now());
        
        statsMapper.updateById(stats);
        logger.info("[更新用户统计] userId={}, level={}, cities={}, provinces={}", 
            userId, level, stats.getTotalCities(), stats.getTotalProvinces());
    }

    private int calculateMiles(Double lat, Double lon) {
        double beijingLat = 39.9042;
        double beijingLon = 116.4074;
        
        double earthRadius = 6371;
        double dLat = Math.toRadians(lat - beijingLat);
        double dLon = Math.toRadians(lon - beijingLon);
        double a = Math.sin(dLat/2) * Math.sin(dLat/2) +
                   Math.cos(Math.toRadians(beijingLat)) * Math.cos(Math.toRadians(lat)) *
                   Math.sin(dLon/2) * Math.sin(dLon/2);
        double c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
        
        return (int) (earthRadius * c);
    }

    private static class BadgeDefinition {
        String name;
        String icon;
        String description;
        String level;
        int points;

        BadgeDefinition(String name, String icon, String description, String level, int points) {
            this.name = name;
            this.icon = icon;
            this.description = description;
            this.level = level;
            this.points = points;
        }
    }
}
