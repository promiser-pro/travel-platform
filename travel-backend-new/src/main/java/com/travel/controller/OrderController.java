package com.travel.controller;

import com.travel.common.BusinessException;
import com.travel.common.Result;
import com.travel.common.SecurityUtils;
import com.travel.entity.Order;
import com.travel.entity.Product;
import com.travel.service.OrderService;
import com.travel.service.ProductService;
import com.travel.utils.CacheUtils;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.text.SimpleDateFormat;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/order")
public class OrderController {

    private static final Logger logger = LoggerFactory.getLogger(OrderController.class);
    private static final SimpleDateFormat DATE_FORMAT = new SimpleDateFormat("yyyy-MM-dd HH:mm:ss");
    private static final SimpleDateFormat DATE_ONLY_FORMAT = new SimpleDateFormat("yyyy-MM-dd");

    @Autowired
    private OrderService orderService;

    @Autowired
    private ProductService productService;

    @Autowired
    private CacheUtils cacheUtils;

    @GetMapping("/list")
    public Result list(@RequestParam(defaultValue = "1") int page, 
                      @RequestParam(defaultValue = "10") int size, 
                      @RequestParam(required = false) String status) {
        try {
            logger.info("[订单列表] 开始处理请求 - page: {}, size: {}, status: {}", page, size, status);
            
            Long userId = SecurityUtils.getCurrentUserId();
            logger.info("[订单列表] 用户ID: {}", userId);
            
            if (userId == null) {
                logger.warn("[订单列表] 用户未登录");
                return Result.error(401, "请先登录");
            }

            String cacheKey = String.format(CacheUtils.ORDER_LIST_KEY, userId, page);
            if (status != null && !status.isEmpty()) {
                cacheKey += ":" + status;
            }

            Object cachedData = cacheUtils.get(cacheKey);
            if (cachedData != null) {
                logger.info("[订单列表] 从缓存返回数据");
                return Result.success(cachedData);
            }

            List<Order> orders = orderService.getOrdersByUserIdAndStatus(userId, status);
            logger.info("[订单列表] 查询到 {} 条订单, status={}", orders.size(), status);
            
            for (Order o : orders) {
                logger.info("[订单列表] 订单: id={}, orderNo={}, status={}, totalPrice={}", 
                    o.getId(), o.getOrderNo(), o.getStatus(), o.getTotalPrice());
            }
            
            cacheUtils.set(cacheKey, orders);
            
            return Result.success(orders);
        } catch (Exception e) {
            logger.error("[订单列表] 查询失败: {}", e.getMessage(), e);
            return Result.error("获取订单列表失败: " + e.getMessage());
        }
    }

    @GetMapping("/{id}")
    public Result get(@PathVariable Long id) {
        try {
            Long userId = SecurityUtils.getCurrentUserId();
            logger.info("[订单详情] 用户ID: {}, 订单ID: {}", userId, id);
            
            if (userId == null) {
                return Result.error(401, "请先登录");
            }

            String cacheKey = String.format(CacheUtils.ORDER_DETAIL_KEY, userId, id);

            Object cachedData = cacheUtils.get(cacheKey);
            if (cachedData != null) {
                return Result.success(cachedData);
            }

            Order order = orderService.getById(id);
            if (order == null) {
                return Result.error(404, "订单不存在");
            }

            if (!order.getUserId().equals(userId)) {
                logger.warn("[订单详情] 用户 {} 无权访问订单 {}", userId, id);
                return Result.error(404, "订单不存在");
            }

            cacheUtils.set(cacheKey, order);
            
            return Result.success(order);
        } catch (Exception e) {
            logger.error("[订单详情] 查询失败: {}", e.getMessage(), e);
            return Result.error("获取订单详情失败: " + e.getMessage());
        }
    }

