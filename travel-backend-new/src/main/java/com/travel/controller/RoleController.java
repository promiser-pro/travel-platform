package com.travel.controller;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.travel.entity.Role;
import com.travel.service.RoleService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/role")
public class RoleController {

    @Autowired
    private RoleService roleService;

    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping("/admin/list")
    public Map<String, Object> list(
            @RequestParam(required = false) String keyword,
            @RequestParam(defaultValue = "1") Integer page,
            @RequestParam(defaultValue = "10") Integer size) {
        Map<String, Object> result = new HashMap<>();
        // 构建查询条件
        LambdaQueryWrapper<Role> wrapper = new LambdaQueryWrapper<>();
        if (keyword != null && !keyword.isEmpty()) {
            wrapper.like(Role::getName, keyword)
                   .or().like(Role::getCode, keyword);
        }
        // 计算总数
        long total = roleService.count(wrapper);
        // 分页查询
        List<Role> roles = roleService.page(new Page<>(page, size), wrapper).getRecords();
        result.put("data", roles);
        result.put("total", total);
        result.put("currentPage", page);
        result.put("pageSize", size);
        result.put("totalPages", (int) Math.ceil((double) total / size));
        return result;
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PostMapping("/admin/add")
    public boolean add(@RequestBody Role role) {
        return roleService.save(role);
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PutMapping("/admin/update")
    public boolean update(@RequestBody Role role) {
        return roleService.updateById(role);
    }

    @PreAuthorize("hasRole('ADMIN')")
    @DeleteMapping("/admin/delete/{id}")
    public boolean delete(@PathVariable Long id) {
        return roleService.removeById(id);
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PutMapping("/admin/change-status")
    public boolean changeStatus(@RequestBody Map<String, Object> params) {
        Long roleId = Long.valueOf(params.get("roleId").toString());
        Integer status = Integer.valueOf(params.get("status").toString());
        Role role = roleService.getById(roleId);
        if (role != null) {
            role.setStatus(status);
            return roleService.updateById(role);
        }
        return false;
    }

    @GetMapping("/all")
    public List<Role> getAllRoles() {
        return roleService.getAllRoles();
    }

    @GetMapping("/user/{userId}")
    public List<Role> getRolesByUserId(@PathVariable Long userId) {
        return roleService.findByUserId(userId);
    }

    @PutMapping("/assign")
    public boolean assignRoles(@RequestBody Map<String, Object> params) {
        Long userId = Long.valueOf(params.get("userId").toString());
        List<Long> roleIds = (List<Long>) params.get("roleIds");
        return roleService.assignRoles(userId, roleIds);
    }
}