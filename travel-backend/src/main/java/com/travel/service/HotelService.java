package com.travel.service;

import com.travel.entity.Hotel;
import java.util.List;

public interface HotelService {
    List<Hotel> findByCondition(String region, String type, Double minPrice, Double maxPrice, String sort, Integer page, Integer size);
    long countByCondition(String region, String type, Double minPrice, Double maxPrice);
    Hotel getById(Long id);
    boolean save(Hotel hotel);
    boolean updateById(Hotel hotel);
    boolean removeById(Long id);
    void incrementViewCount(String projectId, String userId, String userAgent, String ipAddress);
    List<Hotel> getRecommendedByViewCount(Integer limit);
    List<Hotel> search(String keyword, Integer page, Integer size);
}