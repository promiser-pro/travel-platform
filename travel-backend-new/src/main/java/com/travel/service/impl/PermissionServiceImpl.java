package com.travel.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.travel.entity.Permission;
import com.travel.entity.RolePermission;
import com.travel.entity.UserRole;
import com.travel.mapper.PermissionMapper;
import com.travel.mapper.RolePermissionMapper;
import com.travel.mapper.UserRoleMapper;
import com.travel.service.PermissionService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class PermissionServiceImpl extends ServiceImpl<PermissionMapper, Permission> implements PermissionService {

    @Autowired
    private RolePermissionMapper rolePermissionMapper;

    @Autowired
    private UserRoleMapper userRoleMapper;

    @Override
    public List<Permission> findByRoleId(Long roleId) {
        // 先查询角色拥有的权限ID
        LambdaQueryWrapper<RolePermission> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(RolePermission::getRoleId, roleId);
        List<RolePermission> rolePermissions = rolePermissionMapper.selectList(wrapper);
        
        // 如果角色没有权限，返回空列表
        if (rolePermissions.isEmpty()) {
            return List.of();
        }
        
        // 提取权限ID
        List<Long> permissionIds = rolePermissions.stream()
                .map(RolePermission::getPermissionId)
                .toList();
        
        // 查询权限信息
        return baseMapper.selectBatchIds(permissionIds);
    }

    @Override
    @Transactional
    public boolean assignPermissions(Long roleId, List<Long> permissionIds) {
        // 先删除角色现有的权限关联
        LambdaQueryWrapper<RolePermission> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(RolePermission::getRoleId, roleId);
        rolePermissionMapper.delete(wrapper);
        
        // 批量添加新的权限关联
        if (permissionIds != null && !permissionIds.isEmpty()) {
            for (Long permissionId : permissionIds) {
                RolePermission rolePermission = new RolePermission();
                rolePermission.setRoleId(roleId);
                rolePermission.setPermissionId(permissionId);
                rolePermissionMapper.insert(rolePermission);
            }
        }
        
        return true;
    }

    @Override
    public List<Permission> findByUserId(Long userId) {
        // 先查询用户拥有的角色ID
        LambdaQueryWrapper<UserRole> userRoleWrapper = new LambdaQueryWrapper<>();
        userRoleWrapper.eq(UserRole::getUserId, userId);
        List<UserRole> userRoles = userRoleMapper.selectList(userRoleWrapper);
        
        // 如果用户没有角色，返回空列表
        if (userRoles.isEmpty()) {
            return List.of();
        }
        
        // 提取角色ID
        List<Long> roleIds = userRoles.stream()
                .map(UserRole::getRoleId)
                .toList();
        
        // 查询角色拥有的权限ID
        LambdaQueryWrapper<RolePermission> rolePermissionWrapper = new LambdaQueryWrapper<>();
        rolePermissionWrapper.in(RolePermission::getRoleId, roleIds);
        List<RolePermission> rolePermissions = rolePermissionMapper.selectList(rolePermissionWrapper);
        
        // 如果角色没有权限，返回空列表
        if (rolePermissions.isEmpty()) {
            return List.of();
        }
        
        // 提取权限ID并去重
        List<Long> permissionIds = rolePermissions.stream()
                .map(RolePermission::getPermissionId)
                .distinct()
                .toList();
        
        // 查询权限信息
        return baseMapper.selectBatchIds(permissionIds);
    }

    @Override
    public List<Permission> getMenuTree() {
        // 查询所有权限
        List<Permission> allPermissions = baseMapper.selectList(null);
        
        // 构建菜单树
        return buildMenuTree(allPermissions, 0L);
    }

    private List<Permission> buildMenuTree(List<Permission> permissions, Long parentId) {
        return permissions.stream()
                .filter(permission -> permission.getParentId().equals(parentId))
                .peek(permission -> {
                    List<Permission> children = buildMenuTree(permissions, permission.getId());
                    if (!children.isEmpty()) {
                        // 这里需要在Permission实体类中添加children字段
                        // 由于实体类中没有，暂时不处理
                    }
                })
                .collect(Collectors.toList());
    }
}