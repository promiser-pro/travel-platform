package com.travel.controller;

import com.travel.entity.Dish;
import com.travel.service.DishService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/dishes")
public class DishController {
    @Autowired
    private DishService dishService;

    @GetMapping
    public List<Dish> findByCondition(
            @RequestParam(required = false) String type,
            @RequestParam(required = false) Double minPrice,
            @RequestParam(required = false) Double maxPrice,
            @RequestParam(required = false) String sort,
            @RequestParam(required = false, defaultValue = "1") Integer page,
            @RequestParam(required = false, defaultValue = "10") Integer size) {
        return dishService.findByCondition(type, minPrice, maxPrice, sort, page, size);
    }

    @GetMapping("/restaurant/{restaurantId}")
    public List<Dish> getByRestaurantId(@PathVariable Long restaurantId) {
        return dishService.getByRestaurantId(restaurantId);
    }

    @GetMapping("/{id}")
    public Dish getById(@PathVariable Long id) {
        return dishService.getById(id);
    }

    @PostMapping
    public boolean save(@RequestBody Dish dish) {
        return dishService.save(dish);
    }

    @PutMapping
    public boolean update(@RequestBody Dish dish) {
        return dishService.updateById(dish);
    }

    @DeleteMapping("/{id}")
    public boolean delete(@PathVariable Long id) {
        return dishService.removeById(id);
    }

    @GetMapping("/restaurant/{restaurantId}/recommended")
    public List<Dish> getRecommendedByRestaurantId(@PathVariable Long restaurantId, @RequestParam(defaultValue = "5") Integer limit) {
        return dishService.getRecommendedByRestaurantId(restaurantId, limit);
    }
}
