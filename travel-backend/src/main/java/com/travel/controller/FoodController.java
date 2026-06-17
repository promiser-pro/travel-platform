package com.travel.controller;

import com.travel.entity.ApiResponse;
import com.travel.entity.Food;
import com.travel.service.FoodService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.HashMap;

@RestController
@RequestMapping("/api/food")
public class FoodController {

    @Autowired
    private FoodService foodService;

    @GetMapping("/list")
    public ApiResponse<Map<String, Object>> list(
            @RequestParam(required = false) String region,
            @RequestParam(required = false) String type,
            @RequestParam(required = false) Double minPrice,
            @RequestParam(required = false) Double maxPrice,
            @RequestParam(required = false) String sort,
            @RequestParam(defaultValue = "1") Integer page,
            @RequestParam(defaultValue = "10") Integer size) {
        List<Food> foods = foodService.findByCondition(region, type, minPrice, maxPrice, sort, page, size);
        long total = foodService.countByCondition(region, type, minPrice, maxPrice);
        Map<String, Object> result = new HashMap<>();
        result.put("data", foods);
        result.put("total", total);
        result.put("page", page);
        result.put("size", size);
        result.put("totalPages", (int) Math.ceil((double) total / size));
        return ApiResponse.success(result);
    }

    @GetMapping("/detail/{id}")
    public ApiResponse<Food> detail(@PathVariable Long id) {
        foodService.incrementViewCount(id);
        Food food = foodService.getById(id);
        return ApiResponse.success(food);
    }

    @GetMapping("/recommended")
    public ApiResponse<List<Food>> getRecommended(@RequestParam(defaultValue = "5") Integer limit) {
        List<Food> foods = foodService.getRecommendedByViewCount(limit);
        return ApiResponse.success(foods);
    }

    @PostMapping("/increment-view/{id}")
    public ApiResponse<Boolean> incrementViewCount(@PathVariable Long id) {
        foodService.incrementViewCount(id);
        return ApiResponse.success(true);
    }

    @GetMapping("/search")
    public ApiResponse<List<Food>> search(
            @RequestParam String keyword,
            @RequestParam(defaultValue = "1") Integer page,
            @RequestParam(defaultValue = "10") Integer size) {
        List<Food> foods = foodService.search(keyword, page, size);
        return ApiResponse.success(foods);
    }

    @PostMapping("/admin/add")
    public ApiResponse<Boolean> add(@RequestBody Food food) {
        boolean result = foodService.save(food);
        return ApiResponse.success(result);
    }

    @PutMapping("/admin/update")
    public ApiResponse<Boolean> update(@RequestBody Food food) {
        boolean result = foodService.updateById(food);
        return ApiResponse.success(result);
    }

    @DeleteMapping("/admin/delete/{id}")
    public ApiResponse<Boolean> delete(@PathVariable Long id) {
        boolean result = foodService.removeById(id);
        return ApiResponse.success(result);
    }
}