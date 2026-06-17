package com.travel.config;

import com.travel.service.ViewCountService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

@Component
public class ScheduledTasks {

    @Autowired
    private ViewCountService viewCountService;
    
    /**
     * 每小时清理一次过期的点击记录
     */
    @Scheduled(cron = "0 0 * * * *") // 每小时执行一次
    public void cleanupExpiredClickRecords() {
        System.out.println("执行定时任务：清理过期的点击记录");
        viewCountService.cleanupExpiredRecords();
    }
    
    /**
     * 每天凌晨同步缓存到数据库
     */
    @Scheduled(cron = "0 0 0 * * *") // 每天凌晨执行一次
    public void syncViewCountToDatabase() {
        System.out.println("执行定时任务：同步浏览量缓存到数据库");
        // 这里可以实现批量同步逻辑
        // 例如从Redis中获取所有浏览量缓存，然后同步到数据库
    }
}