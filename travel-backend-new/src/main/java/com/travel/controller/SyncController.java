package com.travel.controller;

import com.travel.common.Result;
import com.travel.entity.User;
import com.travel.service.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.Map;
import com.travel.controller.SyncWebSocketHandler;

/**
 * 数据同步控制器
 * 处理前端数据同步请求
 */
@RestController
@RequestMapping("/api/sync")
@CrossOrigin
public class SyncController {

    @Autowired
    private UserService userService;

    @Autowired
    private OrderService orderService;

    @Autowired
    private ScenicSpotService scenicSpotService;

    @Autowired
    private HotelService hotelService;

    @Autowired
    private FoodService foodService;

    @Autowired
    private RouteService routeService;

    @Autowired
    private CommentService commentService;

    /**
     * 获取用户数据
     * 用于前端与后端数据比对
     */
    @GetMapping("/user/{userId}")
    public Result getUserData(@PathVariable Integer userId) {
        try {
            User user = userService.getById(userId);
            if (user != null) {
                return Result.success(user);
            } else {
                return Result.error("用户不存在");
            }
        } catch (Exception e) {
            return Result.error("获取用户数据失败: " + e.getMessage());
        }
    }

    /**
     * 同步用户数据
     * 处理前端提交的用户数据变更
     */
    @PostMapping("/user")
    public Result syncUserData(@RequestBody Map<String, Object> data) {
        try {
            Integer userId = (Integer) data.get("id");
            if (userId == null) {
                return Result.error("用户ID不能为空");
            }

            User user = userService.getById(userId);
            if (user == null) {
                return Result.error("用户不存在");
            }

            // 更新用户数据
            if (data.containsKey("username")) {
                user.setUsername((String) data.get("username"));
            }
            if (data.containsKey("email")) {
                user.setEmail((String) data.get("email"));
            }
            if (data.containsKey("phone")) {
                user.setPhone((String) data.get("phone"));
            }

            userService.updateById(user);
            // 广播数据变更通知
            SyncWebSocketHandler.broadcastMessage("{\"type\":\"user\",\"action\":\"update\",\"id\":\"" + userId + "\"}");
            return Result.success("用户数据同步成功");
        } catch (Exception e) {
            return Result.error("同步用户数据失败: " + e.getMessage());
        }
    }

    /**
     * 获取订单数据
     * 用于前端与后端数据比对
     */
    @GetMapping("/orders/{userId}")
    public Result getOrderData(@PathVariable Integer userId, @RequestParam(required = false) Long lastSync) {
        try {
            Long userIdLong = userId.longValue();
            if (lastSync != null && lastSync > 0) {
                // 增量同步，只返回更新的数据
                return Result.success(orderService.getUpdatedOrdersByUserId(userIdLong, lastSync));
            } else {
                // 全量同步，返回所有数据
                return Result.success(orderService.getOrdersByUserId(userIdLong));
            }
        } catch (Exception e) {
            return Result.error("获取订单数据失败: " + e.getMessage());
        }
    }

    /**
     * 同步订单数据
     * 处理前端提交的订单数据变更
     */
    @PostMapping("/orders")
    public Result syncOrderData(@RequestBody Map<String, Object> data) {
        try {
            // 实现订单数据同步逻辑
            Integer id = (Integer) data.get("id");
            if (id != null) {
                // 更新现有订单
                com.travel.entity.Order order = orderService.getById(id);
                if (order != null) {
                    if (data.containsKey("status")) {
                    order.setStatus(((Integer) data.get("status")).toString());
                }
                    if (data.containsKey("totalPrice")) {
                        order.setTotalPrice(java.math.BigDecimal.valueOf((Double) data.get("totalPrice")));
                    }
                    if (data.containsKey("orderTime")) {
                    order.setOrderDate(new java.util.Date((Long) data.get("orderTime")));
                }
                    orderService.updateById(order);
                }
            } else {
                // 创建新订单
                com.travel.entity.Order order = new com.travel.entity.Order();
                if (data.containsKey("userId")) {
                    order.setUserId(((Integer) data.get("userId")).longValue());
                }
                if (data.containsKey("scenicId")) {
                    order.setScenicSpotId(((Integer) data.get("scenicId")).longValue());
                }
                if (data.containsKey("totalPrice")) {
                    order.setTotalPrice(java.math.BigDecimal.valueOf((Double) data.get("totalPrice")));
                }
                if (data.containsKey("status")) {
                    order.setStatus(((Integer) data.get("status")).toString());
                } else {
                    order.setStatus("0"); // 默认状态
                }
                order.setOrderDate(new java.util.Date());
                orderService.save(order);
            }
            // 广播数据变更通知
            String action = id != null ? "update" : "create";
            String orderId = id != null ? id.toString() : "new";
            SyncWebSocketHandler.broadcastMessage("{\"type\":\"order\",\"action\":\"" + action + "\",\"id\":\"" + orderId + "\"}");
            return Result.success("订单数据同步成功");
        } catch (Exception e) {
            return Result.error("同步订单数据失败: " + e.getMessage());
        }
    }

