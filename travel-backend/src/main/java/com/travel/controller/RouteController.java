package com.travel.controller;

import com.travel.entity.Route;
import com.travel.service.RouteService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/route")
public class RouteController {

    @Autowired
    private RouteService routeService;

    @GetMapping("/list")
    public List<Route> list(
            @RequestParam(required = false) String region,
            @RequestParam(required = false) String type,
            @RequestParam(required = false) Double minPrice,
            @RequestParam(required = false) Double maxPrice,
            @RequestParam(required = false) String sort,
            @RequestParam(defaultValue = "1") Integer page,
            @RequestParam(defaultValue = "10") Integer size) {
        return routeService.findByCondition(region, type, minPrice, maxPrice, sort, page, size);
    }

    @GetMapping("/detail/{projectId}")
    public Route detail(@PathVariable String projectId, jakarta.servlet.http.HttpServletRequest request) {
        // 获取用户信息和IP地址
        String userId = request.getParameter("userId");
        String userAgent = request.getHeader("User-Agent");
        String ipAddress = getClientIpAddress(request);
        
        // 增加浏览次数
        routeService.incrementViewCount(projectId, userId, userAgent, ipAddress);
        // 由于getById方法仍然使用Long id，这里暂时保留，实际项目中应该实现根据projectId查询的方法
        return null;
    }

    @GetMapping("/recommended")
    public List<Route> getRecommended(@RequestParam(defaultValue = "5") Integer limit) {
        return routeService.getRecommendedByViewCount(limit);
    }

    @PostMapping("/increment-view/{projectId}")
    public boolean incrementViewCount(@PathVariable String projectId, jakarta.servlet.http.HttpServletRequest request) {
        // 获取用户信息和IP地址
        String userId = request.getParameter("userId");
        String userAgent = request.getHeader("User-Agent");
        String ipAddress = getClientIpAddress(request);
        
        routeService.incrementViewCount(projectId, userId, userAgent, ipAddress);
        return true;
    }

    @GetMapping("/search")
    public List<Route> search(
            @RequestParam String keyword,
            @RequestParam(defaultValue = "1") Integer page,
            @RequestParam(defaultValue = "10") Integer size) {
        return routeService.search(keyword, page, size);
    }

    @PostMapping("/admin/add")
    public boolean add(@RequestBody Route route) {
        return routeService.save(route);
    }

    @PutMapping("/admin/update")
    public boolean update(@RequestBody Route route) {
        return routeService.updateById(route);
    }

    @DeleteMapping("/admin/delete/{id}")
    public boolean delete(@PathVariable Long id) {
        return routeService.removeById(id);
    }
    
    /**
     * 获取客户端IP地址
     */
    private String getClientIpAddress(jakarta.servlet.http.HttpServletRequest request) {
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