package com.travel.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.QueryWrapper;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.travel.entity.Order;
import com.travel.entity.Product;
import com.travel.entity.User;
import com.travel.mapper.OrderMapper;
import com.travel.mapper.ProductMapper;
import com.travel.mapper.UserMapper;
import com.travel.service.OrderService;
import com.travel.vo.OrderVO;
import com.travel.utils.CacheUtils;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Date;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Service
public class OrderServiceImpl extends ServiceImpl<OrderMapper, Order> implements OrderService {

    private static final Logger logger = LoggerFactory.getLogger(OrderServiceImpl.class);
    private static final int ORDER_TIMEOUT_MINUTES = 30;

    @Autowired
    private UserMapper userMapper;

    @Autowired
    private ProductMapper productMapper;
    
    @Autowired
    private CacheUtils cacheUtils;

    @Override
    @Transactional
    public String createOrder(Order order) {
        Product product = null;
        
        if (order.getProductSlug() != null && !order.getProductSlug().isEmpty()) {
            product = productMapper.getProductBySlug(order.getProductSlug());
        }
        
        if (product == null && order.getProductId() != null) {
            product = productMapper.getProductById(order.getProductId());
        }
        
        if (product == null) {
            Long productId = null;
            if (order.getProductId() != null) {
                productId = order.getProductId();
            } else if (order.getScenicSpotId() != null) {
                productId = order.getScenicSpotId();
            } else if (order.getHotelId() != null) {
                productId = order.getHotelId();
            } else if (order.getRouteId() != null) {
                productId = order.getRouteId();
            }
            
            if (productId != null) {
                product = productMapper.getProductById(productId);
            }
        }
        
        if (product == null) {
            throw new RuntimeException("产品不存在");
        }
        
        Long productId = product.getId();
        if (product.getStatus() != 1) {
            throw new RuntimeException("产品已下架");
        }
        if (product.getStock() != null && product.getStock() < order.getNum()) {
            throw new RuntimeException("库存不足，当前库存：" + product.getStock());
        }

        if (product.getStock() != null) {
            int affected = productMapper.deductStock(productId, order.getNum(), product.getVersion());
            if (affected == 0) {
                throw new RuntimeException("库存扣减失败，可能库存不足或并发操作");
            }
        }

        Map<String, Object> snapshot = new HashMap<>();
        snapshot.put("productId", product.getId());
        snapshot.put("productName", product.getName());
        snapshot.put("productImage", product.getCoverImage());
        snapshot.put("productPrice", product.getPriceStart());
        snapshot.put("productType", product.getType());
        snapshot.put("productLocation", product.getCity());
        
        try {
            ObjectMapper mapper = new ObjectMapper();
            order.setProductSnapshot(mapper.writeValueAsString(snapshot));
        } catch (Exception e) {
            logger.error("创建产品快照失败: {}", e.getMessage());
        }

        String orderNo = "ORD" + System.currentTimeMillis() + UUID.randomUUID().toString().substring(0, 8).toUpperCase();
        order.setOrderNo(orderNo);
        order.setProductId(productId);
        order.setStatus("待支付");
        order.setCreatedAt(new Date());
        order.setUpdatedAt(new Date());
        Date expireTime = new Date(System.currentTimeMillis() + ORDER_TIMEOUT_MINUTES * 60 * 1000);
        order.setExpireAt(expireTime);
        
        boolean saved = save(order);
        if (!saved) {
            throw new RuntimeException("创建订单失败");
        }
        
        logger.info("订单创建成功: orderNo={}, expireAt={}", orderNo, expireTime);
        return orderNo;
    }

    @Override
    public Order getOrderByOrderNo(String orderNo) {
        return getOne(new QueryWrapper<Order>().eq("order_no", orderNo));
    }

    @Override
    public List<Order> getOrdersByUserId(Long userId) {
        return list(new QueryWrapper<Order>().eq("user_id", userId).orderByDesc("created_at"));
    }

