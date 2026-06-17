package com.travel.controller;

import com.travel.entity.Order;
import com.travel.service.OrderService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import java.util.Map;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
class OrderControllerIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private OrderService orderService;

    @BeforeEach
    void setUp() {
        // 清理测试数据
        // 注意：在实际测试中，应该使用测试数据库或事务回滚
    }

    @Test
    void testCreateOrder() throws Exception {
        // 测试创建订单
        String requestBody = "{" +
            "\"scenicSpotId\": 1," +
            "\"num\": 2," +
            "\"orderDate\": \"2026-03-16\"," +
            "\"contactName\": \"张三\"," +
            "\"contactPhone\": \"13800138000\"" +
        "}";

        mockMvc.perform(post("/api/order/create")
                .contentType(MediaType.APPLICATION_JSON)
                .content(requestBody))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.userId").value(1))
                .andExpect(jsonPath("$.scenicSpotId").value(1))
                .andExpect(jsonPath("$.num").value(2))
                .andExpect(jsonPath("$.status").value("待支付"))
                .andExpect(jsonPath("$.contactName").value("张三"))
                .andExpect(jsonPath("$.contactPhone").value("13800138000"));
    }

    @Test
    void testCreateOrderWithInvalidPhone() throws Exception {
        // 测试创建订单时使用无效的电话号码
        String requestBody = "{" +
            "\"scenicSpotId\": 1," +
            "\"num\": 2," +
            "\"orderDate\": \"2026-03-16\"," +
            "\"contactName\": \"张三\"," +
            "\"contactPhone\": \"123456\"" +
        "}";

        mockMvc.perform(post("/api/order/create")
                .contentType(MediaType.APPLICATION_JSON)
                .content(requestBody))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("联系电话格式不正确"));
    }

    @Test
    void testPayOrder() throws Exception {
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
        mockMvc.perform(post("/api/order/pay")
                .param("orderNo", order.getOrderNo())
                .param("payMethod", "微信支付")
                .param("transactionId", "TXN123456"))
                .andExpect(status().isOk())
                .andExpect(content().string("true"));

        // 验证订单状态
        Order paidOrder = orderService.getByOrderNo(order.getOrderNo());
        assert paidOrder.getStatus().equals("已支付");
    }

    @Test
    void testCancelOrder() throws Exception {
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
        mockMvc.perform(post("/api/order/cancel/{id}", order.getId()))
                .andExpect(status().isOk())
                .andExpect(content().string("true"));

        // 验证订单状态
        Order cancelledOrder = orderService.getById(order.getId());
        assert cancelledOrder.getStatus().equals("已取消");
    }

    @Test
    void testUpdateOrderStatus() throws Exception {
        // 先创建一个订单
        Order order = orderService.createOrder(
            1L,  // userId
            1L,  // scenicSpotId
            2,   // num
            "2026-03-16",  // orderDate
            "张三",  // contactName
            "13800138000"  // contactPhone
        );

        // 测试更新订单状态
        String requestBody = "{" +
            "\"orderId\": " + order.getId() + "," +
            "\"status\": \"已完成\"" +
        "}";

        mockMvc.perform(post("/api/order/admin/update-status")
                .contentType(MediaType.APPLICATION_JSON)
                .content(requestBody))
                .andExpect(status().isOk())
                .andExpect(content().string("true"));

        // 验证订单状态
        Order updatedOrder = orderService.getById(order.getId());
        assert updatedOrder.getStatus().equals("已完成");
    }
}