    /**
     * 获取景点数据
     * 用于前端与后端数据比对
     */
    @GetMapping("/scenic")
    public Result getScenicData(@RequestParam(required = false) Long lastSync) {
        try {
            if (lastSync != null && lastSync > 0) {
                // 增量同步，只返回更新的数据
                return Result.success(scenicSpotService.getUpdatedScenicSpots(lastSync));
            } else {
                // 全量同步，返回所有数据
                return Result.success(scenicSpotService.list());
            }
        } catch (Exception e) {
            return Result.error("获取景点数据失败: " + e.getMessage());
        }
    }

    /**
     * 同步景点数据
     * 处理前端提交的景点数据变更
     */
    @PostMapping("/scenic")
    public Result syncScenicData(@RequestBody Map<String, Object> data) {
        try {
            // 实现景点数据同步逻辑
            Integer id = (Integer) data.get("id");
            if (id != null) {
                // 更新现有景点
                com.travel.entity.ScenicSpot scenicSpot = scenicSpotService.getById(id);
                if (scenicSpot != null) {
                    if (data.containsKey("name")) {
                        scenicSpot.setName((String) data.get("name"));
                    }
                    if (data.containsKey("description")) {
                        scenicSpot.setDescription((String) data.get("description"));
                    }
                    if (data.containsKey("price")) {
                        scenicSpot.setPrice(java.math.BigDecimal.valueOf((Double) data.get("price")));
                    }
                    if (data.containsKey("address")) {
                        scenicSpot.setAddress((String) data.get("address"));
                    }
                    if (data.containsKey("rating")) {
                        scenicSpot.setRating(java.math.BigDecimal.valueOf((Double) data.get("rating")));
                    }
                    scenicSpotService.updateById(scenicSpot);
                }
            } else {
                // 创建新景点
                com.travel.entity.ScenicSpot scenicSpot = new com.travel.entity.ScenicSpot();
                if (data.containsKey("name")) {
                    scenicSpot.setName((String) data.get("name"));
                }
                if (data.containsKey("description")) {
                    scenicSpot.setDescription((String) data.get("description"));
                }
                if (data.containsKey("price")) {
                    scenicSpot.setPrice(java.math.BigDecimal.valueOf((Double) data.get("price")));
                }
                if (data.containsKey("address")) {
                    scenicSpot.setAddress((String) data.get("address"));
                }
                if (data.containsKey("rating")) {
                    scenicSpot.setRating(java.math.BigDecimal.valueOf((Double) data.get("rating")));
                }
                scenicSpotService.save(scenicSpot);
            }
            // 广播数据变更通知
            String action = id != null ? "update" : "create";
            String scenicId = id != null ? id.toString() : "new";
            SyncWebSocketHandler.broadcastMessage("{\"type\":\"scenic\",\"action\":\"" + action + "\",\"id\":\"" + scenicId + "\"}");
            return Result.success("景点数据同步成功");
        } catch (Exception e) {
            return Result.error("同步景点数据失败: " + e.getMessage());
        }
    }

    /**
     * 获取酒店数据
     * 用于前端与后端数据比对
     */
    @GetMapping("/hotel")
    public Result getHotelData() {
        try {
            return Result.success(hotelService.list());
        } catch (Exception e) {
            return Result.error("获取酒店数据失败: " + e.getMessage());
        }
    }

