package com.travel.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.travel.config.GlobalExceptionHandler;
import com.travel.entity.Food;
import com.travel.entity.Hotel;
import com.travel.entity.Order;
import com.travel.entity.ScenicSpot;
import com.travel.mapper.OrderMapper;
import com.travel.service.FoodService;
import com.travel.service.HotelService;
import com.travel.service.OrderService;
import com.travel.service.ScenicSpotService;
import com.travel.utils.LogUtils;
import com.travel.utils.ValidationUtils;
import org.slf4j.Logger;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.List;
import java.util.UUID;
import java.util.LinkedHashMap;
import java.util.Map;
import com.fasterxml.jackson.databind.ObjectMapper;

@Service
public class OrderServiceImpl extends ServiceImpl<OrderMapper, Order> implements OrderService {

    private static final Logger logger = LogUtils.getLogger(OrderServiceImpl.class);

    @Autowired
    private ScenicSpotService scenicSpotService;

    @Autowired
    private HotelService hotelService;

    @Autowired
    private FoodService foodService;

    @Override
    @Transactional(rollbackFor = Exception.class)
    public Order createOrder(Long userId, String productType, Long productId, Integer num, String orderDate, String contactName, String contactPhone) {
        LogUtils.info(logger, "开始创建订单，用户ID: {}, 产品类型: {}, 产品ID: {}, 数量: {}", userId, productType, productId, num);
        
        if (userId == null) {
            LogUtils.error(logger, "创建订单失败：用户ID不能为空");
            throw new GlobalExceptionHandler.ValidationException("用户ID不能为空");
        }
        if (productId == null) {
            LogUtils.error(logger, "创建订单失败：产品ID不能为空");
            throw new GlobalExceptionHandler.ValidationException("产品ID不能为空");
        }
        if (num == null || num <= 0) {
            LogUtils.error(logger, "创建订单失败：数量必须大于0");
            throw new GlobalExceptionHandler.ValidationException("数量必须大于0");
        }
        if (orderDate == null || orderDate.isEmpty()) {
            LogUtils.error(logger, "创建订单失败：订单日期不能为空");
            throw new GlobalExceptionHandler.ValidationException("订单日期不能为空");
        }
        if (contactName == null || contactName.isEmpty()) {
            LogUtils.error(logger, "创建订单失败：联系人不能为空");
            throw new GlobalExceptionHandler.ValidationException("联系人不能为空");
        }
        if (contactPhone == null || contactPhone.isEmpty()) {
            LogUtils.error(logger, "创建订单失败：联系电话不能为空");
            throw new GlobalExceptionHandler.ValidationException("联系电话不能为空");
        }

        String orderNo = new SimpleDateFormat("yyyyMMdd").format(new Date()) + UUID.randomUUID().toString().substring(0, 8).toUpperCase();
        LogUtils.debug(logger, "生成订单号：{}", orderNo);

        BigDecimal totalPrice = BigDecimal.ZERO;
        String productName = null;
        String productImage = null;
        String productLocation = null;
        BigDecimal productPrice = null;

        if ("attraction".equals(productType)) {
            ScenicSpot scenicSpot = scenicSpotService.getById(productId);
            if (scenicSpot == null) {
                LogUtils.error(logger, "创建订单失败：景点不存在，景点ID: {}", productId);
                throw new GlobalExceptionHandler.BusinessException("景点不存在");
            }
            if (scenicSpot.getStock() < num) {
                LogUtils.error(logger, "创建订单失败：库存不足，景点ID: {}, 库存: {}, 需求: {}", productId, scenicSpot.getStock(), num);
                throw new GlobalExceptionHandler.BusinessException("库存不足");
            }
            totalPrice = scenicSpot.getPrice().multiply(new BigDecimal(num));
            productName = scenicSpot.getName();
            productImage = scenicSpot.getImageUrl();
            productLocation = scenicSpot.getAddress();
            productPrice = scenicSpot.getPrice();
            LogUtils.debug(logger, "计算总价：{} × {} = {}", scenicSpot.getPrice(), num, totalPrice);
        } else if ("hotel".equals(productType)) {
            Hotel hotel = hotelService.getById(productId);
            if (hotel == null) {
                LogUtils.error(logger, "创建订单失败：酒店不存在，酒店ID: {}", productId);
                throw new GlobalExceptionHandler.BusinessException("酒店不存在");
            }
            totalPrice = hotel.getMinPrice() != null ? hotel.getMinPrice().multiply(new BigDecimal(num)) : BigDecimal.ZERO;
            productName = hotel.getName();
            productImage = hotel.getImages();
            productLocation = hotel.getAddress();
            productPrice = hotel.getMinPrice();
            LogUtils.debug(logger, "酒店订单总价：{}", totalPrice);
        } else if ("food".equals(productType)) {
            Food food = foodService.getById(productId);
            if (food == null) {
                LogUtils.error(logger, "创建订单失败：美食不存在，美食ID: {}", productId);
                throw new GlobalExceptionHandler.BusinessException("美食不存在");
            }
            totalPrice = food.getPrice() != null ? food.getPrice().multiply(new BigDecimal(num)) : BigDecimal.ZERO;
            productName = food.getName();
            productImage = food.getImageUrl();
            productLocation = food.getAddress();
            productPrice = food.getPrice();
            LogUtils.debug(logger, "美食订单总价：{}", totalPrice);
        } else {
            LogUtils.error(logger, "创建订单失败：不支持的产品类型: {}", productType);
            throw new GlobalExceptionHandler.ValidationException("不支持的产品类型");
        }

        Order order = new Order();
        order.setUserId(userId);
        order.setOrderNo(orderNo);
        order.setTotalPrice(totalPrice);
        order.setNum(num);
        order.setProductType(productType);
        
        if ("attraction".equals(productType)) {
            order.setScenicSpotId(productId);
        } else if ("hotel".equals(productType)) {
            order.setHotelId(productId);
        } else if ("food".equals(productType)) {
            order.setFoodId(productId);
        }
        
        try {
            order.setOrderDate(new SimpleDateFormat("yyyy-MM-dd").parse(orderDate));
        } catch (Exception e) {
            LogUtils.error(logger, "创建订单失败：订单日期格式不正确", e);
            throw new GlobalExceptionHandler.ValidationException("订单日期格式不正确");
        }
        order.setContactName(contactName);
        order.setContactPhone(contactPhone);
        order.setStatus("待支付");

        Map<String, Object> snapshot = new LinkedHashMap<>();
        snapshot.put("productId", productId);
        snapshot.put("productName", productName);
        snapshot.put("productImage", productImage);
        snapshot.put("productType", productType);
        snapshot.put("productPrice", productPrice);
        snapshot.put("productLocation", productLocation);
        try {
            order.setProductSnapshot(new ObjectMapper().writeValueAsString(snapshot));
        } catch (Exception e) {
            LogUtils.error(logger, "构建产品快照失败", e);
        }

        boolean saved = save(order);
        if (!saved) {
            LogUtils.error(logger, "创建订单失败：订单保存失败");
            throw new GlobalExceptionHandler.DatabaseException("订单创建失败");
        }
        LogUtils.info(logger, "订单保存成功，订单ID: {}", order.getId());

        if ("attraction".equals(productType)) {
            ScenicSpot scenicSpot = scenicSpotService.getById(productId);
            scenicSpot.setStock(scenicSpot.getStock() - num);
            boolean stockUpdated = scenicSpotService.updateById(scenicSpot);
            if (!stockUpdated) {
                LogUtils.error(logger, "创建订单失败：库存更新失败，景点ID: {}", productId);
                throw new GlobalExceptionHandler.DatabaseException("库存更新失败");
            }
            LogUtils.info(logger, "库存更新成功，景点ID: {}, 剩余库存: {}", productId, scenicSpot.getStock());
        }

        LogUtils.info(logger, "订单创建成功，订单号: {}", orderNo);
        return order;
    }

