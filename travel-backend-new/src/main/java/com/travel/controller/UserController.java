package com.travel.controller;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.travel.entity.User;
import com.travel.service.UserService;
import com.travel.utils.JwtUtils;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/user")
public class UserController {

    private static final Logger log = LoggerFactory.getLogger(UserController.class);

    @Autowired
    private UserService userService;

    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping("/admin/list")
    public Map<String, Object> list(
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) String role,
            @RequestParam(required = false) Integer status,
            @RequestParam(required = false) Integer authStatus,
            @RequestParam(defaultValue = "1") Integer page,
            @RequestParam(defaultValue = "10") Integer size) {
        Map<String, Object> result = new HashMap<>();
        // 构建查询条件
        LambdaQueryWrapper<User> wrapper = new LambdaQueryWrapper<>();
        if (keyword != null && !keyword.isEmpty()) {
            wrapper.like(User::getUsername, keyword)
                   .or().like(User::getEmail, keyword)
                   .or().like(User::getPhone, keyword);
        }
        if (role != null && !role.isEmpty()) {
            wrapper.eq(User::getRole, role);
        }
        if (status != null) {
            wrapper.eq(User::getStatus, status);
        }
        if (authStatus != null) {
            wrapper.eq(User::getAuthStatus, authStatus);
        }
        // 计算总数
        long total = userService.count(wrapper);
        // 分页查询
        List<User> users = userService.page(new Page<>(page, size), wrapper).getRecords();
        result.put("data", users);
        result.put("total", total);
        result.put("currentPage", page);
        result.put("pageSize", size);
        result.put("totalPages", (int) Math.ceil((double) total / size));
        return result;
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PostMapping("/admin/add")
    public boolean add(@RequestBody User user) {
        return userService.save(user);
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PutMapping("/admin/update")
    public boolean update(@RequestBody User user) {
        return userService.updateById(user);
    }

    @PreAuthorize("hasRole('ADMIN')")
    @DeleteMapping("/admin/delete/{id}")
    public boolean delete(@PathVariable Long id) {
        return userService.removeById(id);
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PutMapping("/admin/change-status")
    public boolean changeStatus(@RequestBody Map<String, Object> params) {
        Long userId = Long.valueOf(params.get("userId").toString());
        Integer status = Integer.valueOf(params.get("status").toString());
        User user = userService.getById(userId);
        if (user != null) {
            user.setStatus(status);
            return userService.updateById(user);
        }
        return false;
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PutMapping("/admin/change-role")
    public boolean changeRole(@RequestBody Map<String, Object> params) {
        Long userId = Long.valueOf(params.get("userId").toString());
        String role = params.get("role").toString();
        User user = userService.getById(userId);
        if (user != null) {
            user.setRole(role);
            return userService.updateById(user);
        }
        return false;
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PutMapping("/admin/change-auth-status")
    public boolean changeAuthStatus(@RequestBody Map<String, Object> params) {
        Long userId = Long.valueOf(params.get("userId").toString());
        Integer authStatus = Integer.valueOf(params.get("authStatus").toString());
        User user = userService.getById(userId);
        if (user != null) {
            user.setAuthStatus(authStatus);
            return userService.updateById(user);
        }
        return false;
    }

    @GetMapping("/info")
    public Map<String, Object> getUserInfo() {
        // 从token中提取用户ID
        Long userId = com.travel.common.SecurityUtils.getCurrentUserId();
        if (userId == null) {
            Map<String, Object> result = new HashMap<>();
            result.put("success", false);
            result.put("message", "未登录");
            return result;
        }
        return userService.getUserInfo(userId);
    }

    @PutMapping("/update")
    public Map<String, Object> updateUser(@RequestBody User user) {
        Map<String, Object> result = new HashMap<>();
        try {
            log.debug("[用户更新] 开始处理, userId={}", user.getId());
            
            // 检查用户是否存在
            User existingUser = userService.getById(user.getId());
            
            if (existingUser == null) {
                log.warn("[用户更新] 用户不存在: {}", user.getId());
                result.put("success", false);
                result.put("message", "用户不存在");
                return result;
            }
            
            // 执行更新
            boolean success = userService.updateUser(user);
            log.debug("[用户更新] 更新结果: {}", success);
            
            if (success) {
                // 更新成功后，重新生成JWT token以同步用户名信息
                User updatedUser = userService.getById(user.getId());
                if (updatedUser != null) {
                    String newToken = com.travel.utils.JwtUtils.generateToken(updatedUser.getId(), updatedUser.getUsername(), updatedUser.getRole());
                    result.put("token", newToken);
                }
            }
            
            result.put("success", success);
            result.put("message", success ? "更新成功" : "更新失败");
        } catch (Exception e) {
            log.error("[用户更新] 失败: {}", e.getMessage(), e);
            result.put("success", false);
            result.put("message", "更新失败: " + e.getMessage());
        }
        return result;
    }

    @PutMapping("/change-password")
    public Map<String, Object> changePassword(@RequestBody Map<String, Object> params) {
        Map<String, Object> result = new HashMap<>();
        Long userId = Long.valueOf(params.get("userId").toString());
        String oldPassword = params.get("oldPassword").toString();
        String newPassword = params.get("newPassword").toString();
        boolean success = userService.changePassword(userId, oldPassword, newPassword);
        result.put("success", success);
        if (success) {
            result.put("message", "密码修改成功");
        } else {
            result.put("message", "旧密码错误");
        }
        return result;
    }

    @PutMapping("/authenticate")
    public Map<String, Object> authenticate(@RequestBody Map<String, Object> params) {
        Map<String, Object> result = new HashMap<>();
        Long userId = Long.valueOf(params.get("userId").toString());
        String realName = params.get("realName").toString();
        String idCard = params.get("idCard").toString();
        boolean success = userService.authenticate(userId, realName, idCard);
        result.put("success", success);
        if (success) {
            result.put("message", "实名认证申请提交成功，等待审核");
        } else {
            result.put("message", "实名认证申请失败");
        }
        return result;
    }

    @PutMapping("/update-avatar")
    public Map<String, Object> updateAvatar(@RequestBody Map<String, Object> params) {
        Map<String, Object> result = new HashMap<>();
        Long userId = Long.valueOf(params.get("userId").toString());
        String avatarUrl = params.get("avatarUrl").toString();
        boolean success = userService.updateAvatar(userId, avatarUrl);
        result.put("success", success);
        if (success) {
            result.put("message", "头像更新成功");
        } else {
            result.put("message", "头像更新失败");
        }
        return result;
    }
}