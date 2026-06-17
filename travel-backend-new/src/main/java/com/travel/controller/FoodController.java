package com.travel.controller;

import com.travel.common.Result;
import com.travel.entity.Food;
import com.travel.service.FoodService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/food")
public class FoodController {
    @Autowired
    private FoodService foodService;

    @GetMapping("/list")
    public Result list(
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) String region,
            @RequestParam(required = false) String type,
            @RequestParam(required = false) String sort,
            @RequestParam(defaultValue = "1") Integer page,
            @RequestParam(defaultValue = "10") Integer size) {
        List<Food> foods = foodService.findByCondition(keyword, region, type, sort, page, size);
        long total = foodService.countByCondition(keyword, region, type);
        return Result.success(foods, total);
    }

    @GetMapping("/detail/{id}")
    public Result detail(@PathVariable Long id) {
        Food food = foodService.getById(id);
        return Result.success(food);
    }

    @GetMapping("/recommended")
    public Result getRecommended(@RequestParam(defaultValue = "5") Integer limit) {
        return Result.success(foodService.getRecommendedByRating(limit));
    }

    @PostMapping("/increment-review/{id}")
    public Result incrementReviewCount(@PathVariable Long id) {
        foodService.incrementReviewCount(id);
        return Result.success();
    }

    @GetMapping("/search")
    public Result search(
            @RequestParam String keyword,
            @RequestParam(defaultValue = "1") Integer page,
            @RequestParam(defaultValue = "10") Integer size) {
        return Result.success(foodService.search(keyword, page, size));
    }

    @GetMapping("/by-scenic/{scenicId}")
    public Result getByScenicId(@PathVariable Long scenicId) {
        return Result.success(foodService.getByScenicId(scenicId));
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PostMapping("/admin/add")
    public Result add(@RequestBody Food food) {
        return foodService.save(food) ? Result.success() : Result.error("添加失败");
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PutMapping("/admin/update")
    public Result update(@RequestBody Food food) {
        return foodService.updateById(food) ? Result.success() : Result.error("更新失败");
    }

    @PreAuthorize("hasRole('ADMIN')")
    @DeleteMapping("/admin/delete/{id}")
    public Result delete(@PathVariable Long id) {
        return foodService.removeById(id) ? Result.success() : Result.error("删除失败");
    }
}