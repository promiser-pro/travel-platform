package com.travel.service;

import com.baomidou.mybatisplus.extension.service.IService;
import com.travel.entity.Permission;

import java.util.List;

public interface PermissionService extends IService<Permission> {
    List<Permission> findByRoleId(Long roleId);
    boolean assignPermissions(Long roleId, List<Long> permissionIds);
    List<Permission> findByUserId(Long userId);
    List<Permission> getMenuTree();
}