    /**
     * 同步酒店数据
     * 处理前端提交的酒店数据变更
     */
    @PostMapping("/hotel")
    public Result syncHotelData(@RequestBody Map<String, Object> data) {
        try {
            // 实现酒店数据同步逻辑
            Integer id = (Integer) data.get("id");
            if (id != null) {
                // 更新现有酒店
                com.travel.entity.Hotel hotel = hotelService.getById(id);
                if (hotel != null) {
                    if (data.containsKey("name")) {
                        hotel.setName((String) data.get("name"));
                    }
                    if (data.containsKey("address")) {
                        hotel.setAddress((String) data.get("address"));
                    }
                    if (data.containsKey("price")) {
                        double price = (Double) data.get("price");
                        hotel.setMinPrice(java.math.BigDecimal.valueOf(price));
                        hotel.setMaxPrice(java.math.BigDecimal.valueOf(price));
                    }
                    if (data.containsKey("rating")) {
                        hotel.setRating(java.math.BigDecimal.valueOf((Double) data.get("rating")));
                    }

                    hotelService.updateById(hotel);
                }
            } else {
                // 创建新酒店
                com.travel.entity.Hotel hotel = new com.travel.entity.Hotel();
                if (data.containsKey("name")) {
                    hotel.setName((String) data.get("name"));
                }
                if (data.containsKey("address")) {
                    hotel.setAddress((String) data.get("address"));
                }
                if (data.containsKey("price")) {
                    double price = (Double) data.get("price");
                    hotel.setMinPrice(java.math.BigDecimal.valueOf(price));
                    hotel.setMaxPrice(java.math.BigDecimal.valueOf(price));
                }
                if (data.containsKey("rating")) {
                    hotel.setRating(java.math.BigDecimal.valueOf((Double) data.get("rating")));
                }
                hotelService.save(hotel);
            }
            // 广播数据变更通知
            String action = id != null ? "update" : "create";
            String hotelId = id != null ? id.toString() : "new";
            SyncWebSocketHandler.broadcastMessage("{\"type\":\"hotel\",\"action\":\"" + action + "\",\"id\":\"" + hotelId + "\"}");
            return Result.success("酒店数据同步成功");
        } catch (Exception e) {
            return Result.error("同步酒店数据失败: " + e.getMessage());
        }
    }

    /**
     * 获取餐饮数据
     * 用于前端与后端数据比对
     */
    @GetMapping("/food")
    public Result getFoodData() {
        try {
            return Result.success(foodService.list());
        } catch (Exception e) {
            return Result.error("获取餐饮数据失败: " + e.getMessage());
        }
    }

    /**
     * 同步餐饮数据
     * 处理前端提交的餐饮数据变更
     */
    @PostMapping("/food")
    public Result syncFoodData(@RequestBody Map<String, Object> data) {
        try {
            // 实现餐饮数据同步逻辑
            Integer id = (Integer) data.get("id");
            if (id != null) {
                // 更新现有餐饮
                com.travel.entity.Food food = foodService.getById(id);
                if (food != null) {
                    if (data.containsKey("name")) {
                        food.setName((String) data.get("name"));
                    }
                    if (data.containsKey("description")) {
                        food.setDescription((String) data.get("description"));
                    }
                    if (data.containsKey("price")) {
                        food.setAveragePrice((Double) data.get("price"));
                    }
                    if (data.containsKey("address")) {
                        food.setAddress((String) data.get("address"));
                    }
                    if (data.containsKey("rating")) {
                        food.setRating((Double) data.get("rating"));
                    }

                    foodService.updateById(food);
                }
            } else {
                // 创建新餐饮
                com.travel.entity.Food food = new com.travel.entity.Food();
                if (data.containsKey("name")) {
                    food.setName((String) data.get("name"));
                }
                if (data.containsKey("description")) {
                    food.setDescription((String) data.get("description"));
                }
                if (data.containsKey("price")) {
                    food.setAveragePrice((Double) data.get("price"));
                }
                if (data.containsKey("address")) {
                    food.setAddress((String) data.get("address"));
                }
                if (data.containsKey("rating")) {
                    food.setRating((Double) data.get("rating"));
                }

                foodService.save(food);
            }
            // 广播数据变更通知
            String action = id != null ? "update" : "create";
            String foodId = id != null ? id.toString() : "new";
            SyncWebSocketHandler.broadcastMessage("{\"type\":\"food\",\"action\":\"" + action + "\",\"id\":\"" + foodId + "\"}");
            return Result.success("餐饮数据同步成功");
        } catch (Exception e) {
            return Result.error("同步餐饮数据失败: " + e.getMessage());
        }
    }

    /**
     * 获取线路数据
     * 用于前端与后端数据比对
     */
    @GetMapping("/route")
    public Result getRouteData() {
        try {
            return Result.success(routeService.list());
        } catch (Exception e) {
            return Result.error("获取线路数据失败: " + e.getMessage());
        }
    }

    /**
     * 同步线路数据
     * 处理前端提交的线路数据变更
     */
    @PostMapping("/route")
    public Result syncRouteData(@RequestBody Map<String, Object> data) {
        try {
            // 实现线路数据同步逻辑
            Integer id = (Integer) data.get("id");
            if (id != null) {
                // 更新现有线路
                com.travel.entity.Route route = routeService.getById(id);
                if (route != null) {
                    if (data.containsKey("name")) {
                        route.setName((String) data.get("name"));
                    }
                    if (data.containsKey("description")) {
                        route.setDescription((String) data.get("description"));
                    }
                    if (data.containsKey("price")) {
                        route.setPrice(java.math.BigDecimal.valueOf((Double) data.get("price")));
                    }
                    if (data.containsKey("duration")) {
                        route.setDays((Integer) data.get("duration"));
                    }
                    routeService.updateById(route);
                }
            } else {
                // 创建新线路
                com.travel.entity.Route route = new com.travel.entity.Route();
                if (data.containsKey("name")) {
                    route.setName((String) data.get("name"));
                }
                if (data.containsKey("description")) {
                    route.setDescription((String) data.get("description"));
                }
                if (data.containsKey("price")) {
                    route.setPrice(java.math.BigDecimal.valueOf((Double) data.get("price")));
                }
                if (data.containsKey("duration")) {
                    route.setDays((Integer) data.get("duration"));
                }
                routeService.save(route);
            }
            // 广播数据变更通知
            String action = id != null ? "update" : "create";
            String routeId = id != null ? id.toString() : "new";
            SyncWebSocketHandler.broadcastMessage("{\"type\":\"route\",\"action\":\"" + action + "\",\"id\":\"" + routeId + "\"}");
            return Result.success("线路数据同步成功");
        } catch (Exception e) {
            return Result.error("同步线路数据失败: " + e.getMessage());
        }
    }

