package com.travel.controller;

import com.travel.entity.ApiResponse;
import com.travel.entity.dto.RouteRecommendationDTO;
import com.travel.entity.dto.ScenicSpotDetailWithRoutesDTO;
import com.travel.service.RouteRecommendationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/route-recommendation")
public class RouteRecommendationController {

    @Autowired
    private RouteRecommendationService routeRecommendationService;

    @GetMapping("/scenic-spot/{scenicSpotId}")
    public ApiResponse<ScenicSpotDetailWithRoutesDTO> getScenicSpotDetailWithRoutes(
            @PathVariable Long scenicSpotId,
            @RequestParam(defaultValue = "5") Integer routeLimit) {
        
        ScenicSpotDetailWithRoutesDTO result = routeRecommendationService.getScenicSpotDetailWithRoutes(scenicSpotId, routeLimit);
        
        if (result == null) {
            return ApiResponse.error(404, "景点不存在");
        }
        
        return ApiResponse.success(result);
    }

    @GetMapping("/scenic-spot/{scenicSpotId}/routes")
    public ApiResponse<Map<String, Object>> getRecommendedRoutes(
            @PathVariable Long scenicSpotId,
            @RequestParam(defaultValue = "5") Integer limit) {
        
        List<RouteRecommendationDTO> routes = routeRecommendationService.getRecommendedRoutesForScenicSpot(scenicSpotId, limit);
        
        Map<String, Object> result = new HashMap<>();
        result.put("routes", routes);
        result.put("total", routes.size());
        result.put("message", "基于景点特征的智能路线推荐");
        
        return ApiResponse.success(result);
    }

    @GetMapping("/scenic-spot/{scenicSpotId}/personalized")
    public ApiResponse<Map<String, Object>> getPersonalizedRoutes(
            @PathVariable Long scenicSpotId,
            @RequestParam(required = false) String userPreference,
            @RequestParam(defaultValue = "5") Integer limit) {
        
        List<RouteRecommendationDTO> routes = routeRecommendationService.getRecommendedRoutesForScenicSpot(scenicSpotId, limit);
        
        Map<String, Object> result = new HashMap<>();
        result.put("routes", routes);
        result.put("total", routes.size());
        result.put("personalized", userPreference != null);
        result.put("message", "个性化路线推荐");
        
        return ApiResponse.success(result);
    }
}
