package com.travel.service;

import com.baomidou.mybatisplus.extension.service.IService;
import com.travel.entity.Food;

import java.util.List;

public interface FoodService extends IService<Food> {
    List<Food> findByCondition(String keyword, String region, String type, String sort, Integer page, Integer size);
    long countByCondition(String keyword, String region, String type);
    List<Food> getRecommendedByRating(Integer limit);
    List<Food> search(String keyword, Integer page, Integer size);
    void incrementReviewCount(Long id);
    List<Food> getByScenicId(Long scenicId);
}