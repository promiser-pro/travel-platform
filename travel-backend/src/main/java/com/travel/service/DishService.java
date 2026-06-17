package com.travel.service;

import com.baomidou.mybatisplus.core.metadata.IPage;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.travel.entity.Dish;

import java.util.List;

public interface DishService {
    List<Dish> findByCondition(String type, Double minPrice, Double maxPrice, String sort, Integer page, Integer size);
    Dish getById(Long id);
    boolean save(Dish dish);
    boolean updateById(Dish dish);
    boolean removeById(Long id);
    List<Dish> getByRestaurantId(Long restaurantId);
    List<Dish> getRecommendedByRestaurantId(Long restaurantId, Integer limit);
}