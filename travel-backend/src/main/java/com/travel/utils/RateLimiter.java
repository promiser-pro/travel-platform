package com.travel.utils;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.stereotype.Component;

import java.util.concurrent.TimeUnit;

@Component
public class RateLimiter {

    @Autowired
    private RedisTemplate<String, Object> redisTemplate;

    private static final int MAX_ATTEMPTS = 5;
    private static final int WINDOW_MINUTES = 10;
    private static final int LOCK_MINUTES = 15;

    public boolean isAllowed(String key) {
        try {
            String attemptsKey = "login:attempts:" + key;
            String lockKey = "login:lock:" + key;

            // 检查是否被锁定
            if (redisTemplate.hasKey(lockKey)) {
                return false;
            }

            // 检查尝试次数
            Object attemptsObj = redisTemplate.opsForValue().get(attemptsKey);
            Integer attempts = attemptsObj != null ? (Integer) attemptsObj : null;
            if (attempts == null) {
                // 第一次尝试，设置计数器
                redisTemplate.opsForValue().set(attemptsKey, 1, WINDOW_MINUTES, TimeUnit.MINUTES);
                return true;
            } else if (attempts < MAX_ATTEMPTS) {
                // 尝试次数未达到上限，增加计数
                redisTemplate.opsForValue().increment(attemptsKey);
                return true;
            } else {
                // 尝试次数达到上限，锁定账户
                redisTemplate.opsForValue().set(lockKey, 1, LOCK_MINUTES, TimeUnit.MINUTES);
                // 清除尝试计数
                redisTemplate.delete(attemptsKey);
                return false;
            }
        } catch (Exception e) {
            // Redis不可用时，默认允许登录尝试
            return true;
        }
    }

    public void resetAttempts(String key) {
        try {
            String attemptsKey = "login:attempts:" + key;
            String lockKey = "login:lock:" + key;
            redisTemplate.delete(attemptsKey);
            redisTemplate.delete(lockKey);
        } catch (Exception e) {
            // Redis不可用时，忽略操作
        }
    }

    public String getLockStatus(String key) {
        try {
            String lockKey = "login:lock:" + key;
            if (redisTemplate.hasKey(lockKey)) {
                Long ttl = redisTemplate.getExpire(lockKey, TimeUnit.MINUTES);
                return "账户已被锁定，" + ttl + "分钟后可重试";
            }
        } catch (Exception e) {
            // Redis不可用时，默认返回未锁定
        }
        return null;
    }
}