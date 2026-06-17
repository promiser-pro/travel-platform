package com.travel.service.impl;

import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.travel.entity.LoginLog;
import com.travel.mapper.LoginLogMapper;
import com.travel.service.LoginLogService;
import org.springframework.stereotype.Service;

import java.util.Date;

@Service
public class LoginLogServiceImpl extends ServiceImpl<LoginLogMapper, LoginLog> implements LoginLogService {

    @Override
    public void recordLoginLog(Long userId, String username, String ipAddress, String deviceInfo, String status, String message) {
        try {
            LoginLog loginLog = new LoginLog();
            loginLog.setUserId(userId);
            loginLog.setUsername(username);
            loginLog.setIpAddress(ipAddress);
            loginLog.setDeviceInfo(deviceInfo);
            loginLog.setLoginTime(new Date());
            loginLog.setStatus(status);
            loginLog.setMessage(message);
            save(loginLog);
        } catch (Exception e) {
            // 记录日志失败时，忽略异常，不影响登录流程
            e.printStackTrace();
        }
    }
}