package com.travel.controller;

import com.travel.entity.User;
import com.travel.service.UserService;
import com.travel.utils.JwtUtils;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.File;
import java.util.HashMap;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/user")
public class UserController {

    @Autowired
    private UserService userService;
    
    @Autowired
    private JwtUtils jwtUtils;
    
    @Value("${upload.path:uploads}")
    private String uploadPath;

    @GetMapping("/avatar/test")
    public Map<String, Object> testAvatar() {
        Map<String, Object> result = new HashMap<>();
        result.put("success", true);
        result.put("message", "头像上传接口正常");
        result.put("timestamp", System.currentTimeMillis());
        return result;
    }

    @PostMapping("/avatar/upload")
    public Map<String, Object> uploadAvatar(
            @RequestParam("file") MultipartFile file,
            @RequestParam(value = "userId", required = false) Long userId) {
        
        Map<String, Object> result = new HashMap<>();
        
        try {
            if (file.isEmpty()) {
                result.put("success", false);
                result.put("message", "请选择文件");
                return result;
            }
            
            if (file.getSize() > 10 * 1024 * 1024) {
                result.put("success", false);
                result.put("message", "文件大小不能超过10MB");
                return result;
            }
            
            String contentType = file.getContentType();
            if (contentType == null || !contentType.startsWith("image/")) {
                result.put("success", false);
                result.put("message", "只能上传图片文件");
                return result;
            }
            
            String avatarDir = new File(uploadPath, "avatars").getAbsolutePath();
            File dir = new File(avatarDir);
            if (!dir.exists()) {
                boolean created = dir.mkdirs();
                System.out.println("[头像上传] 创建目录: " + avatarDir + ", 结果: " + created);
            }
            
            String extension = ".jpg";
            if (contentType.contains("png")) extension = ".png";
            else if (contentType.contains("gif")) extension = ".gif";
            else if (contentType.contains("webp")) extension = ".webp";
            
            String filename = (userId != null ? userId + "_" : "") + 
                             System.currentTimeMillis() + "_" + 
                             UUID.randomUUID().toString().substring(0, 8) + extension;
            
            File destFile = new File(dir, filename);
            System.out.println("[头像上传] 保存文件到: " + destFile.getAbsolutePath());
            file.transferTo(destFile.getAbsoluteFile());
            
            String avatarUrl = "/uploads/avatars/" + filename;
            
            if (userId != null) {
                User user = userService.getById(userId);
                if (user != null) {
                    user.setAvatar(avatarUrl);
                    userService.updateUser(user);
                }
            }
            
            result.put("success", true);
            result.put("message", "上传成功");
            Map<String, Object> data = new HashMap<>();
            data.put("avatarUrl", avatarUrl);
            data.put("filename", filename);
            result.put("data", data);
            
            System.out.println("[头像上传] 成功: userId=" + userId + ", url=" + avatarUrl);
            
        } catch (Exception e) {
            System.err.println("[头像上传] 失败: " + e.getMessage());
            result.put("success", false);
            result.put("message", "上传失败: " + e.getMessage());
        }
        
        return result;
    }

    // 获取用户信息
    @GetMapping("/info")
    public Map<String, Object> getUserInfo(
            @RequestParam(required = false) Long userId,
            @RequestHeader(value = "Authorization", required = false) String authHeader,
            HttpServletRequest request) {
        Map<String, Object> result = new HashMap<>();
        try {
            // 如果没有提供 userId，从 token 中获取
            if (userId == null && authHeader != null && authHeader.startsWith("Bearer ")) {
                String token = authHeader.replace("Bearer ", "");
                userId = jwtUtils.getUserIdFromToken(token);
            }
            
            if (userId == null) {
                result.put("success", false);
                result.put("message", "用户ID不能为空");
                return result;
            }
            
            Map<String, Object> userInfo = userService.getUserInfo(userId);
            result.put("success", true);
            result.put("data", userInfo);
        } catch (Exception e) {
            result.put("success", false);
            result.put("message", "获取用户信息失败: " + e.getMessage());
        }
        return result;
    }

    // 更新用户信息
    @PostMapping("/update")
    public Map<String, Object> updateUser(@RequestBody User user) {
        Map<String, Object> result = new HashMap<>();
        try {
            boolean success = userService.updateUser(user);
            result.put("success", success);
            result.put("message", success ? "更新成功" : "更新失败");
        } catch (Exception e) {
            result.put("success", false);
            result.put("message", "更新失败: " + e.getMessage());
        }
        return result;
    }

    // 设置或修改手机号码
    @PostMapping("/updatePhone")
    public Map<String, Object> updatePhone(@RequestBody Map<String, Object> params) {
        Map<String, Object> result = new HashMap<>();
        try {
            Long userId = Long.parseLong(params.get("userId").toString());
            String phone = params.get("phone").toString();
            
            // 验证手机号码格式
            if (!phone.matches("^1[3-9]\\d{9}$")) {
                result.put("success", false);
                result.put("message", "请输入有效的11位手机号码");
                return result;
            }
            
            // 检查手机号码是否已被其他用户使用
            User existingUser = userService.findByPhone(phone);
            if (existingUser != null && !existingUser.getId().equals(userId)) {
                result.put("success", false);
                result.put("message", "该手机号码已被使用");
                return result;
            }
            
            // 更新手机号码
            User user = userService.getById(userId);
            if (user == null) {
                result.put("success", false);
                result.put("message", "用户不存在");
                return result;
            }
            
            user.setPhone(phone);
            boolean success = userService.updateUser(user);
            result.put("success", success);
            result.put("message", success ? "手机号码更新成功" : "手机号码更新失败");
        } catch (Exception e) {
            result.put("success", false);
            result.put("message", "更新失败: " + e.getMessage());
        }
        return result;
    }

    // 检查手机号码是否可用
    @PostMapping("/checkPhone")
    public Map<String, Object> checkPhone(@RequestBody Map<String, String> params) {
        Map<String, Object> result = new HashMap<>();
        try {
            String phone = params.get("phone");
            Long userId = params.containsKey("userId") ? Long.parseLong(params.get("userId")) : null;
            
            // 验证手机号码格式
            if (!phone.matches("^1[3-9]\\d{9}$")) {
                result.put("success", false);
                result.put("message", "请输入有效的11位手机号码");
                result.put("available", false);
                return result;
            }
            
            // 检查手机号码是否已被使用
            User existingUser = userService.findByPhone(phone);
            boolean available = existingUser == null || (userId != null && existingUser.getId().equals(userId));
            
            result.put("success", true);
            result.put("available", available);
            result.put("message", available ? "手机号码可用" : "该手机号码已被使用");
        } catch (Exception e) {
            result.put("success", false);
            result.put("message", "检查失败: " + e.getMessage());
            result.put("available", false);
        }
        return result;
    }

    // 修改密码
    @PostMapping("/changePassword")
    public Map<String, Object> changePassword(@RequestBody Map<String, Object> params) {
        Map<String, Object> result = new HashMap<>();
        try {
            Long userId = Long.parseLong(params.get("userId").toString());
            String oldPassword = params.get("oldPassword").toString();
            String newPassword = params.get("newPassword").toString();
            
            boolean success = userService.changePassword(userId, oldPassword, newPassword);
            result.put("success", success);
            result.put("message", success ? "密码修改成功" : "密码修改失败，旧密码错误");
        } catch (Exception e) {
            result.put("success", false);
            result.put("message", "修改失败: " + e.getMessage());
        }
        return result;
    }
}
