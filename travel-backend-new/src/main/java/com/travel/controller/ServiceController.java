package com.travel.controller;

import com.travel.utils.FaultToleranceService;
import com.travel.utils.MemoryMonitor;
import com.travel.utils.MonitoringService;
import com.travel.utils.ProcessManagerService;
import com.travel.utils.AutoScalingService;
import com.travel.utils.FailoverService;
import com.travel.utils.LoggingUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

/**
 * 服务管理控制器
 * 提供系统状态和管理功能的API端点
 */
@RestController
@RequestMapping("/api/service")
public class ServiceController {

    @Autowired
    private MonitoringService monitoringService;

    @Autowired
    private FaultToleranceService faultToleranceService;

    @Autowired
    private MemoryMonitor memoryMonitor;

    @Autowired
    private ProcessManagerService processManagerService;

    @Autowired
    private AutoScalingService autoScalingService;

    @Autowired
    private FailoverService failoverService;

    /**
     * 获取系统服务状态
     */
    @GetMapping("/status")
    public Map<String, MonitoringService.ServiceStatus> getServiceStatuses() {
        return monitoringService.getServiceStatuses();
    }

    /**
     * 获取内存使用情况
     */
    @GetMapping("/memory")
    public Map<String, Object> getMemoryStatus() {
        return memoryMonitor.getMemoryStatus();
    }

    /**
     * 触发垃圾回收
     */
    @PostMapping("/gc")
    public Map<String, Object> triggerGC() {
        memoryMonitor.triggerGC();
        Map<String, Object> response = new java.util.HashMap<>();
        response.put("status", "success");
        response.put("message", "Garbage collection triggered");
        response.put("memoryStatus", memoryMonitor.getMemoryStatus());
        return response;
    }

    /**
     * 检查并处理系统故障
     */
    @PostMapping("/check-faults")
    public Map<String, Object> checkFaults() {
        faultToleranceService.checkAndHandleFaults();
        Map<String, Object> response = new java.util.HashMap<>();
        response.put("status", "success");
        response.put("message", "Fault check initiated");
        response.put("serviceStatuses", monitoringService.getServiceStatuses());
        return response;
    }

    /**
     * 获取恢复任务状态
     */
    @GetMapping("/recovery-tasks")
    public Map<String, Boolean> getRecoveryTaskStatuses() {
        return faultToleranceService.getRecoveryTaskStatuses();
    }

    /**
     * 获取系统健康状态（综合信息）
     */
    @GetMapping("/health")
    public Map<String, Object> getSystemHealth() {
        Map<String, Object> health = new java.util.HashMap<>();
        health.put("timestamp", System.currentTimeMillis());
        health.put("serviceStatuses", monitoringService.getServiceStatuses());
        health.put("memoryStatus", memoryMonitor.getMemoryStatus());
        health.put("recoveryTasks", faultToleranceService.getRecoveryTaskStatuses());
        
        // 计算整体健康状态
        boolean allServicesUp = monitoringService.getServiceStatuses().values().stream()
                .allMatch(status -> status.getStatus().equals("UP"));
        health.put("overallStatus", allServicesUp ? "HEALTHY" : "DEGRADED");
        
        return health;
    }

    /**
     * 获取进程信息
     */
    @GetMapping("/process")
    public Map<String, Object> getProcessInfo() {
        Map<String, Object> processInfo = new java.util.HashMap<>();
        processInfo.put("processId", processManagerService.getProcessId());
        processInfo.put("restartAttempts", processManagerService.getRestartAttempts());
        processInfo.put("timestamp", System.currentTimeMillis());
        return processInfo;
    }

    /**
     * 重置重启尝试次数
     */
    @PostMapping("/process/reset-restart")
    public Map<String, Object> resetRestartAttempts() {
        processManagerService.resetRestartAttempts();
        Map<String, Object> response = new java.util.HashMap<>();
        response.put("status", "success");
        response.put("message", "Restart attempts reset");
        return response;
    }

    /**
     * 获取自动伸缩状态
     */
    @GetMapping("/auto-scaling")
    public Map<String, Object> getAutoScalingStatus() {
        Map<String, Object> status = new java.util.HashMap<>();
        status.put("currentInstances", autoScalingService.getCurrentInstances());
        status.put("timestamp", System.currentTimeMillis());
        return status;
    }

    /**
     * 手动设置实例数
     */
    @PostMapping("/auto-scaling/set-instances")
    public Map<String, Object> setInstanceCount(int count) {
        autoScalingService.setInstanceCount(count);
        Map<String, Object> response = new java.util.HashMap<>();
        response.put("status", "success");
        response.put("message", "Instance count updated");
        response.put("currentInstances", autoScalingService.getCurrentInstances());
        return response;
    }

    /**
     * 获取故障转移状态
     */
    @GetMapping("/failover")
    public Map<String, Object> getFailoverStatus() {
        Map<String, Object> status = new java.util.HashMap<>();
        status.put("inFailoverMode", failoverService.isInFailoverMode());
        status.put("currentPrimaryService", failoverService.getCurrentPrimaryService());
        status.put("serviceInstances", failoverService.getServiceInstances());
        status.put("timestamp", System.currentTimeMillis());
        return status;
    }

    /**
     * 测试日志记录
     */
    @PostMapping("/logging/test")
    public Map<String, Object> testLogging(String message) {
        LoggingUtils.info(getClass().getName(), "testLogging", message);
        LoggingUtils.warn(getClass().getName(), "testLogging", "This is a warning message");
        LoggingUtils.debug(getClass().getName(), "testLogging", "This is a debug message");
        
        Map<String, Object> response = new java.util.HashMap<>();
        response.put("status", "success");
        response.put("message", "Logging test completed");
        return response;
    }

    /**
     * 测试错误日志
     */
    @PostMapping("/logging/test-error")
    public Map<String, Object> testErrorLogging() {
        try {
            throw new Exception("Test error for logging");
        } catch (Exception e) {
            LoggingUtils.error(getClass().getName(), "testErrorLogging", "Test error occurred", e);
        }
        
        Map<String, Object> response = new java.util.HashMap<>();
        response.put("status", "success");
        response.put("message", "Error logging test completed");
        return response;
    }
}