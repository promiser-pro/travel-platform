package com.travel.controller;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.travel.entity.Permission;
import com.travel.service.PermissionService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/permission")
public class PermissionController {

    @Autowired
    private PermissionService permissionService;

    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping("/admin/list")
    public Map<String, Object> list(
            @RequestParam(required = false) String keyword,
            @RequestParam(defaultValue = "1") Integer page,
            @RequestParam(defaultValue = "10") Integer size) {
        Map<String, Object> result = new HashMap<>();
        // 构建查询条件
        LambdaQueryWrapper<Permission> wrapper = new LambdaQueryWrapper<>();
        if (keyword != null && !keyword.isEmpty()) {
            wrapper.like(Permission::getName, keyword)
                   .or().like(Permission::getCode, keyword);
        }
        // 计算总数
        long total = permissionService.count(wrapper);
        // 分页查询
        List<Permission> permissions = permissionService.page(new Page<>(page, size), wrapper).getRecords();
        result.put("data", permissions);
        result.put("total", total);
        result.put("currentPage", page);
        result.put("pageSize", size);
        result.put("totalPages", (int) Math.ceil((double) total / size));
        return result;
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PostMapping("/admin/add")
    public boolean add(@RequestBody Permission permission) {
        return permissionService.save(permission);
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PutMapping("/admin/update")
    public boolean update(@RequestBody Permission permission) {
        return permissionService.updateById(permission);
    }

    @PreAuthorize("hasRole('ADMIN')")
    @DeleteMapping("/admin/delete/{id}")
    public boolean delete(@PathVariable Long id) {
        return permissionService.removeById(id);
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PutMapping("/admin/change-status")
    public boolean changeStatus(@RequestBody Map<String, Object> params) {
        Long permissionId = Long.valueOf(params.get("permissionId").toString());
        Integer status = Integer.valueOf(params.get("status").toString());
        Permission permission = permissionService.getById(permissionId);
        if (permission != null) {
            permission.setStatus(status);
            return permissionService.updateById(permission);
        }
        return false;
    }

    @GetMapping("/menu-tree")
    public List<Permission> getMenuTree() {
        return permissionService.getMenuTree();
    }

    @GetMapping("/role/{roleId}")
    public List<Permission> getPermissionsByRoleId(@PathVariable Long roleId) {
        return permissionService.findByRoleId(roleId);
    }

    @GetMapping("/user/{userId}")
    public List<Permission> getPermissionsByUserId(@PathVariable Long userId) {
        return permissionService.findByUserId(userId);
    }

    @PutMapping("/assign")
    public boolean assignPermissions(@RequestBody Map<String, Object> params) {
        Long roleId = Long.valueOf(params.get("roleId").toString());
        List<Long> permissionIds = (List<Long>) params.get("permissionIds");
        return permissionService.assignPermissions(roleId, permissionIds);
    }
}