    @PostMapping
    public Result create(@RequestBody Order order, 
                        @RequestHeader(value = "X-Request-ID", required = false) String requestId) {
        try {
            Long userId = SecurityUtils.getCurrentUserId();
            logger.info("[创建订单] 用户ID: {}, 请求ID: {}", userId, requestId);
            logger.info("[创建订单] 订单数据: productId={}, productSlug={}, totalPrice={}, num={}", 
                order.getProductId(), order.getProductSlug(), order.getTotalPrice(), order.getNum());
            
            if (userId == null) {
                logger.warn("[创建订单] 用户未登录");
                return Result.error(401, "请先登录");
            }

            if (requestId != null) {
                String cacheKey = "order:request:" + requestId;
                if (cacheUtils.get(cacheKey) != null) {
                    logger.warn("[创建订单] 重复请求: {}", requestId);
                    return Result.error("订单已提交，请不要重复操作");
                }
                cacheUtils.set(cacheKey, "processed", 300);
            }

            order.setUserId(userId);
            String orderNo = orderService.createOrder(order);
            
            cacheUtils.clearUserOrderCache(userId);
            
            Map<String, Object> result = new HashMap<>();
            result.put("orderNo", orderNo);
            result.put("orderId", order.getId());
            
            logger.info("[创建订单] 订单创建成功: orderNo={}, orderId={}", orderNo, order.getId());
            return Result.success(result, "订单创建成功");
        } catch (BusinessException e) {
            logger.error("[创建订单] 业务异常: {}", e.getMessage());
            return Result.error(e.getMessage());
        } catch (Exception e) {
            logger.error("[创建订单] 系统异常: {}", e.getMessage(), e);
            return Result.error("订单创建失败: " + e.getMessage());
        }
    }

    @PutMapping("/{id}")
    public Result update(@PathVariable Long id, @RequestBody Order order) {
        try {
            Long userId = SecurityUtils.getCurrentUserId();
            if (userId == null) {
                return Result.error(401, "请先登录");
            }

            order.setId(id);
            boolean success = orderService.update(order);
            
            if (success) {
                cacheUtils.clearUserOrderCache(userId);
                return Result.success("订单更新成功");
            } else {
                return Result.error("订单更新失败");
            }
        } catch (Exception e) {
            logger.error("[更新订单] 失败: {}", e.getMessage(), e);
            return Result.error("订单更新失败: " + e.getMessage());
        }
    }

    @PostMapping("/{id}/cancel")
    public Result cancel(@PathVariable Long id) {
        try {
            Long userId = SecurityUtils.getCurrentUserId();
            logger.info("[取消订单] 用户ID: {}, 订单ID: {}", userId, id);
            
            if (userId == null) {
                return Result.error(401, "请先登录");
            }

            Order order = orderService.getById(id);
            if (order == null) {
                return Result.error(404, "订单不存在");
            }
            if (!order.getUserId().equals(userId)) {
                return Result.error(404, "订单不存在");
            }

            boolean success = orderService.cancel(id);
            
            if (success) {
                cacheUtils.clearUserOrderCache(userId);
                return Result.success("订单取消成功");
            } else {
                return Result.error("订单取消失败");
            }
        } catch (Exception e) {
            logger.error("[取消订单] 失败: {}", e.getMessage(), e);
            return Result.error("订单取消失败: " + e.getMessage());
        }
    }

