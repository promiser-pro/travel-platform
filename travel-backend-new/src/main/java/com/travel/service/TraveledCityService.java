package com.travel.service;

import com.baomidou.mybatisplus.extension.service.IService;
import com.travel.entity.TraveledCity;

import java.util.List;

public interface TraveledCityService extends IService<TraveledCity> {
    List<TraveledCity> getTraveledCitiesByUserId(Long userId);
    void recordTravel(Long userId, String cityName, Double latitude, Double longitude, String province);
}
