package com.travel.service;

public interface ViewCountService {
    /**
     * 增加浏览量
     * @param entityType 实体类型 (scenic_spot, hotel, food, route)
     * @param entityId 实体ID
     * @param userId 用户ID (可选)
     * @param userAgent 用户代理
     * @param ipAddress IP地址
     * @return 是否成功增加浏览量
     */
    boolean incrementViewCount(String entityType, String entityId, String userId, String userAgent, String ipAddress);
    
    /**
     * 获取浏览量
     * @param entityType 实体类型
     * @param entityId 实体ID
     * @return 浏览量
     */
    int getViewCount(String entityType, String entityId);
    
    /**
     * 同步缓存到数据库
     * @param entityType 实体类型
     * @param entityId 实体ID
     * @return 是否同步成功
     */
    boolean syncToDatabase(String entityType, String entityId);
    
    /**
     * 清理过期的防重复点击记录
     */
    void cleanupExpiredRecords();
}