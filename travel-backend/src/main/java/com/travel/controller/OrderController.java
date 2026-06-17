package com.travel.controller;

import com.travel.entity.ApiResponse;
import com.travel.entity.Order;
import com.travel.service.OrderService;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/order")
public class OrderController {

    @Autowired
    private OrderService orderService;

    @PostMapping("/create")
    public ApiResponse<Order> create(@RequestBody Map<String, Object> params, HttpServletRequest request) {
        Long userId = (Long) request.getAttribute("userId");
        
        String productType = params.get("productType") != null 
            ? params.get("productType").toString() 
            : "attraction";
        
        Long productId = null;
        if (params.get("productId") != null) {
            productId = Long.valueOf(params.get("productId").toString());
        } else if (params.get("scenicSpotId") != null) {
            productId = Long.valueOf(params.get("scenicSpotId").toString());
        }
        
        Integer num = params.get("num") != null ? Integer.valueOf(params.get("num").toString()) : 1;
        
        String orderDate = params.get("orderDate") != null 
            ? params.get("orderDate").toString() 
            : java.time.LocalDate.now().toString();
        
        String contactName = params.get("contactName") != null ? params.get("contactName").toString() : "";
        String contactPhone = params.get("contactPhone") != null ? params.get("contactPhone").toString() : "";
        
        Order order = orderService.createOrder(userId, productType, productId, num, orderDate, contactName, contactPhone);
        return ApiResponse.success(order);
    }

    @GetMapping("/list")
    public ApiResponse<List<Order>> list(HttpServletRequest request) {
        Long userId = (Long) request.getAttribute("userId");
        List<Order> orders = orderService.findByUserId(userId);
        return ApiResponse.success(orders);
    }

    @GetMapping("/{id}")
    public ApiResponse<Order> detail(@PathVariable Long id, HttpServletRequest request) {
        Long userId = (Long) request.getAttribute("userId");
        Order order = orderService.getById(id);
        if (order == null || !order.getUserId().equals(userId)) {
            return ApiResponse.error("订单不存在");
        }
        return ApiResponse.success(order);
    }

    @PostMapping("/cancel/{id}")
    public ApiResponse<Boolean> cancel(@PathVariable Long id, HttpServletRequest request) {
        Long userId = (Long) request.getAttribute("userId");
        boolean result = orderService.cancelOrder(id, userId);
        return ApiResponse.success(result);
    }

    @PutMapping("/admin/update-status")
    public boolean updateStatus(@RequestBody Map<String, Object> params) {
        Long orderId = Long.valueOf(params.get("orderId").toString());
        String status = params.get("status").toString();
        return orderService.updateOrderStatus(orderId, status);
    }

    @GetMapping("/admin/list")
    public List<Order> adminList() {
        return orderService.list();
    }

    @GetMapping("/getByOrderNo")
    public Order getByOrderNo(@RequestParam String orderNo) {
        return orderService.getByOrderNo(orderNo);
    }

    @PostMapping("/pay")
    public ApiResponse<Boolean> pay(@RequestParam String orderNo, @RequestParam String payMethod, @RequestParam String transactionId) {
        boolean result = orderService.payOrder(orderNo, payMethod, transactionId);
        return ApiResponse.success(result);
    }
    
    @PostMapping("/pay/{id}")
    public ApiResponse<Boolean> payById(@PathVariable Long id, @RequestParam(defaultValue = "alipay") String payMethod) {
        boolean result = orderService.payOrderById(id, payMethod);
        return ApiResponse.success(result);
    }

    @PostMapping("/updateStatus")
    public boolean updateStatusByOrderNo(@RequestParam String orderNo, @RequestParam String status) {
        Order order = orderService.getByOrderNo(orderNo);
        if (order == null) {
            return false;
        }
        return orderService.updateOrderStatus(order.getId(), status);
    }
}