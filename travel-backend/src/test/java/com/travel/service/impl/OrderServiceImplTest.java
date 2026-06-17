package com.travel.service.impl;

import com.travel.entity.Order;
import com.travel.entity.ScenicSpot;
import com.travel.service.ScenicSpotService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.MockitoAnnotations;

import java.math.BigDecimal;
import java.util.Date;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class OrderServiceImplTest {

    @Mock
    private ScenicSpotService scenicSpotService;

    @InjectMocks
    private OrderServiceImpl orderService;

    private ScenicSpot scenicSpot;

    @BeforeEach
    void setUp() {
        MockitoAnnotations.openMocks(this);
        
        // 初始化测试数据
        scenicSpot = new ScenicSpot();
        scenicSpot.setId(1L);
        scenicSpot.setName("故宫博物院");
        scenicSpot.setPrice(new BigDecimal(60.00));
        scenicSpot.setStock(1000);
    }

    @Test
    void testCreateOrder() {
        // 模拟景点服务的行为
        when(scenicSpotService.getById(1L)).thenReturn(scenicSpot);
        when(scenicSpotService.updateById(any(ScenicSpot.class))).thenReturn(true);

        // 测试创建订单
        Order order = orderService.createOrder(
            1L,  // userId
            1L,  // scenicSpotId
            2,   // num
            "2026-03-16",  // orderDate
            "张三",  // contactName
            "13800138000"  // contactPhone
        );

        // 验证结果
        assertNotNull(order);
        assertEquals(1L, order.getUserId());
        assertEquals(1L, order.getScenicSpotId());
        assertEquals(2, order.getNum());
        assertEquals(new BigDecimal(120.00), order.getTotalPrice());
        assertEquals("待支付", order.getStatus());
        assertEquals("张三", order.getContactName());
        assertEquals("13800138000", order.getContactPhone());

        // 验证库存是否被正确扣减
        assertEquals(998, scenicSpot.getStock());
        verify(scenicSpotService, times(1)).updateById(scenicSpot);
    }

    @Test
    void testCreateOrderWithInsufficientStock() {
        // 设置库存不足
        scenicSpot.setStock(1);
        when(scenicSpotService.getById(1L)).thenReturn(scenicSpot);

        // 测试库存不足的情况
        Exception exception = assertThrows(Exception.class, () -> {
            orderService.createOrder(
                1L,  // userId
                1L,  // scenicSpotId
                2,   // num (库存不足)
                "2026-03-16",  // orderDate
                "张三",  // contactName
                "13800138000"  // contactPhone
            );
        });

        // 验证异常信息
        assertTrue(exception.getMessage().contains("库存不足"));
    }

    @Test
    void testCreateOrderWithInvalidPhone() {
        // 模拟景点服务的行为
        when(scenicSpotService.getById(1L)).thenReturn(scenicSpot);

        // 测试无效的电话号码
        Exception exception = assertThrows(Exception.class, () -> {
            orderService.createOrder(
                1L,  // userId
                1L,  // scenicSpotId
                2,   // num
                "2026-03-16",  // orderDate
                "张三",  // contactName
                "123456"  // 无效的电话号码
            );
        });

        // 验证异常信息
        assertTrue(exception.getMessage().contains("联系电话格式不正确"));
    }

    @Test
    void testCancelOrder() {
        // 模拟景点服务的行为
        when(scenicSpotService.getById(1L)).thenReturn(scenicSpot);
        when(scenicSpotService.updateById(any(ScenicSpot.class))).thenReturn(true);

        // 先创建一个订单
        Order order = orderService.createOrder(
            1L,  // userId
            1L,  // scenicSpotId
            2,   // num
            "2026-03-16",  // orderDate
            "张三",  // contactName
            "13800138000"  // contactPhone
        );

        // 测试取消订单
        boolean result = orderService.cancelOrder(order.getId(), 1L);

        // 验证结果
        assertTrue(result);
        assertEquals(1000, scenicSpot.getStock()); // 库存应该恢复
        verify(scenicSpotService, times(2)).updateById(scenicSpot); // 第一次是创建订单时扣减，第二次是取消订单时恢复
    }

    @Test
    void testPayOrder() {
        // 模拟景点服务的行为
        when(scenicSpotService.getById(1L)).thenReturn(scenicSpot);
        when(scenicSpotService.updateById(any(ScenicSpot.class))).thenReturn(true);

        // 先创建一个订单
        Order order = orderService.createOrder(
            1L,  // userId
            1L,  // scenicSpotId
            2,   // num
            "2026-03-16",  // orderDate
            "张三",  // contactName
            "13800138000"  // contactPhone
        );

        // 测试支付订单
        boolean result = orderService.payOrder(order.getOrderNo(), "微信支付", "TXN123456");

        // 验证结果
        assertTrue(result);
        Order paidOrder = orderService.getByOrderNo(order.getOrderNo());
        assertEquals("已支付", paidOrder.getStatus());
        assertEquals("微信支付", paidOrder.getPayMethod());
        assertEquals("TXN123456", paidOrder.getTransactionId());
        assertNotNull(paidOrder.getPayTime());
    }

    @Test
    void testCompleteOrder() {
        // 模拟景点服务的行为
        when(scenicSpotService.getById(1L)).thenReturn(scenicSpot);
        when(scenicSpotService.updateById(any(ScenicSpot.class))).thenReturn(true);

        // 先创建一个订单
        Order order = orderService.createOrder(
            1L,  // userId
            1L,  // scenicSpotId
            2,   // num
            "2026-03-16",  // orderDate
            "张三",  // contactName
            "13800138000"  // contactPhone
        );

        // 先支付订单
        orderService.payOrder(order.getOrderNo(), "微信支付", "TXN123456");

        // 测试完成订单
        boolean result = orderService.completeOrder(order.getId());

        // 验证结果
        assertTrue(result);
        Order completedOrder = orderService.getById(order.getId());
        assertEquals("已完成", completedOrder.getStatus());
    }
}
