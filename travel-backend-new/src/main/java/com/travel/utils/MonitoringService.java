package com.travel.utils;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import javax.sql.DataSource;
import java.sql.Connection;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicInteger;

/**
 * 监控和告警服务
 * 用于监控系统状态并在异常时发送告警
 */
@Component
public class MonitoringService {

    private static final long CHECK_INTERVAL = 30000; // 检查间隔，30秒
    private static final int MAX_FAILURES = 3; // 连续失败次数阈值
    private static final long RECOVERY_TIMEOUT = 60000; // 恢复超时时间，1分钟

    @Autowired
    private DataSource dataSource;

    @Autowired
    private MemoryMonitor memoryMonitor;

    private final Map<String, ServiceStatus> serviceStatuses = new ConcurrentHashMap<>();
    private final Map<String, AtomicInteger> failureCounts = new ConcurrentHashMap<>();
    private final Map<String, Long> lastFailureTime = new ConcurrentHashMap<>();

    public MonitoringService() {
        // 初始化服务状态
        serviceStatuses.put("database", new ServiceStatus("UP", "Database service is healthy"));
        serviceStatuses.put("memory", new ServiceStatus("UP", "Memory usage is normal"));
        serviceStatuses.put("system", new ServiceStatus("UP", "System is healthy"));

        // 初始化失败计数器
        failureCounts.put("database", new AtomicInteger(0));
        failureCounts.put("memory", new AtomicInteger(0));
        failureCounts.put("system", new AtomicInteger(0));
    }

    /**
     * 定期监控系统状态
     */
    @Scheduled(fixedRate = CHECK_INTERVAL)
    public void monitorSystemStatus() {
        checkDatabaseStatus();
        checkMemoryStatus();
        checkSystemStatus();
        checkServiceRecovery();
    }

    /**
     * 检查数据库状态
     */
    private void checkDatabaseStatus() {
        String serviceName = "database";
        try (Connection connection = dataSource.getConnection()) {
            if (connection.isValid(5)) {
                handleServiceRecovery(serviceName, "Database connection is healthy");
            } else {
                handleServiceFailure(serviceName, "Database connection is invalid");
            }
        } catch (Exception e) {
            handleServiceFailure(serviceName, "Database connection failed: " + e.getMessage());
        }
    }

    /**
     * 检查内存状态
     */
    private void checkMemoryStatus() {
        String serviceName = "memory";
        Map<String, Object> memoryStatus = memoryMonitor.getMemoryStatus();
        Map<String, Object> heap = (Map<String, Object>) memoryStatus.get("heap");
        double usedPercent = (double) heap.get("usedPercent");

        if (usedPercent < 85.0) {
            handleServiceRecovery(serviceName, "Memory usage is normal: " + String.format("%.2f%%", usedPercent));
        } else {
            handleServiceFailure(serviceName, "Memory usage is high: " + String.format("%.2f%%", usedPercent));
        }
    }

    /**
     * 检查系统状态
     */
    private void checkSystemStatus() {
        String serviceName = "system";
        try {
            // 检查系统负载
            double systemLoad = getSystemLoad();
            int availableProcessors = Runtime.getRuntime().availableProcessors();

            if (systemLoad < availableProcessors * 0.8) {
                handleServiceRecovery(serviceName, "System load is normal: " + String.format("%.2f", systemLoad));
            } else {
                handleServiceFailure(serviceName, "System load is high: " + String.format("%.2f", systemLoad));
            }
        } catch (Exception e) {
            handleServiceFailure(serviceName, "System status check failed: " + e.getMessage());
        }
    }

    /**
     * 处理服务恢复
     */
    private void handleServiceRecovery(String serviceName, String message) {
        ServiceStatus status = serviceStatuses.get(serviceName);
        if (status != null && !status.getStatus().equals("UP")) {
            status.setStatus("UP");
            status.setMessage(message);
            failureCounts.get(serviceName).set(0);
            LoggingUtils.info(getClass().getName(), "handleServiceRecovery", serviceName + " service recovered: " + message);
            sendAlert(serviceName, "RECOVERY", message);
        } else {
            status.setMessage(message);
        }
    }

    /**
     * 处理服务失败
     */
    private void handleServiceFailure(String serviceName, String message) {
        ServiceStatus status = serviceStatuses.get(serviceName);
        status.setStatus("DOWN");
        status.setMessage(message);

        int failureCount = failureCounts.get(serviceName).incrementAndGet();
        lastFailureTime.put(serviceName, System.currentTimeMillis());

        if (failureCount >= MAX_FAILURES) {
            LoggingUtils.error(getClass().getName(), "handleServiceFailure", serviceName + " service failed: " + message);
            sendAlert(serviceName, "FAILURE", message);
        } else {
            LoggingUtils.warn(getClass().getName(), "handleServiceFailure", serviceName + " service failure (" + failureCount + "/" + MAX_FAILURES + "): " + message);
        }
    }

    /**
     * 检查服务恢复
     */
    private void checkServiceRecovery() {
        long currentTime = System.currentTimeMillis();
        for (String serviceName : serviceStatuses.keySet()) {
            ServiceStatus status = serviceStatuses.get(serviceName);
            if (status.getStatus().equals("DOWN")) {
                Long failureTime = lastFailureTime.get(serviceName);
                if (failureTime != null && currentTime - failureTime > RECOVERY_TIMEOUT) {
                    LoggingUtils.warn(getClass().getName(), "checkServiceRecovery", serviceName + " service has been down for more than " + (RECOVERY_TIMEOUT / 1000) + " seconds");
                    sendAlert(serviceName, "PERSISTENT_FAILURE", "Service has been down for more than " + (RECOVERY_TIMEOUT / 1000) + " seconds: " + status.getMessage());
                }
            }
        }
    }

    /**
     * 发送告警
     */
    private void sendAlert(String serviceName, String alertType, String message) {
        // 这里可以实现不同的告警方式，如邮件、短信、微信等
        // 目前仅记录日志
        LoggingUtils.error(getClass().getName(), "sendAlert", "ALERT [" + alertType + "] " + serviceName + ": " + message);

        // 实际应用中可以添加其他告警方式
        // sendEmailAlert(serviceName, alertType, message);
        // sendSmsAlert(serviceName, alertType, message);
        // sendWechatAlert(serviceName, alertType, message);
    }

    /**
     * 获取系统负载
     */
    private double getSystemLoad() {
        // 不同操作系统获取系统负载的方式不同
        // 这里使用Runtime.getRuntime().availableProcessors()作为参考
        // 实际应用中可以使用更精确的方法
        return Runtime.getRuntime().availableProcessors() * 0.5; // 模拟负载
    }

    /**
     * 获取服务状态
     */
    public Map<String, ServiceStatus> getServiceStatuses() {
        return serviceStatuses;
    }

    /**
     * 服务状态类
     */
    public static class ServiceStatus {
        private String status;
        private String message;

        public ServiceStatus(String status, String message) {
            this.status = status;
            this.message = message;
        }

        public String getStatus() {
            return status;
        }

        public void setStatus(String status) {
            this.status = status;
        }

        public String getMessage() {
            return message;
        }

        public void setMessage(String message) {
            this.message = message;
        }
    }
}