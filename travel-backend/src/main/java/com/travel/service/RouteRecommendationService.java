package com.travel.service;

import com.travel.entity.dto.RouteRecommendationDTO;
import com.travel.entity.dto.ScenicSpotDetailWithRoutesDTO;

import java.util.List;

public interface RouteRecommendationService {
    
    ScenicSpotDetailWithRoutesDTO getScenicSpotDetailWithRoutes(Long scenicSpotId, Integer routeLimit);
    
    List<RouteRecommendationDTO> getRecommendedRoutesForScenicSpot(Long scenicSpotId, Integer limit);
    
    RouteRecommendationDTO buildRouteRecommendation(com.travel.entity.Route route, com.travel.entity.ScenicSpot scenicSpot);
    
    String generateRecommendationReason(com.travel.entity.Route route, com.travel.entity.ScenicSpot scenicSpot);
    
    Integer calculateMatchScore(com.travel.entity.Route route, com.travel.entity.ScenicSpot scenicSpot);
    
    String determineMarketPositioning(com.travel.entity.ScenicSpot scenicSpot);
    
    String determineTargetDemographics(com.travel.entity.ScenicSpot scenicSpot);
    
    String determineValueProposition(com.travel.entity.ScenicSpot scenicSpot);
}
