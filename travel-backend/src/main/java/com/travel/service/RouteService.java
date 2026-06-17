package com.travel.service;

import com.travel.entity.Route;
import java.util.List;

public interface RouteService {
    List<Route> findByCondition(String region, String type, Double minPrice, Double maxPrice, String sort, Integer page, Integer size);
    Route getById(Long id);
    boolean save(Route route);
    boolean updateById(Route route);
    boolean removeById(Long id);
    void incrementViewCount(String projectId, String userId, String userAgent, String ipAddress);
    List<Route> getRecommendedByViewCount(Integer limit);
    List<Route> search(String keyword, Integer page, Integer size);
}