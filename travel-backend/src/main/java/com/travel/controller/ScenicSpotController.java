package com.travel.controller;

import com.travel.config.GlobalExceptionHandler;
import com.travel.entity.ApiResponse;
import com.travel.entity.ScenicSpot;
import com.travel.service.ScenicSpotService;
import com.travel.utils.ValidationUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import jakarta.servlet.http.HttpServletRequest;
import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/scenic-spot")
public class ScenicSpotController {

    @Autowired
    private ScenicSpotService scenicSpotService;

    @GetMapping("/list")
    public Map<String, Object> list(
            @RequestParam(required = false) String region,
            @RequestParam(required = false) String type,
            @RequestParam(required = false) Double minPrice,
            @RequestParam(required = false) Double maxPrice,
            @RequestParam(required = false) String sort,
            @RequestParam(defaultValue = "1") Integer page,
            @RequestParam(defaultValue = "10") Integer size) {
        List<ScenicSpot> spots = scenicSpotService.findByCondition(region, type, minPrice, maxPrice, sort, page, size);
        long total = scenicSpotService.countByCondition(region, type, minPrice, maxPrice);
        Map<String, Object> result = new HashMap<>();
        result.put("data", spots);
        result.put("total", total);
        result.put("page", page);
        result.put("size", size);
        result.put("totalPages", (int) Math.ceil((double) total / size));
        return result;
    }

    @GetMapping("/detail/{projectId}")
    public ScenicSpot detail(@PathVariable String projectId, HttpServletRequest request) {
        // 获取用户信息和IP地址
        String userId = request.getParameter("userId");
        String userAgent = request.getHeader("User-Agent");
        String ipAddress = getClientIpAddress(request);
        
        // 增加浏览次数
        scenicSpotService.incrementViewCount(projectId, userId, userAgent, ipAddress);
        // 由于getById方法仍然使用Long id，这里暂时保留，实际项目中应该实现根据projectId查询的方法
        return null;
    }

    @GetMapping("/recommended")
    public List<ScenicSpot> getRecommended(@RequestParam(defaultValue = "5") Integer limit) {
        return scenicSpotService.getRecommendedByViewCount(limit);
    }

    @PostMapping("/increment-view/{projectId}")
    public boolean incrementViewCount(@PathVariable String projectId, HttpServletRequest request) {
        // 获取用户信息和IP地址
        String userId = request.getParameter("userId");
        String userAgent = request.getHeader("User-Agent");
        String ipAddress = getClientIpAddress(request);
        
        scenicSpotService.incrementViewCount(projectId, userId, userAgent, ipAddress);
        return true;
    }

    @GetMapping("/recommended/detail")
    public Map<String, Object> getRecommendedDetail(@RequestParam(defaultValue = "5") Integer limit) {
        Map<String, Object> result = new HashMap<>();
        List<ScenicSpot> recommendedSpots = scenicSpotService.getRecommendedByViewCount(limit);
        
        List<Map<String, Object>> spotsWithReason = new ArrayList<>();
        for (int i = 0; i < recommendedSpots.size(); i++) {
            ScenicSpot spot = recommendedSpots.get(i);
            Map<String, Object> spotInfo = new HashMap<>();
            spotInfo.put("spot", spot);
            spotInfo.put("rank", i + 1);
            
            // 生成推荐原因
            String reason;
            if (spot.getViewCount() != null && spot.getViewCount() > 100) {
                reason = "热门景点，浏览人数超过100人";
            } else if (spot.getViewCount() != null && spot.getViewCount() > 50) {
                reason = "受欢迎景点，浏览人数超过50人";
            } else if (spot.getRating() != null && spot.getRating().compareTo(new BigDecimal(4.5)) >= 0) {
                reason = "高评分景点，评分超过4.5";
            } else {
                reason = "值得一去的景点";
            }
            spotInfo.put("reason", reason);
            spotsWithReason.add(spotInfo);
        }
        
        result.put("spots", spotsWithReason);
        result.put("total", spotsWithReason.size());
        result.put("message", "基于浏览人数和评分的智能推荐");
        return result;
    }

    @GetMapping("/search")
    public List<ScenicSpot> search(
            @RequestParam String keyword,
            @RequestParam(defaultValue = "1") Integer page,
            @RequestParam(defaultValue = "10") Integer size) {
        return scenicSpotService.search(keyword, page, size);
    }

    @PostMapping("/admin/add")
    public ApiResponse<?> add(@RequestBody ScenicSpot scenicSpot) {
        // 验证数据
        if (scenicSpot.getName() == null || scenicSpot.getName().isEmpty()) {
            throw new GlobalExceptionHandler.ValidationException("景点名称不能为空");
        }
        if (scenicSpot.getPrice() == null || !ValidationUtils.isValidPrice(scenicSpot.getPrice().doubleValue())) {
            throw new GlobalExceptionHandler.ValidationException("价格必须大于等于0");
        }
        if (scenicSpot.getStock() != null && !ValidationUtils.isValidStock(scenicSpot.getStock())) {
            throw new GlobalExceptionHandler.ValidationException("库存必须大于等于0");
        }
        if (scenicSpot.getRating() != null && !ValidationUtils.isValidRating(scenicSpot.getRating().doubleValue())) {
            throw new GlobalExceptionHandler.ValidationException("评分必须在0-5之间");
        }
        
        boolean result = scenicSpotService.save(scenicSpot);
        if (result) {
            return ApiResponse.success("景点添加成功");
        } else {
            throw new GlobalExceptionHandler.BusinessException("景点添加失败");
        }
    }

    @PutMapping("/admin/update")
    public ApiResponse<?> update(@RequestBody ScenicSpot scenicSpot) {
        // 验证数据
        if (scenicSpot.getId() == null) {
            throw new GlobalExceptionHandler.ValidationException("景点ID不能为空");
        }
        if (scenicSpot.getName() == null || scenicSpot.getName().isEmpty()) {
            throw new GlobalExceptionHandler.ValidationException("景点名称不能为空");
        }
        if (scenicSpot.getPrice() == null || !ValidationUtils.isValidPrice(scenicSpot.getPrice().doubleValue())) {
            throw new GlobalExceptionHandler.ValidationException("价格必须大于等于0");
        }
        if (scenicSpot.getStock() != null && !ValidationUtils.isValidStock(scenicSpot.getStock())) {
            throw new GlobalExceptionHandler.ValidationException("库存必须大于等于0");
        }
        if (scenicSpot.getRating() != null && !ValidationUtils.isValidRating(scenicSpot.getRating().doubleValue())) {
            throw new GlobalExceptionHandler.ValidationException("评分必须在0-5之间");
        }
        
        boolean result = scenicSpotService.updateById(scenicSpot);
        if (result) {
            return ApiResponse.success("景点更新成功");
        } else {
            throw new GlobalExceptionHandler.BusinessException("景点更新失败");
        }
    }

    @DeleteMapping("/admin/delete/{id}")
    public ApiResponse<?> delete(@PathVariable Long id) {
        if (id == null) {
            throw new GlobalExceptionHandler.ValidationException("景点ID不能为空");
        }
        
        boolean result = scenicSpotService.removeById(id);
        if (result) {
            return ApiResponse.success("景点删除成功");
        } else {
            throw new GlobalExceptionHandler.BusinessException("景点删除失败");
        }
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