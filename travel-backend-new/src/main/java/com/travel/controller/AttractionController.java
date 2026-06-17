package com.travel.controller;

import com.travel.common.Result;
import com.travel.entity.Product;
import com.travel.service.ProductService;
import com.travel.service.HotelService;
import com.travel.service.FoodService;
import com.travel.service.RouteService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/attractions")
public class AttractionController {

    private static final Logger log = LoggerFactory.getLogger(AttractionController.class);

    @Autowired
    private ProductService productService;

    @Autowired
    private HotelService hotelService;

    @Autowired
    private FoodService foodService;

    @Autowired
    private RouteService routeService;

    /**
     * 获取景点详情
     * @param slug 景点 slug
     * @return 景点详情
     */
    @GetMapping("/{slug}")
    public Result getAttractionBySlug(@PathVariable String slug) {
        log.debug("[景点详情] slug={}", slug);
        try {
            Map<String, Object> result = productService.getAttractionBySlug(slug);
            if (result == null) {
                log.warn("[景点详情] 景点不存在: {}", slug);
                return Result.error("景点不存在");
            }
            return Result.success(result);
        } catch (Exception e) {
            log.error("[景点详情] 查询失败, slug={}: {}", slug, e.getMessage(), e);
            return Result.error("获取景点详情失败: " + e.getMessage());
        }
    }

    /**
     * 获取周边推荐
     * @param slug 景点 slug
     * @param type 推荐类型：hotel, restaurant
     * @param limit 限制数量
     * @return 周边推荐列表
     */
    @GetMapping("/{slug}/nearby")
    public Result getNearbyRecommendations(@PathVariable String slug, 
                                         @RequestParam String type, 
                                         @RequestParam(defaultValue = "6") int limit) {
        try {
            List<Map<String, Object>> recommendations = productService.getNearbyRecommendations(slug, type, limit);
            return Result.success(recommendations);
        } catch (Exception e) {
            log.error("[周边推荐] 查询失败, slug={}, type={}: {}", slug, type, e.getMessage(), e);
            return Result.error("获取周边推荐失败");
        }
    }

    /**
     * 获取相关线路
     * @param slug 景点 slug
     * @param limit 限制数量
     * @return 相关线路列表
     */
    @GetMapping("/{slug}/related/tours")
    public Result getRelatedTours(@PathVariable String slug, 
                                @RequestParam(defaultValue = "4") int limit) {
        try {
            List<Map<String, Object>> tours = productService.getRelatedTours(slug, limit);
            return Result.success(tours);
        } catch (Exception e) {
            log.error("[相关线路] 查询失败, slug={}: {}", slug, e.getMessage(), e);
            return Result.error("获取相关线路失败");
        }
    }

    /**
     * 获取相关游记
     * @param slug 景点 slug
     * @param limit 限制数量
     * @return 相关游记列表
     */
    @GetMapping("/{slug}/related-posts")
    public Result getRelatedPosts(@PathVariable String slug, 
                                @RequestParam(defaultValue = "4") int limit) {
        try {
            List<Map<String, Object>> posts = productService.getRelatedPosts(slug, limit);
            return Result.success(posts);
        } catch (Exception e) {
            log.error("[相关游记] 查询失败, slug={}: {}", slug, e.getMessage(), e);
            return Result.error("获取相关游记失败");
        }
    }
    
    /**
     * 获取热门景点（按地区）
     * @param region 地区：domestic（国内）或 international（国外）
     * @param limit 限制数量
     * @return 热门景点列表
     */
    @GetMapping("/hot")
    public Result getHotAttractionsByRegion(@RequestParam String region, 
                                         @RequestParam(defaultValue = "6") int limit) {
        try {
            List<Product> attractions = productService.getHotAttractionsByRegion("attraction", region, limit);
            return Result.success(attractions);
        } catch (Exception e) {
            log.error("[热门景点] 查询失败, region={}: {}", region, e.getMessage(), e);
            return Result.error("获取热门景点失败");
        }
    }
}