    @Override
    public List<Order> getOrdersByUserIdAndStatus(Long userId, String status) {
        if (status == null || status.isEmpty() || "all".equalsIgnoreCase(status)) {
            return getOrdersByUserId(userId);
        }
        
        List<String> dbStatuses = new java.util.ArrayList<>();
        switch (status.toLowerCase()) {
            case "pending":
                dbStatuses.add("待支付");
                break;
            case "active":
            case "ongoing":
                dbStatuses.add("已支付");
                dbStatuses.add("出行中");
                break;
            case "paid":
                dbStatuses.add("已支付");
                break;
            case "completed":
                dbStatuses.add("已完成");
                break;
            case "cancelled":
            case "refund":
                dbStatuses.add("已取消");
                dbStatuses.add("已退款");
                break;
            default:
                dbStatuses.add(status);
                break;
        }
        
        if (dbStatuses.size() == 1) {
            return list(new QueryWrapper<Order>()
                .eq("user_id", userId)
                .eq("status", dbStatuses.get(0))
                .orderByDesc("created_at"));
        } else {
            return list(new QueryWrapper<Order>()
                .eq("user_id", userId)
                .in("status", dbStatuses)
                .orderByDesc("created_at"));
        }
    }

    @Override
    public boolean updateOrderStatus(String orderNo, String status) {
        Order order = getOrderByOrderNo(orderNo);
        if (order != null) {
            order.setStatus(status);
            order.setUpdatedAt(new Date());
            boolean updated = updateById(order);
            if (!updated) {
                throw new RuntimeException("更新订单状态失败");
            }
            return true;
        }
        return false;
    }

    @Override
    public boolean payOrder(String orderNo, String payMethod, String transactionId) {
        Order order = getOrderByOrderNo(orderNo);
        if (order != null) {
            order.setStatus("已支付");
            order.setPayMethod(payMethod);
            order.setTransactionId(transactionId);
            order.setPayTime(new Date());
            order.setUpdatedAt(new Date());
            boolean updated = updateById(order);
            if (!updated) {
                throw new RuntimeException("支付订单失败");
            }
            return true;
        }
        return false;
    }

    @Override
    public List<Order> getOrdersByCondition(OrderVO orderVO, int page, int pageSize) {
        QueryWrapper<Order> wrapper = new QueryWrapper<>();
        if (orderVO.getOrderNo() != null && !orderVO.getOrderNo().isEmpty()) {
            wrapper.like("order_no", orderVO.getOrderNo());
        }
        if (orderVO.getUserId() != null) {
            wrapper.eq("user_id", orderVO.getUserId());
        }
        if (orderVO.getStatus() != null && !orderVO.getStatus().isEmpty()) {
            wrapper.eq("status", orderVO.getStatus());
        }
        if (orderVO.getStartDate() != null) {
            wrapper.ge("created_at", orderVO.getStartDate());
        }
        if (orderVO.getEndDate() != null) {
            wrapper.le("created_at", orderVO.getEndDate());
        }
        wrapper.orderByDesc("created_at");
        return list(wrapper.last("LIMIT " + (page - 1) * pageSize + "," + pageSize));
    }

    @Override
    public long countOrdersByCondition(OrderVO orderVO) {
        QueryWrapper<Order> wrapper = new QueryWrapper<>();
        if (orderVO.getOrderNo() != null && !orderVO.getOrderNo().isEmpty()) {
            wrapper.like("order_no", orderVO.getOrderNo());
        }
        if (orderVO.getUserId() != null) {
            wrapper.eq("user_id", orderVO.getUserId());
        }
        if (orderVO.getStatus() != null && !orderVO.getStatus().isEmpty()) {
            wrapper.eq("status", orderVO.getStatus());
        }
        if (orderVO.getStartDate() != null) {
            wrapper.ge("created_at", orderVO.getStartDate());
        }
        if (orderVO.getEndDate() != null) {
            wrapper.le("created_at", orderVO.getEndDate());
        }
        return count(wrapper);
    }

    @Override
    public List<Order> list(int page, int size, String status) {
        QueryWrapper<Order> wrapper = new QueryWrapper<>();
        if (status != null && !status.isEmpty()) {
            wrapper.eq("status", status);
        }
        wrapper.orderByDesc("created_at");
        return list(wrapper.last("LIMIT " + (page - 1) * size + "," + size));
    }

    @Override
    public Order getById(Long id) {
        return super.getById(id);
    }

