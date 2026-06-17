package com.travel.controller;

import com.travel.common.Result;
import com.travel.entity.Collection;
import com.travel.service.CollectionService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/collection")
public class CollectionController {

    private static final Logger log = LoggerFactory.getLogger(CollectionController.class);

    @Autowired
    private CollectionService collectionService;

    @PostMapping("/add")
    public Result addCollection(@RequestBody Collection collection) {
        try {
            boolean success = collectionService.addCollection(collection);
            return success ? Result.success() : Result.error("收藏失败");
        } catch (Exception e) {
            log.error("[添加收藏] 失败: {}", e.getMessage(), e);
            return Result.error("收藏失败: " + e.getMessage());
        }
    }

    @DeleteMapping("/delete")
    public Result deleteCollection(@RequestParam Long userId, @RequestParam(required = false) Long scenicSpotId, @RequestParam(required = false) Long hotelId, @RequestParam(required = false) Long routeId) {
        try {
            boolean success = collectionService.deleteCollection(userId, scenicSpotId, hotelId, routeId);
            return success ? Result.success() : Result.error("取消收藏失败");
        } catch (Exception e) {
            log.error("[取消收藏] 失败: {}", e.getMessage(), e);
            return Result.error("取消收藏失败: " + e.getMessage());
        }
    }

    @GetMapping("/user/{userId}")
    public Result getUserCollections(@PathVariable Long userId, @RequestParam int page, @RequestParam int pageSize) {
        try {
            List<Collection> collections = collectionService.getUserCollections(userId, page, pageSize);
            long total = collectionService.countUserCollections(userId);
            return Result.success(collections, total);
        } catch (Exception e) {
            log.error("[获取收藏列表] 失败, userId={}: {}", userId, e.getMessage(), e);
            return Result.error("获取收藏列表失败: " + e.getMessage());
        }
    }

    @GetMapping("/check")
    public Result checkCollection(@RequestParam Long userId, @RequestParam(required = false) Long scenicSpotId, @RequestParam(required = false) Long hotelId, @RequestParam(required = false) Long routeId) {
        try {
            boolean isCollected = collectionService.checkCollection(userId, scenicSpotId, hotelId, routeId);
            return Result.success(isCollected);
        } catch (Exception e) {
            log.error("[检查收藏状态] 失败: {}", e.getMessage(), e);
            return Result.error("检查收藏状态失败: " + e.getMessage());
        }
    }
}
