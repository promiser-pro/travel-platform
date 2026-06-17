package com.travel.utils;

import org.springframework.stereotype.Component;

import java.util.ArrayList;
import java.util.List;

/**
 * 告警服务
 */
@Component
public class AlertService {

    private static final String CLASS_NAME = AlertService.class.getName();
    
    // 告警监听器列表
    private static final List<AlertListener> listeners = new ArrayList<>();
    
    /**
     * 发送告警
     * @param title 告警标题
     * @param message 告警消息
     */
    public static void sendAlert(String title, String message) {
        LoggingUtils.warn(CLASS_NAME, "sendAlert", "Alert: " + title + " - " + message);
        
        // 通知所有监听器
        for (AlertListener listener : listeners) {
            try {
                listener.onAlert(title, message);
            } catch (Exception e) {
                LoggingUtils.error(CLASS_NAME, "sendAlert", "Error sending alert to listener", e);
            }
        }
    }
    
    /**
     * 注册告警监听器
     * @param listener 告警监听器
     */
    public static void registerListener(AlertListener listener) {
        listeners.add(listener);
        LoggingUtils.info(CLASS_NAME, "registerListener", "Alert listener registered");
    }
    
    /**
     * 移除告警监听器
     * @param listener 告警监听器
     */
    public static void removeListener(AlertListener listener) {
        listeners.remove(listener);
        LoggingUtils.info(CLASS_NAME, "removeListener", "Alert listener removed");
    }
    
    /**
     * 告警监听器接口
     */
    public interface AlertListener {
        void onAlert(String title, String message);
    }
    
    /**
     * 控制台告警监听器
     */
    public static class ConsoleAlertListener implements AlertListener {
        @Override
        public void onAlert(String title, String message) {
            System.out.println("[ALERT] " + title + ": " + message);
        }
    }
    
    /**
     * 日志告警监听器
     */
    public static class LogAlertListener implements AlertListener {
        @Override
        public void onAlert(String title, String message) {
            LoggingUtils.error(CLASS_NAME, "onAlert", title + ": " + message);
        }
    }
    
    // 静态初始化，注册默认监听器
    static {
        // 注册控制台告警监听器
        registerListener(new ConsoleAlertListener());
        // 注册日志告警监听器
        registerListener(new LogAlertListener());
    }
}