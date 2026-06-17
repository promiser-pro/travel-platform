package com.travel.service;

import com.baomidou.mybatisplus.extension.service.IService;
import com.travel.entity.LoginLog;

public interface LoginLogService extends IService<LoginLog> {
    void recordLoginLog(Long userId, String username, String ipAddress, String deviceInfo, String status, String message);
}