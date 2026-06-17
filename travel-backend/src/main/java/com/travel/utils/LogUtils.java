package com.travel.utils;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

public class LogUtils {
    // 获取日志记录器
    public static Logger getLogger(Class<?> clazz) {
        return LoggerFactory.getLogger(clazz);
    }
    
    // 记录INFO级别的日志
    public static void info(Logger logger, String message) {
        logger.info(message);
    }
    
    // 记录INFO级别的日志，带参数
    public static void info(Logger logger, String message, Object... args) {
        logger.info(message, args);
    }
    
    // 记录DEBUG级别的日志
    public static void debug(Logger logger, String message) {
        logger.debug(message);
    }
    
    // 记录DEBUG级别的日志，带参数
    public static void debug(Logger logger, String message, Object... args) {
        logger.debug(message, args);
    }
    
    // 记录WARN级别的日志
    public static void warn(Logger logger, String message) {
        logger.warn(message);
    }
    
    // 记录WARN级别的日志，带参数
    public static void warn(Logger logger, String message, Object... args) {
        logger.warn(message, args);
    }
    
    // 记录ERROR级别的日志
    public static void error(Logger logger, String message) {
        logger.error(message);
    }
    
    // 记录ERROR级别的日志，带参数
    public static void error(Logger logger, String message, Object... args) {
        logger.error(message, args);
    }
    
    // 记录ERROR级别的日志，带异常
    public static void error(Logger logger, String message, Throwable throwable) {
        logger.error(message, throwable);
    }
    
    // 记录ERROR级别的日志，带参数和异常
    public static void error(Logger logger, String message, Throwable throwable, Object... args) {
        logger.error(message, args, throwable);
    }
}
