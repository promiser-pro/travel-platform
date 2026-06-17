package com.travel.controller;

import com.travel.common.Result;
import com.travel.entity.ScenicSpot;
import com.travel.entity.Route;
import com.travel.entity.Hotel;
import com.travel.service.ScenicSpotService;
import com.travel.service.RouteService;
import com.travel.service.HotelService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.*;

@RestController
@RequestMapping("/api/search")
public class SearchController {

    @Autowired
    private ScenicSpotService scenicSpotService;

    @Autowired
    private RouteService routeService;

    @Autowired
    private HotelService hotelService;

    @GetMapping("/fulltext")
    public Result fulltextSearch(@RequestParam String keyword, @RequestParam int page, @RequestParam int pageSize) {
        // 模拟全文搜索结果
        List<Object> results = new ArrayList<>();

        // 搜索景点
        List<ScenicSpot> scenicSpots = scenicSpotService.search(keyword, page, pageSize);
        results.addAll(scenicSpots);

        // 搜索线路
        List<Route> routes = routeService.search(keyword, page, pageSize);
        results.addAll(routes);

        // 搜索酒店
        List<Hotel> hotels = hotelService.search(keyword, page, pageSize);
        results.addAll(hotels);

        return Result.success(results, results.size());
    }

    @GetMapping("/advanced")
    public Result advancedSearch(
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) String region,
            @RequestParam(required = false) Double minPrice,
            @RequestParam(required = false) Double maxPrice,
            @RequestParam(required = false) Double minRating,
            @RequestParam(required = false) String type,
            @RequestParam int page,
            @RequestParam int pageSize) {
        // 模拟高级搜索结果
        List<Object> results = new ArrayList<>();

        // 这里应该根据筛选条件查询相应的数据
        // 为了演示，返回模拟数据
        results.addAll(scenicSpotService.search(keyword, page, pageSize));
        results.addAll(routeService.search(keyword, page, pageSize));
        results.addAll(hotelService.search(keyword, page, pageSize));

        return Result.success(results, results.size());
    }

    @GetMapping("/hot")
    public Result getHotSearch() {
        // 模拟热门搜索词
        List<String> hotWords = Arrays.asList(
                "故宫博物院", "八达岭长城", "颐和园", "黄山", "西湖",
                "上海迪士尼", "秦始皇兵马俑", "三亚亚龙湾", "成都大熊猫基地", "苏州园林"
        );
        return Result.success(hotWords);
    }

    @GetMapping("/suggest")
    public Result getSearchSuggestions(@RequestParam String keyword) {
        // 模拟搜索联想
        List<String> suggestions = new ArrayList<>();
        if (keyword.contains("故宫")) {
            suggestions.add("故宫博物院");
            suggestions.add("故宫门票");
            suggestions.add("故宫开放时间");
        } else if (keyword.contains("长城")) {
            suggestions.add("八达岭长城");
            suggestions.add("慕田峪长城");
            suggestions.add("长城攻略");
        } else if (keyword.contains("西湖")) {
            suggestions.add("西湖");
            suggestions.add("西湖十景");
            suggestions.add("西湖游船");
        } else if (keyword.contains("黄山")) {
            suggestions.add("黄山");
            suggestions.add("黄山云海");
            suggestions.add("黄山攻略");
        } else if (keyword.contains("迪士尼")) {
            suggestions.add("上海迪士尼乐园");
            suggestions.add("迪士尼门票");
            suggestions.add("迪士尼攻略");
        }
        return Result.success(suggestions);
    }
}
