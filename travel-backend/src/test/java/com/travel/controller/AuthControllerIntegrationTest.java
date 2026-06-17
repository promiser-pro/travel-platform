package com.travel.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.travel.service.UserService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.Mockito;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import java.util.HashMap;
import java.util.Map;

import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(AuthController.class)
class AuthControllerIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private UserService userService;

    @Autowired
    private ObjectMapper objectMapper;

    private Map<String, Object> successResponse;
    private Map<String, Object> errorResponse;
    private Map<String, Object> userInfo;

    @BeforeEach
    void setUp() {
        // 初始化成功响应
        userInfo = new HashMap<>();
        userInfo.put("id", 1L);
        userInfo.put("username", "testuser");
        userInfo.put("email", "test@example.com");
        userInfo.put("role", "user");

        successResponse = new HashMap<>();
        successResponse.put("success", true);
        successResponse.put("accessToken", "access_token");
        successResponse.put("refreshToken", "refresh_token");
        successResponse.put("user", userInfo);
        successResponse.put("expiresIn", 7200);

        // 初始化错误响应
        errorResponse = new HashMap<>();
        errorResponse.put("success", false);
    }

    @Test
    void testLoginSuccess() throws Exception {
        // 模拟用户服务的行为
        when(userService.login("testuser", "123456")).thenReturn(successResponse);

        // 构建请求参数
        Map<String, String> loginRequest = new HashMap<>();
        loginRequest.put("username", "testuser");
        loginRequest.put("password", "123456");

        // 发送请求
        mockMvc.perform(post("/api/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(loginRequest)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.accessToken").value("access_token"))
                .andExpect(jsonPath("$.refreshToken").value("refresh_token"))
                .andExpect(jsonPath("$.user.username").value("testuser"))
                .andExpect(jsonPath("$.expiresIn").value(7200));
    }

    @Test
    void testLoginWithInvalidPassword() throws Exception {
        // 模拟用户服务的行为
        errorResponse.put("message", "密码错误");
        when(userService.login("testuser", "wrongpassword")).thenReturn(errorResponse);

        // 构建请求参数
        Map<String, String> loginRequest = new HashMap<>();
        loginRequest.put("username", "testuser");
        loginRequest.put("password", "wrongpassword");

        // 发送请求
        mockMvc.perform(post("/api/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(loginRequest)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(false))
                .andExpect(jsonPath("$.message").value("密码错误"));
    }

    @Test
    void testLoginWithNonExistingUser() throws Exception {
        // 模拟用户服务的行为
        errorResponse.put("message", "用户名不存在");
        when(userService.login("nonuser", "123456")).thenReturn(errorResponse);

        // 构建请求参数
        Map<String, String> loginRequest = new HashMap<>();
        loginRequest.put("username", "nonuser");
        loginRequest.put("password", "123456");

        // 发送请求
        mockMvc.perform(post("/api/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(loginRequest)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(false))
                .andExpect(jsonPath("$.message").value("用户名不存在"));
    }

    @Test
    void testLoginWithDisabledUser() throws Exception {
        // 模拟用户服务的行为
        errorResponse.put("message", "账户已禁用");
        when(userService.login("disableduser", "123456")).thenReturn(errorResponse);

        // 构建请求参数
        Map<String, String> loginRequest = new HashMap<>();
        loginRequest.put("username", "disableduser");
        loginRequest.put("password", "123456");

        // 发送请求
        mockMvc.perform(post("/api/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(loginRequest)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(false))
                .andExpect(jsonPath("$.message").value("账户已禁用"));
    }

    @Test
    void testRefreshToken() throws Exception {
        // 模拟用户服务的行为
        when(userService.refreshToken("refresh_token")).thenReturn(successResponse);

        // 构建请求参数
        Map<String, String> refreshRequest = new HashMap<>();
        refreshRequest.put("refreshToken", "refresh_token");

        // 发送请求
        mockMvc.perform(post("/api/auth/refresh")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(refreshRequest)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.accessToken").value("access_token"))
                .andExpect(jsonPath("$.refreshToken").value("refresh_token"))
                .andExpect(jsonPath("$.user.username").value("testuser"))
                .andExpect(jsonPath("$.expiresIn").value(7200));
    }

    @Test
    void testRefreshTokenWithExpiredToken() throws Exception {
        // 模拟用户服务的行为
        errorResponse.put("message", "刷新令牌已过期");
        when(userService.refreshToken("expired_token")).thenReturn(errorResponse);

        // 构建请求参数
        Map<String, String> refreshRequest = new HashMap<>();
        refreshRequest.put("refreshToken", "expired_token");

        // 发送请求
        mockMvc.perform(post("/api/auth/refresh")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(refreshRequest)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(false))
                .andExpect(jsonPath("$.message").value("刷新令牌已过期"));
    }

    @Test
    void testRegister() throws Exception {
        // 模拟用户服务的行为
        when(userService.register(Mockito.any())).thenReturn(true);

        // 构建请求参数
        Map<String, String> registerRequest = new HashMap<>();
        registerRequest.put("username", "newuser");
        registerRequest.put("password", "Password123!");
        registerRequest.put("email", "newuser@example.com");
        registerRequest.put("phone", "13800138001");

        // 发送请求
        mockMvc.perform(post("/api/auth/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(registerRequest)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.message").value("注册成功"));
    }

    @Test
    void testRegisterWithExistingUsername() throws Exception {
        // 模拟用户服务的行为
        when(userService.register(Mockito.any())).thenReturn(false);

        // 构建请求参数
        Map<String, String> registerRequest = new HashMap<>();
        registerRequest.put("username", "existinguser");
        registerRequest.put("password", "Password123!");
        registerRequest.put("email", "existinguser@example.com");
        registerRequest.put("phone", "13800138001");

        // 发送请求
        mockMvc.perform(post("/api/auth/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(registerRequest)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(false))
                .andExpect(jsonPath("$.message").value("用户名已存在"));
    }
}
