package com.travel.utils;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicBoolean;

/**
 * 故障转移服务
 * 用于在主服务故障时自动切换到备用服务
 */
@Component
public class FailoverService {

    private static final long CHECK_INTERVAL = 10000; // 检查间隔，10秒
    private static final long FAILOVER_TIMEOUT = 30000; // 故障转移超时时间，30秒

    @Value("${reliability.failover.enabled:false}")
    private boolean failoverEnabled;

    @Value("${server.port:8082}")
    private int currentPort;

    private final Map<String, ServiceInstance> serviceInstances = new ConcurrentHashMap<>();
    private final AtomicBoolean isInFailoverMode = new AtomicBoolean(false);
    private String currentPrimaryService;
    private long failoverTime = 0;

    public FailoverService() {
        // 初始化服务实例
        // 这里可以从配置文件或服务发现系统获取
        initializeServiceInstances();
        LoggingUtils.info(getClass().getName(), "FailoverService", 
            "Failover service initialized. Current port: " + currentPort);
    }

    /**
     * 初始化服务实例
     */
    private void initializeServiceInstances() {
        // 假设我们有三个服务实例
        // 实际应用中，这些信息应该从配置文件或服务发现系统获取
        serviceInstances.put("service-1", new ServiceInstance("service-1", "localhost", 8082, true));
        serviceInstances.put("service-2", new ServiceInstance("service-2", "localhost", 8083, false));
        serviceInstances.put("service-3", new ServiceInstance("service-3", "localhost", 8084, false));

        // 设置当前服务为主服务
        String currentServiceId = "service-" + (currentPort - 8081);
        if (serviceInstances.containsKey(currentServiceId)) {
            ServiceInstance currentInstance = serviceInstances.get(currentServiceId);
            currentInstance.setPrimary(true);
            currentPrimaryService = currentServiceId;
        }
    }

    /**
     * 定期检查服务状态并执行故障转移
     */
    @Scheduled(fixedRate = CHECK_INTERVAL)
    public void checkServiceStatusAndFailover() {
        if (!failoverEnabled) {
            return;
        }

        try {
            // 检查主服务状态
            ServiceInstance primaryInstance = getPrimaryService();
            if (primaryInstance != null) {
                boolean isPrimaryHealthy = checkServiceHealth(primaryInstance);
                if (!isPrimaryHealthy) {
                    // 主服务不健康，执行故障转移
                    performFailover();
                } else if (isInFailoverMode.get()) {
                    // 主服务已恢复，切回主服务
                    restorePrimaryService();
                }
            }
        } catch (Exception e) {
            LoggingUtils.error(getClass().getName(), "checkServiceStatusAndFailover", 
                "Error during failover check: " + e.getMessage());
        }
    }

    /**
     * 获取主服务实例
     */
    private ServiceInstance getPrimaryService() {
        for (ServiceInstance instance : serviceInstances.values()) {
            if (instance.isPrimary()) {
                return instance;
            }
        }
        return null;
    }

    /**
     * 检查服务健康状态
     */
    private boolean checkServiceHealth(ServiceInstance instance) {
        // 这里实现服务健康检查逻辑
        // 例如：发送HTTP请求到健康检查端点
        try {
            // 模拟健康检查
            // 实际应用中应该使用HTTP客户端发送请求到 /actuator/health 端点
            if (instance.getPort() == currentPort) {
                // 当前服务，直接返回健康
                return true;
            }
            // 对于其他服务，模拟健康检查
            // 这里可以使用RestTemplate或HttpClient发送实际的健康检查请求
            return true; // 模拟所有服务都健康
        } catch (Exception e) {
            LoggingUtils.error(getClass().getName(), "checkServiceHealth", 
                "Error checking service health: " + e.getMessage());
            return false;
        }
    }

    /**
     * 执行故障转移
     */
    private void performFailover() {
        if (isInFailoverMode.get()) {
            LoggingUtils.info(getClass().getName(), "performFailover", 
                "Already in failover mode, skipping");
            return;
        }

        try {
            // 寻找可用的备用服务
            ServiceInstance backupInstance = findAvailableBackupService();
            if (backupInstance == null) {
                LoggingUtils.error(getClass().getName(), "performFailover", 
                    "No available backup services found");
                return;
            }

            // 执行故障转移
            isInFailoverMode.set(true);
            failoverTime = System.currentTimeMillis();
            
            // 更新服务状态
            ServiceInstance primaryInstance = getPrimaryService();
            if (primaryInstance != null) {
                primaryInstance.setPrimary(false);
                primaryInstance.setHealthy(false);
            }
            
            backupInstance.setPrimary(true);
            backupInstance.setHealthy(true);
            currentPrimaryService = backupInstance.getId();

            LoggingUtils.warn(getClass().getName(), "performFailover", 
                String.format("Failover performed: primary service switched from %s to %s", 
                    primaryInstance != null ? primaryInstance.getId() : "none", 
                    backupInstance.getId()));

            // 发送故障转移通知
            sendFailoverNotification(primaryInstance, backupInstance);
        } catch (Exception e) {
            LoggingUtils.error(getClass().getName(), "performFailover", 
                "Error during failover: " + e.getMessage());
            isInFailoverMode.set(false);
        }
    }

