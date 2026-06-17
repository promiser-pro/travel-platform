package com.travel.controller;

import com.travel.common.Result;
import com.travel.common.SecurityUtils;
import com.travel.dto.FootprintDTO;
import com.travel.dto.UserStatsDTO;
import com.travel.entity.UserBadge;
import com.travel.entity.UserFootprint;
import com.travel.service.FootprintService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/footprint")
public class FootprintController {

    private static final Logger logger = LoggerFactory.getLogger(FootprintController.class);

    @Autowired
    private FootprintService footprintService;

    @GetMapping("/stats")
    public Result getUserStats() {
        try {
            Long userId = SecurityUtils.getCurrentUserId();
            if (userId == null) {
                return Result.error(401, "请先登录");
            }
            
            UserStatsDTO stats = footprintService.getUserStats(userId);
            logger.info("[获取用户统计] userId={}, level={}, cities={}", 
                userId, stats.getUserLevel(), stats.getTotalCities());
            return Result.success(stats);
        } catch (Exception e) {
            logger.error("[获取用户统计] 失败: {}", e.getMessage(), e);
            return Result.error("获取用户统计失败: " + e.getMessage());
        }
    }

    @GetMapping("/list")
    public Result getUserFootprints() {
        try {
            Long userId = SecurityUtils.getCurrentUserId();
            if (userId == null) {
                return Result.error(401, "请先登录");
            }
            
            List<UserFootprint> footprints = footprintService.getUserFootprints(userId);
            logger.info("[获取足迹列表] userId={}, count={}", userId, footprints.size());
            return Result.success(footprints);
        } catch (Exception e) {
            logger.error("[获取足迹列表] 失败: {}", e.getMessage(), e);
            return Result.error("获取足迹列表失败: " + e.getMessage());
        }
    }

    @PostMapping("/add")
    public Result addFootprint(@RequestBody FootprintDTO dto) {
        try {
            Long userId = SecurityUtils.getCurrentUserId();
            if (userId == null) {
                return Result.error(401, "请先登录");
            }
            
            UserFootprint footprint = footprintService.addFootprint(userId, dto);
            logger.info("[添加足迹] userId={}, attraction={}", userId, dto.getAttractionName());
            return Result.success(footprint);
        } catch (Exception e) {
            logger.error("[添加足迹] 失败: {}", e.getMessage(), e);
            return Result.error("添加足迹失败: " + e.getMessage());
        }
    }

    @DeleteMapping("/{id}")
    public Result removeFootprint(@PathVariable Long id) {
        try {
            Long userId = SecurityUtils.getCurrentUserId();
            if (userId == null) {
                return Result.error(401, "请先登录");
            }
            
            footprintService.removeFootprint(userId, id);
            logger.info("[删除足迹] userId={}, footprintId={}", userId, id);
            return Result.success("删除成功");
        } catch (Exception e) {
            logger.error("[删除足迹] 失败: {}", e.getMessage(), e);
            return Result.error("删除足迹失败: " + e.getMessage());
        }
    }

    @GetMapping("/badges")
    public Result getUserBadges() {
        try {
            Long userId = SecurityUtils.getCurrentUserId();
            if (userId == null) {
                return Result.error(401, "请先登录");
            }
            
            List<UserBadge> badges = footprintService.getUserBadges(userId);
            logger.info("[获取徽章列表] userId={}, count={}", userId, badges.size());
            return Result.success(badges);
        } catch (Exception e) {
            logger.error("[获取徽章列表] 失败: {}", e.getMessage(), e);
            return Result.error("获取徽章列表失败: " + e.getMessage());
        }
    }

    @PostMapping("/badges/check")
    public Result checkBadges() {
        try {
            Long userId = SecurityUtils.getCurrentUserId();
            if (userId == null) {
                return Result.error(401, "请先登录");
            }
            
            List<UserBadge> newBadges = footprintService.checkAndAwardBadges(userId);
            logger.info("[检查徽章] userId={}, newBadges={}", userId, newBadges.size());
            return Result.success(newBadges);
        } catch (Exception e) {
            logger.error("[检查徽章] 失败: {}", e.getMessage(), e);
            return Result.error("检查徽章失败: " + e.getMessage());
        }
    }

    @GetMapping("/map-data")
    public Result getFootprintMapData() {
        try {
            Long userId = SecurityUtils.getCurrentUserId();
            if (userId == null) {
                return Result.error(401, "请先登录");
            }
            
            Map<String, Object> data = footprintService.getFootprintMapData(userId);
            logger.info("[获取足迹地图数据] userId={}", userId);
            return Result.success(data);
        } catch (Exception e) {
            logger.error("[获取足迹地图数据] 失败: {}", e.getMessage(), e);
            return Result.error("获取足迹地图数据失败: " + e.getMessage());
        }
    }

    @GetMapping("/share")
    public ResponseEntity<byte[]> generateSharePoster() {
        try {
            Long userId = SecurityUtils.getCurrentUserId();
            if (userId == null) {
                return ResponseEntity.status(401).build();
            }
            
            byte[] poster = footprintService.generateSharePoster(userId);
            
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.IMAGE_PNG);
            headers.setContentDispositionFormData("attachment", "footprint-poster.png");
            
            logger.info("[生成分享海报] userId={}", userId);
            return ResponseEntity.ok().headers(headers).body(poster);
        } catch (Exception e) {
            logger.error("[生成分享海报] 失败: {}", e.getMessage(), e);
            return ResponseEntity.internalServerError().build();
        }
    }

    @GetMapping("/leaderboard")
    public Result getLeaderboard(
            @RequestParam(defaultValue = "cities") String type,
            @RequestParam(defaultValue = "10") int limit) {
        try {
            Map<String, Object> leaderboard = footprintService.getLeaderboard(type, limit);
            return Result.success(leaderboard);
        } catch (Exception e) {
            logger.error("[获取排行榜] 失败: {}", e.getMessage(), e);
            return Result.error("获取排行榜失败: " + e.getMessage());
        }
    }
}
