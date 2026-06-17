package com.travel.utils;

import org.springframework.stereotype.Component;

import java.io.IOException;
import java.io.PrintWriter;
import java.io.StringWriter;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicInteger;

/**
 * 日志服务
 * 用于集中管理日志，支持结构化日志和日志聚合
 */
@Component
public class LoggingService {

    private static final DateTimeFormatter DATE_FORMATTER = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss.SSS");
    private final AtomicInteger logCounter = new AtomicInteger(0);
    private final Map<String, AtomicInteger> errorCounts = new ConcurrentHashMap<>();

    /**
     * 记录信息日志
     */
    public void info(String className, String methodName, String message) {
        String logMessage = formatLog("INFO", className, methodName, message);
        System.out.println(logMessage);
        logCounter.incrementAndGet();
    }

    /**
     * 记录警告日志
     */
    public void warn(String className, String methodName, String message) {
        String logMessage = formatLog("WARN", className, methodName, message);
        System.err.println(logMessage);
        logCounter.incrementAndGet();
    }

    /**
     * 记录错误日志
     */
    public void error(String className, String methodName, String message) {
        String logMessage = formatLog("ERROR", className, methodName, message);
        System.err.println(logMessage);
        logCounter.incrementAndGet();
        incrementErrorCount(className);
    }

    /**
     * 记录异常日志
     */
    public void error(String className, String methodName, String message, Throwable throwable) {
        String stackTrace = getStackTrace(throwable);
        String logMessage = formatLog("ERROR", className, methodName, message + "\n" + stackTrace);
        System.err.println(logMessage);
        logCounter.incrementAndGet();
        incrementErrorCount(className);
    }

    /**
     * 记录调试日志
     */
    public void debug(String className, String methodName, String message) {
        String logMessage = formatLog("DEBUG", className, methodName, message);
        System.out.println(logMessage);
        logCounter.incrementAndGet();
    }

    /**
     * 记录结构化日志
     */
    public void info(String className, String methodName, Map<String, Object> structuredData) {
        String structuredMessage = formatStructuredData(structuredData);
        String logMessage = formatLog("INFO", className, methodName, structuredMessage);
        System.out.println(logMessage);
        logCounter.incrementAndGet();
    }

    /**
     * 格式化日志消息
     */
    private String formatLog(String level, String className, String methodName, String message) {
        String timestamp = LocalDateTime.now().format(DATE_FORMATTER);
        String threadName = Thread.currentThread().getName();
        return String.format("%s [%s] %-5s %s.%s - %s",
                timestamp, threadName, level, className, methodName, message);
    }

    /**
     * 格式化结构化数据
     */
    private String formatStructuredData(Map<String, Object> data) {
        StringBuilder sb = new StringBuilder();
        sb.append("{");
        boolean first = true;
        for (Map.Entry<String, Object> entry : data.entrySet()) {
            if (!first) {
                sb.append(", ");
            }
            sb.append('"').append(entry.getKey()).append('"').append(": ");
            if (entry.getValue() instanceof String) {
                sb.append('"').append(entry.getValue()).append('"');
            } else {
                sb.append(entry.getValue());
            }
            first = false;
        }
        sb.append("}");
        return sb.toString();
    }

    /**
     * 获取异常堆栈信息
     */
    private String getStackTrace(Throwable throwable) {
        StringWriter sw = new StringWriter();
        PrintWriter pw = new PrintWriter(sw);
        throwable.printStackTrace(pw);
        pw.close();
        try {
            sw.close();
        } catch (IOException e) {
            // 忽略
        }
        return sw.toString();
    }

    /**
     * 增加错误计数
     */
    private void incrementErrorCount(String className) {
        errorCounts.computeIfAbsent(className, k -> new AtomicInteger(0)).incrementAndGet();
    }

    /**
     * 获取日志计数
     */
    public int getLogCount() {
        return logCounter.get();
    }

    /**
     * 获取错误计数
     */
    public Map<String, Integer> getErrorCounts() {
        Map<String, Integer> result = new ConcurrentHashMap<>();
        for (Map.Entry<String, AtomicInteger> entry : errorCounts.entrySet()) {
            result.put(entry.getKey(), entry.getValue().get());
        }
        return result;
    }

    /**
     * 重置日志计数
     */
    public void resetLogCount() {
        logCounter.set(0);
        errorCounts.clear();
    }
}
