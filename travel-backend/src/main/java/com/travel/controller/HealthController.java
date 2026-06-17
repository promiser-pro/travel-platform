package com.travel.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/health")
public class HealthController {

    @Autowired
    private JdbcTemplate jdbcTemplate;

    @GetMapping("/check")
    public Map<String, Object> healthCheck() {
        Map<String, Object> result = new HashMap<>();
        result.put("status", "UP");
        result.put("service", "travel-backend");
        
        try {
            // 测试数据库连接
            jdbcTemplate.queryForObject("SELECT 1", Integer.class);
            result.put("database", "CONNECTED");
        } catch (Exception e) {
            result.put("database", "DISCONNECTED");
            result.put("error", e.getMessage());
        }
        
        return result;
    }

    @GetMapping("/info")
    public Map<String, Object> serviceInfo() {
        Map<String, Object> info = new HashMap<>();
        info.put("name", "Travel Backend Service");
        info.put("version", "1.0.0");
        info.put("description", "旅游管理系统后端服务");
        info.put("endpoints", new String[]{
            "/api/scenic-spot/list",
            "/api/route/list",
            "/api/hotel/list",
            "/api/food/list",
            "/api/health/check"
        });
        return info;
    }
}