package com.travel.controller;

import com.travel.common.Result;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/port")
public class PortController {

    @Value("${server.port}")
    private int serverPort;
    
    @Value("${frontend.port:3005}")
    private int frontendPort;
    
    @Value("${admin.port:3000}")
    private int adminPort;

    /**
     * 获取当前服务端口信息
     * @return 包含端口信息的响应
     */
    @GetMapping("/info")
    public Result getPortInfo() {
        Map<String, Object> data = new HashMap<>();
        data.put("port", serverPort);
        return Result.success(data, 0);
    }

    /**
     * 健康检查端点，用于前端检测服务是否可用
     * @return 健康状态
     */
    @GetMapping("/health")
    public Result healthCheck() {
        Map<String, Object> data = new HashMap<>();
        data.put("status", "UP");
        data.put("port", serverPort);
        return Result.success(data, 0);
    }
    
    /**
     * 获取前端服务API信息
     * @return 包含前端服务API信息的响应
     */
    @GetMapping("/frontend")
    public Result getFrontendUrlInfo() {
        Map<String, Object> data = new HashMap<>();
        data.put("frontendApiBaseUrl", "http://localhost:" + serverPort + "/api");
        data.put("frontendApiPort", serverPort);
        data.put("frontendApiEndpoints", new String[] {
            "/api/auth/login",
            "/api/auth/logout",
            "/api/auth/profile",
            "/api/scenic-spot/list",
            "/api/route/list",
            "/api/hotel/list",
            "/api/food/list",
            "/api/order/list",
            "/api/order/create",
            "/api/sync/scenic",
            "/api/sync/orders",
            "/api/sync/hotel",
            "/api/sync/food",
            "/api/sync/route",
            "/api/sync/review"
        });
        return Result.success(data, 0);
    }
}
