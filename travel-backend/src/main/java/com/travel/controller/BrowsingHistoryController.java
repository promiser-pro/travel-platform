package com.travel.controller;

import com.travel.entity.BrowsingHistory;
import com.travel.service.BrowsingHistoryService;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/history")
public class BrowsingHistoryController {

    @Autowired
    private BrowsingHistoryService browsingHistoryService;

    @PostMapping("/add")
    public BrowsingHistory addHistory(@RequestBody Map<String, Object> params, HttpServletRequest request) {
        Long userId = (Long) request.getAttribute("userId");
        String targetType = params.get("targetType").toString();
        Long targetId = Long.valueOf(params.get("targetId").toString());
        return browsingHistoryService.addBrowsingHistory(userId, targetType, targetId);
    }

    @GetMapping("/list")
    public List<BrowsingHistory> getHistory(@RequestParam(defaultValue = "20") int limit, HttpServletRequest request) {
        Long userId = (Long) request.getAttribute("userId");
        return browsingHistoryService.getBrowsingHistoryByUserId(userId, limit);
    }

    @DeleteMapping("/clear")
    public boolean clearHistory(HttpServletRequest request) {
        Long userId = (Long) request.getAttribute("userId");
        return browsingHistoryService.clearBrowsingHistory(userId);
    }
}