    @Override
    public boolean create(Order order) {
        createOrder(order);
        return true;
    }

    @Override
    public boolean update(Order order) {
        order.setUpdatedAt(new Date());
        return updateById(order);
    }

    @Override
    @Transactional
    public boolean cancel(Long id) {
        Order order = getById(id);
        if (order == null) {
            logger.warn("取消订单失败: 订单不存在, id={}", id);
            return false;
        }
        
        if (!"待支付".equals(order.getStatus()) && !"已支付".equals(order.getStatus())) {
            logger.warn("取消订单失败: 订单状态不允许取消, id={}, status={}", id, order.getStatus());
            return false;
        }
        
        Long productId = order.getProductId();
        if (productId == null) {
            productId = order.getScenicSpotId();
        }
        if (productId == null) {
            productId = order.getHotelId();
        }
        if (productId == null) {
            productId = order.getRouteId();
        }
        
        if (productId != null && order.getNum() != null && order.getNum() > 0) {
            Product product = productMapper.getProductById(productId);
            if (product != null) {
                int affected = productMapper.restoreStock(productId, order.getNum());
                if (affected > 0) {
                    logger.info("库存恢复成功: productId={}, num={}", productId, order.getNum());
                } else {
                    logger.warn("库存恢复失败: productId={}, num={}", productId, order.getNum());
                }
            }
        }
        
        order.setStatus("已取消");
        order.setUpdatedAt(new Date());
        boolean result = updateById(order);
        
        if (result) {
            if (order.getUserId() != null) {
                cacheUtils.clearUserOrderCache(order.getUserId());
            }
            logger.info("订单取消成功: id={}, userId={}", id, order.getUserId());
        }
        return result;
    }

    @Override
    @Transactional
    public boolean pay(Long id, String payMethod, String transactionId) {
        Order order = getById(id);
        if (order == null) {
            logger.warn("支付订单失败: 订单不存在, id={}", id);
            return false;
        }
        
        if (!"待支付".equals(order.getStatus())) {
            logger.warn("支付订单失败: 订单状态不允许支付, id={}, status={}", id, order.getStatus());
            return false;
        }
        
        if (order.getExpireAt() != null && new Date().after(order.getExpireAt())) {
            logger.warn("支付订单失败: 订单已超时, id={}, expireAt={}", id, order.getExpireAt());
            cancel(id);
            return false;
        }
        
        // 根据出行日期判断状态
        String newStatus = determineStatusAfterPayment(order.getCheckInDate());
        order.setStatus(newStatus);
        order.setPayMethod(payMethod != null ? payMethod : "模拟支付");
        order.setTransactionId(transactionId != null ? transactionId : "TXN" + System.currentTimeMillis());
        order.setPayTime(new Date());
        order.setUpdatedAt(new Date());
        
        boolean result = updateById(order);
        if (result) {
            if (order.getUserId() != null) {
                cacheUtils.clearUserOrderCache(order.getUserId());
            }
            logger.info("订单支付成功: id={}, payMethod={}, status={}, userId={}", id, payMethod, newStatus, order.getUserId());
        }
        return result;
    }
    
    private String determineStatusAfterPayment(Date travelDate) {
        if (travelDate == null) {
            return "已支付";
        }
        
        Date today = new Date();
        java.util.Calendar calToday = java.util.Calendar.getInstance();
        calToday.setTime(today);
        calToday.set(java.util.Calendar.HOUR_OF_DAY, 0);
        calToday.set(java.util.Calendar.MINUTE, 0);
        calToday.set(java.util.Calendar.SECOND, 0);
        calToday.set(java.util.Calendar.MILLISECOND, 0);
        
        java.util.Calendar calTravel = java.util.Calendar.getInstance();
        calTravel.setTime(travelDate);
        calTravel.set(java.util.Calendar.HOUR_OF_DAY, 0);
        calTravel.set(java.util.Calendar.MINUTE, 0);
        calTravel.set(java.util.Calendar.SECOND, 0);
        calTravel.set(java.util.Calendar.MILLISECOND, 0);
        
        // 如果出行日期是今天或之前，设为"出行中"
        if (calTravel.getTimeInMillis() <= calToday.getTimeInMillis()) {
            return "出行中";
        }
        // 否则设为"已支付"
        return "已支付";
    }

