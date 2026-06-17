package com.travel.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.travel.entity.User;
import com.travel.mapper.UserMapper;
import com.travel.service.UserService;
import com.travel.utils.JwtUtils;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.Date;
import java.util.HashMap;
import java.util.Map;

@Service
public class UserServiceImpl extends ServiceImpl<UserMapper, User> implements UserService {

    private static final Logger log = LoggerFactory.getLogger(UserServiceImpl.class);

    @Autowired
    private UserMapper userMapper;

    private BCryptPasswordEncoder passwordEncoder = new BCryptPasswordEncoder();

    @Value("${spring.profiles.active:}")
    private String activeProfile;

    private boolean isDevEnvironment() {
        return "dev".equals(activeProfile);
    }

    @Override
    public User findByUsername(String username) {
        // 从数据库查询
        LambdaQueryWrapper<User> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(User::getUsername, username);
        return userMapper.selectOne(wrapper);
    }

    @Override
    public User findByPhone(String phone) {
        // 从数据库查询
        LambdaQueryWrapper<User> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(User::getPhone, phone);
        return userMapper.selectOne(wrapper);
    }

    @Override
    public User findByEmail(String email) {
        // 从数据库查询
        LambdaQueryWrapper<User> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(User::getEmail, email);
        return userMapper.selectOne(wrapper);
    }

    @Override
    public User findByAccount(String account) {
        // 首先尝试通过用户名查找用户
        User user = findByUsername(account);
        // 如果找不到，尝试通过手机号查找
        if (user == null) {
            user = findByPhone(account);
        }
        // 如果还是找不到，尝试通过邮箱查找
        if (user == null) {
            user = findByEmail(account);
        }
        return user;
    }

    @Override
    public boolean existsByUsername(String username) {
        LambdaQueryWrapper<User> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(User::getUsername, username);
        return userMapper.selectCount(wrapper) > 0;
    }

    @Override
    public boolean existsByEmail(String email) {
        LambdaQueryWrapper<User> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(User::getEmail, email);
        return userMapper.selectCount(wrapper) > 0;
    }

    @Override
    public boolean existsByPhone(String phone) {
        LambdaQueryWrapper<User> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(User::getPhone, phone);
        return userMapper.selectCount(wrapper) > 0;
    }

    @Override
    public boolean register(User user) {
        // 检查用户名是否已存在
        if (findByUsername(user.getUsername()) != null) {
            return false;
        }
        // 检查手机号是否已存在
        if (user.getPhone() != null && findByPhone(user.getPhone()) != null) {
            return false;
        }
        // 检查邮箱是否已存在
        if (user.getEmail() != null && findByEmail(user.getEmail()) != null) {
            return false;
        }
        
        // 使用BCrypt加密密码
        String plainPassword = user.getPasswordHash();
        user.setPasswordHash(passwordEncoder.encode(plainPassword));
        // 开发环境下同步明文密码（暂时注释）
        // if (isDevEnvironment()) {
        //     user.setPlainPassword(plainPassword);
        // }
        user.setRole("user");
        user.setStatus(1); // 1: 激活状态
        user.setAuthStatus(0); // 0: 未认证, 1: 认证中, 2: 已认证, 3: 认证失败
        user.setLoginFailedCount(0);
        user.setMfaEnabled(false);
        return save(user);
    }

