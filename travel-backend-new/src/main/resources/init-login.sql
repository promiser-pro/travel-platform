-- 登录系统初始化SQL

-- 1. 用户表
CREATE TABLE IF NOT EXISTS `users` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `username` varchar(50) NOT NULL COMMENT '用户名',
  `email` varchar(100) DEFAULT NULL COMMENT '邮箱',
  `phone` varchar(20) DEFAULT NULL COMMENT '手机号',
  `password_hash` varchar(255) NOT NULL COMMENT '密码哈希',
  `mfa_secret` varchar(255) DEFAULT NULL COMMENT 'TOTP密钥',
  `mfa_enabled` tinyint(1) DEFAULT '0' COMMENT '是否启用MFA',
  `status` tinyint NOT NULL DEFAULT '0' COMMENT '状态：0正常 1锁定 2冻结',
  `last_login_at` datetime DEFAULT NULL COMMENT '最后登录时间',
  `last_login_ip` varchar(45) DEFAULT NULL COMMENT '最后登录IP',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  `login_failed_count` int NOT NULL DEFAULT '0' COMMENT '登录失败次数',
  `locked_until` datetime DEFAULT NULL COMMENT '锁定截止时间',
  `role` varchar(20) NOT NULL DEFAULT 'user' COMMENT '角色',
  `avatar` varchar(255) DEFAULT NULL COMMENT '头像',
  `nickname` varchar(50) DEFAULT NULL COMMENT '昵称',
  `bio` text COMMENT '个人简介',
  `gender` varchar(10) DEFAULT NULL COMMENT '性别',
  `birthday` date DEFAULT NULL COMMENT '生日',
  `auth_status` tinyint NOT NULL DEFAULT '0' COMMENT '认证状态：0未认证 1认证中 2已认证 3认证失败',
  `real_name` varchar(50) DEFAULT NULL COMMENT '真实姓名',
  `id_card` varchar(20) DEFAULT NULL COMMENT '身份证号',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_username` (`username`),
  UNIQUE KEY `uk_email` (`email`),
  UNIQUE KEY `uk_phone` (`phone`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='用户表';

-- 2. 登录失败记录表
CREATE TABLE IF NOT EXISTS `login_failures` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `identifier` varchar(255) NOT NULL COMMENT '账号或IP',
  `fail_count` int NOT NULL DEFAULT '1' COMMENT '连续失败次数',
  `lock_until` datetime DEFAULT NULL COMMENT '锁定截止时间',
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_identifier` (`identifier`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='登录失败记录表';

-- 3. 刷新令牌表
CREATE TABLE IF NOT EXISTS `refresh_tokens` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `user_id` bigint NOT NULL COMMENT '用户ID',
  `token_hash` varchar(255) NOT NULL COMMENT 'RefreshToken哈希',
  `device_id` varchar(255) DEFAULT NULL COMMENT '设备指纹',
  `expires_at` datetime NOT NULL COMMENT '过期时间',
  `revoked` tinyint(1) NOT NULL DEFAULT '0' COMMENT '是否已撤销',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_token_hash` (`token_hash`),
  KEY `idx_user_id` (`user_id`),
  CONSTRAINT `fk_refresh_tokens_user_id` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='刷新令牌表';

-- 4. 登录日志表
CREATE TABLE IF NOT EXISTS `login_logs` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `user_id` bigint DEFAULT NULL COMMENT '用户ID',
  `login_type` varchar(20) NOT NULL COMMENT '登录类型：password/sms/oauth',
  `success` tinyint(1) NOT NULL COMMENT '是否成功',
  `ip` varchar(45) NOT NULL COMMENT '登录IP',
  `user_agent` text COMMENT '用户代理',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '登录时间',
  PRIMARY KEY (`id`),
  KEY `idx_user_id` (`user_id`),
  KEY `idx_created_at` (`created_at`),
  CONSTRAINT `fk_login_logs_user_id` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='登录日志表';

-- 5. 设备表
CREATE TABLE IF NOT EXISTS `devices` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `user_id` bigint NOT NULL COMMENT '用户ID',
  `device_id` varchar(255) NOT NULL COMMENT '设备指纹',
  `device_name` varchar(100) DEFAULT NULL COMMENT '设备名称',
  `last_login_at` datetime NOT NULL COMMENT '最后登录时间',
  `last_login_ip` varchar(45) NOT NULL COMMENT '最后登录IP',
  `user_agent` text COMMENT '用户代理',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_user_device` (`user_id`, `device_id`),
  CONSTRAINT `fk_devices_user_id` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='设备表';

-- 6. 初始化管理员账号
INSERT INTO `users` (`username`, `email`, `password_hash`, `role`, `status`) 
VALUES ('admin', 'admin@example.com', '$2a$10$e6M5aPz9Qy8g5e5f5e5f5e5f5e5f5e5f5e5f5e5f5e5f5e5f5e5f5e', 'admin', 0)
ON DUPLICATE KEY UPDATE `email` = 'admin@example.com', `role` = 'admin', `status` = 0;

-- 7. 初始化测试用户
INSERT INTO `users` (`username`, `email`, `phone`, `password_hash`, `role`, `status`) 
VALUES ('user1', 'user1@example.com', '13800138001', '$2a$10$e6M5aPz9Qy8g5e5f5e5f5e5f5e5f5e5f5e5f5e5f5e5f5e5f5e5f5e', 'user', 0)
ON DUPLICATE KEY UPDATE `email` = 'user1@example.com', `phone` = '13800138001', `role` = 'user', `status` = 0;

INSERT INTO `users` (`username`, `email`, `phone`, `password_hash`, `role`, `status`) 
VALUES ('user2', 'user2@example.com', '13800138002', '$2a$10$e6M5aPz9Qy8g5e5f5e5f5e5f5e5f5e5f5e5f5e5f5e5f5e5f5e5f5e', 'user', 0)
ON DUPLICATE KEY UPDATE `email` = 'user2@example.com', `phone` = '13800138002', `role` = 'user', `status` = 0;
