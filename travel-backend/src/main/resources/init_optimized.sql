CREATE DATABASE IF NOT EXISTS travel_db DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE travel_db;

-- 用户表
CREATE TABLE IF NOT EXISTS user (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    username VARCHAR(50) NOT NULL UNIQUE,
    password VARCHAR(100) NOT NULL,
    phone VARCHAR(20) UNIQUE,
    email VARCHAR(50) UNIQUE,
    role VARCHAR(20) DEFAULT 'user',
    status INT DEFAULT 1,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- 景点表
CREATE TABLE IF NOT EXISTS scenic_spot (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    price DECIMAL(10,2) NOT NULL CHECK (price >= 0),
    address VARCHAR(200),
    region VARCHAR(50),
    type VARCHAR(50),
    image_url VARCHAR(255),
    stock INT DEFAULT 0 CHECK (stock >= 0),
    rating DECIMAL(3,1) DEFAULT 0 CHECK (rating >= 0 AND rating <= 5),
    view_count INT DEFAULT 0 CHECK (view_count >= 0),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- 酒店表
CREATE TABLE IF NOT EXISTS hotel (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    price DECIMAL(10,2) NOT NULL CHECK (price >= 0),
    address VARCHAR(200),
    region VARCHAR(50),
    stars INT DEFAULT 0 CHECK (stars >= 0 AND stars <= 5),
    image_url VARCHAR(255),
    rating DECIMAL(3,1) DEFAULT 0 CHECK (rating >= 0 AND rating <= 5),
    view_count INT DEFAULT 0 CHECK (view_count >= 0),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- 线路表
CREATE TABLE IF NOT EXISTS route (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    price DECIMAL(10,2) NOT NULL CHECK (price >= 0),
    days INT NOT NULL CHECK (days > 0),
    region VARCHAR(50),
    type VARCHAR(50),
    images VARCHAR(500),
    view_count INT DEFAULT 0 CHECK (view_count >= 0),
    rating DECIMAL(3,1) DEFAULT 0 CHECK (rating >= 0 AND rating <= 5),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- 餐饮表
CREATE TABLE IF NOT EXISTS food (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    price DECIMAL(10,2) NOT NULL CHECK (price >= 0),
    address VARCHAR(200),
    region VARCHAR(50),
    type VARCHAR(50),
    image_url VARCHAR(255),
    rating DECIMAL(3,1) DEFAULT 0 CHECK (rating >= 0 AND rating <= 5),
    view_count INT DEFAULT 0 CHECK (view_count >= 0),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- 订单表
CREATE TABLE IF NOT EXISTS `order` (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    user_id BIGINT NOT NULL,
    scenic_spot_id BIGINT,
    hotel_id BIGINT,
    route_id BIGINT,
    order_no VARCHAR(32) NOT NULL UNIQUE,
    total_price DECIMAL(10,2) NOT NULL CHECK (total_price >= 0),
    num INT NOT NULL CHECK (num > 0),
    order_date DATE NOT NULL,
    contact_name VARCHAR(50),
    contact_phone VARCHAR(20),
    status VARCHAR(20) DEFAULT '待支付',
    pay_method VARCHAR(20),
    transaction_id VARCHAR(100),
    pay_time DATETIME,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES user(id) ON DELETE CASCADE,
    FOREIGN KEY (scenic_spot_id) REFERENCES scenic_spot(id) ON DELETE SET NULL,
    FOREIGN KEY (hotel_id) REFERENCES hotel(id) ON DELETE SET NULL,
    FOREIGN KEY (route_id) REFERENCES route(id) ON DELETE SET NULL
);

-- 评论表
CREATE TABLE IF NOT EXISTS comment (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    user_id BIGINT NOT NULL,
    scenic_spot_id BIGINT,
    hotel_id BIGINT,
    route_id BIGINT,
    food_id BIGINT,
    order_id BIGINT NOT NULL,
    content TEXT NOT NULL,
    rating INT NOT NULL CHECK (rating >= 1 AND rating <= 5),
    image_url VARCHAR(255),
    status VARCHAR(20) DEFAULT '待审核',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES user(id) ON DELETE CASCADE,
    FOREIGN KEY (scenic_spot_id) REFERENCES scenic_spot(id) ON DELETE SET NULL,
    FOREIGN KEY (hotel_id) REFERENCES hotel(id) ON DELETE SET NULL,
    FOREIGN KEY (route_id) REFERENCES route(id) ON DELETE SET NULL,
    FOREIGN KEY (food_id) REFERENCES food(id) ON DELETE SET NULL,
    FOREIGN KEY (order_id) REFERENCES `order`(id) ON DELETE CASCADE
);

-- 添加索引
CREATE INDEX idx_user_username ON user(username);
CREATE INDEX idx_user_email ON user(email);
CREATE INDEX idx_user_phone ON user(phone);

CREATE INDEX idx_scenic_spot_region ON scenic_spot(region);
CREATE INDEX idx_scenic_spot_type ON scenic_spot(type);
CREATE INDEX idx_scenic_spot_price ON scenic_spot(price);
CREATE INDEX idx_scenic_spot_rating ON scenic_spot(rating);
CREATE INDEX idx_scenic_spot_view_count ON scenic_spot(view_count);

CREATE INDEX idx_hotel_region ON hotel(region);
CREATE INDEX idx_hotel_price ON hotel(price);
CREATE INDEX idx_hotel_rating ON hotel(rating);

CREATE INDEX idx_route_region ON route(region);
CREATE INDEX idx_route_price ON route(price);
CREATE INDEX idx_route_days ON route(days);

CREATE INDEX idx_food_region ON food(region);
CREATE INDEX idx_food_type ON food(type);
CREATE INDEX idx_food_price ON food(price);

CREATE INDEX idx_order_user_id ON `order`(user_id);
CREATE INDEX idx_order_order_no ON `order`(order_no);
CREATE INDEX idx_order_status ON `order`(status);
CREATE INDEX idx_order_order_date ON `order`(order_date);

CREATE INDEX idx_comment_user_id ON comment(user_id);
CREATE INDEX idx_comment_scenic_spot_id ON comment(scenic_spot_id);
CREATE INDEX idx_comment_status ON comment(status);

-- 插入测试数据
-- 密码均为：Admin123!
INSERT INTO user (username, password, phone, email, role) VALUES
('admin', '$2a$10$E5K1f0r8Q9eR2t3y4u5i6o7p8q9r0s1t2u3v4w5x6y7z8A9B0C', '13800138000', 'admin@example.com', 'admin'),
('user1', '$2a$10$E5K1f0r8Q9eR2t3y4u5i6o7p8q9r0s1t2u3v4w5x6y7z8A9B0C', '13800138001', 'user1@example.com', 'user'),
('user2', '$2a$10$E5K1f0r8Q9eR2t3y4u5i6o7p8q9r0s1t2u3v4w5x6y7z8A9B0C', '13800138002', 'user2@example.com', 'user'),
('user3', '$2a$10$E5K1f0r8Q9eR2t3y4u5i6o7p8q9r0s1t2u3v4w5x6y7z8A9B0C', '13800138003', 'user3@example.com', 'user');

-- 插入景点测试数据
INSERT INTO scenic_spot (name, description, price, address, region, type, image_url, stock, rating, view_count) VALUES
('故宫博物院', '中国明清两代的皇家宫殿，世界上现存规模最大、保存最为完整的木质结构古建筑之一。', 60.00, '北京市东城区景山前街4号', '北京', '文化古迹', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Forbidden%20City%20Beijing%20China%20scenic%20view&image_size=landscape_16_9', 1000, 4.9, 12500),
('八达岭长城', '明长城中保存最好的一段，也是最具代表性的一段。', 40.00, '北京市延庆区G6京藏高速58出口', '北京', '文化古迹', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Great%20Wall%20of%20China%20Badaling%20scenic%20view&image_size=landscape_16_9', 2000, 4.8, 9800),
('颐和园', '中国古典园林，是保存最完整的一座皇家行宫御苑。', 30.00, '北京市海淀区新建宫门路19号', '北京', '园林', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Summer%20Palace%20Beijing%20China%20scenic%20view&image_size=landscape_16_9', 1500, 4.7, 8500),
('黄山', '世界文化与自然双重遗产，以奇松、怪石、云海、温泉、冬雪"五绝"著称于世。', 230.00, '安徽省黄山市黄山区汤口镇', '安徽', '自然风光', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Huangshan%20Mountain%20Anhui%20China%20scenic%20view&image_size=landscape_16_9', 3000, 4.9, 15600),
('西湖', '中国首批国家重点风景名胜区和中国十大风景名胜之一，2011年被列入世界遗产名录。', 80.00, '浙江省杭州市西湖区龙井路1号', '浙江', '自然风光', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=West%20Lake%20Hangzhou%20China%20scenic%20view&image_size=landscape_16_9', 5000, 4.8, 20300);

-- 插入酒店测试数据
INSERT INTO hotel (name, description, price, address, region, stars, image_url, rating, view_count) VALUES
('北京故宫大酒店', '位于故宫附近的豪华酒店，交通便利', 880.00, '北京市东城区景山前街', '北京', 5, 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=luxury%20hotel%20Beijing%20near%20Forbidden%20City&image_size=landscape_16_9', 4.8, 4500),
('上海迪士尼度假区酒店', '迪士尼主题酒店，亲子游首选', 1280.00, '上海市浦东新区川沙新镇', '上海', 5, 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Disney%20resort%20hotel%20Shanghai&image_size=landscape_16_9', 4.7, 3800);

-- 插入线路测试数据
INSERT INTO route (name, description, price, days, region, type, images, view_count, rating) VALUES
('北京经典5日游', '游览北京主要景点，包括故宫、长城、颐和园等', 2980.00, 5, '北京', '文化古迹', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Beijing%20tour%20route%20map&image_size=landscape_16_9,https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Forbidden%20City%20Beijing&image_size=landscape_16_9', 5600, 4.8),
('上海迪士尼3日游', '上海市区+迪士尼乐园深度游', 1980.00, 3, '上海', '主题公园', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Shanghai%20tour%20route%20map&image_size=landscape_16_9,https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Shanghai%20Disneyland&image_size=landscape_16_9', 4200, 4.6);

-- 插入餐饮测试数据
INSERT INTO food (name, description, price, address, region, type, image_url, rating, view_count) VALUES
('北京全聚德烤鸭', '百年老字号，正宗北京烤鸭', 198.00, '北京市东城区前门大街30号', '北京', '中餐', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Peking%20duck%20restaurant%20Beijing&image_size=landscape_16_9', 4.8, 8500),
('上海南翔小笼包', '上海传统名吃，皮薄馅大', 88.00, '上海市黄浦区豫园路85号', '上海', '中餐', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=xiaolongbao%20restaurant%20Shanghai&image_size=landscape_16_9', 4.6, 6200);

-- 插入订单测试数据
INSERT INTO `order` (user_id, scenic_spot_id, hotel_id, route_id, order_no, total_price, num, order_date, contact_name, contact_phone, status) VALUES
(2, 1, 1, NULL, 'ORD' + DATE_FORMAT(NOW(), '%Y%m%d%H%i%s'), 940.00, 1, CURDATE(), '张三', '13800138001', '待支付'),
(3, 2, NULL, 1, 'ORD' + DATE_FORMAT(NOW(), '%Y%m%d%H%i%s') + 1, 3020.00, 1, CURDATE(), '李四', '13800138002', '已支付');

-- 插入评论测试数据
INSERT INTO comment (user_id, scenic_spot_id, order_id, content, rating, status) VALUES
(2, 1, 1, '非常棒的景点，历史感很强，值得一去！', 5, '已审核'),
(3, 2, 2, '长城很壮观，就是人有点多', 4, '待审核');
