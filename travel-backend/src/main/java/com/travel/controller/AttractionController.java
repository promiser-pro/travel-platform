package com.travel.controller;

import com.travel.entity.ApiResponse;
import com.travel.entity.Hotel;
import com.travel.entity.Food;
import com.travel.entity.ScenicSpot;
import com.travel.service.HotelService;
import com.travel.service.FoodService;
import com.travel.service.ScenicSpotService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/attractions")
public class AttractionController {

    @Autowired
    private HotelService hotelService;

    @Autowired
    private FoodService foodService;

    @Autowired
    private ScenicSpotService scenicSpotService;

    @GetMapping("/{slug}")
    public ApiResponse<ScenicSpot> getBySlug(@PathVariable String slug) {
        ScenicSpot spot = scenicSpotService.getByProjectId(slug);
        if (spot == null) {
            try {
                Long id = Long.parseLong(slug);
                spot = scenicSpotService.getById(id);
            } catch (NumberFormatException e) {
                return ApiResponse.error(404, "景点不存在");
            }
        }
        if (spot == null) {
            return ApiResponse.error(404, "景点不存在");
        }
        return ApiResponse.success(spot);
    }

    @GetMapping("/{slug}/related-posts")
    public ApiResponse<List<Map<String, Object>>> getRelatedPosts(@PathVariable String slug) {
        List<Map<String, Object>> posts = new ArrayList<>();
        return ApiResponse.success(posts);
    }

    @GetMapping("/{slug}/nearby")
    public ApiResponse<List<?>> getNearby(
            @PathVariable String slug,
            @RequestParam(required = false) String type,
            @RequestParam(defaultValue = "6") Integer limit) {
        
        List<?> items = new ArrayList<>();
        
        if ("hotel".equals(type)) {
            List<Hotel> hotels = hotelService.getRecommendedByViewCount(limit);
            items = hotels;
        } else if ("restaurant".equals(type)) {
            List<Food> foods = foodService.getRecommendedByViewCount(limit);
            items = foods;
        }
        
        return ApiResponse.success(items);
    }

    @GetMapping("/{slug}/related/tours")
    public ApiResponse<List<Map<String, Object>>> getRelatedTours(@PathVariable String slug) {
        List<Map<String, Object>> tours = new ArrayList<>();
        return ApiResponse.success(tours);
    }
}
