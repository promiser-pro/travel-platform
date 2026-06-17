package com.travel.controller;

import com.travel.common.Result;
import com.travel.entity.Review;
import com.travel.entity.ScenicSpot;
import com.travel.entity.TicketType;
import com.travel.service.ReviewService;
import com.travel.service.ScenicSpotService;
import com.travel.service.TicketTypeService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/scenic-spot")
public class ScenicSpotController {

    private static final Logger log = LoggerFactory.getLogger(ScenicSpotController.class);

    @Autowired
    private ScenicSpotService scenicSpotService;
    @Autowired
    private TicketTypeService ticketTypeService;
    @Autowired
    private ReviewService reviewService;

    @GetMapping("/list")
    public Result list(
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) String region,
            @RequestParam(required = false) String type,
            @RequestParam(required = false) String sort,
            @RequestParam(defaultValue = "1") Integer page,
            @RequestParam(defaultValue = "10") Integer size) {
        List<ScenicSpot> spots = scenicSpotService.findByCondition(keyword, region, type, sort, page, size);
        long total = scenicSpotService.countByCondition(keyword, region, type);
        return Result.success(spots, total);
    }

    @GetMapping("/detail/{id}")
    public Result detail(@PathVariable Long id) {
        log.debug("[景点详情] id={}", id);
        scenicSpotService.incrementViewCount(id);
        
        ScenicSpot scenicSpot = scenicSpotService.getById(id);
        log.debug("[景点详情] 查询结果: {}", scenicSpot != null ? scenicSpot.getName() : "null");
        
        List<TicketType> ticketTypes = ticketTypeService.getByScenicSpotId(id);
        List<Review> reviews = reviewService.getByScenicSpotId(id, 1, 10);
        Map<String, Object> averageScores = reviewService.getAverageScores(id);
        
        Map<String, Object> result = new HashMap<>();
        result.put("scenicSpot", scenicSpot);
        result.put("ticketTypes", ticketTypes);
        result.put("reviews", reviews);
        result.put("averageScores", averageScores);
        
        return Result.success(result);
    }

    @GetMapping("/recommended")
    public Result getRecommended(@RequestParam(defaultValue = "5") Integer limit) {
        try {
            log.debug("[推荐景点] 查询数量: {}", limit);
            List<ScenicSpot> recommendedSpots = scenicSpotService.getRecommendedByViewCount(limit);
            log.debug("[推荐景点] 返回数量: {}", recommendedSpots.size());
            return Result.success(recommendedSpots);
        } catch (Exception e) {
            log.error("[推荐景点] 查询失败: {}", e.getMessage(), e);
            return Result.error("获取推荐景点失败: " + e.getMessage());
        }
    }

    @PostMapping("/increment-view/{id}")
    public Result incrementViewCount(@PathVariable Long id) {
        scenicSpotService.incrementViewCount(id);
        return Result.success();
    }

    @GetMapping("/recommended/detail")
    public Result getRecommendedDetail(@RequestParam(defaultValue = "5") Integer limit) {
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
        
        Map<String, Object> result = new HashMap<>();
        result.put("spots", spotsWithReason);
        result.put("total", spotsWithReason.size());
        result.put("message", "基于浏览人数和评分的智能推荐");
        return Result.success(result);
    }

    @GetMapping("/search")
    public Result search(
            @RequestParam String keyword,
            @RequestParam(defaultValue = "1") Integer page,
            @RequestParam(defaultValue = "10") Integer size) {
        return Result.success(scenicSpotService.search(keyword, page, size));
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PostMapping("/admin/add")
    public Result add(@RequestBody ScenicSpot scenicSpot) {
        return scenicSpotService.save(scenicSpot) ? Result.success() : Result.error("添加失败");
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PutMapping("/admin/update")
    public Result update(@RequestBody ScenicSpot scenicSpot) {
        return scenicSpotService.updateById(scenicSpot) ? Result.success() : Result.error("更新失败");
    }

    @PreAuthorize("hasRole('ADMIN')")
    @DeleteMapping("/admin/delete/{id}")
    public Result delete(@PathVariable Long id) {
        return scenicSpotService.removeById(id) ? Result.success() : Result.error("删除失败");
    }

    // 库存管理接口
    @PostMapping("/check-stock")
    public Result checkStock(@RequestParam Long scenicSpotId, @RequestParam Integer quantity) {
        boolean result = scenicSpotService.checkStock(scenicSpotId, quantity);
        return Result.success(result);
    }

    @PostMapping("/reduce-stock")
    public Result reduceStock(@RequestParam Long scenicSpotId, @RequestParam Integer quantity) {
        boolean result = scenicSpotService.reduceStock(scenicSpotId, quantity);
        return result ? Result.success() : Result.error("库存不足");
    }

    @PostMapping("/increase-stock")
    public Result increaseStock(@RequestParam Long scenicSpotId, @RequestParam Integer quantity) {
        boolean result = scenicSpotService.increaseStock(scenicSpotId, quantity);
        return result ? Result.success() : Result.error("操作失败");
    }
}