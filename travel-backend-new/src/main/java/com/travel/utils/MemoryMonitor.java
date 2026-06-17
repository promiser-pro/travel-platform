package com.travel.utils;

import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.lang.management.ManagementFactory;
import java.lang.management.MemoryMXBean;
import java.lang.management.MemoryUsage;
import java.lang.management.ThreadMXBean;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

/**
 * 内存监控服务
 * 用于检测和预防内存泄漏
 */
@Component
public class MemoryMonitor {

    private static final long MB = 1024 * 1024;
    private static final double MEMORY_THRESHOLD = 80.0; // 内存使用阈值，超过此值触发警告
    private static final long CHECK_INTERVAL = 60000; // 检查间隔，60秒

    private final MemoryMXBean memoryMXBean;
    private final ThreadMXBean threadMXBean;
    private final Map<String, Long> memoryUsageHistory = new ConcurrentHashMap<>();
    private long previousMemoryUsage = 0;
    private long memoryGrowthCount = 0;
    private static final int MAX_GROWTH_COUNT = 5; // 连续增长次数阈值

    public MemoryMonitor() {
        this.memoryMXBean = ManagementFactory.getMemoryMXBean();
        this.threadMXBean = ManagementFactory.getThreadMXBean();
    }

    /**
     * 定期检查内存使用情况
     */
    @Scheduled(fixedRate = CHECK_INTERVAL)
    public void checkMemoryUsage() {
        MemoryUsage heapMemoryUsage = memoryMXBean.getHeapMemoryUsage();
        long usedMemory = heapMemoryUsage.getUsed() / MB;
        long maxMemory = heapMemoryUsage.getMax() / MB;
        double usagePercent = (double) usedMemory / maxMemory * 100;

        // 记录内存使用历史
        String timestamp = String.valueOf(System.currentTimeMillis());
        memoryUsageHistory.put(timestamp, usedMemory);

        // 限制历史记录数量
        if (memoryUsageHistory.size() > 10) {
            String oldestKey = memoryUsageHistory.keySet().stream()
                    .min(String::compareTo)
                    .orElse(null);
            if (oldestKey != null) {
                memoryUsageHistory.remove(oldestKey);
            }
        }

        // 检查内存使用趋势
        if (previousMemoryUsage > 0) {
            if (usedMemory > previousMemoryUsage) {
                memoryGrowthCount++;
                if (memoryGrowthCount >= MAX_GROWTH_COUNT) {
                    // 内存连续增长，可能存在内存泄漏
                    LoggingUtils.warn(getClass().getName(), "checkMemoryUsage", 
                        String.format("Potential memory leak detected. Memory usage has been increasing for %d consecutive checks. Current usage: %d MB (%.2f%%)", 
                            MAX_GROWTH_COUNT, usedMemory, usagePercent));
                }
            } else {
                memoryGrowthCount = 0;
            }
        }

        // 检查内存使用阈值
        if (usagePercent > MEMORY_THRESHOLD) {
            LoggingUtils.warn(getClass().getName(), "checkMemoryUsage", 
                String.format("Memory usage exceeds threshold. Current usage: %d MB (%.2f%%) of %d MB", 
                    usedMemory, usagePercent, maxMemory));
        }

        // 记录当前内存使用情况
        LoggingUtils.info(getClass().getName(), "checkMemoryUsage", 
            String.format("Memory usage: %d MB (%.2f%%) of %d MB", 
                usedMemory, usagePercent, maxMemory));

        previousMemoryUsage = usedMemory;

        // 检查线程数量
        checkThreadCount();
    }

    /**
     * 检查线程数量
     */
    private void checkThreadCount() {
        int threadCount = threadMXBean.getThreadCount();
        int peakThreadCount = threadMXBean.getPeakThreadCount();

        LoggingUtils.info(getClass().getName(), "checkThreadCount", 
            String.format("Current thread count: %d, peak thread count: %d", 
                threadCount, peakThreadCount));

        // 检查线程数量是否异常
        if (threadCount > 200) {
            LoggingUtils.warn(getClass().getName(), "checkThreadCount", 
                String.format("High thread count detected: %d", threadCount));
        }
    }

    /**
     * 获取内存使用情况
     * @return 内存使用情况
     */
    public Map<String, Object> getMemoryStatus() {
        MemoryUsage heapMemoryUsage = memoryMXBean.getHeapMemoryUsage();
        MemoryUsage nonHeapMemoryUsage = memoryMXBean.getNonHeapMemoryUsage();

        Map<String, Object> memoryStatus = new ConcurrentHashMap<>();
        memoryStatus.put("heap", Map.of(
            "used", heapMemoryUsage.getUsed() / MB,
            "committed", heapMemoryUsage.getCommitted() / MB,
            "max", heapMemoryUsage.getMax() / MB,
            "usedPercent", (double) heapMemoryUsage.getUsed() / heapMemoryUsage.getMax() * 100
        ));
        memoryStatus.put("nonHeap", Map.of(
            "used", nonHeapMemoryUsage.getUsed() / MB,
            "committed", nonHeapMemoryUsage.getCommitted() / MB,
            "max", nonHeapMemoryUsage.getMax() / MB
        ));
        memoryStatus.put("threadCount", threadMXBean.getThreadCount());
        memoryStatus.put("peakThreadCount", threadMXBean.getPeakThreadCount());

        return memoryStatus;
    }

    /**
     * 触发垃圾回收
     */
    public void triggerGC() {
        LoggingUtils.info(getClass().getName(), "triggerGC", "Manually triggering garbage collection");
        System.gc();
    }
}
