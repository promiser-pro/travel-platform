package com.travel.service;

import com.baomidou.mybatisplus.extension.service.IService;
import com.travel.entity.User;

import java.util.Map;

public interface UserService extends IService<User> {
    User findByUsername(String username);
    User findByPhone(String phone);
    User findByEmail(String email);
    User findByAccount(String account);
    boolean existsByUsername(String username);
    boolean existsByEmail(String email);
    boolean existsByPhone(String phone);
    boolean register(User user);
    String login(String username, String password);
    String login(String username, String password, String ipAddress, String deviceId);
    User getById(Long id);
    boolean updateUser(User user);
    boolean changePassword(Long userId, String oldPassword, String newPassword);
    boolean authenticate(Long userId, String realName, String idCard);
    boolean updateAvatar(Long userId, String avatarUrl);
    Map<String, Object> getUserInfo(Long userId);
}