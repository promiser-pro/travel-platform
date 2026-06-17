package com.travel.service;

import com.baomidou.mybatisplus.extension.service.IService;
import com.travel.entity.FoodOrder;

import java.util.List;

public interface FoodOrderService extends IService<FoodOrder> {
    List<FoodOrder> findByCondition(FoodOrder foodOrder);
    List<FoodOrder> getByRestaurantId(Long restaurantId);
    List<FoodOrder> getByCustomerId(Long customerId);
    List<FoodOrder> getByTableId(Long tableId);
    FoodOrder getById(Long id);
    boolean save(FoodOrder foodOrder);
    boolean update(FoodOrder foodOrder);
    boolean delete(Long id);
}
