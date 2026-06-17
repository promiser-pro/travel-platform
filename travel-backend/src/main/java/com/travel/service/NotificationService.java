package com.travel.service;

import com.travel.entity.Notification;

import java.util.List;

public interface NotificationService {
    
    Notification createNotification(Long userId, String type, String title, String content);
    
    Notification createNotification(Long userId, String type, String title, String content, String relatedType, Long relatedId);
    
    List<Notification> getUserNotifications(Long userId, int page, int size);
    
    List<Notification> getUnreadNotifications(Long userId);
    
    int getUnreadCount(Long userId);
    
    boolean markAsRead(Long notificationId, Long userId);
    
    boolean markAllAsRead(Long userId);
    
    boolean deleteNotification(Long notificationId, Long userId);
    
    void sendOrderStatusNotification(Long userId, String orderType, Long orderId, String status);
    
    void sendSystemAnnouncement(String title, String content);
}
