package com.travel.controller;

import com.travel.annotation.RateLimit;
import com.travel.entity.User;
import com.travel.service.LoginLogService;
import com.travel.service.UserService;
import com.travel.utils.RateLimiter;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    @Autowired
    private UserService userService;

    @Autowired
    private RateLimiter rateLimiter;

    @Autowired
    private LoginLogService loginLogService;

    @RateLimit(value = 3, window = 60, message = "注册请求过于频繁，请稍后再试", type = RateLimit.RateLimitType.IP)
    @PostMapping("/register")
    public Map<String, Object> register(@RequestBody User user) {
        System.out.println("=== 注册请求开始 ===");
        System.out.println("接收到的注册数据: username=" + user.getUsername() + 
                          ", email=" + user.getEmail() + 
                          ", phone=" + user.getPhone());
        
        try {
            if (user.getUsername() == null || user.getUsername().trim().isEmpty()) {
                System.out.println("注册失败: 用户名为空");
                Map<String, Object> result = new HashMap<>();
                result.put("success", false);
                result.put("message", "用户名不能为空");
                return result;
            }
            
            if (user.getPassword() == null || user.getPassword().length() < 6) {
                System.out.println("注册失败: 密码长度不足");
                Map<String, Object> result = new HashMap<>();
                result.put("success", false);
                result.put("message", "密码长度至少6位");
                return result;
            }
            
            Map<String, Object> result = userService.register(user);
            System.out.println("注册结果: success=" + result.get("success") + ", message=" + result.get("message"));
            return result;
        } catch (Exception e) {
            System.out.println("注册异常: " + e.getMessage());
            e.printStackTrace();
            Map<String, Object> result = new HashMap<>();
            result.put("success", false);
            result.put("message", "注册失败，请稍后重试");
            return result;
        }
    }

    @RateLimit(value = 5, window = 60, message = "登录请求过于频繁，请稍后再试", type = RateLimit.RateLimitType.IP)
    @PostMapping("/login")
    public Map<String, Object> login(@RequestBody Map<String, String> params, HttpServletRequest request) {
        try {
            String username = params.get("username");
            if (username == null || username.isEmpty()) {
                username = params.get("account");
            }
            String password = params.get("password");
            
            // 获取客户端IP地址
            String clientIp = request.getRemoteAddr();
            
            // 获取设备信息
            String deviceInfo = request.getHeader("User-Agent");
            
            // 创建速率限制键
            String rateLimitKey = clientIp + ":" + username;
            
            // 检查是否被锁定
            String lockStatus = rateLimiter.getLockStatus(rateLimitKey);
            if (lockStatus != null) {
                // 记录登录失败日志
                loginLogService.recordLoginLog(null, username, clientIp, deviceInfo, "失败", lockStatus);
                
                Map<String, Object> result = new HashMap<>();
                result.put("success", false);
                result.put("message", lockStatus);
                return result;
            }
            
            // 检查是否允许请求
            if (!rateLimiter.isAllowed(rateLimitKey)) {
                // 记录登录失败日志
                loginLogService.recordLoginLog(null, username, clientIp, deviceInfo, "失败", "登录尝试次数过多，请稍后再试");
                
                Map<String, Object> result = new HashMap<>();
                result.put("success", false);
                result.put("message", "登录尝试次数过多，请稍后再试");
                return result;
            }
            
            // 执行登录
            Map<String, Object> result = userService.login(username, password);
            
            // 记录登录日志
            boolean success = (boolean) result.get("success");
            String message = result.get("message") != null ? (String) result.get("message") : "登录成功";
            Long userId = null;
            
            if (success) {
                // 从用户信息中获取用户ID
                Map<String, Object> userInfo = (Map<String, Object>) result.get("user");
                if (userInfo != null) {
                    userId = (Long) userInfo.get("id");
                }
                // 重置尝试次数
                rateLimiter.resetAttempts(rateLimitKey);
            }
            
            loginLogService.recordLoginLog(userId, username, clientIp, deviceInfo, success ? "成功" : "失败", message);
            
            return result;
        } catch (Exception e) {
            // 记录异常
            e.printStackTrace();
            // 返回错误响应
            Map<String, Object> result = new HashMap<>();
            result.put("success", false);
            result.put("message", "登录失败，请稍后重试");
            return result;
        }
    }
    
    @PostMapping("/refresh")
    public Map<String, Object> refreshToken(@RequestBody Map<String, String> params) {
        String refreshToken = params.get("refreshToken");
        return userService.refreshToken(refreshToken);
    }
    
    @PostMapping("/logout")
    public Map<String, Object> logout() {
        Map<String, Object> result = new HashMap<>();
        result.put("success", true);
        result.put("message", "退出登录成功");
        // 注意：JWT是无状态的，服务器端不需要做特殊处理
        // 客户端需要负责清除本地存储的令牌
        return result;
    }
}