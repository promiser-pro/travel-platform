package com.travel.service;

import com.baomidou.mybatisplus.extension.service.IService;
import com.travel.entity.Order;
import com.travel.vo.OrderVO;

import java.util.List;

public interface OrderService extends IService<Order> {
    String createOrder(Order order);
    Order getOrderByOrderNo(String orderNo);
    List<Order> getOrdersByUserId(Long userId);
    List<Order> getOrdersByUserIdAndStatus(Long userId, String status);
    boolean updateOrderStatus(String orderNo, String status);
    boolean payOrder(String orderNo, String payMethod, String transactionId);
    List<Order> getOrdersByCondition(OrderVO orderVO, int page, int pageSize);
    long countOrdersByCondition(OrderVO orderVO);
    
    List<Order> list(int page, int size, String status);
    Order getById(Long id);
    boolean create(Order order);
    boolean update(Order order);
    boolean cancel(Long id);
    boolean pay(Long id, String payMethod, String transactionId);
    List<Order> getUpdatedOrdersByUserId(Long userId, Long lastSync);
    int cancelTimeoutOrders();
    
    int updatePaidToTraveling();
    int updateTravelingToCompleted();
}
