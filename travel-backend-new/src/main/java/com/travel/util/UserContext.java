package com.travel.util;

/**
 * 用户上下文工具类
 * 用于获取当前登录用户ID
 */
public class UserContext {
    
    private static final ThreadLocal<Long> userIdHolder = new ThreadLocal<>();
    
    /**
     * 设置当前用户ID
     */
    public static void setUser(Long userId) {
        userIdHolder.set(userId);
    }
    
    /**
     * 获取当前用户ID
     */
    public static Long getUser() {
        return userIdHolder.get();
    }
    
    /**
     * 清除当前用户ID
     */
    public static void clear() {
        userIdHolder.remove();
    }
}
