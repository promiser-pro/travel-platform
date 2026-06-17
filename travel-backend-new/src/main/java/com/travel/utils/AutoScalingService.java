package com.travel.utils;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.lang.management.ManagementFactory;
import java.lang.management.OperatingSystemMXBean;
import java.util.concurrent.atomic.AtomicInteger;

/**
 * 自动伸缩服务
 * 用于根据系统负载自动调整服务实例数量
 */
@Component
public class AutoScalingService {

    private static final long CHECK_INTERVAL = 30000; // 检查间隔，30秒

    @Value("${reliability.auto-scaling.enabled:false}")
    private boolean autoScalingEnabled;

    @Value("${reliability.auto-scaling.min-instances:1}")
    private int minInstances;

    @Value("${reliability.auto-scaling.max-instances:3}")
    private int maxInstances;

    @Value("${reliability.auto-scaling.cpu-threshold:70}")
    private int cpuThreshold;

    @Value("${reliability.auto-scaling.memory-threshold:80}")
    private int memoryThreshold;

    @Value("${reliability.auto-scaling.scale-up-cooldown:60000}")
    private long scaleUpCooldown;

    @Value("${reliability.auto-scaling.scale-down-cooldown:120000}")
    private long scaleDownCooldown;

    private final AtomicInteger currentInstances = new AtomicInteger(1);
    private long lastScaleUpTime = 0;
    private long lastScaleDownTime = 0;
    private final OperatingSystemMXBean osBean;

    public AutoScalingService() {
        this.osBean = ManagementFactory.getOperatingSystemMXBean();
        LoggingUtils.info(getClass().getName(), "AutoScalingService", 
            "Auto-scaling service initialized. Current instances: " + currentInstances.get());
    }

    /**
     * 定期检查系统负载并进行自动伸缩
     */
    @Scheduled(fixedRate = CHECK_INTERVAL)
    public void checkAndScale() {
        if (!autoScalingEnabled) {
            return;
        }

        try {
            // 获取系统负载信息
            double cpuUsage = getCpuUsage();
            double memoryUsage = getMemoryUsage();
            int instanceCount = currentInstances.get();

            LoggingUtils.info(getClass().getName(), "checkAndScale", 
                String.format("Auto-scaling check - CPU: %.2f%%, Memory: %.2f%%, Instances: %d", 
                    cpuUsage, memoryUsage, instanceCount));

            // 检查是否需要扩容
            if (cpuUsage > cpuThreshold || memoryUsage > memoryThreshold) {
                handleScaleUp();
            } 
            // 检查是否需要缩容
            else if (cpuUsage < cpuThreshold * 0.5 && memoryUsage < memoryThreshold * 0.5) {
                handleScaleDown();
            }
        } catch (Exception e) {
            LoggingUtils.error(getClass().getName(), "checkAndScale", "Error during auto-scaling check: " + e.getMessage());
        }
    }

    /**
     * 处理扩容
     */
    private void handleScaleUp() {
        long currentTime = System.currentTimeMillis();
        
        // 检查冷却时间
        if (currentTime - lastScaleUpTime < scaleUpCooldown) {
            LoggingUtils.info(getClass().getName(), "handleScaleUp", 
                "Scale-up cooldown period active, skipping scale-up");
            return;
        }

        // 检查是否达到最大实例数
        if (currentInstances.get() >= maxInstances) {
            LoggingUtils.warn(getClass().getName(), "handleScaleUp", 
                "Maximum instance count reached, cannot scale up further");
            return;
        }

        // 执行扩容
        int newInstanceCount = currentInstances.incrementAndGet();
        lastScaleUpTime = currentTime;
        
        LoggingUtils.info(getClass().getName(), "handleScaleUp", 
            String.format("Scaling up to %d instances", newInstanceCount));

        // 这里实现实际的扩容逻辑
        // 对于生产环境，通常会使用容器编排工具（如Kubernetes）或云服务提供商的自动伸缩功能
        // 这里我们仅记录日志
        performScaleUp(newInstanceCount);
    }

    /**
     * 处理缩容
     */
    private void handleScaleDown() {
        long currentTime = System.currentTimeMillis();
        
        // 检查冷却时间
        if (currentTime - lastScaleDownTime < scaleDownCooldown) {
            LoggingUtils.info(getClass().getName(), "handleScaleDown", 
                "Scale-down cooldown period active, skipping scale-down");
            return;
        }

        // 检查是否达到最小实例数
        if (currentInstances.get() <= minInstances) {
            LoggingUtils.info(getClass().getName(), "handleScaleDown", 
                "Minimum instance count reached, cannot scale down further");
            return;
        }

        // 执行缩容
        int newInstanceCount = currentInstances.decrementAndGet();
        lastScaleDownTime = currentTime;
        
        LoggingUtils.info(getClass().getName(), "handleScaleDown", 
            String.format("Scaling down to %d instances", newInstanceCount));

        // 这里实现实际的缩容逻辑
        // 对于生产环境，通常会使用容器编排工具（如Kubernetes）或云服务提供商的自动伸缩功能
        // 这里我们仅记录日志
        performScaleDown(newInstanceCount);
    }

    /**
     * 执行扩容操作
     */
    private void performScaleUp(int newInstanceCount) {
        // 实际的扩容逻辑
        // 例如：
        // 1. 通过容器编排工具启动新实例
        // 2. 注册新实例到负载均衡器
        // 3. 等待新实例就绪
        LoggingUtils.info(getClass().getName(), "performScaleUp", 
            String.format("Performing scale-up to %d instances", newInstanceCount));
    }

    /**
     * 执行缩容操作
     */
    private void performScaleDown(int newInstanceCount) {
        // 实际的缩容逻辑
        // 例如：
        // 1. 从负载均衡器中移除实例
        // 2. 等待实例处理完现有请求
        // 3. 停止实例
        LoggingUtils.info(getClass().getName(), "performScaleDown", 
            String.format("Performing scale-down to %d instances", newInstanceCount));
    }

    /**
     * 获取CPU使用率
     */
    private double getCpuUsage() {
        // 注意：这种方式在Windows上可能不太准确
        // 对于生产环境，建议使用更专业的监控工具
        if (osBean instanceof com.sun.management.OperatingSystemMXBean) {
            com.sun.management.OperatingSystemMXBean sunOsBean = 
                (com.sun.management.OperatingSystemMXBean) osBean;
            return sunOsBean.getSystemCpuLoad() * 100;
        }
        return 0.0;
    }

    /**
     * 获取内存使用率
     */
    private double getMemoryUsage() {
        com.sun.management.OperatingSystemMXBean sunOsBean = 
            (com.sun.management.OperatingSystemMXBean) osBean;
        long totalMemory = sunOsBean.getTotalPhysicalMemorySize();
        long freeMemory = sunOsBean.getFreePhysicalMemorySize();
        return ((totalMemory - freeMemory) / (double) totalMemory) * 100;
    }

    /**
     * 获取当前实例数
     */
    public int getCurrentInstances() {
        return currentInstances.get();
    }

    /**
     * 设置实例数（用于手动调整）
     */
    public void setInstanceCount(int count) {
        if (count >= minInstances && count <= maxInstances) {
            currentInstances.set(count);
            LoggingUtils.info(getClass().getName(), "setInstanceCount", 
                String.format("Instance count set to %d", count));
        } else {
            LoggingUtils.warn(getClass().getName(), "setInstanceCount", 
                String.format("Instance count %d is outside range [%d, %d]", 
                    count, minInstances, maxInstances));
        }
    }
}
