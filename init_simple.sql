CREATE DATABASE IF NOT EXISTS travel_db DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE travel_db;

-- 用户表
CREATE TABLE IF NOT EXISTS user (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    username VARCHAR(50) NOT NULL,
    password VARCHAR(100) NOT NULL,
    phone VARCHAR(20),
    email VARCHAR(50),
    avatar VARCHAR(255),
    real_name VARCHAR(50),
    id_card VARCHAR(20),
    auth_status INT DEFAULT 0,
    role VARCHAR(20) DEFAULT 'user',
    status INT DEFAULT 1,
    main_account_id BIGINT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- 景点表
CREATE TABLE IF NOT EXISTS scenic_spot (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    price DECIMAL(10,2) NOT NULL,
    address VARCHAR(200),
    region VARCHAR(50),
    type VARCHAR(50),
    image_url VARCHAR(255),
    images TEXT,
    stock INT DEFAULT 0,
    rating DECIMAL(3,1) DEFAULT 0,
    view_count INT DEFAULT 0,
    opening_hours VARCHAR(255),
    traffic_guide TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- 插入测试数据
INSERT INTO user (username, password, phone, email, role) VALUES
('admin', '$2a$10$D9WqP4aQ3eR2t5y7u9i8o7p6q5r4s3t2u1v0w9x8y7z6A5B4C', '13800138000', 'admin@example.com', 'admin'),
('user1', '$2a$10$D9WqP4aQ3eR2t5y7u9i8o7p6q5r4s3t2u1v0w9x8y7z6A5B4C', '13800138001', 'user1@example.com', 'user');

INSERT INTO scenic_spot (name, description, price, address, region, type, image_url, stock, rating, view_count) VALUES
('故宫博物院', '中国明清两代的皇家宫殿', 60.00, '北京市东城区景山前街4号', '北京', '文化古迹', 'https://example.com/gugong.jpg', 1000, 4.9, 12500),
('八达岭长城', '明长城中保存最好的一段', 40.00, '北京市延庆区G6京藏高速58出口', '北京', '文化古迹', 'https://example.com/changcheng.jpg', 2000, 4.8, 9800);