    /**
     * 获取评论数据
     * 用于前端与后端数据比对
     */
    @GetMapping("/review")
    public Result getReviewData() {
        try {
            return Result.success(commentService.list());
        } catch (Exception e) {
            return Result.error("获取评论数据失败: " + e.getMessage());
        }
    }

    /**
     * 同步评论数据
     * 处理前端提交的评论数据变更
     */
    @PostMapping("/review")
    public Result syncReviewData(@RequestBody Map<String, Object> data) {
        try {
            // 实现评论数据同步逻辑
            Integer id = (Integer) data.get("id");
            if (id != null) {
                // 更新现有评论
                com.travel.entity.Comment comment = commentService.getById(id);
                if (comment != null) {
                    if (data.containsKey("content")) {
                        comment.setContent((String) data.get("content"));
                    }
                    if (data.containsKey("rating")) {
                        comment.setRating((Integer) data.get("rating"));
                    }
                    if (data.containsKey("status")) {
                        comment.setStatus(((Integer) data.get("status")).toString());
                    }
                    commentService.updateById(comment);
                }
            } else {
                // 创建新评论
                com.travel.entity.Comment comment = new com.travel.entity.Comment();
                if (data.containsKey("userId")) {
                    comment.setUserId(((Integer) data.get("userId")).longValue());
                }
                if (data.containsKey("scenicId")) {
                    comment.setScenicSpotId(((Integer) data.get("scenicId")).longValue());
                }
                if (data.containsKey("content")) {
                    comment.setContent((String) data.get("content"));
                }
                if (data.containsKey("rating")) {
                    comment.setRating((Integer) data.get("rating"));
                }
                comment.setStatus("0"); // 默认状态
                comment.setCreatedAt(new java.util.Date());
                commentService.save(comment);
            }
            // 广播数据变更通知
            String action = id != null ? "update" : "create";
            String reviewId = id != null ? id.toString() : "new";
            SyncWebSocketHandler.broadcastMessage("{\"type\":\"review\",\"action\":\"" + action + "\",\"id\":\"" + reviewId + "\"}");
            return Result.success("评论数据同步成功");
        } catch (Exception e) {
            return Result.error("同步评论数据失败: " + e.getMessage());
        }
    }

    /**
     * 批量同步数据
     * 处理前端提交的批量数据变更
     */
    @PostMapping("/batch")
    public Result batchSync(@RequestBody Map<String, Object> data) {
        try {
            // 这里实现批量同步逻辑
            // 可以根据dataType字段区分不同类型的数据
            String dataType = (String) data.get("dataType");
            Object syncData = data.get("data");

            // 根据数据类型执行不同的同步逻辑
            switch (dataType) {
                case "user":
                    return syncUserData((Map<String, Object>) syncData);
                case "order":
                    return syncOrderData((Map<String, Object>) syncData);
                case "scenic":
                    return syncScenicData((Map<String, Object>) syncData);
                case "hotel":
                    return syncHotelData((Map<String, Object>) syncData);
                case "food":
                    return syncFoodData((Map<String, Object>) syncData);
                case "route":
                    return syncRouteData((Map<String, Object>) syncData);
                case "review":
                    return syncReviewData((Map<String, Object>) syncData);
                default:
                    return Result.error("未知的数据类型");
            }
        } catch (Exception e) {
            return Result.error("批量同步数据失败: " + e.getMessage());
        }
    }

    /**
     * 获取同步状态
     * 返回后端数据的最新状态
     */
    @GetMapping("/status")
    public Result getSyncStatus() {
        try {
            Map<String, Object> status = Map.of(
                    "timestamp", System.currentTimeMillis(),
                    "service", "online",
                    "version", "1.0.0"
            );
            return Result.success(status);
        } catch (Exception e) {
            return Result.error("获取同步状态失败: " + e.getMessage());
        }
    }
}
