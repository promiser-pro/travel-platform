package com.travel.service;

import java.util.concurrent.TimeUnit;

public interface RedisService {
    void set(String key, Object value);
    void set(String key, Object value, long timeout, TimeUnit unit);
    void set(String key, Object value, long timeoutSeconds);
    Object get(String key);
    <T> T get(String key, Class<T> clazz);
    Boolean delete(String key);
    Boolean hasKey(String key);
    Boolean expire(String key, long timeout, TimeUnit unit);
    Long getExpire(String key);
    void deleteByPattern(String pattern);
}
