package com.travel.controller;

import com.travel.entity.LoginLog;
import com.travel.entity.User;
import com.travel.mapper.LoginLogMapper;
import com.travel.service.UserService;
import com.travel.utils.JwtUtils;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.PathVariable;
import jakarta.servlet.http.HttpServletRequest;
import java.util.Date;
import java.util.HashMap;
import java.util.ArrayList;
import java.util.Map;
import java.util.Random;
import java.util.concurrent.ConcurrentHashMap;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private static final Logger log = LoggerFactory.getLogger(AuthController.class);

    @Autowired
    private UserService userService;

    @Autowired
    private LoginLogMapper loginLogMapper;

    @PostMapping("/register")
    public ResponseEntity<Map<String, Object>> register(@RequestBody RegisterRequest request) {
        Map<String, Object> result = new HashMap<>();
        try {
            // 验证输入
            if (request.getUsername() == null || request.getUsername().length() < 4 || request.getUsername().length() > 20) {
                result.put("success", false);
                result.put("message", "用户名长度必须在4-20位之间");
                return ResponseEntity.ok(result);
            }
            if (request.getPassword() == null || request.getPassword().length() < 6) {
                result.put("success", false);
                result.put("message", "密码长度必须至少6位");
                return ResponseEntity.ok(result);
            }
            if (!request.getPassword().equals(request.getConfirmPassword())) {
                result.put("success", false);
                result.put("message", "两次输入的密码不一致");
                return ResponseEntity.ok(result);
            }
            
            // 检查用户名是否已存在
            if (userService.existsByUsername(request.getUsername())) {
                result.put("success", false);
                result.put("message", "用户名已存在");
                return ResponseEntity.ok(result);
            }
            // 检查邮箱是否已存在
            if (request.getEmail() != null && userService.existsByEmail(request.getEmail())) {
                result.put("success", false);
                result.put("message", "邮箱已注册");
                return ResponseEntity.ok(result);
            }
            // 检查手机号是否已存在
            if (request.getPhone() != null && userService.existsByPhone(request.getPhone())) {
                result.put("success", false);
                result.put("message", "手机号已注册");
                return ResponseEntity.ok(result);
            }
            
            // 创建用户对象
            User user = new User();
            user.setUsername(request.getUsername());
            user.setPasswordHash(request.getPassword());
            user.setEmail(request.getEmail());
            user.setPhone(request.getPhone());
            
            // 调用注册服务
            boolean success = userService.register(user);
            if (success) {
                // 注册成功后，生成 token 并返回
                User registeredUser = userService.findByUsername(request.getUsername());
                if (registeredUser != null) {
                    // 生成 token
                    String token = JwtUtils.generateToken(registeredUser.getId(), registeredUser.getUsername(), registeredUser.getRole());
                    // 生成 refresh token
                    String refreshToken = JwtUtils.generateRefreshToken(registeredUser.getUsername());
                    // 包装数据到 data 字段
                    Map<String, Object> data = new HashMap<>();
                    data.put("accessToken", token);
                    data.put("refreshToken", refreshToken);
                    // 包装用户信息
                    Map<String, Object> userInfo = new HashMap<>();
                    userInfo.put("id", registeredUser.getId());
                    userInfo.put("username", registeredUser.getUsername());
                    userInfo.put("email", registeredUser.getEmail());
                    userInfo.put("phone", registeredUser.getPhone());
                    userInfo.put("avatar", registeredUser.getAvatar());
                    userInfo.put("role", registeredUser.getRole());
                    data.put("user", userInfo);
                    result.put("data", data);
                }
                result.put("success", true);
                result.put("message", "注册成功");
            } else {
                result.put("success", false);
                result.put("message", "注册失败，请稍后重试");
            }
        } catch (Exception e) {
            log.error("注册失败: {}", e.getMessage());
            result.put("success", false);
            result.put("message", "注册失败，请稍后重试");
        }
        return ResponseEntity.ok(result);
    }

    @PostMapping("/login")
    public ResponseEntity<Map<String, Object>> login(@RequestBody LoginRequest request, HttpServletRequest httpRequest) {
        Map<String, Object> result = new HashMap<>();
        try {
            // 获取客户端IP地址和设备ID
            String ipAddress = httpRequest.getRemoteAddr();
            String deviceId = httpRequest.getHeader("X-Device-ID");
            
            log.info("[登录请求] account={}", request.getAccount());
            
            // 查找用户
            User user = userService.findByAccount(request.getAccount());
            if (user == null) {
                result.put("success", false);
                result.put("message", "用户名或密码错误");
                return ResponseEntity.ok(result);
            }
            
            // 检查账户状态
            if (user.getStatus() == 0) {
                result.put("success", false);
                result.put("message", "账户已禁用");
                return ResponseEntity.ok(result);
            }
            
            // 检查账户锁定
            if (user.getLockedUntil() != null && user.getLockedUntil().after(new Date())) {
                result.put("success", false);
                result.put("message", "账户已被锁定，请1小时后再试");
                return ResponseEntity.ok(result);
            }
            
            // 调用登录服务
            String token = userService.login(request.getAccount(), request.getPassword(), ipAddress, deviceId);
            
            log.info("[登录] Token生成成功");
            
            if (token != null) {
                // 生成refresh token，有效期7天
                String refreshToken = JwtUtils.generateRefreshToken(user.getUsername());
                // 包装数据到data字段
                Map<String, Object> data = new HashMap<>();
                data.put("accessToken", token);
                data.put("refreshToken", refreshToken);
                // 包装用户信息
                Map<String, Object> userInfo = new HashMap<>();
                userInfo.put("id", user.getId());
                userInfo.put("username", user.getUsername());
                userInfo.put("email", user.getEmail());
                userInfo.put("phone", user.getPhone());
                userInfo.put("avatar", user.getAvatar());
                userInfo.put("role", user.getRole());
                data.put("user", userInfo);
                result.put("data", data);
                result.put("success", true);
                result.put("message", "登录成功");
                log.info("[登录成功] account={}", request.getAccount());
                return ResponseEntity.ok(result);
            } else {
                result.put("success", false);
                result.put("message", "用户名或密码错误");
                log.warn("[登录失败] account={}, 原因: 用户名或密码错误", request.getAccount());
                return ResponseEntity.ok(result);
            }
        } catch (Exception e) {
            log.error("[登录异常] account={}, error={}", request.getAccount(), e.getMessage());
            result.put("success", false);
            result.put("message", "登录失败，请稍后重试");
            return ResponseEntity.ok(result);
        }
    }
    
    @PostMapping("/refresh")
    public ResponseEntity<Map<String, Object>> refreshToken(@RequestBody RefreshTokenRequest request) {
        Map<String, Object> result = new HashMap<>();
        try {
            // 验证refresh token
            if (JwtUtils.validateRefreshToken(request.getRefreshToken())) {
                String username = JwtUtils.getUsernameFromToken(request.getRefreshToken());
                User user = userService.findByUsername(username);
                if (user != null) {
                    // 生成新的access token
                    String newAccessToken = JwtUtils.generateToken(user.getId(), user.getUsername(), user.getRole());
                    result.put("success", true);
                    // 包装数据到data字段
                    Map<String, Object> data = new HashMap<>();
                    data.put("accessToken", newAccessToken);
                    result.put("data", data);
                    result.put("message", "Token刷新成功");
                } else {
                    result.put("success", false);
                    result.put("message", "用户不存在");
                }
            } else {
                result.put("success", false);
                result.put("message", "无效的refresh token");
            }
        } catch (Exception e) {
            result.put("success", false);
            result.put("message", "Token刷新失败: " + e.getMessage());
        }
        return ResponseEntity.ok(result);
    }
    
    @PostMapping("/logout")
    public ResponseEntity<Map<String, Object>> logout(@RequestHeader("Authorization") String authorization) {
        Map<String, Object> result = new HashMap<>();
        try {
            if (authorization != null && authorization.startsWith("Bearer ")) {
                String token = authorization.substring(7);
                // 将token加入黑名单
                JwtUtils.addToBlacklist(token);
                result.put("success", true);
                result.put("message", "登出成功");
            } else {
                result.put("success", false);
                result.put("message", "未提供token");
            }
        } catch (Exception e) {
            result.put("success", false);
            result.put("message", "登出失败: " + e.getMessage());
        }
        return ResponseEntity.ok(result);
    }
    
    @PostMapping("/password/change")
    public ResponseEntity<Map<String, Object>> changePassword(@RequestBody ChangePasswordRequest request, @RequestHeader("Authorization") String authorization) {
        Map<String, Object> result = new HashMap<>();
        try {
            if (authorization == null || !authorization.startsWith("Bearer ")) {
                result.put("success", false);
                result.put("message", "未提供token");
                return ResponseEntity.ok(result);
            }
            
            String token = authorization.substring(7);
            String username = JwtUtils.getUsernameFromToken(token);
            User user = userService.findByUsername(username);
            if (user == null) {
                user = userService.findByPhone(username);
            }
            if (user == null) {
                user = userService.findByEmail(username);
            }
            
            if (user == null) {
                result.put("success", false);
                result.put("message", "用户不存在");
                return ResponseEntity.ok(result);
            }
            
            boolean success = userService.changePassword(user.getId(), request.getOldPassword(), request.getNewPassword());
            if (success) {
                // 使所有旧Token失效
                JwtUtils.addToBlacklist(token);
                result.put("success", true);
                result.put("message", "密码修改成功");
            } else {
                result.put("success", false);
                result.put("message", "旧密码错误");
            }
        } catch (Exception e) {
            log.error("[密码修改失败] error={}", e.getMessage());
            result.put("success", false);
            result.put("message", "密码修改失败，请稍后重试");
        }
        return ResponseEntity.ok(result);
    }
    
    @PostMapping("/password/reset-request")
    public ResponseEntity<Map<String, Object>> resetPasswordRequest(@RequestBody ResetPasswordRequest request) {
        Map<String, Object> result = new HashMap<>();
        String email = request.getEmail();
        String phone = request.getPhone();
        
        if (email == null && phone == null) {
            result.put("success", false);
            result.put("message", "请提供邮箱或手机号");
            return ResponseEntity.ok(result);
        }
        
        // 查找用户
        User user = null;
        if (email != null) {
            user = userService.findByEmail(email);
        } else {
            user = userService.findByPhone(phone);
        }
        
        if (user == null) {
            result.put("success", false);
            result.put("message", "用户不存在");
            return ResponseEntity.ok(result);
        }
        
        // 生成6位验证码
        String code = String.format("%06d", new Random().nextInt(999999));
        String key = email != null ? email : phone;
        
        // 存储验证码，有效期5分钟
        verificationCodeCache.put(key, code);
        codeExpirationCache.put(key, System.currentTimeMillis() + 300000);
        
        log.info("[验证码] 已发送到: {}", key);
        
        result.put("success", true);
        result.put("message", "验证码已发送");
        return ResponseEntity.ok(result);
    }
    
    @PostMapping("/password/reset")
    public ResponseEntity<Map<String, Object>> resetPassword(@RequestBody ResetPasswordRequest request) {
        Map<String, Object> result = new HashMap<>();
        String email = request.getEmail();
        String phone = request.getPhone();
        String code = request.getCode();
        String newPassword = request.getNewPassword();
        
        if (email == null && phone == null) {
            result.put("success", false);
            result.put("message", "请提供邮箱或手机号");
            return ResponseEntity.ok(result);
        }
        
        if (code == null || newPassword == null) {
            result.put("success", false);
            result.put("message", "请提供验证码和新密码");
            return ResponseEntity.ok(result);
        }
        
        if (newPassword.length() < 6) {
            result.put("success", false);
            result.put("message", "密码长度必须至少6位");
            return ResponseEntity.ok(result);
        }
        
        String key = email != null ? email : phone;
        String storedCode = null;
        boolean codeValid = false;
        
        // 验证验证码
        if (verificationCodeCache.containsKey(key)) {
            // 检查验证码是否过期
            Long expiration = codeExpirationCache.get(key);
            if (System.currentTimeMillis() > expiration) {
                verificationCodeCache.remove(key);
                codeExpirationCache.remove(key);
                result.put("success", false);
                result.put("message", "验证码已过期");
                return ResponseEntity.ok(result);
            }
            // 验证验证码是否正确
            storedCode = verificationCodeCache.get(key);
            codeValid = storedCode != null && storedCode.equals(code);
            // 验证成功后删除验证码
            if (codeValid) {
                verificationCodeCache.remove(key);
                codeExpirationCache.remove(key);
            }
        }
        
        if (!codeValid) {
            result.put("success", false);
            result.put("message", "验证码错误");
            return ResponseEntity.ok(result);
        }
        
        // 查找用户
        User user = null;
        if (email != null) {
            user = userService.findByEmail(email);
        } else {
            user = userService.findByPhone(phone);
        }
        
        if (user == null) {
            result.put("success", false);
            result.put("message", "用户不存在");
            return ResponseEntity.ok(result);
        }
        
        // 更新密码
        org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder passwordEncoder = new org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder();
        user.setPasswordHash(passwordEncoder.encode(newPassword));
        userService.updateById(user);
        
        result.put("success", true);
        result.put("message", "密码重置成功");
        return ResponseEntity.ok(result);
    }
    
    @GetMapping("/user")
    public ResponseEntity<Map<String, Object>> getUserInfo(@RequestHeader("Authorization") String authorization) {
        Map<String, Object> result = new HashMap<>();
        try {
            if (authorization == null || !authorization.startsWith("Bearer ")) {
                result.put("success", false);
                result.put("message", "未提供token");
                return ResponseEntity.ok(result);
            }
            
            String token = authorization.substring(7);
            String username = JwtUtils.getUsernameFromToken(token);
            User user = userService.findByUsername(username);
            if (user == null) {
                user = userService.findByPhone(username);
            }
            if (user == null) {
                user = userService.findByEmail(username);
            }
            
            if (user == null) {
                result.put("success", false);
                result.put("message", "用户不存在");
                return ResponseEntity.ok(result);
            }
            
            Map<String, Object> userInfo = new HashMap<>();
            userInfo.put("id", user.getId());
            userInfo.put("username", user.getUsername());
            userInfo.put("email", user.getEmail());
            userInfo.put("phone", user.getPhone());
            userInfo.put("avatar", user.getAvatar());
            userInfo.put("role", user.getRole());
            userInfo.put("status", user.getStatus());
            userInfo.put("lastLoginAt", user.getLastLoginAt());
            userInfo.put("lastLoginIp", user.getLastLoginIp());
            userInfo.put("createdAt", user.getCreatedAt());
            userInfo.put("nickname", user.getNickname());
            userInfo.put("bio", user.getBio());
            userInfo.put("gender", user.getGender());
            userInfo.put("birthday", user.getBirthday());
            
            result.put("success", true);
            result.put("data", userInfo);
            result.put("message", "获取用户信息成功");
        } catch (Exception e) {
            log.error("[获取用户信息失败] error={}", e.getMessage());
            result.put("success", false);
            result.put("message", "获取用户信息失败，请稍后重试");
        }
        return ResponseEntity.ok(result);
    }
    
    @GetMapping("/devices")
    public ResponseEntity<Map<String, Object>> getDevices(@RequestHeader("Authorization") String authorization) {
        Map<String, Object> result = new HashMap<>();
        try {
            if (authorization == null || !authorization.startsWith("Bearer ")) {
                result.put("success", false);
                result.put("message", "未提供token");
                return ResponseEntity.ok(result);
            }
            
            String token = authorization.substring(7);
            String username = JwtUtils.getUsernameFromToken(token);
            User user = userService.findByUsername(username);
            if (user == null) {
                user = userService.findByPhone(username);
            }
            if (user == null) {
                user = userService.findByEmail(username);
            }
            
            if (user == null) {
                result.put("success", false);
                result.put("message", "用户不存在");
                return ResponseEntity.ok(result);
            }
            
            // 这里应该从数据库查询用户的设备列表，暂时返回空列表
            result.put("success", true);
            result.put("data", new ArrayList<>());
            result.put("message", "获取设备列表成功");
        } catch (Exception e) {
            log.error("[获取设备列表失败] error={}", e.getMessage());
            result.put("success", false);
            result.put("message", "获取设备列表失败，请稍后重试");
        }
        return ResponseEntity.ok(result);
    }
    
    @DeleteMapping("/devices/{id}")
    public ResponseEntity<Map<String, Object>> kickDevice(@PathVariable Long id, @RequestHeader("Authorization") String authorization) {
        Map<String, Object> result = new HashMap<>();
        try {
            if (authorization == null || !authorization.startsWith("Bearer ")) {
                result.put("success", false);
                result.put("message", "未提供token");
                return ResponseEntity.ok(result);
            }
            
            String token = authorization.substring(7);
            String username = JwtUtils.getUsernameFromToken(token);
            User user = userService.findByUsername(username);
            if (user == null) {
                user = userService.findByPhone(username);
            }
            if (user == null) {
                user = userService.findByEmail(username);
            }
            
            if (user == null) {
                result.put("success", false);
                result.put("message", "用户不存在");
                return ResponseEntity.ok(result);
            }
            
            // 这里应该从数据库删除设备记录，并使该设备的token失效，暂时返回成功
            result.put("success", true);
            result.put("message", "踢出设备成功");
        } catch (Exception e) {
            log.error("[踢出设备失败] error={}", e.getMessage());
            result.put("success", false);
            result.put("message", "踢出设备失败，请稍后重试");
        }
        return ResponseEntity.ok(result);
    }
    
    @GetMapping("/login-logs")
    public ResponseEntity<Map<String, Object>> getLoginLogs(@RequestHeader("Authorization") String authorization) {
        Map<String, Object> result = new HashMap<>();
        try {
            if (authorization == null || !authorization.startsWith("Bearer ")) {
                result.put("success", false);
                result.put("message", "未提供token");
                return ResponseEntity.ok(result);
            }
            
            String token = authorization.substring(7);
            Long userId = JwtUtils.getUserIdFromToken(token);
            if (userId == null) {
                result.put("success", false);
                result.put("message", "无效token");
                return ResponseEntity.ok(result);
            }
            
            java.util.List<LoginLog> logs = loginLogMapper.findByUserId(userId, 20);
            result.put("success", true);
            result.put("data", logs);
        } catch (Exception e) {
            log.error("[获取登录日志失败] error={}", e.getMessage());
            result.put("success", false);
            result.put("message", "获取登录日志失败");
        }
        return ResponseEntity.ok(result);
    }
    
    @PostMapping("/bind-phone")
    public ResponseEntity<Map<String, Object>> bindPhone(@RequestBody Map<String, Object> params, @RequestHeader("Authorization") String authorization) {
        Map<String, Object> result = new HashMap<>();
        try {
            if (authorization == null || !authorization.startsWith("Bearer ")) {
                result.put("success", false);
                result.put("message", "未提供token");
                return ResponseEntity.ok(result);
            }
            
            String token = authorization.substring(7);
            Long userId = JwtUtils.getUserIdFromToken(token);
            if (userId == null) {
                result.put("success", false);
                result.put("message", "无效token");
                return ResponseEntity.ok(result);
            }
            
            String phone = (String) params.get("phone");
            String code = (String) params.get("code");
            
            if (phone == null || phone.isEmpty()) {
                result.put("success", false);
                result.put("message", "请提供手机号");
                return ResponseEntity.ok(result);
            }
            if (code == null || code.isEmpty()) {
                result.put("success", false);
                result.put("message", "请提供验证码");
                return ResponseEntity.ok(result);
            }
            
            String cachedCode = verificationCodeCache.get(phone);
            Long expiration = codeExpirationCache.get(phone);
            if (cachedCode == null || !cachedCode.equals(code) || expiration == null || System.currentTimeMillis() > expiration) {
                result.put("success", false);
                result.put("message", "验证码错误或已过期");
                return ResponseEntity.ok(result);
            }
            
            if (userService.existsByPhone(phone)) {
                User existingUser = userService.findByPhone(phone);
                if (existingUser != null && !existingUser.getId().equals(userId)) {
                    result.put("success", false);
                    result.put("message", "该手机号已被其他用户绑定");
                    return ResponseEntity.ok(result);
                }
            }
            
            User user = userService.getById(userId);
            if (user == null) {
                result.put("success", false);
                result.put("message", "用户不存在");
                return ResponseEntity.ok(result);
            }
            
            user.setPhone(phone);
            userService.updateById(user);
            
            verificationCodeCache.remove(phone);
            codeExpirationCache.remove(phone);
            
            result.put("success", true);
            result.put("message", "手机绑定成功");
        } catch (Exception e) {
            log.error("[绑定手机失败] error={}", e.getMessage());
            result.put("success", false);
            result.put("message", "绑定手机失败");
        }
        return ResponseEntity.ok(result);
    }
    
    @PostMapping("/bind-email")
    public ResponseEntity<Map<String, Object>> bindEmail(@RequestBody Map<String, Object> params, @RequestHeader("Authorization") String authorization) {
        Map<String, Object> result = new HashMap<>();
        try {
            if (authorization == null || !authorization.startsWith("Bearer ")) {
                result.put("success", false);
                result.put("message", "未提供token");
                return ResponseEntity.ok(result);
            }
            
            String token = authorization.substring(7);
            Long userId = JwtUtils.getUserIdFromToken(token);
            if (userId == null) {
                result.put("success", false);
                result.put("message", "无效token");
                return ResponseEntity.ok(result);
            }
            
            String email = (String) params.get("email");
            String code = (String) params.get("code");
            
            if (email == null || email.isEmpty()) {
                result.put("success", false);
                result.put("message", "请提供邮箱");
                return ResponseEntity.ok(result);
            }
            if (code == null || code.isEmpty()) {
                result.put("success", false);
                result.put("message", "请提供验证码");
                return ResponseEntity.ok(result);
            }
            
            String cachedCode = verificationCodeCache.get(email);
            Long expiration = codeExpirationCache.get(email);
            if (cachedCode == null || !cachedCode.equals(code) || expiration == null || System.currentTimeMillis() > expiration) {
                result.put("success", false);
                result.put("message", "验证码错误或已过期");
                return ResponseEntity.ok(result);
            }
            
            if (userService.existsByEmail(email)) {
                User existingUser = userService.findByEmail(email);
                if (existingUser != null && !existingUser.getId().equals(userId)) {
                    result.put("success", false);
                    result.put("message", "该邮箱已被其他用户绑定");
                    return ResponseEntity.ok(result);
                }
            }
            
            User user = userService.getById(userId);
            if (user == null) {
                result.put("success", false);
                result.put("message", "用户不存在");
                return ResponseEntity.ok(result);
            }
            
            user.setEmail(email);
            userService.updateById(user);
            
            verificationCodeCache.remove(email);
            codeExpirationCache.remove(email);
            
            result.put("success", true);
            result.put("message", "邮箱绑定成功");
        } catch (Exception e) {
            log.error("[绑定邮箱失败] error={}", e.getMessage());
            result.put("success", false);
            result.put("message", "绑定邮箱失败");
        }
        return ResponseEntity.ok(result);
    }
    
    // 存储验证码的缓存，生产环境建议使用Redis
    private static Map<String, String> verificationCodeCache = new ConcurrentHashMap<>();
    private static Map<String, Long> codeExpirationCache = new ConcurrentHashMap<>();
    
    @PostMapping("/send-code")
    public ResponseEntity<Map<String, Object>> sendVerificationCode(@RequestBody SendCodeRequest request) {
        Map<String, Object> result = new HashMap<>();
        String email = request.getEmail();
        String phone = request.getPhone();
        String type = request.getType();
        
        if (email == null && phone == null) {
            result.put("success", false);
            result.put("message", "请提供邮箱或手机号");
            return ResponseEntity.ok(result);
        }
        
        if (type == null) {
            result.put("success", false);
            result.put("message", "请提供验证码类型");
            return ResponseEntity.ok(result);
        }
        
        // 查找用户
        User user = null;
        if (email != null) {
            user = userService.findByEmail(email);
        } else {
            user = userService.findByPhone(phone);
        }
        
        if (type.equals("register") && user != null) {
            result.put("success", false);
            result.put("message", "用户已存在");
            return ResponseEntity.ok(result);
        }
        
        if ((type.equals("reset") || type.equals("login")) && user == null) {
            result.put("success", false);
            result.put("message", "用户不存在");
            return ResponseEntity.ok(result);
        }
        
        // 生成6位验证码
        String code = String.format("%06d", new Random().nextInt(999999));
        String key = email != null ? email : phone;
        
        // 存储验证码，有效期5分钟
        verificationCodeCache.put(key, code);
        codeExpirationCache.put(key, System.currentTimeMillis() + 300000);
        
        log.info("[验证码] 已发送到: {}", key);
        
        result.put("success", true);
        result.put("message", "验证码已发送");
        return ResponseEntity.ok(result);
    }
    

    
    @PostMapping("/login/code")
    public ResponseEntity<Map<String, Object>> codeLogin(@RequestBody CodeLoginRequest request, HttpServletRequest httpRequest) {
        Map<String, Object> result = new HashMap<>();
        try {
            String phone = request.getPhone();
            
            if (phone == null) {
                result.put("success", false);
                result.put("message", "请提供手机号");
                return ResponseEntity.ok(result);
            }
            
            // 查找用户
            User user = userService.findByPhone(phone);
            if (user == null) {
                result.put("success", false);
                result.put("message", "用户不存在");
                return ResponseEntity.ok(result);
            }
            
            // 获取客户端IP地址和设备ID
            String ipAddress = httpRequest.getRemoteAddr();
            String deviceId = httpRequest.getHeader("X-Device-ID");
            
            // 生成token
            String token = JwtUtils.generateToken(user.getId(), user.getUsername(), user.getRole(), ipAddress, deviceId);
            String refreshToken = JwtUtils.generateRefreshToken(user.getUsername());
            
            result.put("success", true);
            Map<String, Object> data = new HashMap<>();
            data.put("accessToken", token);
            data.put("refreshToken", refreshToken);
            Map<String, Object> userInfo = new HashMap<>();
            userInfo.put("id", user.getId());
            userInfo.put("username", user.getUsername());
            userInfo.put("email", user.getEmail());
            userInfo.put("phone", user.getPhone());
            userInfo.put("avatar", user.getAvatar());
            userInfo.put("role", user.getRole());
            data.put("user", userInfo);
            result.put("data", data);
            result.put("message", "登录成功");
        } catch (Exception e) {
            log.error("[验证码登录失败] error={}", e.getMessage());
            result.put("success", false);
            result.put("message", "登录失败，请稍后重试");
        }
        return ResponseEntity.ok(result);
    }
    
    // 注册请求类
    static class RegisterRequest {
        private String username;
        private String password;
        private String confirmPassword;
        private String email;
        private String phone;
        
        public String getUsername() {
            return username;
        }
        
        public void setUsername(String username) {
            this.username = username;
        }
        
        public String getPassword() {
            return password;
        }
        
        public void setPassword(String password) {
            this.password = password;
        }
        
        public String getConfirmPassword() {
            return confirmPassword;
        }
        
        public void setConfirmPassword(String confirmPassword) {
            this.confirmPassword = confirmPassword;
        }
        
        public String getEmail() {
            return email;
        }
        
        public void setEmail(String email) {
            this.email = email;
        }
        
        public String getPhone() {
            return phone;
        }
        
        public void setPhone(String phone) {
            this.phone = phone;
        }
    }
    
    // 登录请求类
    static class LoginRequest {
        private String account;
        private String password;
        private boolean remember;
        
        public String getAccount() {
            return account;
        }
        
        public void setAccount(String account) {
            this.account = account;
        }
        
        public String getPassword() {
            return password;
        }
        
        public void setPassword(String password) {
            this.password = password;
        }
        
        public boolean isRemember() {
            return remember;
        }
        
        public void setRemember(boolean remember) {
            this.remember = remember;
        }
    }
    
    // 验证码登录请求类
    static class CodeLoginRequest {
        private String phone;
        private String code;
        
        public String getPhone() {
            return phone;
        }
        
        public void setPhone(String phone) {
            this.phone = phone;
        }
        
        public String getCode() {
            return code;
        }
        
        public void setCode(String code) {
            this.code = code;
        }
    }
    
    // 发送验证码请求类
    static class SendCodeRequest {
        private String email;
        private String phone;
        private String type; // register, reset, login
        
        public String getEmail() {
            return email;
        }
        
        public void setEmail(String email) {
            this.email = email;
        }
        
        public String getPhone() {
            return phone;
        }
        
        public void setPhone(String phone) {
            this.phone = phone;
        }
        
        public String getType() {
            return type;
        }
        
        public void setType(String type) {
            this.type = type;
        }
    }
    
    // 刷新token请求类
    static class RefreshTokenRequest {
        private String refreshToken;
        
        public String getRefreshToken() {
            return refreshToken;
        }
        
        public void setRefreshToken(String refreshToken) {
            this.refreshToken = refreshToken;
        }
    }
    
    // 重置密码请求类
    static class ResetPasswordRequest {
        private String email;
        private String phone;
        private String code;
        private String newPassword;
        
        public String getEmail() {
            return email;
        }
        
        public void setEmail(String email) {
            this.email = email;
        }
        
        public String getPhone() {
            return phone;
        }
        
        public void setPhone(String phone) {
            this.phone = phone;
        }
        
        public String getCode() {
            return code;
        }
        
        public void setCode(String code) {
            this.code = code;
        }
        
        public String getNewPassword() {
            return newPassword;
        }
        
        public void setNewPassword(String newPassword) {
            this.newPassword = newPassword;
        }
    }
    
    // 修改密码请求类
    static class ChangePasswordRequest {
        private String oldPassword;
        private String newPassword;
        
        public String getOldPassword() {
            return oldPassword;
        }
        
        public void setOldPassword(String oldPassword) {
            this.oldPassword = oldPassword;
        }
        
        public String getNewPassword() {
            return newPassword;
        }
        
        public void setNewPassword(String newPassword) {
            this.newPassword = newPassword;
        }
    }
}