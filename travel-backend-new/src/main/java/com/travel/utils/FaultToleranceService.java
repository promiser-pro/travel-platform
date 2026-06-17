package com.travel.utils;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;

import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicBoolean;

/**
 * 故障容错和自动恢复服务
 * 用于处理系统故障并自动恢复
 */
@Component
public class FaultToleranceService {

    private static final long RECOVERY_ATTEMPT_INTERVAL = 10000; // 恢复尝试间隔，10秒
    private static final int MAX_RECOVERY_ATTEMPTS = 5; // 最大恢复尝试次数

    @Autowired
    private MonitoringService monitoringService;

    private final Map<String, RecoveryTask> recoveryTasks = new ConcurrentHashMap<>();
    private final AtomicBoolean isRecovering = new AtomicBoolean(false);

    /**
     * 检查并处理系统故障
     */
    public void checkAndHandleFaults() {
        if (isRecovering.get()) {
            LoggingUtils.info(getClass().getName(), "checkAndHandleFaults", "Recovery already in progress, skipping");
            return;
        }

        try {
            isRecovering.set(true);
            Map<String, MonitoringService.ServiceStatus> statuses = monitoringService.getServiceStatuses();

            for (Map.Entry<String, MonitoringService.ServiceStatus> entry : statuses.entrySet()) {
                String serviceName = entry.getKey();
                MonitoringService.ServiceStatus status = entry.getValue();

                if (status.getStatus().equals("DOWN")) {
                    handleServiceFault(serviceName, status.getMessage());
                }
            }
        } catch (Exception e) {
            LoggingUtils.error(getClass().getName(), "checkAndHandleFaults", "Error checking and handling faults: " + e.getMessage());
        } finally {
            isRecovering.set(false);
        }
    }

    /**
     * 处理服务故障
     */
    private void handleServiceFault(String serviceName, String errorMessage) {
        LoggingUtils.warn(getClass().getName(), "handleServiceFault", "Handling fault for service: " + serviceName + ", error: " + errorMessage);

        // 检查是否已有恢复任务
        if (recoveryTasks.containsKey(serviceName)) {
            RecoveryTask task = recoveryTasks.get(serviceName);
            if (task.isRunning()) {
                LoggingUtils.info(getClass().getName(), "handleServiceFault", "Recovery task already running for service: " + serviceName);
                return;
            }
        }

        // 创建并启动恢复任务
        RecoveryTask recoveryTask = new RecoveryTask(serviceName, errorMessage);
        recoveryTasks.put(serviceName, recoveryTask);
        new Thread(recoveryTask).start();
    }

    /**
     * 恢复任务类
     */
    private class RecoveryTask implements Runnable {
        private final String serviceName;
        private final String errorMessage;
        private final AtomicBoolean running = new AtomicBoolean(false);
        private int attemptCount = 0;

        public RecoveryTask(String serviceName, String errorMessage) {
            this.serviceName = serviceName;
            this.errorMessage = errorMessage;
        }

        @Override
        public void run() {
            if (!running.compareAndSet(false, true)) {
                return;
            }

            try {
                LoggingUtils.info(getClass().getName(), "RecoveryTask.run", "Starting recovery for service: " + serviceName);

                while (attemptCount < MAX_RECOVERY_ATTEMPTS) {
                    attemptCount++;
                    LoggingUtils.info(getClass().getName(), "RecoveryTask.run", "Recovery attempt " + attemptCount + "/" + MAX_RECOVERY_ATTEMPTS + " for service: " + serviceName);

                    boolean recovered = attemptRecovery();
                    if (recovered) {
                        LoggingUtils.info(getClass().getName(), "RecoveryTask.run", "Successfully recovered service: " + serviceName);
                        break;
                    }

                    // 等待一段时间后重试
                    try {
                        Thread.sleep(RECOVERY_ATTEMPT_INTERVAL);
                    } catch (InterruptedException e) {
                        Thread.currentThread().interrupt();
                        break;
                    }
                }

                if (attemptCount >= MAX_RECOVERY_ATTEMPTS) {
                    LoggingUtils.error(getClass().getName(), "RecoveryTask.run", "Failed to recover service after " + MAX_RECOVERY_ATTEMPTS + " attempts: " + serviceName);
                }
            } catch (Exception e) {
                LoggingUtils.error(getClass().getName(), "RecoveryTask.run", "Error during recovery: " + e.getMessage());
            } finally {
                running.set(false);
                recoveryTasks.remove(serviceName);
            }
        }

        /**
         * 尝试恢复服务
         */
        private boolean attemptRecovery() {
            try {
                switch (serviceName) {
                    case "database":
                        return recoverDatabase();
                    case "memory":
                        return recoverMemory();
                    case "system":
                        return recoverSystem();
                    default:
                        LoggingUtils.warn(getClass().getName(), "attemptRecovery", "No recovery strategy for service: " + serviceName);
                        return false;
                }
            } catch (Exception e) {
                LoggingUtils.error(getClass().getName(), "attemptRecovery", "Error during recovery attempt: " + e.getMessage());
                return false;
            }
        }

        /**
         * 恢复数据库服务
         */
        private boolean recoverDatabase() {
            // 实际应用中可以实现数据库连接池的重置、重连等操作
            LoggingUtils.info(getClass().getName(), "recoverDatabase", "Attempting to recover database service");
            // 模拟数据库恢复
            return true;
        }

        /**
         * 恢复内存服务
         */
        private boolean recoverMemory() {
            // 触发垃圾回收
            LoggingUtils.info(getClass().getName(), "recoverMemory", "Attempting to recover memory by triggering garbage collection");
            System.gc();
            return true;
        }

        /**
         * 恢复系统服务
         */
        private boolean recoverSystem() {
            // 实际应用中可以实现系统资源的释放、线程池的重置等操作
            LoggingUtils.info(getClass().getName(), "recoverSystem", "Attempting to recover system service");
            // 模拟系统恢复
            return true;
        }

        public boolean isRunning() {
            return running.get();
        }
    }

    /**
     * 获取恢复任务状态
     */
    public Map<String, Boolean> getRecoveryTaskStatuses() {
        Map<String, Boolean> statuses = new ConcurrentHashMap<>();
        for (Map.Entry<String, RecoveryTask> entry : recoveryTasks.entrySet()) {
            statuses.put(entry.getKey(), entry.getValue().isRunning());
        }
        return statuses;
    }
}