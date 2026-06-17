package com.travel.service.impl;

import com.travel.entity.Notification;
import com.travel.entity.User;
import com.travel.mapper.NotificationMapper;
import com.travel.mapper.UserMapper;
import com.travel.service.NotificationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class NotificationServiceImpl implements NotificationService {
    
    @Autowired
    private NotificationMapper notificationMapper;
    
    @Autowired
    private UserMapper userMapper;

    @Override
    public Notification createNotification(Long userId, String type, String title, String content) {
        return createNotification(userId, type, title, content, null, null);
    }

    @Override
    public Notification createNotification(Long userId, String type, String title, String content, String relatedType, Long relatedId) {
        Notification notification = new Notification();
        notification.setUserId(userId);
        notification.setType(type);
        notification.setTitle(title);
        notification.setContent(content);
        notification.setRelatedType(relatedType);
        notification.setRelatedId(relatedId);
        notification.setIsRead(false);
        notification.setCreatedAt(LocalDateTime.now());
        
        notificationMapper.insert(notification);
        return notification;
    }

    @Override
    public List<Notification> getUserNotifications(Long userId, int page, int size) {
        int offset = (page - 1) * size;
        return notificationMapper.findByUserId(userId, size, offset);
    }

    @Override
    public List<Notification> getUnreadNotifications(Long userId) {
        return notificationMapper.findUnreadByUserId(userId);
    }

    @Override
    public int getUnreadCount(Long userId) {
        return notificationMapper.countUnreadByUserId(userId);
    }

    @Override
    public boolean markAsRead(Long notificationId, Long userId) {
        Notification notification = notificationMapper.selectById(notificationId);
        if (notification != null && notification.getUserId().equals(userId)) {
            return notificationMapper.markAsRead(notificationId) > 0;
        }
        return false;
    }

    @Override
    public boolean markAllAsRead(Long userId) {
        return notificationMapper.markAllAsRead(userId) >= 0;
    }

    @Override
    public boolean deleteNotification(Long notificationId, Long userId) {
        Notification notification = notificationMapper.selectById(notificationId);
        if (notification != null && notification.getUserId().equals(userId)) {
            return notificationMapper.deleteById(notificationId) > 0;
        }
        return false;
    }

    @Override
    public void sendOrderStatusNotification(Long userId, String orderType, Long orderId, String status) {
        String title = "";
        String content = "";
        
        String typeText = "订单".equals(orderType) ? "订单" : "预约";
        
        switch (status) {
            case "confirmed":
                title = typeText + "已确认";
                content = "您的" + typeText + "(ID:" + orderId + ")已确认，请及时支付。";
                break;
            case "paid":
                title = typeText + "已支付";
                content = "您的" + typeText + "(ID:" + orderId + ")支付成功。";
                break;
            case "cancelled":
                title = typeText + "已取消";
                content = "您的" + typeText + "(ID:" + orderId + ")已取消。";
                break;
            case "completed":
                title = typeText + "已完成";
                content = "您的" + typeText + "(ID:" + orderId + ")已完成，感谢您的使用！";
                break;
            default:
                title = typeText + "状态更新";
                content = "您的" + typeText + "(ID:" + orderId + ")状态已更新为：" + status;
        }
        
        createNotification(userId, "order", title, content, orderType, orderId);
    }

    @Override
    public void sendSystemAnnouncement(String title, String content) {
        List<User> users = userMapper.selectList(null);
        for (User user : users) {
            createNotification(user.getId(), "system", title, content);
        }
    }
}
