package com.travel.utils;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.Map;

/**
 * 日志工具类
 * 提供统一的日志记录方法，包括普通日志和错误日志
 */
@Component
public class LoggingUtils {

    private static final Logger logger = LoggerFactory.getLogger(LoggingUtils.class);
    private static final DateTimeFormatter formatter = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss");

    /**
     * 记录信息日志
     * @param className 类名
     * @param methodName 方法名
     * @param message 日志消息
     */
    public static void info(String className, String methodName, String message) {
        String logMessage = formatLogMessage(className, methodName, message);
        logger.info(logMessage);
    }

    /**
     * 记录信息日志（带参数）
     * @param className 类名
     * @param methodName 方法名
     * @param message 日志消息
     * @param params 日志参数
     */
    public static void info(String className, String methodName, String message, Map<String, Object> params) {
        String logMessage = formatLogMessage(className, methodName, message, params);
        logger.info(logMessage);
    }

    /**
     * 记录错误日志
     * @param className 类名
     * @param methodName 方法名
     * @param message 日志消息
     */
    public static void error(String className, String methodName, String message) {
        String logMessage = formatLogMessage(className, methodName, message);
        logger.error(logMessage);
    }

    /**
     * 记录错误日志
     * @param className 类名
     * @param methodName 方法名
     * @param message 日志消息
     * @param throwable 异常对象
     */
    public static void error(String className, String methodName, String message, Throwable throwable) {
        String logMessage = formatLogMessage(className, methodName, message);
        logger.error(logMessage, throwable);
    }

    /**
     * 记录错误日志（带参数）
     * @param className 类名
     * @param methodName 方法名
     * @param message 日志消息
     * @param params 日志参数
     * @param throwable 异常对象
     */
    public static void error(String className, String methodName, String message, Map<String, Object> params, Throwable throwable) {
        String logMessage = formatLogMessage(className, methodName, message, params);
        logger.error(logMessage, throwable);
    }

    /**
     * 记录警告日志
     * @param className 类名
     * @param methodName 方法名
     * @param message 日志消息
     */
    public static void warn(String className, String methodName, String message) {
        String logMessage = formatLogMessage(className, methodName, message);
        logger.warn(logMessage);
    }

    /**
     * 记录调试日志
     * @param className 类名
     * @param methodName 方法名
     * @param message 日志消息
     */
    public static void debug(String className, String methodName, String message) {
        String logMessage = formatLogMessage(className, methodName, message);
        logger.debug(logMessage);
    }

    /**
     * 格式化日志消息
     * @param className 类名
     * @param methodName 方法名
     * @param message 日志消息
     * @return 格式化后的日志消息
     */
    private static String formatLogMessage(String className, String methodName, String message) {
        String timestamp = LocalDateTime.now().format(formatter);
        return String.format("[%s] [%s.%s] %s", timestamp, className, methodName, message);
    }

    /**
     * 格式化日志消息（带参数）
     * @param className 类名
     * @param methodName 方法名
     * @param message 日志消息
     * @param params 日志参数
     * @return 格式化后的日志消息
     */
    private static String formatLogMessage(String className, String methodName, String message, Map<String, Object> params) {
        String timestamp = LocalDateTime.now().format(formatter);
        String paramsString = params != null ? params.toString() : "{}";
        return String.format("[%s] [%s.%s] %s | Params: %s", timestamp, className, methodName, message, paramsString);
    }

    /**
     * 记录API请求日志
     * @param className 类名
     * @param methodName 方法名
     * @param requestMethod HTTP请求方法
     * @param requestUrl 请求URL
     * @param statusCode 状态码
     * @param executionTime 执行时间（毫秒）
     */
    public static void logApiRequest(String className, String methodName, String requestMethod, String requestUrl, int statusCode, long executionTime) {
        String logMessage = String.format("API Request: %s %s | Status: %d | Time: %dms", 
            requestMethod, requestUrl, statusCode, executionTime);
        info(className, methodName, logMessage);
    }

    /**
     * 记录数据库操作日志
     * @param className 类名
     * @param methodName 方法名
     * @param operation 操作类型
     * @param table 表名
     * @param executionTime 执行时间（毫秒）
     */
    public static void logDatabaseOperation(String className, String methodName, String operation, String table, long executionTime) {
        String logMessage = String.format("Database Operation: %s on %s | Time: %dms", 
            operation, table, executionTime);
        info(className, methodName, logMessage);
    }
}
