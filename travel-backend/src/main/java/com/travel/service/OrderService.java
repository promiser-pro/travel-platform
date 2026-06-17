package com.travel.service;

import com.baomidou.mybatisplus.extension.service.IService;
import com.travel.entity.Order;

import java.util.List;

public interface OrderService extends IService<Order> {
    Order createOrder(Long userId, String productType, Long productId, Integer num, String orderDate, String contactName, String contactPhone);
    List<Order> findByUserId(Long userId);
    boolean cancelOrder(Long orderId, Long userId);
    boolean updateOrderStatus(Long orderId, String status);
    Order getByOrderNo(String orderNo);
    boolean payOrder(String orderNo, String payMethod, String transactionId);
    boolean payOrderById(Long orderId, String payMethod);
    boolean completeOrder(Long orderId);
}