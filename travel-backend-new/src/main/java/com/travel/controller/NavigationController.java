package com.travel.controller;

import com.travel.entity.CrowdData;
import com.travel.entity.Poi;
import com.travel.entity.ScenicMap;
import com.travel.service.CrowdDataService;
import com.travel.service.PoiService;
import com.travel.service.ScenicMapService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * 智能导览Controller
 */
@RestController
@RequestMapping("/api/navigation")
public class NavigationController {

    @Autowired
    private ScenicMapService scenicMapService;

    @Autowired
    private PoiService poiService;

    @Autowired
    private CrowdDataService crowdDataService;

    /**
     * 获取景区地图信息
     * @param scenicId 景点ID
     * @return 地图信息
     */
    @GetMapping("/map/{scenicId}")
    public Map<String, Object> getScenicMap(@PathVariable Long scenicId) {
        ScenicMap map = scenicMapService.getByScenicId(scenicId);
        Map<String, Object> result = new HashMap<>();
        result.put("success", true);
        result.put("data", map);
        return result;
    }

    /**
     * 获取景区POI列表
     * @param scenicId 景点ID
     * @return POI列表
     */
    @GetMapping("/poi/{scenicId}")
    public Map<String, Object> getPoiList(@PathVariable Long scenicId) {
        List<Poi> poiList = poiService.getByScenicId(scenicId);
        Map<String, Object> result = new HashMap<>();
        result.put("success", true);
        result.put("data", poiList);
        return result;
    }

    /**
     * 获取景区指定类型的POI列表
     * @param scenicId 景点ID
     * @param type POI类型
     * @return POI列表
     */
    @GetMapping("/poi/{scenicId}/type/{type}")
    public Map<String, Object> getPoiListByType(@PathVariable Long scenicId, @PathVariable Integer type) {
        List<Poi> poiList = poiService.getByScenicIdAndType(scenicId, type);
        Map<String, Object> result = new HashMap<>();
        result.put("success", true);
        result.put("data", poiList);
        return result;
    }

    /**
     * 获取景区实时人流数据
     * @param scenicId 景点ID
     * @return 人流数据
     */
    @GetMapping("/crowd/{scenicId}")
    public Map<String, Object> getCrowdData(@PathVariable Long scenicId) {
        CrowdData crowdData = crowdDataService.getLatestByScenicId(scenicId);
        if (crowdData == null) {
            // 如果没有数据，生成默认数据
            crowdData = crowdDataService.updateCrowdData(scenicId);
        }
        Map<String, Object> result = new HashMap<>();
        result.put("success", true);
        result.put("data", crowdData);
        return result;
    }

    /**
     * 更新景区人流数据（模拟）
     * @param scenicId 景点ID
     * @return 更新后的人流数据
     */
    @PostMapping("/crowd/{scenicId}")
    public Map<String, Object> updateCrowdData(@PathVariable Long scenicId) {
        CrowdData crowdData = crowdDataService.updateCrowdData(scenicId);
        Map<String, Object> result = new HashMap<>();
        result.put("success", true);
        result.put("data", crowdData);
        return result;
    }

    /**
     * 计算两个POI之间的最短路径
     * @param startId 起点POI ID
     * @param endId 终点POI ID
     * @return 路径信息
     */
    @GetMapping("/route/calculate")
    public Map<String, Object> calculateRoute(@RequestParam Long startId, @RequestParam Long endId) {
        // 这里实现简单的路径计算逻辑
        // 实际项目中可能需要使用图算法（如Dijkstra算法）
        Poi startPoi = poiService.getById(startId);
        Poi endPoi = poiService.getById(endId);
        
        if (startPoi == null || endPoi == null) {
            Map<String, Object> result = new HashMap<>();
            result.put("success", false);
            result.put("message", "起点或终点POI不存在");
            return result;
        }
        
        // 计算两点之间的直线距离（实际项目中可能需要更复杂的路径计算）
        double distance = calculateDistance(startPoi.getLat(), startPoi.getLng(), endPoi.getLat(), endPoi.getLng());
        
        Map<String, Object> route = new HashMap<>();
        route.put("startPoi", startPoi);
        route.put("endPoi", endPoi);
        route.put("distance", distance);
        route.put("estimatedTime", distance / 50); // 假设步行速度为50米/分钟
        
        Map<String, Object> result = new HashMap<>();
        result.put("success", true);
        result.put("data", route);
        return result;
    }

    /**
     * 计算两点之间的直线距离（单位：米）
     * @param lat1 起点纬度
     * @param lng1 起点经度
     * @param lat2 终点纬度
     * @param lng2 终点经度
     * @return 距离（米）
     */
    private double calculateDistance(double lat1, double lng1, double lat2, double lng2) {
        final int R = 6371000; // 地球半径（米）
        double latDistance = Math.toRadians(lat2 - lat1);
        double lngDistance = Math.toRadians(lng2 - lng1);
        double a = Math.sin(latDistance / 2) * Math.sin(latDistance / 2)
                + Math.cos(Math.toRadians(lat1)) * Math.cos(Math.toRadians(lat2))
                * Math.sin(lngDistance / 2) * Math.sin(lngDistance / 2);
        double c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        return R * c;
    }

}