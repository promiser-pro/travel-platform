package com.travel.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.travel.entity.User;
import java.util.Date;

public interface UserMapper extends BaseMapper<User> {
    /**
     * 更新登录失败次数和锁定状态
     * @param id 用户ID
     * @param failedCount 失败次数
     * @param lockedUntil 锁定时间
     */
    void updateLoginFailedCount(Long id, int failedCount, Date lockedUntil);
    
    /**
     * 更新登录成功时的字段
     * @param id 用户ID
     * @param lastLoginAt 最后登录时间
     * @param lastLoginIp 最后登录IP
     */
    void updateLoginSuccess(Long id, Date lastLoginAt, String lastLoginIp);
}