    /**
     * 恢复主服务
     */
    private void restorePrimaryService() {
        try {
            // 找到原来的主服务
            ServiceInstance originalPrimary = null;
            for (ServiceInstance instance : serviceInstances.values()) {
                // 假设服务ID为 service-1 的是原始主服务
                if (instance.getId().equals("service-1")) {
                    originalPrimary = instance;
                    break;
                }
            }

            if (originalPrimary == null) {
                LoggingUtils.error(getClass().getName(), "restorePrimaryService", 
                    "Original primary service not found");
                return;
            }

            // 检查原始主服务是否健康
            if (checkServiceHealth(originalPrimary)) {
                // 恢复主服务
                ServiceInstance currentPrimary = getPrimaryService();
                if (currentPrimary != null) {
                    currentPrimary.setPrimary(false);
                }
                
                originalPrimary.setPrimary(true);
                originalPrimary.setHealthy(true);
                currentPrimaryService = originalPrimary.getId();
                isInFailoverMode.set(false);

                LoggingUtils.info(getClass().getName(), "restorePrimaryService", 
                    String.format("Primary service restored to %s", originalPrimary.getId()));

                // 发送恢复通知
                sendRestoreNotification(originalPrimary);
            }
        } catch (Exception e) {
            LoggingUtils.error(getClass().getName(), "restorePrimaryService", 
                "Error during primary service restoration: " + e.getMessage());
        }
    }

    /**
     * 寻找可用的备用服务
     */
    private ServiceInstance findAvailableBackupService() {
        for (ServiceInstance instance : serviceInstances.values()) {
            if (!instance.isPrimary() && checkServiceHealth(instance)) {
                return instance;
            }
        }
        return null;
    }

    /**
     * 发送故障转移通知
     */
    private void sendFailoverNotification(ServiceInstance failedInstance, ServiceInstance backupInstance) {
        // 这里实现通知逻辑
        // 例如：发送邮件、短信或通过消息队列发送通知
        LoggingUtils.warn(getClass().getName(), "sendFailoverNotification", 
            String.format("Failover notification: Service %s failed, switched to %s", 
                failedInstance != null ? failedInstance.getId() : "unknown", 
                backupInstance.getId()));
    }

    /**
     * 发送恢复通知
     */
    private void sendRestoreNotification(ServiceInstance restoredInstance) {
        // 这里实现通知逻辑
        // 例如：发送邮件、短信或通过消息队列发送通知
        LoggingUtils.info(getClass().getName(), "sendRestoreNotification", 
            String.format("Restore notification: Service %s restored as primary", 
                restoredInstance.getId()));
    }

    /**
     * 获取服务实例状态
     */
    public Map<String, ServiceInstance> getServiceInstances() {
        return serviceInstances;
    }

    /**
     * 获取当前主服务
     */
    public ServiceInstance getCurrentPrimaryService() {
        return serviceInstances.get(currentPrimaryService);
    }

    /**
     * 检查是否处于故障转移模式
     */
    public boolean isInFailoverMode() {
        return isInFailoverMode.get();
    }

    /**
     * 服务实例类
     */
    public static class ServiceInstance {
        private final String id;
        private final String host;
        private final int port;
        private boolean primary;
        private boolean healthy;

        public ServiceInstance(String id, String host, int port, boolean primary) {
            this.id = id;
            this.host = host;
            this.port = port;
            this.primary = primary;
            this.healthy = true;
        }

        public String getId() {
            return id;
        }

        public String getHost() {
            return host;
        }

        public int getPort() {
            return port;
        }

        public boolean isPrimary() {
            return primary;
        }

        public void setPrimary(boolean primary) {
            this.primary = primary;
        }

        public boolean isHealthy() {
            return healthy;
        }

        public void setHealthy(boolean healthy) {
            this.healthy = healthy;
        }
    }
}
