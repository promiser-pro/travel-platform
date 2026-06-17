package com.travel.service;

import com.baomidou.mybatisplus.extension.service.IService;
import com.travel.entity.Role;

import java.util.List;

public interface RoleService extends IService<Role> {
    List<Role> findByUserId(Long userId);
    boolean assignRoles(Long userId, List<Long> roleIds);
    List<Role> getAllRoles();
}