    @Override
    public List<Order> getUpdatedOrdersByUserId(Long userId, Long lastSync) {
        QueryWrapper<Order> wrapper = new QueryWrapper<>();
        wrapper.eq("user_id", userId);
        wrapper.gt("updated_at", new Date(lastSync));
        wrapper.orderByDesc("updated_at");
        return list(wrapper);
    }

    @Override
    @Transactional
    public int cancelTimeoutOrders() {
        QueryWrapper<Order> wrapper = new QueryWrapper<>();
        wrapper.eq("status", "待支付");
        wrapper.lt("expire_at", new Date());
        wrapper.isNotNull("expire_at");
        
        List<Order> timeoutOrders = list(wrapper);
        int count = 0;
        
        for (Order order : timeoutOrders) {
            try {
                boolean cancelled = cancel(order.getId());
                if (cancelled) {
                    count++;
                    logger.info("超时订单自动取消: id={}, orderNo={}", order.getId(), order.getOrderNo());
                }
            } catch (Exception e) {
                logger.error("取消超时订单失败: id={}, error={}", order.getId(), e.getMessage());
            }
        }
        
        if (count > 0) {
            logger.info("本次共取消 {} 个超时订单", count);
        }
        return count;
    }
    
    @Override
    @Transactional
    public int updatePaidToTraveling() {
        QueryWrapper<Order> wrapper = new QueryWrapper<>();
        wrapper.eq("status", "已支付");
        wrapper.isNotNull("check_in_date");
        
        java.util.Calendar today = java.util.Calendar.getInstance();
        today.set(java.util.Calendar.HOUR_OF_DAY, 0);
        today.set(java.util.Calendar.MINUTE, 0);
        today.set(java.util.Calendar.SECOND, 0);
        today.set(java.util.Calendar.MILLISECOND, 0);
        
        java.util.Calendar tomorrow = (java.util.Calendar) today.clone();
        tomorrow.add(java.util.Calendar.DAY_OF_MONTH, 1);
        
        wrapper.lt("check_in_date", tomorrow.getTime());
        wrapper.ge("check_in_date", today.getTime());
        
        List<Order> orders = list(wrapper);
        int count = 0;
        
        for (Order order : orders) {
            try {
                order.setStatus("出行中");
                order.setUpdatedAt(new Date());
                boolean updated = updateById(order);
                if (updated) {
                    count++;
                    if (order.getUserId() != null) {
                        cacheUtils.clearUserOrderCache(order.getUserId());
                    }
                    logger.info("订单状态更新为出行中: id={}, orderNo={}", order.getId(), order.getOrderNo());
                }
            } catch (Exception e) {
                logger.error("更新订单状态失败: id={}, error={}", order.getId(), e.getMessage());
            }
        }
        
        return count;
    }
    
    @Override
    @Transactional
    public int updateTravelingToCompleted() {
        QueryWrapper<Order> wrapper = new QueryWrapper<>();
        wrapper.eq("status", "出行中");
        wrapper.isNotNull("check_in_date");
        
        java.util.Calendar today = java.util.Calendar.getInstance();
        today.set(java.util.Calendar.HOUR_OF_DAY, 0);
        today.set(java.util.Calendar.MINUTE, 0);
        today.set(java.util.Calendar.SECOND, 0);
        today.set(java.util.Calendar.MILLISECOND, 0);
        
        wrapper.lt("check_in_date", today.getTime());
        
        List<Order> orders = list(wrapper);
        int count = 0;
        
        for (Order order : orders) {
            try {
                order.setStatus("已完成");
                order.setUpdatedAt(new Date());
                boolean updated = updateById(order);
                if (updated) {
                    count++;
                    if (order.getUserId() != null) {
                        cacheUtils.clearUserOrderCache(order.getUserId());
                    }
                    logger.info("订单状态更新为已完成: id={}, orderNo={}", order.getId(), order.getOrderNo());
                }
            } catch (Exception e) {
                logger.error("更新订单状态失败: id={}, error={}", order.getId(), e.getMessage());
            }
        }
        
        return count;
    }
}
