package com.travel.common;

/**
 * 错误码定义
 */
public enum ErrorCode {
    // 系统错误
    SYSTEM_ERROR(50000, "系统内部错误"),
    DATABASE_ERROR(50001, "数据库操作错误"),
    NETWORK_ERROR(50002, "网络连接错误"),
    
    // 认证错误
    UNAUTHORIZED(40000, "未授权访问"),
    INVALID_TOKEN(40001, "无效的token"),
    EXPIRED_TOKEN(40002, "token已过期"),
    REVOKED_TOKEN(40003, "token已被撤销"),
    INVALID_REFRESH_TOKEN(40004, "无效的refresh token"),
    
    // 业务错误
    PARAMETER_ERROR(40005, "参数错误"),
    RESOURCE_NOT_FOUND(40006, "资源不存在"),
    OPERATION_FAILED(40007, "操作失败"),
    DUPLICATE_RESOURCE(40008, "资源重复"),
    
    // 数据同步错误
    SYNC_FAILED(40009, "数据同步失败"),
    SYNC_CONFLICT(40010, "数据同步冲突"),
    SYNC_TIMEOUT(40011, "数据同步超时"),
    
    // 用户错误
    USER_NOT_FOUND(40012, "用户不存在"),
    USERNAME_EXISTS(40013, "用户名已存在"),
    PASSWORD_ERROR(40014, "密码错误"),
    USER_DISABLED(40015, "用户已被禁用"),
    
    // 订单错误
    ORDER_NOT_FOUND(40016, "订单不存在"),
    ORDER_STATUS_ERROR(40017, "订单状态错误"),
    ORDER_OPERATION_ERROR(40018, "订单操作失败");
    
    private final int code;
    private final String message;
    
    ErrorCode(int code, String message) {
        this.code = code;
        this.message = message;
    }
    
    public int getCode() {
        return code;
    }
    
    public String getMessage() {
        return message;
    }
}