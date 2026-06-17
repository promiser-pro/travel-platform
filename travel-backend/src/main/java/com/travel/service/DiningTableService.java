package com.travel.service;

import com.baomidou.mybatisplus.extension.service.IService;
import com.travel.entity.DiningTable;

import java.util.List;

public interface DiningTableService extends IService<DiningTable> {
    List<DiningTable> findByCondition(DiningTable diningTable);
    List<DiningTable> getByRestaurantId(Long restaurantId);
    List<DiningTable> getAvailableTables(Long restaurantId);
    DiningTable getById(Long id);
    boolean save(DiningTable diningTable);
    boolean update(DiningTable diningTable);
    boolean delete(Long id);
}
