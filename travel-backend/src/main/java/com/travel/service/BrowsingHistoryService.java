package com.travel.service;

import com.travel.entity.BrowsingHistory;
import java.util.List;

public interface BrowsingHistoryService {
    // 添加浏览历史
    BrowsingHistory addBrowsingHistory(Long userId, String targetType, Long targetId);
    
    // 获取用户的浏览历史列表
    List<BrowsingHistory> getBrowsingHistoryByUserId(Long userId, int limit);
    
    // 清空用户的浏览历史
    boolean clearBrowsingHistory(Long userId);
}