    @PostMapping("/{id}/pay")
    public Result pay(@PathVariable Long id, @RequestBody(required = false) Order order) {
        try {
            Long userId = SecurityUtils.getCurrentUserId();
            logger.info("[支付订单] 用户ID: {}, 订单ID: {}", userId, id);
            
            if (userId == null) {
                return Result.error(401, "请先登录");
            }

            Order orderEntity = orderService.getById(id);
            if (orderEntity == null) {
                return Result.error(404, "订单不存在");
            }
            if (!orderEntity.getUserId().equals(userId)) {
                return Result.error(404, "订单不存在");
            }

            String payMethod = order != null ? order.getPayMethod() : "模拟支付";
            String transactionId = order != null ? order.getTransactionId() : "TXN" + System.currentTimeMillis();
            
            boolean success = orderService.pay(id, payMethod, transactionId);
            
            if (success) {
                cacheUtils.clearUserOrderCache(userId);
                
                // 重新查询更新后的订单
                Order paidOrder = orderService.getById(id);
                
                // 生成凭证信息
                String voucherCode = "VCH" + Long.toString(System.currentTimeMillis(), 36).toUpperCase();
                String redeemCode = "RDM" + Integer.toString((int)(Math.random() * 100000000), 36).toUpperCase();
                String qrCodeUrl = "/api/order/" + id + "/qrcode";
                
                // 查询产品信息
                String productName = "旅游产品";
                String productImage = "";
                String address = "";
                String merchantPhone = "400-888-8888";
                
                if (paidOrder.getProductSlug() != null) {
                    try {
                        Map<String, Object> productInfo = productService.getProductBySlug(paidOrder.getProductSlug());
                        if (productInfo != null && productInfo.get("product") != null) {
                            Product product = (Product) productInfo.get("product");
                            productName = product.getName() != null ? product.getName() : productName;
                            productImage = product.getCoverImage() != null ? product.getCoverImage() : productImage;
                            address = product.getCity() != null ? product.getCity() : "";
                        }
                    } catch (Exception e) {
                        logger.warn("[支付订单] 获取产品信息失败: {}", e.getMessage());
                    }
                }
                
                // 计算退改截止时间（出行前1天）
                String refundDeadline = null;
                if (paidOrder.getCheckInDate() != null) {
                    refundDeadline = DATE_ONLY_FORMAT.format(paidOrder.getCheckInDate()) + " 23:59:59";
                }
                
                // 手机号脱敏
                String maskedPhone = maskPhone(paidOrder.getContactPhone());
                
                // 获取状态码
                int statusCode = getStatusCode(paidOrder.getStatus());
                
                // 组装完整的支付成功返回数据
                Map<String, Object> result = new HashMap<>();
                result.put("orderId", paidOrder.getId());
                result.put("orderNo", paidOrder.getOrderNo());
                result.put("status", paidOrder.getStatus());
                result.put("statusCode", statusCode);
                result.put("totalAmount", paidOrder.getTotalPrice());
                result.put("payTime", paidOrder.getPayTime() != null ? DATE_FORMAT.format(paidOrder.getPayTime()) : null);
                result.put("payMethod", paidOrder.getPayMethod());
                result.put("transactionId", paidOrder.getTransactionId());
                
                // 产品信息
                result.put("productName", productName);
                result.put("productImage", productImage);
                result.put("num", paidOrder.getNum());
                result.put("travelDate", paidOrder.getCheckInDate() != null ? DATE_ONLY_FORMAT.format(paidOrder.getCheckInDate()) : null);
                
                // 联系人信息
                result.put("contactName", paidOrder.getContactName());
                result.put("contactPhone", maskedPhone);
                
                // 凭证信息
                result.put("voucherCode", voucherCode);
                result.put("redeemCode", redeemCode);
                result.put("qrCodeUrl", qrCodeUrl);
                result.put("verificationCode", voucherCode);
                
                // 服务信息
                result.put("address", address);
                result.put("merchantPhone", merchantPhone);
                result.put("refundDeadline", refundDeadline);
                
                // 温馨提示
                String tips = "出行中".equals(paidOrder.getStatus()) 
                    ? "您已到达出行日期，请携带有效身份证件，凭凭证码入园/入住。祝您旅途愉快！"
                    : "请携带有效身份证件，凭凭证码入园/入住。如有问题请联系客服。";
                result.put("tips", tips);
                
                logger.info("[支付订单] 支付成功, orderId={}, orderNo={}, status={}", paidOrder.getId(), paidOrder.getOrderNo(), paidOrder.getStatus());
                return Result.success(result);
            } else {
                return Result.error("订单支付失败");
            }
        } catch (Exception e) {
            logger.error("[支付订单] 失败: {}", e.getMessage(), e);
            return Result.error("订单支付失败: " + e.getMessage());
        }
    }
    
    private String maskPhone(String phone) {
        if (phone == null || phone.length() < 7) {
            return phone;
        }
        return phone.substring(0, 3) + "****" + phone.substring(phone.length() - 4);
    }
    
    private int getStatusCode(String status) {
        if (status == null) return -1;
        switch (status) {
            case "待支付": return 0;
            case "已支付": return 1;
            case "出行中": return 2;
            case "已完成": return 3;
            case "已取消": return 4;
            case "已退款": return 5;
            default: return -1;
        }
    }
}
