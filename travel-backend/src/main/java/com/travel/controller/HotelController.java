package com.travel.controller;

import com.travel.entity.Hotel;
import com.travel.service.HotelService;
import com.travel.service.WebSocketService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.HashMap;

@RestController
@RequestMapping("/api/hotel")
public class HotelController {

    @Autowired
    private HotelService hotelService;

    @Autowired
    private WebSocketService webSocketService;

    @GetMapping("/list")
    public Map<String, Object> list(
            @RequestParam(required = false) String region,
            @RequestParam(required = false) String type,
            @RequestParam(required = false) Double minPrice,
            @RequestParam(required = false) Double maxPrice,
            @RequestParam(required = false) String sort,
            @RequestParam(defaultValue = "1") Integer page,
            @RequestParam(defaultValue = "10") Integer size) {
        List<Hotel> hotels = hotelService.findByCondition(region, type, minPrice, maxPrice, sort, page, size);
        long total = hotelService.countByCondition(region, type, minPrice, maxPrice);
        Map<String, Object> result = new HashMap<>();
        result.put("data", hotels);
        result.put("total", total);
        result.put("page", page);
        result.put("size", size);
        result.put("totalPages", (int) Math.ceil((double) total / size));
        return result;
    }

    @GetMapping("/detail/{projectId}")
    public Hotel detail(@PathVariable String projectId, jakarta.servlet.http.HttpServletRequest request) {
        // 获取用户信息和IP地址
        String userId = request.getParameter("userId");
        String userAgent = request.getHeader("User-Agent");
        String ipAddress = getClientIpAddress(request);
        
        // 增加浏览次数
        hotelService.incrementViewCount(projectId, userId, userAgent, ipAddress);
        // 由于getById方法仍然使用Long id，这里暂时保留，实际项目中应该实现根据projectId查询的方法
        return null;
    }

    @GetMapping("/recommended")
    public List<Hotel> getRecommended(@RequestParam(defaultValue = "5") Integer limit) {
        return hotelService.getRecommendedByViewCount(limit);
    }

    @PostMapping("/increment-view/{projectId}")
    public boolean incrementViewCount(@PathVariable String projectId, jakarta.servlet.http.HttpServletRequest request) {
        // 获取用户信息和IP地址
        String userId = request.getParameter("userId");
        String userAgent = request.getHeader("User-Agent");
        String ipAddress = getClientIpAddress(request);
        
        hotelService.incrementViewCount(projectId, userId, userAgent, ipAddress);
        return true;
    }

    @GetMapping("/search")
    public List<Hotel> search(
            @RequestParam String keyword,
            @RequestParam(defaultValue = "1") Integer page,
            @RequestParam(defaultValue = "10") Integer size) {
        return hotelService.search(keyword, page, size);
    }

    @PostMapping("/admin/add")
    public boolean add(@RequestBody Hotel hotel) {
        boolean result = hotelService.save(hotel);
        if (result) {
            webSocketService.broadcastDataChange("hotel", "insert", hotel);
        }
        return result;
    }

    @PutMapping("/admin/update")
    public boolean update(@RequestBody Hotel hotel) {
        boolean result = hotelService.updateById(hotel);
        if (result) {
            webSocketService.broadcastDataChange("hotel", "update", hotel);
        }
        return result;
    }

    @DeleteMapping("/admin/delete/{id}")
    public boolean delete(@PathVariable Long id) {
        boolean result = hotelService.removeById(id);
        if (result) {
            Map<String, Object> data = new HashMap<>();
            data.put("id", id);
            webSocketService.broadcastDataChange("hotel", "delete", data);
        }
        return result;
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