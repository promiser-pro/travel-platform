package com.travel.controller;

import com.travel.common.Result;
import com.travel.entity.User;
import com.travel.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.Profile;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/dev")
@Profile("dev")
public class DevToolsController {

    @Autowired
    private UserService userService;

    private BCryptPasswordEncoder passwordEncoder = new BCryptPasswordEncoder();

    /**
     * 快速修改任意用户的密码（同步明文和哈希）
     * 调用方式：POST /dev/user/password?username=xxx&newPassword=123456
     */
    @PostMapping("/user/password")
    public Result<String> updatePassword(@RequestParam String username,
                                               @RequestParam String newPassword) {
        User user = userService.findByUsername(username);
        if (user == null) {
            return Result.error("用户不存在");
        }
        // 更新哈希
        String newHash = passwordEncoder.encode(newPassword);
        user.setPasswordHash(newHash);
        // 同步明文（暂时注释）
            // user.setPlainPassword(newPassword);
        userService.updateById(user);

        return Result.success("密码已更新，新密码：" + newPassword);
    }
}
