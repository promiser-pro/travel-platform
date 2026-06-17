package com.travel.controller;

import com.travel.service.ViewCountService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import jakarta.servlet.http.HttpServletRequest;
import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/view-count")
public class ViewCountController {

    @Autowired
    private ViewCountService viewCountService;
    
    /**
     * 增加浏览量
     */
    @PostMapping("/increment")
    public Map<String, Object> incrementViewCount(
            @RequestParam String entityType,
            @RequestParam String entityId,
            @RequestParam(required = false) String userId,
            HttpServletRequest request) {
        
        System.out.println("=====================================");
        System.out.println("进入ViewCountController.incrementViewCount方法");
        System.out.println("entityType: " + entityType);
        System.out.println("entityId: " + entityId);
        System.out.println("userId: " + userId);
        System.out.println("请求方法: " + request.getMethod());
        System.out.println("请求路径: " + request.getRequestURI());
        System.out.println("=====================================");
        
        Map<String, Object> result = new HashMap<>();
        
        try {
            System.out.println("开始处理增加浏览量请求");
            System.out.println("参数获取成功: entityType=" + entityType + ", entityId=" + entityId + ", userId=" + userId);
            
            // 验证参数
            if (entityType == null || entityId == null || entityType.isEmpty()) {
                System.out.println("参数验证失败: entityType=" + entityType + ", entityId=" + entityId);
                result.put("success", false);
                result.put("message", "参数错误：entityType和entityId不能为空");
                return result;
            }
            
            // 获取用户代理和IP地址
            String userAgent = request.getHeader("User-Agent");
            String ipAddress = getClientIpAddress(request);
            
            System.out.println("获取用户信息成功: userAgent=" + userAgent + ", ipAddress=" + ipAddress);
            
            // 调用服务增加浏览量
            System.out.println("开始调用服务增加浏览量");
            boolean success = viewCountService.incrementViewCount(
                    entityType, entityId, userId, userAgent, ipAddress);
            
            System.out.println("服务调用成功，返回值: " + success);
            
            if (success) {
                // 尝试获取更新后的浏览量
                try {
                    System.out.println("开始获取更新后的浏览量");
                    int viewCount = viewCountService.getViewCount(entityType, entityId);
                    result.put("viewCount", viewCount);
                    System.out.println("获取浏览量成功: " + viewCount);
                } catch (Exception e) {
                    // Redis不可用时，跳过获取浏览量
                    System.out.println("Redis不可用，跳过获取浏览量: " + e.getMessage());
                }
                result.put("success", true);
                result.put("message", "浏览量增加成功");
                System.out.println("处理成功");
            } else {
                result.put("success", false);
                result.put("message", "浏览量增加失败，可能是重复点击");
                System.out.println("处理失败，可能是重复点击");
            }
        } catch (Exception e) {
            System.out.println("处理异常: " + e.getMessage());
            e.printStackTrace();
            result.put("success", false);
            result.put("message", "浏览量增加失败: " + e.getMessage());
        }
        
        System.out.println("处理完成，返回结果: " + result);
        System.out.println("=====================================");
        
        return result;
    }
    
    /**
     * 获取浏览量
     */
    @GetMapping("/get")
    public Map<String, Object> getViewCount(
            @RequestParam String entityType,
            @RequestParam String entityId) {
        
        Map<String, Object> result = new HashMap<>();
        
        try {
            int viewCount = viewCountService.getViewCount(entityType, entityId);
            result.put("success", true);
            result.put("viewCount", viewCount);
        } catch (Exception e) {
            result.put("success", false);
            result.put("message", "获取浏览量失败: " + e.getMessage());
            e.printStackTrace();
        }
        
        return result;
    }
    
    /**
     * 同步缓存到数据库
     */
    @PostMapping("/sync")
    public Map<String, Object> syncToDatabase(
            @RequestParam String entityType,
            @RequestParam String entityId) {
        
        Map<String, Object> result = new HashMap<>();
        
        try {
            boolean success = viewCountService.syncToDatabase(entityType, entityId);
            result.put("success", success);
            result.put("message", success ? "同步成功" : "同步失败");
        } catch (Exception e) {
            result.put("success", false);
            result.put("message", "同步失败: " + e.getMessage());
            e.printStackTrace();
        }
        
        return result;
    }
    
    /**
     * 清理过期记录
     */
    @PostMapping("/cleanup")
    public Map<String, Object> cleanupExpiredRecords() {
        
        Map<String, Object> result = new HashMap<>();
        
        try {
            viewCountService.cleanupExpiredRecords();
            result.put("success", true);
            result.put("message", "清理成功");
        } catch (Exception e) {
            result.put("success", false);
            result.put("message", "清理失败: " + e.getMessage());
            e.printStackTrace();
        }
        
        return result;
    }
    
    /**
     * 获取客户端IP地址
     */
    private String getClientIpAddress(HttpServletRequest request) {
        String ip = request.getHeader("X-Forwarded-For");
        if (ip == null || ip.length() == 0 || "unknown".equalsIgnoreCase(ip)) {
            ip = request.getHeader("Proxy-Client-IP");
        }
        if (ip == null || ip.length() == 0 || "unknown".equalsIgnoreCase(ip)) {
            ip = request.getHeader("WL-Proxy-Client-IP");
        }
        if (ip == null || ip.length() == 0 || "unknown".equalsIgnoreCase(ip)) {
            ip = request.getRemoteAddr();
        }
        return ip;
    }
}