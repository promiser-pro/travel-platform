package com.travel.util;

import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicInteger;

/**
 * 速率限制器
 * 用于限制用户在一定时间内的操作频率，防止滥用
 */
public class RateLimiter {

    // 存储用户的请求记录
    private final Map<String, UserRequestRecord> requestRecords = new ConcurrentHashMap<>();

    // 默认限制配置
    private static final int DEFAULT_MAX_REQUESTS = 10; // 默认最大请求数
    private static final long DEFAULT_TIME_WINDOW = 60000; // 默认时间窗口（1分钟）
    private static final long DEFAULT_COOLDOWN_PERIOD = 300000; // 默认冷却时间（5分钟）

    // 评论相关的限制配置
    private static final int COMMENT_MAX_REQUESTS = 5; // 评论最大请求数
    private static final long COMMENT_TIME_WINDOW = 60000; // 评论时间窗口（1分钟）
    private static final long COMMENT_COOLDOWN_PERIOD = 300000; // 评论冷却时间（5分钟）

    /**
     * 用户请求记录
     */
    private static class UserRequestRecord {
        private final AtomicInteger requestCount = new AtomicInteger(0);
        private volatile long firstRequestTime = System.currentTimeMillis();
        private volatile long lastRequestTime = System.currentTimeMillis();
        private volatile boolean isBlocked = false;
        private volatile long blockEndTime = 0;

        public boolean isBlocked() {
            if (isBlocked && System.currentTimeMillis() > blockEndTime) {
                // 封锁时间已过，重置状态
                isBlocked = false;
                requestCount.set(0);
                firstRequestTime = System.currentTimeMillis();
                return false;
            }
            return isBlocked;
        }

        public void block(long duration) {
            isBlocked = true;
            blockEndTime = System.currentTimeMillis() + duration;
        }

        public boolean incrementRequest(int maxRequests, long timeWindow) {
            long currentTime = System.currentTimeMillis();

            // 检查是否需要重置计数器（时间窗口已过）
            if (currentTime - firstRequestTime > timeWindow) {
                requestCount.set(0);
                firstRequestTime = currentTime;
            }

            // 增加请求计数
            int currentCount = requestCount.incrementAndGet();
            lastRequestTime = currentTime;

            return currentCount <= maxRequests;
        }

        public int getRequestCount() {
            return requestCount.get();
        }

        public long getLastRequestTime() {
            return lastRequestTime;
        }
    }

    /**
     * 检查是否允许请求
     * @param userId 用户ID
     * @param actionType 操作类型
     * @return true表示允许请求，false表示请求被限制
     */
    public boolean allowRequest(String userId, String actionType) {
        String key = userId + ":" + actionType;
        UserRequestRecord record = requestRecords.computeIfAbsent(key, k -> new UserRequestRecord());

        // 检查是否被封锁
        if (record.isBlocked()) {
            return false;
        }

        // 根据操作类型获取限制配置
        int maxRequests = getMaxRequests(actionType);
        long timeWindow = getTimeWindow(actionType);
        long cooldownPeriod = getCooldownPeriod(actionType);

        // 检查是否超过限制
        if (!record.incrementRequest(maxRequests, timeWindow)) {
            // 超过限制，封锁用户
            record.block(cooldownPeriod);
            return false;
        }

        return true;
    }

    /**
     * 获取指定操作类型的最大请求数
     * @param actionType 操作类型
     * @return 最大请求数
     */
    private int getMaxRequests(String actionType) {
        switch (actionType) {
            case "comment":
            case "review":
                return COMMENT_MAX_REQUESTS;
            default:
                return DEFAULT_MAX_REQUESTS;
        }
    }

    /**
     * 获取指定操作类型的时间窗口
     * @param actionType 操作类型
     * @return 时间窗口（毫秒）
     */
    private long getTimeWindow(String actionType) {
        switch (actionType) {
            case "comment":
            case "review":
                return COMMENT_TIME_WINDOW;
            default:
                return DEFAULT_TIME_WINDOW;
        }
    }

    /**
     * 获取指定操作类型的冷却时间
     * @param actionType 操作类型
     * @return 冷却时间（毫秒）
     */
    private long getCooldownPeriod(String actionType) {
        switch (actionType) {
            case "comment":
            case "review":
                return COMMENT_COOLDOWN_PERIOD;
            default:
                return DEFAULT_COOLDOWN_PERIOD;
        }
    }

    /**
     * 获取用户剩余的可请求次数
     * @param userId 用户ID
     * @param actionType 操作类型
     * @return 剩余请求次数，-1表示被封锁
     */
    public int getRemainingRequests(String userId, String actionType) {
        String key = userId + ":" + actionType;
        UserRequestRecord record = requestRecords.get(key);

        if (record == null) {
            return getMaxRequests(actionType);
        }

        if (record.isBlocked()) {
            return -1;
        }

        int maxRequests = getMaxRequests(actionType);
        return Math.max(0, maxRequests - record.getRequestCount());
    }

    /**
     * 获取用户被封锁的剩余时间
     * @param userId 用户ID
     * @param actionType 操作类型
     * @return 剩余封锁时间（毫秒），0表示未被封锁
     */
    public long getBlockRemainingTime(String userId, String actionType) {
        String key = userId + ":" + actionType;
        UserRequestRecord record = requestRecords.get(key);

        if (record == null || !record.isBlocked()) {
            return 0;
        }

        return Math.max(0, record.blockEndTime - System.currentTimeMillis());
    }

    /**
     * 清理过期的请求记录
     * 建议定期调用此方法清理内存
     */
    public void cleanupExpiredRecords() {
        long currentTime = System.currentTimeMillis();
        requestRecords.entrySet().removeIf(entry -> {
            UserRequestRecord record = entry.getValue();
            // 删除超过10分钟没有活动的记录
            return currentTime - record.getLastRequestTime() > 600000;
        });
    }

    // 单例模式
    private static final RateLimiter INSTANCE = new RateLimiter();

    public static RateLimiter getInstance() {
        return INSTANCE;
    }

    private RateLimiter() {
        // 启动定时清理任务
        startCleanupTask();
    }

    /**
     * 启动定时清理任务
     */
    private void startCleanupTask() {
        Thread cleanupThread = new Thread(() -> {
            while (true) {
                try {
                    Thread.sleep(300000); // 每5分钟清理一次
                    cleanupExpiredRecords();
                } catch (InterruptedException e) {
                    Thread.currentThread().interrupt();
                    break;
                }
            }
        });
        cleanupThread.setDaemon(true);
        cleanupThread.start();
    }
}
