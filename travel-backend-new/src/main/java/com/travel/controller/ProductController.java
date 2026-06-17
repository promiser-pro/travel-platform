package com.travel.controller;

import com.travel.common.Result;
import com.travel.entity.*;
import com.travel.service.*;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/products")
public class ProductController {

    private static final Logger log = LoggerFactory.getLogger(ProductController.class);

    @Autowired
    private ProductService productService;

    /**
     * 获取产品列表
     * @param type 产品类型：attraction, hotel, restaurant
     * @param page 页码
     * @param limit 每页数量
     * @return 产品列表
     */
    @GetMapping
    public Result getProducts(@RequestParam(required = false) String type, 
                             @RequestParam(defaultValue = "1") int page, 
                             @RequestParam(defaultValue = "10") int limit) {
        try {
            Map<String, Object> result = productService.getProducts(type, page, limit);
            return Result.success(result);
        } catch (Exception e) {
            log.error("[产品列表] 查询失败: {}", e.getMessage(), e);
            return Result.error("获取产品列表失败");
        }
    }

    /**
     * 获取产品详情
     * @param slug 产品 slug
     * @return 产品详情
     */
    @GetMapping("/{slug}")
    public Result getProductBySlug(@PathVariable String slug) {
        try {
            Map<String, Object> result = productService.getProductBySlug(slug);
            if (result == null) {
                return Result.error("产品不存在");
            }
            return Result.success(result);
        } catch (Exception e) {
            log.error("[产品详情] 查询失败, slug={}: {}", slug, e.getMessage(), e);
            return Result.error("获取产品详情失败");
        }
    }

    /**
     * 获取相关推荐
     * @param id 产品 ID
     * @return 相关推荐列表
     */
    @GetMapping("/{id}/related")
    public Result getRelatedProducts(@PathVariable Long id) {
        try {
            List<Product> relatedProducts = productService.getRelatedProducts(id);
            return Result.success(relatedProducts);
        } catch (Exception e) {
            log.error("[相关推荐] 查询失败, id={}: {}", id, e.getMessage(), e);
            return Result.error("获取相关推荐失败");
        }
    }

    /**
     * 获取热门产品
     * @param type 产品类型：attraction, hotel, restaurant, tour
     * @param region 地区：domestic（国内）或 international（国外）
     * @param limit 限制数量
     * @return 热门产品列表
     */
    @GetMapping("/hot")
    public Result getHotProducts(@RequestParam(required = false) String type, 
                                @RequestParam(required = false) String region, 
                                @RequestParam(defaultValue = "6") int limit) {
        try {
            List<Product> hotProducts;
            if (region != null && "attraction".equals(type)) {
                hotProducts = productService.getHotAttractionsByRegion(type, region, limit);
            } else if (region != null) {
                hotProducts = productService.getHotProductsByRegion(type, region, limit);
            } else {
                hotProducts = productService.getHotProducts(type, limit);
            }
            return Result.success(hotProducts);
        } catch (Exception e) {
            log.error("[热门产品] 查询失败: {}", e.getMessage(), e);
            return Result.error("获取热门产品失败");
        }
    }
}