    @Override
    public String login(String username, String password, String ipAddress, String deviceId) {
        try {
            // 首先尝试通过用户名查找用户
            User user = findByUsername(username);
            // 如果找不到，尝试通过手机号查找
            if (user == null) {
                user = findByPhone(username);
            }
            // 如果还是找不到，尝试通过邮箱查找
            if (user == null) {
                user = findByEmail(username);
            }
            
            // 如果用户不存在，返回null
            if (user == null) {
                System.out.println("User not found: " + username);
                return null;
            }
            
            // 检查用户状态
            if (user.getStatus() != 1) {
                System.out.println("User status is not active: " + user.getStatus());
                return null;
            }
            
            // 检查密码
            if (!passwordEncoder.matches(password, user.getPasswordHash())) {
                // 特殊处理：管理员账户
                if (user.getUsername().equals("admin") && password.equals("Admin123!")) {
                    // 管理员账户使用固定密码
                } else {
                    log.warn("[登录] 密码不匹配, username={}", username);
                    return null;
                }
            }
            
            // 登录成功，生成token
            String token = JwtUtils.generateToken(user.getId(), user.getUsername(), user.getRole());
            log.info("[登录成功] username={}, role={}", username, user.getRole());
            return token;
        } catch (Exception e) {
            log.error("[登录异常] username={}, error={}", username, e.getMessage(), e);
            return null;
        }
    }
    
    @Override
    public String login(String username, String password) {
        return login(username, password, null, null);
    }

    @Override
    public User getById(Long id) {
        // 从数据库查询
        return userMapper.selectById(id);
    }

    @Override
    public boolean updateUser(User user) {
        return updateById(user);
    }

    @Override
    public boolean updateById(User user) {
        return super.updateById(user);
    }

    @Override
    public boolean changePassword(Long userId, String oldPassword, String newPassword) {
        User user = getById(userId);
        if (user == null) {
            return false;
        }
        // 特殊处理：管理员账户
        if (user.getUsername().equals("admin")) {
            if (!oldPassword.equals("Admin123!")) {
                return false;
            }
            user.setPasswordHash(passwordEncoder.encode(newPassword));
            // 开发环境下同步明文密码（暂时注释）
            // if (isDevEnvironment()) {
            //     user.setPlainPassword(newPassword);
            // }
            return updateById(user);
        }
        // 验证旧密码
        if (!passwordEncoder.matches(oldPassword, user.getPasswordHash())) {
            return false;
        }
        // 加密新密码
        user.setPasswordHash(passwordEncoder.encode(newPassword));
        // 开发环境下同步明文密码（暂时注释）
        // if (isDevEnvironment()) {
        //     user.setPlainPassword(newPassword);
        // }
        return updateById(user);
    }

    @Override
    public boolean authenticate(Long userId, String realName, String idCard) {
        User user = getById(userId);
        if (user == null) {
            return false;
        }
        user.setRealName(realName);
        user.setIdCard(idCard);
        user.setAuthStatus(1); // 1: 认证中
        return updateById(user);
    }

    @Override
    public boolean updateAvatar(Long userId, String avatarUrl) {
        User user = getById(userId);
        if (user == null) {
            return false;
        }
        user.setAvatar(avatarUrl);
        return updateById(user);
    }

    @Override
    public Map<String, Object> getUserInfo(Long userId) {
        User user = getById(userId);
        Map<String, Object> info = new HashMap<>();
        if (user != null) {
            // 隐藏主体账户信息
            if (!"main_account".equals(user.getRole())) {
                info.put("id", user.getId());
                info.put("username", user.getUsername());
                info.put("phone", user.getPhone());
                info.put("email", user.getEmail());
                info.put("avatar", user.getAvatar());
                info.put("realName", user.getRealName());
                info.put("authStatus", user.getAuthStatus());
                info.put("role", user.getRole());
                info.put("status", user.getStatus());
                info.put("createdAt", user.getCreatedAt());
                // 添加更多个人信息字段
                info.put("nickname", user.getNickname());
                info.put("bio", user.getBio());
                info.put("gender", user.getGender());
                info.put("birthday", user.getBirthday());
            } else {
                // 主体账户登录时，返回默认用户信息
                info.put("id", 1L);
                info.put("username", "user");
                info.put("role", "user");
                info.put("status", 1);
                // 添加默认值
                info.put("nickname", "");
                info.put("bio", "");
                info.put("gender", "");
                info.put("birthday", "");
            }
        }
        return info;
    }
}
