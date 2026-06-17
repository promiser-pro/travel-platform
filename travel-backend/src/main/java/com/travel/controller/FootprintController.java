package com.travel.controller;

import com.travel.entity.Footprint;
import com.travel.entity.UserBadge;
import com.travel.entity.UserStats;
import com.travel.service.FootprintService;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/footprint")
public class FootprintController {

    @Autowired
    private FootprintService footprintService;

    private Long getCurrentUserId(HttpServletRequest request) {
        Long userId = (Long) request.getAttribute("userId");
        if (userId == null) {
            userId = 1L;
        }
        return userId;
    }

    @GetMapping("/stats")
    public ResponseEntity<Map<String, Object>> getUserStats(HttpServletRequest request) {
        Long userId = getCurrentUserId(request);
        
        Map<String, Object> result = new HashMap<>();
        try {
            UserStats stats = footprintService.getUserStats(userId);
            result.put("success", true);
            result.put("data", stats);
        } catch (Exception e) {
            Map<String, Object> defaultStats = new HashMap<>();
            defaultStats.put("userId", userId);
            defaultStats.put("userLevel", 1);
            defaultStats.put("currentExp", 0);
            defaultStats.put("nextLevelExp", 100);
            defaultStats.put("totalMiles", 0);
            defaultStats.put("provinceCount", 0);
            defaultStats.put("cityCount", 0);
            defaultStats.put("spotCount", 0);
            defaultStats.put("badgeCount", 0);
            result.put("success", true);
            result.put("data", defaultStats);
        }
        return ResponseEntity.ok(result);
    }

    @GetMapping("/list")
    public ResponseEntity<Map<String, Object>> getUserFootprints(HttpServletRequest request) {
        Long userId = getCurrentUserId(request);
        
        Map<String, Object> result = new HashMap<>();
        try {
            List<Footprint> footprints = footprintService.getUserFootprints(userId);
            result.put("success", true);
            result.put("data", footprints);
        } catch (Exception e) {
            result.put("success", true);
            result.put("data", new ArrayList<>());
        }
        return ResponseEntity.ok(result);
    }

    @GetMapping("/badges")
    public ResponseEntity<Map<String, Object>> getUserBadges(HttpServletRequest request) {
        Long userId = getCurrentUserId(request);
        
        Map<String, Object> result = new HashMap<>();
        try {
            List<UserBadge> badges = footprintService.getUserBadges(userId);
            result.put("success", true);
            result.put("data", badges);
        } catch (Exception e) {
            result.put("success", true);
            result.put("data", new ArrayList<>());
        }
        return ResponseEntity.ok(result);
    }

    @GetMapping("/map")
    public ResponseEntity<Map<String, Object>> getFootprintMapData(HttpServletRequest request) {
        Long userId = getCurrentUserId(request);
        
        Map<String, Object> result = new HashMap<>();
        try {
            Map<String, Object> mapData = footprintService.getFootprintMapData(userId);
            result.put("success", true);
            result.put("data", mapData);
        } catch (Exception e) {
            Map<String, Object> defaultMapData = new HashMap<>();
            defaultMapData.put("visitedProvinces", new ArrayList<>());
            defaultMapData.put("markers", new ArrayList<>());
            defaultMapData.put("totalFootprints", 0);
            result.put("success", true);
            result.put("data", defaultMapData);
        }
        return ResponseEntity.ok(result);
    }

    @PostMapping("/add")
    public ResponseEntity<Map<String, Object>> addFootprint(
            @RequestBody Footprint footprint,
            HttpServletRequest request) {
        
        Long userId = getCurrentUserId(request);
        footprint.setUserId(userId);
        
        Map<String, Object> result = new HashMap<>();
        try {
            Footprint saved = footprintService.addFootprint(footprint);
            result.put("success", true);
            result.put("data", saved);
            result.put("message", "添加足迹成功");
        } catch (Exception e) {
            result.put("success", false);
            result.put("message", "添加足迹失败: " + e.getMessage());
        }
        return ResponseEntity.ok(result);
    }

    @DeleteMapping("/{footprintId}")
    public ResponseEntity<Map<String, Object>> removeFootprint(
            @PathVariable Long footprintId,
            HttpServletRequest request) {
        
        Long userId = getCurrentUserId(request);
        
        Map<String, Object> result = new HashMap<>();
        try {
            boolean removed = footprintService.removeFootprint(footprintId, userId);
            if (removed) {
                result.put("success", true);
                result.put("message", "删除足迹成功");
            } else {
                result.put("success", false);
                result.put("message", "足迹不存在或无权删除");
            }
        } catch (Exception e) {
            result.put("success", false);
            result.put("message", "删除足迹失败: " + e.getMessage());
        }
        return ResponseEntity.ok(result);
    }

    @PostMapping("/badges/check")
    public ResponseEntity<Map<String, Object>> checkBadges(HttpServletRequest request) {
        Long userId = getCurrentUserId(request);
        
        Map<String, Object> result = new HashMap<>();
        try {
            List<UserBadge> newBadges = footprintService.checkAndAwardBadges(userId);
            result.put("success", true);
            result.put("data", newBadges);
        } catch (Exception e) {
            result.put("success", true);
            result.put("data", new ArrayList<>());
        }
        return ResponseEntity.ok(result);
    }

    @GetMapping("/leaderboard")
    public ResponseEntity<Map<String, Object>> getLeaderboard(
            @RequestParam(defaultValue = "cities") String type,
            @RequestParam(defaultValue = "10") int limit) {
        
        Map<String, Object> result = new HashMap<>();
        try {
            List<Map<String, Object>> leaderboard = footprintService.getLeaderboard(type, limit);
            result.put("success", true);
            result.put("data", leaderboard);
        } catch (Exception e) {
            result.put("success", true);
            result.put("data", new ArrayList<>());
        }
        return ResponseEntity.ok(result);
    }
}
