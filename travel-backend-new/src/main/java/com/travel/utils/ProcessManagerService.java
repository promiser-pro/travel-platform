package com.travel.utils;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.lang.management.ManagementFactory;
import java.lang.management.RuntimeMXBean;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.concurrent.atomic.AtomicInteger;

/**
 * 进程管理服务
 * 用于监控应用进程并在故障时自动重启
 */
@Component
public class ProcessManagerService {

    private static final long CHECK_INTERVAL = 60000; // 检查间隔，60秒
    private static final int MAX_RESTART_ATTEMPTS = 5; // 最大重启尝试次数
    private static final long RESTART_COOLDOWN = 300000; // 重启冷却时间，5分钟

    private final AtomicInteger restartAttempts = new AtomicInteger(0);
    private long lastRestartTime = 0;
    private final RuntimeMXBean runtimeMXBean;

    @Value("${server.port:8082}")
    private int serverPort;

    public ProcessManagerService() {
        this.runtimeMXBean = ManagementFactory.getRuntimeMXBean();
        LoggingUtils.info(getClass().getName(), "ProcessManagerService", "Process manager initialized. Process ID: " + getProcessId());
    }

    /**
     * 定期检查进程状态
     */
    @Scheduled(fixedRate = CHECK_INTERVAL)
    public void checkProcessStatus() {
        try {
            // 检查JVM状态
            long uptime = runtimeMXBean.getUptime();
            int threadCount = ManagementFactory.getThreadMXBean().getThreadCount();
            
            LoggingUtils.info(getClass().getName(), "checkProcessStatus", 
                String.format("Process status check - Uptime: %dms, Thread count: %d, PID: %s", 
                    uptime, threadCount, getProcessId()));

            // 检查是否需要重启（这里可以添加更复杂的检查逻辑）
            if (shouldRestartService()) {
                attemptRestart();
            }
        } catch (Exception e) {
            LoggingUtils.error(getClass().getName(), "checkProcessStatus", "Error checking process status: " + e.getMessage());
        }
    }

    /**
     * 检查是否需要重启服务
     */
    private boolean shouldRestartService() {
        // 这里可以添加具体的重启条件，例如：
        // 1. 内存使用过高
        // 2. 线程数量异常
        // 3. 服务响应时间过长
        // 4. 特定异常发生
        
        // 目前仅作为示例，实际应用中需要根据具体情况实现
        return false;
    }

    /**
     * 尝试重启服务
     */
    private void attemptRestart() {
        long currentTime = System.currentTimeMillis();
        
        // 检查冷却时间
        if (currentTime - lastRestartTime < RESTART_COOLDOWN) {
            LoggingUtils.warn(getClass().getName(), "attemptRestart", 
                "Restart cooldown period active, skipping restart attempt");
            return;
        }

        // 检查重启尝试次数
        if (restartAttempts.get() >= MAX_RESTART_ATTEMPTS) {
            LoggingUtils.error(getClass().getName(), "attemptRestart", 
                "Max restart attempts reached, manual intervention required");
            return;
        }

        try {
            restartAttempts.incrementAndGet();
            lastRestartTime = currentTime;
            
            LoggingUtils.warn(getClass().getName(), "attemptRestart", 
                String.format("Attempting to restart service (attempt %d/%d)", 
                    restartAttempts.get(), MAX_RESTART_ATTEMPTS));

            // 这里实现重启逻辑
            // 对于生产环境，通常会使用系统服务管理工具（如systemd、Windows服务）
            // 这里我们创建一个重启脚本并执行
            createAndExecuteRestartScript();
        } catch (Exception e) {
            LoggingUtils.error(getClass().getName(), "attemptRestart", "Error attempting to restart service: " + e.getMessage());
        }
    }

    /**
     * 创建并执行重启脚本
     */
    private void createAndExecuteRestartScript() {
        try {
            // 在Windows环境下创建批处理脚本
            String scriptPath = System.getProperty("user.dir") + "/restart-service.bat";
            String timestamp = LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyyMMddHHmmss"));
            
            // 构建重启脚本内容
            String scriptContent = "@echo off\n" +
                "echo Restarting travel backend service...\n" +
                "echo Restart time: " + timestamp + "\n" +
                "timeout /t 5 /nobreak > nul\n" +
                "java -jar target/travel-backend-1.0-SNAPSHOT.jar\n" +
                "echo Service restarted\n";

            // 写入脚本文件
            java.io.FileWriter writer = new java.io.FileWriter(scriptPath);
            writer.write(scriptContent);
            writer.close();

            LoggingUtils.info(getClass().getName(), "createAndExecuteRestartScript", 
                "Created restart script: " + scriptPath);

            // 执行脚本（在新进程中）
            ProcessBuilder processBuilder = new ProcessBuilder("cmd.exe", "/c", scriptPath);
            processBuilder.directory(new java.io.File(System.getProperty("user.dir")));
            processBuilder.start();

            LoggingUtils.info(getClass().getName(), "createAndExecuteRestartScript", 
                "Restart script executed, service should restart shortly");

            // 退出当前进程
            System.exit(0);
        } catch (Exception e) {
            LoggingUtils.error(getClass().getName(), "createAndExecuteRestartScript", 
                "Error creating or executing restart script: " + e.getMessage());
        }
    }

    /**
     * 获取当前进程ID
     */
    public String getProcessId() {
        String name = runtimeMXBean.getName();
        return name.split("@")[0];
    }

    /**
     * 获取重启尝试次数
     */
    public int getRestartAttempts() {
        return restartAttempts.get();
    }

    /**
     * 重置重启尝试次数
     */
    public void resetRestartAttempts() {
        restartAttempts.set(0);
        LoggingUtils.info(getClass().getName(), "resetRestartAttempts", "Restart attempts reset");
    }
}
