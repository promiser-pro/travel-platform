package com.travel.service;

import com.baomidou.mybatisplus.extension.service.IService;
import com.travel.entity.User;

import java.util.Map;

public interface UserService extends IService<User> {
    User findByUsername(String username);
    User findByPhone(String phone);
    User findByEmail(String email);
    Map<String, Object> register(User user);
    Map<String, Object> login(String username, String password);
    Map<String, Object> refreshToken(String refreshToken);
    User getById(Long id);
    boolean updateUser(User user);
    boolean changePassword(Long userId, String oldPassword, String newPassword);
    Map<String, Object> getUserInfo(Long userId);
}