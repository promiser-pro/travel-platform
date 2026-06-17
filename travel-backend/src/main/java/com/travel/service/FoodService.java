package com.travel.service;

import com.travel.entity.Food;
import java.util.List;

public interface FoodService {
    List<Food> findByCondition(String region, String type, Double minPrice, Double maxPrice, String sort, Integer page, Integer size);
    long countByCondition(String region, String type, Double minPrice, Double maxPrice);
    Food getById(Long id);
    boolean save(Food food);
    boolean updateById(Food food);
    boolean removeById(Long id);
    void incrementViewCount(Long id);
    List<Food> getRecommendedByViewCount(Integer limit);
    List<Food> search(String keyword, Integer page, Integer size);
}