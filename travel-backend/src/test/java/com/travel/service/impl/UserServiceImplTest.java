package com.travel.service.impl;

import com.travel.entity.User;
import com.travel.mapper.UserMapper;
import com.travel.service.UserService;
import com.travel.utils.JwtUtils;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.MockitoAnnotations;

import java.util.Map;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class UserServiceImplTest {

    @Mock
    private UserMapper userMapper;

    @Mock
    private JwtUtils jwtUtils;

    @InjectMocks
    private UserServiceImpl userService;

    private User user;

    @BeforeEach
    void setUp() {
        MockitoAnnotations.openMocks(this);
        
        // 初始化测试数据
        user = new User();
        user.setId(1L);
        user.setUsername("testuser");
        user.setPassword("$2a$10$QJ8s9x9wQ8z2y5x5y6z7u8i9o0p1q2r3s4t5u6v7w8x9y0z1A2B3C4D5E6F7G8H9I0J"); // 密码: 123456
        user.setEmail("test@example.com");
        user.setPhone("13800138000");
        user.setRole("user");
        user.setStatus(1);
    }

    @Test
    void testRegister() {
        // 模拟用户不存在
        when(userMapper.selectOne(any())).thenReturn(null);
        when(userMapper.insert(any(User.class))).thenReturn(1);

        // 创建注册用户
        User registerUser = new User();
        registerUser.setUsername("newuser");
        registerUser.setPassword("Password123!");
        registerUser.setEmail("newuser@example.com");
        registerUser.setPhone("13800138001");

        // 测试注册
        boolean result = userService.register(registerUser);

        // 验证结果
        assertTrue(result);
        verify(userMapper, times(1)).insert(any(User.class));
    }

    @Test
    void testRegisterWithExistingUsername() {
        // 模拟用户已存在
        when(userMapper.selectOne(any())).thenReturn(user);

        // 创建注册用户
        User registerUser = new User();
        registerUser.setUsername("testuser");
        registerUser.setPassword("Password123!");

        // 测试注册
        boolean result = userService.register(registerUser);

        // 验证结果
        assertFalse(result);
    }

    @Test
    void testLoginWithUsername() {
        // 模拟用户存在
        when(userMapper.selectOne(any())).thenReturn(user);
        when(jwtUtils.generateAccessToken(anyLong(), anyString(), anyString())).thenReturn("access_token");
        when(jwtUtils.generateRefreshToken(anyLong(), anyString())).thenReturn("refresh_token");

        // 测试登录
        Map<String, Object> result = userService.login("testuser", "123456");

        // 验证结果
        assertNotNull(result);
        assertTrue((boolean) result.get("success"));
        assertNotNull(result.get("accessToken"));
        assertNotNull(result.get("refreshToken"));
        assertNotNull(result.get("user"));
    }

    @Test
    void testLoginWithInvalidPassword() {
        // 模拟用户存在
        when(userMapper.selectOne(any())).thenReturn(user);

        // 测试登录
        Map<String, Object> result = userService.login("testuser", "wrongpassword");

        // 验证结果
        assertNotNull(result);
        assertFalse((boolean) result.get("success"));
        assertEquals("密码错误", result.get("message"));
    }

    @Test
    void testLoginWithNonExistingUser() {
        // 模拟用户不存在
        when(userMapper.selectOne(any())).thenReturn(null);

        // 测试登录
        Map<String, Object> result = userService.login("nonuser", "123456");

        // 验证结果
        assertNotNull(result);
        assertFalse((boolean) result.get("success"));
        assertEquals("用户名不存在", result.get("message"));
    }

    @Test
    void testLoginWithDisabledUser() {
        // 模拟用户存在但被禁用
        user.setStatus(0);
        when(userMapper.selectOne(any())).thenReturn(user);

        // 测试登录
        Map<String, Object> result = userService.login("testuser", "123456");

        // 验证结果
        assertNotNull(result);
        assertFalse((boolean) result.get("success"));
        assertEquals("账户已禁用", result.get("message"));
    }

    @Test
    void testRefreshToken() {
        // 模拟JWT工具类行为
        when(jwtUtils.isTokenExpired(anyString())).thenReturn(false);
        when(jwtUtils.getUserIdFromToken(anyString())).thenReturn(1L);
        when(userMapper.selectById(anyLong())).thenReturn(user);
        when(jwtUtils.generateAccessToken(anyLong(), anyString(), anyString())).thenReturn("new_access_token");
        when(jwtUtils.generateRefreshToken(anyLong(), anyString())).thenReturn("new_refresh_token");

        // 测试刷新令牌
        Map<String, Object> result = userService.refreshToken("refresh_token");

        // 验证结果
        assertNotNull(result);
        assertTrue((boolean) result.get("success"));
        assertNotNull(result.get("accessToken"));
        assertNotNull(result.get("refreshToken"));
        assertNotNull(result.get("user"));
    }

    @Test
    void testRefreshTokenWithExpiredToken() {
        // 模拟令牌已过期
        when(jwtUtils.isTokenExpired(anyString())).thenReturn(true);

        // 测试刷新令牌
        Map<String, Object> result = userService.refreshToken("expired_token");

        // 验证结果
        assertNotNull(result);
        assertFalse((boolean) result.get("success"));
        assertEquals("刷新令牌已过期", result.get("message"));
    }

    @Test
    void testChangePassword() {
        // 模拟用户存在
        when(userMapper.selectById(anyLong())).thenReturn(user);
        when(userMapper.updateById(any(User.class))).thenReturn(1);

        // 测试修改密码
        boolean result = userService.changePassword(1L, "123456", "NewPassword123!");

        // 验证结果
        assertTrue(result);
        verify(userMapper, times(1)).updateById(any(User.class));
    }

    @Test
    void testChangePasswordWithWrongOldPassword() {
        // 模拟用户存在
        when(userMapper.selectById(anyLong())).thenReturn(user);

        // 测试修改密码
        boolean result = userService.changePassword(1L, "wrongpassword", "NewPassword123!");

        // 验证结果
        assertFalse(result);
    }
}
