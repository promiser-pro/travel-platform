package com.travel.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.travel.entity.User;
import com.travel.mapper.UserMapper;
import com.travel.service.UserService;
import com.travel.utils.JwtUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.Map;

@Service
public class UserServiceImpl extends ServiceImpl<UserMapper, User> implements UserService {

    @Autowired
    private UserMapper userMapper;

    @Autowired
    private JwtUtils jwtUtils;

    @Override
    public User findByUsername(String username) {
        LambdaQueryWrapper<User> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(User::getUsername, username);
        return userMapper.selectOne(wrapper);
    }

    @Override
    public User findByPhone(String phone) {
        LambdaQueryWrapper<User> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(User::getPhone, phone);
        return userMapper.selectOne(wrapper);
    }

    @Override
    public User findByEmail(String email) {
        LambdaQueryWrapper<User> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(User::getEmail, email);
        return userMapper.selectOne(wrapper);
    }

    @Override
    public Map<String, Object> register(User user) {
        System.out.println("=== UserServiceImpl.register 开始 ===");
        Map<String, Object> result = new HashMap<>();
        
        System.out.println("开始检查用户名唯一性: " + user.getUsername());
        if (findByUsername(user.getUsername()) != null) {
            System.out.println("用户名已存在: " + user.getUsername());
            result.put("success", false);
            result.put("message", "用户名已存在");
            return result;
        }
        
        // 只有当手机号不为空且不为空字符串时才检查唯一性
        String phone = user.getPhone();
        System.out.println("开始检查手机号唯一性: " + phone);
        if (phone != null && !phone.trim().isEmpty() && findByPhone(phone) != null) {
            System.out.println("手机号已被注册: " + phone);
            result.put("success", false);
            result.put("message", "手机号已被注册");
            return result;
        }
        
        // 只有当邮箱不为空且不为空字符串时才检查唯一性
        String email = user.getEmail();
        System.out.println("开始检查邮箱唯一性: " + email);
        if (email != null && !email.trim().isEmpty() && findByEmail(email) != null) {
            System.out.println("邮箱已被注册: " + email);
            result.put("success", false);
            result.put("message", "邮箱已被注册");
            return result;
        }
        
        try {
            System.out.println("开始加密密码并保存用户");
            user.setPassword(passwordEncoder.encode(user.getPassword()));
            user.setRole("user");
            user.setStatus(1);
            
            // 如果phone是空字符串，设置为null避免唯一索引冲突
            if (user.getPhone() != null && user.getPhone().trim().isEmpty()) {
                user.setPhone(null);
            }
            
            // 如果email是空字符串，设置为null避免唯一索引冲突
            if (user.getEmail() != null && user.getEmail().trim().isEmpty()) {
                user.setEmail(null);
            }
            
            System.out.println("调用save方法保存用户");
            boolean saved = save(user);
            System.out.println("save方法返回: " + saved);
            
            if (saved) {
                System.out.println("注册成功: " + user.getUsername());
                result.put("success", true);
                result.put("message", "注册成功");
            } else {
                System.out.println("save返回false，注册失败");
                result.put("success", false);
                result.put("message", "注册失败，请稍后重试");
            }
        } catch (Exception e) {
            System.out.println("注册过程发生异常: " + e.getMessage());
            e.printStackTrace();
            result.put("success", false);
            result.put("message", "注册失败，请稍后重试");
        }
        
        System.out.println("=== UserServiceImpl.register 结束 ===");
        return result;
    }

    private BCryptPasswordEncoder passwordEncoder = new BCryptPasswordEncoder();

