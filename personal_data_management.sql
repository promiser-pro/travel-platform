-- 个人数据管理表格设计

-- 创建数据库（如果不存在）
CREATE DATABASE IF NOT EXISTS travel_db DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE travel_db;

-- 1. 用户表（存储用户基本信息）
CREATE TABLE IF NOT EXISTS user (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    username VARCHAR(50) NOT NULL,
    password VARCHAR(100) NOT NULL,
    phone VARCHAR(20),
    email VARCHAR(50),
    avatar VARCHAR(255),
    nickname VARCHAR(50),
    bio TEXT,
    gender VARCHAR(10),
    birthday DATE,
    role VARCHAR(20) DEFAULT 'user',
    status INT DEFAULT 1,
    auth_status INT DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    -- 登录相关字段
    login_failed_count INT DEFAULT 0,
    locked_until DATETIME,
    last_login_time DATETIME,
    last_login_ip VARCHAR(50),
    device_id VARCHAR(100)
);

-- 2. 订单表（存储个人订单信息）
CREATE TABLE IF NOT EXISTS `order` (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    user_id BIGINT NOT NULL,
    scenic_spot_id BIGINT,
    route_id BIGINT,
    hotel_id BIGINT,
    food_id BIGINT,
    order_no VARCHAR(32) NOT NULL,
    total_price DECIMAL(10,2) NOT NULL,
    num INT NOT NULL,
    order_date DATE NOT NULL,
    status VARCHAR(20) DEFAULT '待支付',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    -- 外键关联
    FOREIGN KEY (user_id) REFERENCES user(id) ON DELETE CASCADE
);

-- 3. 浏览历史记录表（存储浏览历史记录）
CREATE TABLE IF NOT EXISTS browsing_history (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    user_id BIGINT NOT NULL,
    target_type VARCHAR(20) NOT NULL, -- 目标类型：scenic_spot, route, hotel, food
    target_id BIGINT NOT NULL,
    view_time DATETIME DEFAULT CURRENT_TIMESTAMP,
    -- 外键关联
    FOREIGN KEY (user_id) REFERENCES user(id) ON DELETE CASCADE
);

-- 4. 评论表（存储评论内容）
CREATE TABLE IF NOT EXISTS comment (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    user_id BIGINT NOT NULL,
    target_type VARCHAR(20) NOT NULL, -- 目标类型：scenic_spot, route, hotel, food
    target_id BIGINT NOT NULL,
    order_id BIGINT,
    content TEXT NOT NULL,
    rating INT NOT NULL,
    image_url VARCHAR(255),
    status VARCHAR(20) DEFAULT '待审核',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    -- 外键关联
    FOREIGN KEY (user_id) REFERENCES user(id) ON DELETE CASCADE,
    FOREIGN KEY (order_id) REFERENCES `order`(id) ON DELETE SET NULL
);

-- 5. 收藏表（存储收藏项目）
CREATE TABLE IF NOT EXISTS favorite (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    user_id BIGINT NOT NULL,
    target_type VARCHAR(20) NOT NULL, -- 目标类型：scenic_spot, route, hotel, food
    target_id BIGINT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    -- 外键关联
    FOREIGN KEY (user_id) REFERENCES user(id) ON DELETE CASCADE,
    -- 唯一约束，确保用户不会重复收藏同一项目
    UNIQUE KEY idx_user_target (user_id, target_type, target_id)
);

-- 创建索引以提高查询性能
-- 用户表索引
CREATE INDEX idx_user_username ON user(username);
CREATE INDEX idx_user_phone ON user(phone);
CREATE INDEX idx_user_email ON user(email);

-- 订单表索引
CREATE INDEX idx_order_user_id ON `order`(user_id);
CREATE INDEX idx_order_order_no ON `order`(order_no);
CREATE INDEX idx_order_status ON `order`(status);

