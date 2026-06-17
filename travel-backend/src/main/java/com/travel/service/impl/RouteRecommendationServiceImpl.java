package com.travel.service.impl;

import com.travel.entity.Route;
import com.travel.entity.RouteScenicSpot;
import com.travel.entity.ScenicSpot;
import com.travel.entity.dto.RouteRecommendationDTO;
import com.travel.entity.dto.ScenicSpotDetailWithRoutesDTO;
import com.travel.entity.dto.ScenicSpotInRouteDTO;
import com.travel.mapper.RouteMapper;
import com.travel.mapper.RouteScenicSpotMapper;
import com.travel.mapper.ScenicSpotMapper;
import com.travel.service.RouteRecommendationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class RouteRecommendationServiceImpl implements RouteRecommendationService {

    @Autowired
    private RouteMapper routeMapper;
    
    @Autowired
    private ScenicSpotMapper scenicSpotMapper;
    
    @Autowired
    private RouteScenicSpotMapper routeScenicSpotMapper;

    @Override
    public ScenicSpotDetailWithRoutesDTO getScenicSpotDetailWithRoutes(Long scenicSpotId, Integer routeLimit) {
        ScenicSpot scenicSpot = scenicSpotMapper.selectById(scenicSpotId);
        if (scenicSpot == null) {
            return null;
        }
        
        ScenicSpotDetailWithRoutesDTO dto = new ScenicSpotDetailWithRoutesDTO();
        dto.setId(scenicSpot.getId());
        dto.setProjectId(scenicSpot.getProjectId());
        dto.setName(scenicSpot.getName());
        dto.setDescription(scenicSpot.getDescription());
        dto.setPrice(scenicSpot.getPrice());
        dto.setAddress(scenicSpot.getAddress());
        dto.setRegion(scenicSpot.getRegion());
        dto.setType(scenicSpot.getType());
        dto.setImageUrl(scenicSpot.getImageUrl());
        dto.setStock(scenicSpot.getStock());
        dto.setRating(scenicSpot.getRating());
        dto.setViewCount(scenicSpot.getViewCount());
        dto.setCreatedAt(scenicSpot.getCreatedAt());
        dto.setUpdatedAt(scenicSpot.getUpdatedAt());
        
        dto.setMarketPositioning(determineMarketPositioning(scenicSpot));
        dto.setTargetDemographics(determineTargetDemographics(scenicSpot));
        dto.setValueProposition(determineValueProposition(scenicSpot));
        
        List<RouteRecommendationDTO> routes = getRecommendedRoutesForScenicSpot(scenicSpotId, routeLimit);
        dto.setRecommendedRoutes(routes);
        
        return dto;
    }

    @Override
    public List<RouteRecommendationDTO> getRecommendedRoutesForScenicSpot(Long scenicSpotId, Integer limit) {
        ScenicSpot scenicSpot = scenicSpotMapper.selectById(scenicSpotId);
        if (scenicSpot == null) {
            return Collections.emptyList();
        }
        
        List<Route> directRoutes = routeMapper.findRoutesByScenicSpotId(scenicSpotId, limit);
        
        List<RouteRecommendationDTO> recommendations = new ArrayList<>();
        
        for (Route route : directRoutes) {
            RouteRecommendationDTO dto = buildRouteRecommendation(route, scenicSpot);
            recommendations.add(dto);
        }
        
        if (recommendations.size() < limit && scenicSpot.getRegion() != null) {
            List<Route> regionRoutes = routeMapper.findRelatedRoutesByRegion(scenicSpotId, scenicSpot.getRegion(), limit - recommendations.size());
            for (Route route : regionRoutes) {
                RouteRecommendationDTO dto = buildRouteRecommendation(route, scenicSpot);
                dto.setRecommendationReason("同区域热门路线推荐");
                recommendations.add(dto);
            }
        }
        
        if (recommendations.size() < limit && scenicSpot.getType() != null) {
            List<Route> typeRoutes = routeMapper.findRelatedRoutesByType(scenicSpotId, scenicSpot.getType(), limit - recommendations.size());
            for (Route route : typeRoutes) {
                RouteRecommendationDTO dto = buildRouteRecommendation(route, scenicSpot);
                dto.setRecommendationReason("同类型主题路线推荐");
                recommendations.add(dto);
            }
        }
        
        return recommendations.stream()
                .sorted((a, b) -> b.getMatchScore().compareTo(a.getMatchScore()))
                .limit(limit)
                .collect(Collectors.toList());
    }

    @Override
    public RouteRecommendationDTO buildRouteRecommendation(Route route, ScenicSpot scenicSpot) {
        RouteRecommendationDTO dto = new RouteRecommendationDTO();
        dto.setId(route.getId());
        dto.setProjectId(route.getProjectId());
        dto.setName(route.getName());
        dto.setDescription(route.getDescription());
        dto.setPrice(route.getPrice());
        dto.setDays(route.getDays());
        dto.setImages(route.getImages());
        dto.setViewCount(route.getViewCount());
        dto.setRating(route.getRating());
        dto.setRegion(route.getRegion());
        dto.setType(route.getType());
        
        dto.setRecommendationReason(generateRecommendationReason(route, scenicSpot));
        dto.setMatchScore(calculateMatchScore(route, scenicSpot));
        
        List<String> highlights = generateHighlights(route);
        dto.setHighlights(highlights);
        
        List<ScenicSpotInRouteDTO> scenicSpotsInRoute = getScenicSpotsInRoute(route.getId());
        dto.setScenicSpots(scenicSpotsInRoute);
        
        return dto;
    }

    @Override
    public String generateRecommendationReason(Route route, ScenicSpot scenicSpot) {
        StringBuilder reason = new StringBuilder();
        
        if (route.getRegion() != null && route.getRegion().equals(scenicSpot.getRegion())) {
            reason.append("同区域精选路线");
        } else if (route.getType() != null && route.getType().equals(scenicSpot.getType())) {
            reason.append("同类型主题路线");
        } else {
            reason.append("热门推荐路线");
        }
        
        if (route.getRating() != null && route.getRating().compareTo(new BigDecimal("4.8")) >= 0) {
            reason.append("，高评分口碑之选");
        }
        
        if (route.getViewCount() != null && route.getViewCount() > 3000) {
            reason.append("，人气爆棚");
        }
        
        return reason.toString();
    }

    @Override
    public Integer calculateMatchScore(Route route, ScenicSpot scenicSpot) {
        int score = 50;
        
        if (route.getRegion() != null && route.getRegion().equals(scenicSpot.getRegion())) {
            score += 20;
        }
        
        if (route.getType() != null && route.getType().equals(scenicSpot.getType())) {
            score += 15;
        }
        
        if (route.getRating() != null) {
            score += (int) (route.getRating().doubleValue() * 5);
        }
        
        if (route.getViewCount() != null) {
            if (route.getViewCount() > 5000) {
                score += 10;
            } else if (route.getViewCount() > 3000) {
                score += 5;
            }
        }
        
        return Math.min(score, 100);
    }

    @Override
    public String determineMarketPositioning(ScenicSpot scenicSpot) {
        if (scenicSpot.getPrice() != null) {
            BigDecimal price = scenicSpot.getPrice();
            if (price.compareTo(new BigDecimal("200")) >= 0) {
                return "高端精品";
            } else if (price.compareTo(new BigDecimal("100")) >= 0) {
                return "中端品质";
            } else {
                return "大众亲民";
            }
        }
        return "大众亲民";
    }

    @Override
    public String determineTargetDemographics(ScenicSpot scenicSpot) {
        String type = scenicSpot.getType();
        if (type == null) {
            return "全年龄段游客";
        }
        
        switch (type) {
            case "主题公园":
                return "家庭亲子、年轻群体";
            case "自然风光":
                return "户外爱好者、摄影爱好者";
            case "文化古迹":
                return "文化爱好者、历史研究者";
            case "园林":
                return "文化爱好者、休闲游客";
            case "动物园":
                return "家庭亲子、学生群体";
            default:
                return "全年龄段游客";
        }
    }

    @Override
    public String determineValueProposition(ScenicSpot scenicSpot) {
        StringBuilder proposition = new StringBuilder();
        
        if (scenicSpot.getRating() != null && scenicSpot.getRating().compareTo(new BigDecimal("4.8")) >= 0) {
            proposition.append("高评分口碑景点");
        }
        
        if (scenicSpot.getViewCount() != null && scenicSpot.getViewCount() > 10000) {
            if (proposition.length() > 0) proposition.append("，");
            proposition.append("热门打卡地");
        }
        
        if (scenicSpot.getPrice() != null && scenicSpot.getPrice().compareTo(new BigDecimal("50")) < 0) {
            if (proposition.length() > 0) proposition.append("，");
            proposition.append("性价比之选");
        }
        
        if (proposition.length() == 0) {
            proposition.append("值得一游的精彩景点");
        }
        
        return proposition.toString();
    }
    
    private List<String> generateHighlights(Route route) {
        List<String> highlights = new ArrayList<>();
        
        if (route.getDays() != null) {
            highlights.add(route.getDays() + "天深度游");
        }
        
        if (route.getRating() != null && route.getRating().compareTo(new BigDecimal("4.8")) >= 0) {
            highlights.add("高评分路线");
        }
        
        if (route.getViewCount() != null && route.getViewCount() > 3000) {
            highlights.add("热门路线");
        }
        
        if (route.getRegion() != null) {
            highlights.add(route.getRegion() + "精选");
        }
        
        return highlights;
    }
    
    private List<ScenicSpotInRouteDTO> getScenicSpotsInRoute(Long routeId) {
        List<Long> scenicSpotIds = routeScenicSpotMapper.findScenicSpotIdsByRouteId(routeId);
        if (scenicSpotIds.isEmpty()) {
            return Collections.emptyList();
        }
        
        List<ScenicSpotInRouteDTO> result = new ArrayList<>();
        for (Long spotId : scenicSpotIds) {
            ScenicSpot spot = scenicSpotMapper.selectById(spotId);
            if (spot != null) {
                ScenicSpotInRouteDTO dto = new ScenicSpotInRouteDTO();
                dto.setId(spot.getId());
                dto.setProjectId(spot.getProjectId());
                dto.setName(spot.getName());
                dto.setDescription(spot.getDescription());
                dto.setPrice(spot.getPrice());
                dto.setAddress(spot.getAddress());
                dto.setRegion(spot.getRegion());
                dto.setType(spot.getType());
                dto.setImageUrl(spot.getImageUrl());
                dto.setRating(spot.getRating());
                result.add(dto);
            }
        }
        
        return result;
    }
}
