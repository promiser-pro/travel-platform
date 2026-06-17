package com.travel.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.QueryWrapper;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.travel.entity.OrderItem;
import com.travel.mapper.OrderItemMapper;
import com.travel.service.OrderItemService;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class OrderItemServiceImpl extends ServiceImpl<OrderItemMapper, OrderItem> implements OrderItemService {
    @Override
    public List<OrderItem> findByCondition(OrderItem orderItem) {
        QueryWrapper<OrderItem> queryWrapper = new QueryWrapper<>();
        if (orderItem.getOrderId() != null) {
            queryWrapper.eq("order_id", orderItem.getOrderId());
        }
        if (orderItem.getDishId() != null) {
            queryWrapper.eq("dish_id", orderItem.getDishId());
        }
        if (orderItem.getMenuId() != null) {
            queryWrapper.eq("menu_id", orderItem.getMenuId());
        }
        return baseMapper.selectList(queryWrapper);
    }

    @Override
    public List<OrderItem> getByOrderId(Long orderId) {
        QueryWrapper<OrderItem> queryWrapper = new QueryWrapper<>();
        queryWrapper.eq("order_id", orderId);
        return baseMapper.selectList(queryWrapper);
    }

    @Override
    public OrderItem getById(Long id) {
        return baseMapper.selectById(id);
    }

    @Override
    public boolean save(OrderItem orderItem) {
        return baseMapper.insert(orderItem) > 0;
    }

    @Override
    public boolean update(OrderItem orderItem) {
        return baseMapper.updateById(orderItem) > 0;
    }

    @Override
    public boolean delete(Long id) {
        return baseMapper.deleteById(id) > 0;
    }
}
