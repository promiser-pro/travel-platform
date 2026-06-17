package com.travel.utils;

import org.springframework.stereotype.Component;

import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.TimeUnit;

@Component
public class CacheUtils {

    // 内存缓存，使用ConcurrentHashMap实现
    private Map<String, CacheEntry> cache = new ConcurrentHashMap<>();

    // 缓存条目类
    private static class CacheEntry {
        private Object value;
        private long expirationTime;

        public CacheEntry(Object value, long expirationTime) {
            this.value = value;
            this.expirationTime = expirationTime;
        }

        public Object getValue() {
            return value;
        }

        public boolean isExpired() {
            return System.currentTimeMillis() > expirationTime;
        }
    }

    // 设置缓存
    public void set(String key, Object value, long timeout, TimeUnit unit) {
        long expirationTime = System.currentTimeMillis() + unit.toMillis(timeout);
        cache.put(key, new CacheEntry(value, expirationTime));
    }

    // 设置缓存（默认30分钟）
    public void set(String key, Object value) {
        set(key, value, 30, TimeUnit.MINUTES);
    }

    // 设置缓存（秒为单位）
    public void set(String key, Object value, long timeoutSeconds) {
        set(key, value, timeoutSeconds, TimeUnit.SECONDS);
    }

    // 获取缓存
    public Object get(String key) {
        CacheEntry entry = cache.get(key);
        if (entry == null) {
            return null;
        }
        if (entry.isExpired()) {
            cache.remove(key);
            return null;
        }
        return entry.getValue();
    }

    // 删除缓存
    public void delete(String key) {
        cache.remove(key);
    }
    
    // 删除指定前缀的所有缓存
    public void deleteByPrefix(String prefix) {
        cache.entrySet().removeIf(entry -> entry.getKey().startsWith(prefix));
    }
    
    // 删除用户所有订单相关缓存
    public void clearUserOrderCache(Long userId) {
        String listPrefix = String.format("order:list:%d", userId);
        String detailPrefix = String.format("order:detail:%d", userId);
        deleteByPrefix(listPrefix);
        deleteByPrefix(detailPrefix);
    }

    // 检查缓存是否存在
    public boolean exists(String key) {
        CacheEntry entry = cache.get(key);
        if (entry == null) {
            return false;
        }
        if (entry.isExpired()) {
            cache.remove(key);
            return false;
        }
        return true;
    }

    // 缓存景点列表
    public static final String SCENIC_LIST_KEY = "scenic:list";
    // 缓存景点详情
    public static final String SCENIC_DETAIL_KEY = "scenic:detail:%d";
    // 缓存订单列表
    public static final String ORDER_LIST_KEY = "order:list:%d";
    // 缓存订单详情
    public static final String ORDER_DETAIL_KEY = "order:detail:%d";
    // 缓存用户信息
    public static final String USER_INFO_KEY = "user:info:%d";

    // 定期清理过期缓存（可由定时任务调用）
    public void cleanExpiredCache() {
        cache.entrySet().removeIf(entry -> entry.getValue().isExpired());
    }
}
