package com.travel.service;

import com.baomidou.mybatisplus.extension.service.IService;
import com.travel.entity.OrderItem;

import java.util.List;

public interface OrderItemService extends IService<OrderItem> {
    List<OrderItem> findByCondition(OrderItem orderItem);
    List<OrderItem> getByOrderId(Long orderId);
    OrderItem getById(Long id);
    boolean save(OrderItem orderItem);
    boolean update(OrderItem orderItem);
    boolean delete(Long id);
}
