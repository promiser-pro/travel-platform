package com.travel.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.QueryWrapper;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.travel.entity.FoodOrder;
import com.travel.mapper.FoodOrderMapper;
import com.travel.service.FoodOrderService;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class FoodOrderServiceImpl extends ServiceImpl<FoodOrderMapper, FoodOrder> implements FoodOrderService {
    @Override
    public List<FoodOrder> findByCondition(FoodOrder foodOrder) {
        QueryWrapper<FoodOrder> queryWrapper = new QueryWrapper<>();
        if (foodOrder.getOrderNo() != null && !foodOrder.getOrderNo().isEmpty()) {
            queryWrapper.like("order_no", foodOrder.getOrderNo());
        }
        if (foodOrder.getCustomerId() != null) {
            queryWrapper.eq("customer_id", foodOrder.getCustomerId());
        }
        if (foodOrder.getTableId() != null) {
            queryWrapper.eq("table_id", foodOrder.getTableId());
        }
        if (foodOrder.getEmployeeId() != null) {
            queryWrapper.eq("employee_id", foodOrder.getEmployeeId());
        }
        if (foodOrder.getRestaurantId() != null) {
            queryWrapper.eq("restaurant_id", foodOrder.getRestaurantId());
        }
        if (foodOrder.getStatus() != null) {
            queryWrapper.eq("status", foodOrder.getStatus());
        }
        return baseMapper.selectList(queryWrapper);
    }

    @Override
    public List<FoodOrder> getByRestaurantId(Long restaurantId) {
        QueryWrapper<FoodOrder> queryWrapper = new QueryWrapper<>();
        queryWrapper.eq("restaurant_id", restaurantId);
        return baseMapper.selectList(queryWrapper);
    }

    @Override
    public List<FoodOrder> getByCustomerId(Long customerId) {
        QueryWrapper<FoodOrder> queryWrapper = new QueryWrapper<>();
        queryWrapper.eq("customer_id", customerId);
        return baseMapper.selectList(queryWrapper);
    }

    @Override
    public List<FoodOrder> getByTableId(Long tableId) {
        QueryWrapper<FoodOrder> queryWrapper = new QueryWrapper<>();
        queryWrapper.eq("table_id", tableId);
        return baseMapper.selectList(queryWrapper);
    }

    @Override
    public FoodOrder getById(Long id) {
        return baseMapper.selectById(id);
    }

    @Override
    public boolean save(FoodOrder foodOrder) {
        return baseMapper.insert(foodOrder) > 0;
    }

    @Override
    public boolean update(FoodOrder foodOrder) {
        return baseMapper.updateById(foodOrder) > 0;
    }

    @Override
    public boolean delete(Long id) {
        return baseMapper.deleteById(id) > 0;
    }
}
