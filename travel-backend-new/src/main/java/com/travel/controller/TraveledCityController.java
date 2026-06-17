package com.travel.controller;

import com.travel.common.Result;
import com.travel.common.SecurityUtils;
import com.travel.entity.TraveledCity;
import com.travel.service.TraveledCityService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/travel")
public class TraveledCityController {

    private static final Logger logger = LoggerFactory.getLogger(TraveledCityController.class);

    @Autowired
    private TraveledCityService traveledCityService;

    @GetMapping("/cities")
    public Result getTraveledCities() {
        try {
            Long userId = SecurityUtils.getCurrentUserId();
            if (userId == null) {
                return Result.error(401, "请先登录");
            }
            
            List<TraveledCity> cities = traveledCityService.getTraveledCitiesByUserId(userId);
            
            Map<String, Object> result = new HashMap<>();
            result.put("cities", cities);
            result.put("totalCities", cities.size());
            result.put("totalTravels", cities.stream().mapToInt(TraveledCity::getTravelCount).sum());
            
            logger.info("[获取出行城市] userId={}, cityCount={}", userId, cities.size());
            return Result.success(result);
        } catch (Exception e) {
            logger.error("[获取出行城市] 失败: {}", e.getMessage(), e);
            return Result.error("获取出行城市失败: " + e.getMessage());
        }
    }
}
