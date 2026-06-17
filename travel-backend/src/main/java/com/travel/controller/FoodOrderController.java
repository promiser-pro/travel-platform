package com.travel.controller;

import com.travel.entity.FoodOrder;
import com.travel.service.FoodOrderService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/orders")
public class FoodOrderController {
    @Autowired
    private FoodOrderService foodOrderService;

    @GetMapping
    public List<FoodOrder> findByCondition(FoodOrder foodOrder) {
        return foodOrderService.findByCondition(foodOrder);
    }

    @GetMapping("/restaurant/{restaurantId}")
    public List<FoodOrder> getByRestaurantId(@PathVariable Long restaurantId) {
        return foodOrderService.getByRestaurantId(restaurantId);
    }

    @GetMapping("/customer/{customerId}")
    public List<FoodOrder> getByCustomerId(@PathVariable Long customerId) {
        return foodOrderService.getByCustomerId(customerId);
    }

    @GetMapping("/table/{tableId}")
    public List<FoodOrder> getByTableId(@PathVariable Long tableId) {
        return foodOrderService.getByTableId(tableId);
    }

    @GetMapping("/{id}")
    public FoodOrder getById(@PathVariable Long id) {
        return foodOrderService.getById(id);
    }

    @PostMapping
    public boolean save(@RequestBody FoodOrder foodOrder) {
        return foodOrderService.save(foodOrder);
    }

    @PutMapping
    public boolean update(@RequestBody FoodOrder foodOrder) {
        return foodOrderService.update(foodOrder);
    }

    @DeleteMapping("/{id}")
    public boolean delete(@PathVariable Long id) {
        return foodOrderService.delete(id);
    }
}