    @Override
    public List<Order> findByUserId(Long userId) {
        LogUtils.info(logger, "查询用户订单列表，用户ID: {}", userId);
        
        if (userId == null) {
            LogUtils.error(logger, "查询订单失败：用户ID不能为空");
            throw new GlobalExceptionHandler.ValidationException("用户ID不能为空");
        }
        LambdaQueryWrapper<Order> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(Order::getUserId, userId);
        List<Order> orders = baseMapper.selectList(wrapper);
        LogUtils.info(logger, "查询用户订单列表成功，用户ID: {}, 订单数量: {}", userId, orders.size());
        return orders;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean cancelOrder(Long orderId, Long userId) {
        LogUtils.info(logger, "开始取消订单，订单ID: {}, 用户ID: {}", orderId, userId);
        
        if (orderId == null) {
            LogUtils.error(logger, "取消订单失败：订单ID不能为空");
            throw new GlobalExceptionHandler.ValidationException("订单ID不能为空");
        }
        if (userId == null) {
            LogUtils.error(logger, "取消订单失败：用户ID不能为空");
            throw new GlobalExceptionHandler.ValidationException("用户ID不能为空");
        }

        LambdaQueryWrapper<Order> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(Order::getId, orderId)
                .eq(Order::getUserId, userId)
                .eq(Order::getStatus, "待支付");
        Order order = baseMapper.selectOne(wrapper);
        if (order == null) {
            LogUtils.error(logger, "取消订单失败：订单不存在或状态不正确，订单ID: {}, 用户ID: {}", orderId, userId);
            throw new GlobalExceptionHandler.BusinessException("订单不存在或状态不正确");
        }

        order.setStatus("已取消");
        boolean statusUpdated = updateById(order);
        if (!statusUpdated) {
            LogUtils.error(logger, "取消订单失败：订单状态更新失败，订单ID: {}", orderId);
            throw new GlobalExceptionHandler.DatabaseException("订单状态更新失败");
        }
        LogUtils.info(logger, "订单状态更新成功，订单ID: {}, 新状态: 已取消", orderId);

        String productType = order.getProductType() != null ? order.getProductType() : "attraction";
        
        if ("attraction".equals(productType) && order.getScenicSpotId() != null) {
            ScenicSpot scenicSpot = scenicSpotService.getById(order.getScenicSpotId());
            if (scenicSpot != null) {
                int originalStock = scenicSpot.getStock();
                scenicSpot.setStock(originalStock + order.getNum());
                boolean stockUpdated = scenicSpotService.updateById(scenicSpot);
                if (!stockUpdated) {
                    LogUtils.error(logger, "取消订单失败：库存恢复失败，景点ID: {}", order.getScenicSpotId());
                    throw new GlobalExceptionHandler.DatabaseException("库存恢复失败");
                }
                LogUtils.info(logger, "库存恢复成功，景点ID: {}, 原库存: {}, 恢复后库存: {}", 
                    order.getScenicSpotId(), originalStock, scenicSpot.getStock());
            }
        }

        LogUtils.info(logger, "订单取消成功，订单ID: {}", orderId);
        return true;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean updateOrderStatus(Long orderId, String status) {
        LogUtils.info(logger, "开始更新订单状态，订单ID: {}, 新状态: {}", orderId, status);
        
        // 验证参数
        if (orderId == null) {
            LogUtils.error(logger, "更新订单状态失败：订单ID不能为空");
            throw new GlobalExceptionHandler.ValidationException("订单ID不能为空");
        }
        if (!ValidationUtils.isValidOrderStatus(status)) {
            LogUtils.error(logger, "更新订单状态失败：订单状态不正确，状态: {}", status);
            throw new GlobalExceptionHandler.ValidationException("订单状态不正确");
        }

        Order order = getById(orderId);
        if (order == null) {
            LogUtils.error(logger, "更新订单状态失败：订单不存在，订单ID: {}", orderId);
            throw new GlobalExceptionHandler.BusinessException("订单不存在");
        }
        
        String oldStatus = order.getStatus();
        order.setStatus(status);
        boolean updated = updateById(order);
        if (!updated) {
            LogUtils.error(logger, "更新订单状态失败：订单状态更新失败，订单ID: {}", orderId);
            throw new GlobalExceptionHandler.DatabaseException("订单状态更新失败");
        }
        
        LogUtils.info(logger, "订单状态更新成功，订单ID: {}, 原状态: {}, 新状态: {}", orderId, oldStatus, status);
        return true;
    }

    @Override
    public Order getByOrderNo(String orderNo) {
        LogUtils.info(logger, "根据订单号查询订单，订单号: {}", orderNo);
        
        if (orderNo == null || orderNo.isEmpty()) {
            LogUtils.error(logger, "查询订单失败：订单号不能为空");
            throw new GlobalExceptionHandler.ValidationException("订单号不能为空");
        }
        LambdaQueryWrapper<Order> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(Order::getOrderNo, orderNo);
        Order order = baseMapper.selectOne(wrapper);
        if (order == null) {
            LogUtils.error(logger, "查询订单失败：订单不存在，订单号: {}", orderNo);
            throw new GlobalExceptionHandler.BusinessException("订单不存在");
        }
        LogUtils.info(logger, "查询订单成功，订单号: {}, 订单ID: {}", orderNo, order.getId());
        return order;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean payOrder(String orderNo, String payMethod, String transactionId) {
        LogUtils.info(logger, "开始支付订单，订单号: {}, 支付方式: {}", orderNo, payMethod);
        
        // 验证参数
        if (orderNo == null || orderNo.isEmpty()) {
            LogUtils.error(logger, "支付订单失败：订单号不能为空");
            throw new GlobalExceptionHandler.ValidationException("订单号不能为空");
        }
        if (!ValidationUtils.isValidPayMethod(payMethod)) {
            LogUtils.error(logger, "支付订单失败：支付方式不正确，支付方式: {}", payMethod);
            throw new GlobalExceptionHandler.ValidationException("支付方式不正确");
        }
        if (transactionId == null || transactionId.isEmpty()) {
            LogUtils.error(logger, "支付订单失败：交易ID不能为空");
            throw new GlobalExceptionHandler.ValidationException("交易ID不能为空");
        }

        LambdaQueryWrapper<Order> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(Order::getOrderNo, orderNo)
                .eq(Order::getStatus, "待支付");
        Order order = baseMapper.selectOne(wrapper);
        if (order == null) {
            LogUtils.error(logger, "支付订单失败：订单不存在或状态不正确，订单号: {}", orderNo);
            throw new GlobalExceptionHandler.BusinessException("订单不存在或状态不正确");
        }
        
        order.setStatus("已支付");
        order.setPayMethod(payMethod);
        order.setTransactionId(transactionId);
        order.setPayTime(new Date());
        
        boolean updated = updateById(order);
        if (!updated) {
            LogUtils.error(logger, "支付订单失败：订单支付失败，订单号: {}", orderNo);
            throw new GlobalExceptionHandler.DatabaseException("订单支付失败");
        }
        
        LogUtils.info(logger, "订单支付成功，订单号: {}, 交易ID: {}", orderNo, transactionId);
        return true;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean payOrderById(Long orderId, String payMethod) {
        LogUtils.info(logger, "开始支付订单(按ID)，订单ID: {}, 支付方式: {}", orderId, payMethod);
        
        if (orderId == null) {
            LogUtils.error(logger, "支付订单失败：订单ID不能为空");
            throw new GlobalExceptionHandler.ValidationException("订单ID不能为空");
        }
        
        Order order = getById(orderId);
        if (order == null) {
            LogUtils.error(logger, "支付订单失败：订单不存在，订单ID: {}", orderId);
            throw new GlobalExceptionHandler.BusinessException("订单不存在");
        }
        
        if (!"待支付".equals(order.getStatus())) {
            LogUtils.error(logger, "支付订单失败：订单状态不正确，订单ID: {}, 当前状态: {}", orderId, order.getStatus());
            throw new GlobalExceptionHandler.BusinessException("订单状态不正确，无法支付");
        }
        
        String transactionId = "TXN" + System.currentTimeMillis() + UUID.randomUUID().toString().substring(0, 8).toUpperCase();
        
        order.setStatus("已支付");
        order.setPayMethod(payMethod != null ? payMethod : "alipay");
        order.setTransactionId(transactionId);
        order.setPayTime(new Date());
        
        boolean updated = updateById(order);
        if (!updated) {
            LogUtils.error(logger, "支付订单失败：订单支付失败，订单ID: {}", orderId);
            throw new GlobalExceptionHandler.DatabaseException("订单支付失败");
        }
        
        LogUtils.info(logger, "订单支付成功，订单ID: {}, 交易ID: {}", orderId, transactionId);
        return true;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean completeOrder(Long orderId) {
        LogUtils.info(logger, "开始完成订单，订单ID: {}", orderId);
        
        // 验证参数
        if (orderId == null) {
            LogUtils.error(logger, "完成订单失败：订单ID不能为空");
            throw new GlobalExceptionHandler.ValidationException("订单ID不能为空");
        }

        Order order = getById(orderId);
        if (order == null) {
            LogUtils.error(logger, "完成订单失败：订单不存在，订单ID: {}", orderId);
            throw new GlobalExceptionHandler.BusinessException("订单不存在");
        }
        if (!"已支付".equals(order.getStatus())) {
            LogUtils.error(logger, "完成订单失败：订单状态不正确，无法完成，订单ID: {}, 当前状态: {}", orderId, order.getStatus());
            throw new GlobalExceptionHandler.BusinessException("订单状态不正确，无法完成");
        }

        order.setStatus("已完成");
        boolean updated = updateById(order);
        if (!updated) {
            LogUtils.error(logger, "完成订单失败：订单完成失败，订单ID: {}", orderId);
            throw new GlobalExceptionHandler.DatabaseException("订单完成失败");
        }
        
        LogUtils.info(logger, "订单完成成功，订单ID: {}", orderId);
        return true;
    }
}