-- 浏览历史表索引
CREATE INDEX idx_browsing_history_user_id ON browsing_history(user_id);
CREATE INDEX idx_browsing_history_target ON browsing_history(target_type, target_id);
CREATE INDEX idx_browsing_history_view_time ON browsing_history(view_time);

-- 评论表索引
CREATE INDEX idx_comment_user_id ON comment(user_id);
CREATE INDEX idx_comment_target ON comment(target_type, target_id);
CREATE INDEX idx_comment_status ON comment(status);

-- 收藏表索引
CREATE INDEX idx_favorite_user_id ON favorite(user_id);
CREATE INDEX idx_favorite_target ON favorite(target_type, target_id);

-- 插入测试数据
-- 用户数据
INSERT INTO user (username, password, phone, email, role) VALUES
('admin', '$2a$10$QJ8s9x9wQ8z2y5x5y6z7u8i9o0p1q2r3s4t5u6v7w8x9y0z1A2B3C4D5E6F7G8H9I0J', '13800138000', 'admin@example.com', 'admin'),
('user1', '$2a$10$QJ8s9x9wQ8z2y5x5y6z7u8i9o0p1q2r3s4t5u6v7w8x9y0z1A2B3C4D5E6F7G8H9I0J', '13800138001', 'user1@example.com', 'user'),
('user2', '$2a$10$QJ8s9x9wQ8z2y5x5y6z7u8i9o0p1q2r3s4t5u6v7w8x9y0z1A2B3C4D5E6F7G8H9I0J', '13800138002', 'user2@example.com', 'user');

-- 订单数据
INSERT INTO `order` (user_id, scenic_spot_id, order_no, total_price, num, order_date, status) VALUES
(1, 1, 'ORD20260317001', 60.00, 1, '2026-03-17', '已支付'),
(1, 2, 'ORD20260317002', 40.00, 1, '2026-03-17', '待支付'),
(2, 3, 'ORD20260317003', 30.00, 1, '2026-03-17', '已支付');

-- 浏览历史数据
INSERT INTO browsing_history (user_id, target_type, target_id) VALUES
(1, 'scenic_spot', 1),
(1, 'scenic_spot', 2),
(2, 'hotel', 1),
(2, 'route', 1);

-- 评论数据
INSERT INTO comment (user_id, target_type, target_id, content, rating, status) VALUES
(1, 'scenic_spot', 1, '非常好的景点，值得一去！', 5, '已审核'),
(2, 'hotel', 1, '酒店环境不错，服务态度好', 4, '已审核');

-- 收藏数据
INSERT INTO favorite (user_id, target_type, target_id) VALUES
(1, 'scenic_spot', 1),
(1, 'hotel', 1),
(2, 'route', 1),
(2, 'scenic_spot', 3);

-- 数据查询示例
-- 1. 查询用户基本信息
-- SELECT * FROM user WHERE id = 1;

-- 2. 查询用户的订单信息
-- SELECT o.* FROM `order` o WHERE o.user_id = 1;

-- 3. 查询用户的浏览历史
-- SELECT bh.* FROM browsing_history bh WHERE bh.user_id = 1 ORDER BY bh.view_time DESC;

-- 4. 查询用户的评论内容
-- SELECT c.* FROM comment c WHERE c.user_id = 1;

-- 5. 查询用户的收藏项目
-- SELECT f.* FROM favorite f WHERE f.user_id = 1;

-- 6. 查询用户的所有数据（关联查询）
-- SELECT u.username, u.phone, u.email, o.order_no, o.total_price, o.status, 
--        bh.target_type, bh.target_id, bh.view_time,
--        c.content, c.rating,
--        f.target_type AS favorite_type, f.target_id AS favorite_id
-- FROM user u
-- LEFT JOIN `order` o ON u.id = o.user_id
-- LEFT JOIN browsing_history bh ON u.id = bh.user_id
-- LEFT JOIN comment c ON u.id = c.user_id
-- LEFT JOIN favorite f ON u.id = f.user_id
-- WHERE u.id = 1;