    @Override
    public Map<String, Object> login(String username, String password) {
        // 添加详细日志记录
        System.out.println("=== 登录尝试开始 ===");
        System.out.println("用户名: " + username);
        System.out.println("密码长度: " + password.length());
        
        // 查找用户
        User user = findByUsername(username);
        System.out.println("通过用户名查找结果: " + (user != null ? user.getUsername() : "未找到"));
        
        if (user == null) {
            user = findByPhone(username);
            System.out.println("通过手机号查找结果: " + (user != null ? user.getUsername() : "未找到"));
        }
        if (user == null) {
            user = findByEmail(username);
            System.out.println("通过邮箱查找结果: " + (user != null ? user.getUsername() : "未找到"));
        }
        
        if (user == null) {
            System.out.println("=== 登录失败: 用户不存在 ===");
            Map<String, Object> result = new HashMap<>();
            result.put("success", false);
            result.put("message", "用户名不存在");
            return result;
        }
        
        if (user.getStatus() == 0) {
            System.out.println("=== 登录失败: 账户已禁用 ===");
            Map<String, Object> result = new HashMap<>();
            result.put("success", false);
            result.put("message", "账户已禁用");
            return result;
        }
        
        // 验证密码
        System.out.println("=== 密码验证开始 ===");
        System.out.println("存储的密码: " + user.getPassword());
        System.out.println("存储密码长度: " + user.getPassword().length());
        System.out.println("输入的密码: " + password);
        System.out.println("输入密码长度: " + password.length());
        
        // 使用BCrypt验证密码
        System.out.println("=== BCrypt密码验证 ===");
        boolean passwordMatch = passwordEncoder.matches(password, user.getPassword());
        System.out.println("BCrypt验证结果: " + passwordMatch);
        
        if (!passwordMatch) {
            System.out.println("=== 登录失败: 密码错误 ===");
            Map<String, Object> result = new HashMap<>();
            result.put("success", false);
            result.put("message", "密码错误");
            return result;
        }
        
        System.out.println("=== 登录成功 ===");
        // 生成JWT tokens
        String accessToken = jwtUtils.generateAccessToken(user.getId(), user.getUsername(), user.getRole());
        String refreshToken = jwtUtils.generateRefreshToken(user.getId(), user.getUsername());
        
        Map<String, Object> result = new HashMap<>();
        result.put("success", true);
        result.put("message", "登录成功");
        result.put("accessToken", accessToken);
        result.put("refreshToken", refreshToken);
        result.put("user", getUserInfo(user.getId()));
        result.put("expiresIn", 7200);
        return result;
    }
    
    public Map<String, Object> refreshToken(String refreshToken) {
        try {
            if (jwtUtils.isTokenExpired(refreshToken)) {
                Map<String, Object> result = new HashMap<>();
                result.put("success", false);
                result.put("message", "刷新令牌已过期");
                return result;
            }
            
            Long userId = jwtUtils.getUserIdFromToken(refreshToken);
            User user = getById(userId);
            if (user == null || user.getStatus() == 0) {
                Map<String, Object> result = new HashMap<>();
                result.put("success", false);
                result.put("message", "用户不存在或已禁用");
                return result;
            }
            
            String newAccessToken = jwtUtils.generateAccessToken(user.getId(), user.getUsername(), user.getRole());
            String newRefreshToken = jwtUtils.generateRefreshToken(user.getId(), user.getUsername());
            
            Map<String, Object> result = new HashMap<>();
            result.put("success", true);
            result.put("accessToken", newAccessToken);
            result.put("refreshToken", newRefreshToken);
            result.put("user", getUserInfo(user.getId()));
            result.put("expiresIn", 7200);
            return result;
        } catch (Exception e) {
            Map<String, Object> result = new HashMap<>();
            result.put("success", false);
            result.put("message", "刷新令牌无效");
            return result;
        }
    }

    @Override
    public User getById(Long id) {
        return userMapper.selectById(id);
    }

    @Override
    public boolean updateUser(User user) {
        return updateById(user);
    }

    @Override
    public boolean changePassword(Long userId, String oldPassword, String newPassword) {
        User user = getById(userId);
        if (user == null) {
            return false;
        }
        // 使用BCrypt验证旧密码
        if (!passwordEncoder.matches(oldPassword, user.getPassword())) {
            return false;
        }
        // 使用BCrypt加密新密码
        user.setPassword(passwordEncoder.encode(newPassword));
        return updateById(user);
    }

    @Override
    public Map<String, Object> getUserInfo(Long userId) {
        User user = getById(userId);
        Map<String, Object> info = new HashMap<>();
        if (user != null) {
            info.put("id", user.getId());
            info.put("username", user.getUsername());
            info.put("phone", user.getPhone());
            info.put("email", user.getEmail());
            info.put("role", user.getRole());
            info.put("status", user.getStatus());
            info.put("avatar", user.getAvatar());
            info.put("createdAt", user.getCreatedAt());
        }
        return info;
    }
}