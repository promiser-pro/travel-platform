package com.travel.utils;

import org.springframework.stereotype.Component;

import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

/**
 * 优雅降级服务
 * 用于在系统故障时提供核心功能
 */
@Component
public class GracefulDegradationService {

    private final Map<String, ServiceLevel> serviceLevels = new ConcurrentHashMap<>();
    private final Map<String, Boolean> degradedServices = new ConcurrentHashMap<>();

    public GracefulDegradationService() {
        // 初始化服务级别
        serviceLevels.put("database", ServiceLevel.CRITICAL);
        serviceLevels.put("memory", ServiceLevel.CRITICAL);
        serviceLevels.put("system", ServiceLevel.CRITICAL);
        serviceLevels.put("cache", ServiceLevel.IMPORTANT);
        serviceLevels.put("external-api", ServiceLevel.IMPORTANT);
        serviceLevels.put("analytics", ServiceLevel.OPTIONAL);
    }

    /**
     * 检查服务是否可以降级
     */
    public boolean canDegrade(String serviceName) {
        ServiceLevel level = serviceLevels.get(serviceName);
        return level != null && level != ServiceLevel.CRITICAL;
    }

    /**
     * 降级服务
     */
    public void degradeService(String serviceName) {
        if (canDegrade(serviceName)) {
            degradedServices.put(serviceName, true);
            LoggingUtils.warn(getClass().getName(), "degradeService", "Service degraded: " + serviceName);
        } else {
            LoggingUtils.error(getClass().getName(), "degradeService", "Cannot degrade critical service: " + serviceName);
        }
    }

    /**
     * 恢复服务
     */
    public void restoreService(String serviceName) {
        if (degradedServices.remove(serviceName) != null) {
            LoggingUtils.info(getClass().getName(), "restoreService", "Service restored: " + serviceName);
        }
    }

    /**
     * 检查服务是否已降级
     */
    public boolean isServiceDegraded(String serviceName) {
        return degradedServices.containsKey(serviceName);
    }

    /**
     * 获取降级服务列表
     */
    public Map<String, Boolean> getDegradedServices() {
        return degradedServices;
    }

    /**
     * 检查系统是否处于降级状态
     */
    public boolean isSystemDegraded() {
        return !degradedServices.isEmpty();
    }

    /**
     * 获取系统降级级别
     */
    public DegradationLevel getDegradationLevel() {
        int degradedCount = degradedServices.size();
        if (degradedCount == 0) {
            return DegradationLevel.NORMAL;
        } else if (degradedCount <= 2) {
            return DegradationLevel.MINOR;
        } else if (degradedCount <= 4) {
            return DegradationLevel.MODERATE;
        } else {
            return DegradationLevel.SEVERE;
        }
    }

    /**
     * 服务级别枚举
     */
    public enum ServiceLevel {
        CRITICAL,  // 关键服务，不可降级
        IMPORTANT, // 重要服务，可以降级但会影响用户体验
        OPTIONAL   // 可选服务，可以降级且影响较小
    }

    /**
     * 降级级别枚举
     */
    public enum DegradationLevel {
        NORMAL,   // 正常状态
        MINOR,    // 轻微降级
        MODERATE, // 中度降级
        SEVERE    // 严重降级
    }
}