package com.travel.service;

import com.baomidou.mybatisplus.extension.service.IService;
import com.travel.entity.RestaurantDetail;
import com.travel.validator.RestaurantValidator.ValidationResult;

import java.util.List;

public interface RestaurantDetailService extends IService<RestaurantDetail> {

    RestaurantDetail getByProductId(Long productId);

    ValidationResult validateAndSave(RestaurantDetail restaurant);

    ValidationResult validateAndUpdate(RestaurantDetail restaurant);

    List<RestaurantDetail> findByCuisineType(String cuisineType);

    List<RestaurantDetail> findByCity(String city);

    List<RestaurantDetail> findNearby(Double latitude, Double longitude, Double radiusKm);
}
