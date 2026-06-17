package com.travel.utils;

import com.travel.common.ErrorCode;
import org.springframework.stereotype.Component;

import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicLong;
import java.util.concurrent.atomic.AtomicInteger;

/**
 * Token监控服务
 */
@Component
public class TokenMonitor {

    private static final String CLASS_NAME = TokenMonitor.class.getName();
    
    // token使用统计
    private final ConcurrentHashMap<String, AtomicLong> tokenUsageStats = new ConcurrentHashMap<>();
    
    // 异常token尝试统计
    private final AtomicInteger invalidTokenAttempts = new AtomicInteger(0);
    
    // 连续异常尝试阈值
    private static final int INVALID_TOKEN_THRESHOLD = 5;
    
    /**
     * 记录token使用
     * @param username 用户名
     */
    public void recordTokenUsage(String username) {
        tokenUsageStats.computeIfAbsent(username, k -> new AtomicLong(0)).incrementAndGet();
        LoggingUtils.debug(CLASS_NAME, "recordTokenUsage", "Token used by: " + username);
    }
    
    /**
     * 记录token生成
     * @param username 用户名
     */
    public void recordTokenGeneration(String username) {
        LoggingUtils.info(CLASS_NAME, "recordTokenGeneration", "Token generated for: " + username);
    }
    
    /**
     * 记录token刷新
     * @param username 用户名
     */
    public void recordTokenRefresh(String username) {
        LoggingUtils.info(CLASS_NAME, "recordTokenRefresh", "Token refreshed for: " + username);
    }
    
    /**
     * 记录token过期
     * @param username 用户名
     */
    public void recordTokenExpiration(String username) {
        LoggingUtils.info(CLASS_NAME, "recordTokenExpiration", "Token expired for: " + username);
    }
    
    /**
     * 记录异常token尝试
     * @param token 异常token
     */
    public void recordInvalidTokenAttempt(String token) {
        int attempts = invalidTokenAttempts.incrementAndGet();
        LoggingUtils.warn(CLASS_NAME, "recordInvalidTokenAttempt", "Invalid token attempt: " + token);
        
        // 检查是否达到阈值，触发告警
        if (attempts % INVALID_TOKEN_THRESHOLD == 0) {
            AlertService.sendAlert("异常token尝试告警", 
                "检测到连续" + attempts + "次异常token尝试，可能存在安全风险");
        }
    }
    
    /**
     * 获取token使用统计
     * @param username 用户名
     * @return 使用次数
     */
    public long getTokenUsageCount(String username) {
        AtomicLong count = tokenUsageStats.get(username);
        return count != null ? count.get() : 0;
    }
    
    /**
     * 获取异常token尝试次数
     * @return 异常尝试次数
     */
    public int getInvalidTokenAttempts() {
        return invalidTokenAttempts.get();
    }
    
    /**
     * 重置异常token尝试计数
     */
    public void resetInvalidTokenAttempts() {
        invalidTokenAttempts.set(0);
        LoggingUtils.info(CLASS_NAME, "resetInvalidTokenAttempts", "Invalid token attempts reset");
    }
}