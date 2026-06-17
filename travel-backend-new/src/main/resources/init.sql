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

-- 角色表
CREATE TABLE IF NOT EXISTS role (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(50) NOT NULL,
    code VARCHAR(50) NOT NULL,
    description VARCHAR(255),
    status INT DEFAULT 1,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- 权限表
CREATE TABLE IF NOT EXISTS permission (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(50) NOT NULL,
    code VARCHAR(50) NOT NULL,
    type VARCHAR(20) NOT NULL,
    url VARCHAR(255),
    parent_id BIGINT DEFAULT 0,
    icon VARCHAR(50),
    sort INT DEFAULT 0,
    status INT DEFAULT 1,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- 用户角色关联表
CREATE TABLE IF NOT EXISTS user_role (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    user_id BIGINT NOT NULL,
    role_id BIGINT NOT NULL,
    FOREIGN KEY (user_id) REFERENCES user(id),
    FOREIGN KEY (role_id) REFERENCES role(id)
);

-- 角色权限关联表
CREATE TABLE IF NOT EXISTS role_permission (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    role_id BIGINT NOT NULL,
    permission_id BIGINT NOT NULL,
    FOREIGN KEY (role_id) REFERENCES role(id),
    FOREIGN KEY (permission_id) REFERENCES permission(id)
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
    images TEXT, -- 多个图片，逗号分隔
    stock INT DEFAULT 0,
    rating DECIMAL(3,1) DEFAULT 0,
    view_count INT DEFAULT 0,
    opening_hours VARCHAR(255), -- 开放时间
    traffic_guide TEXT, -- 交通指南
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- 订单表
CREATE TABLE IF NOT EXISTS `order` (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    user_id BIGINT NOT NULL,
    product_id BIGINT,
    main_account_id BIGINT,
    scenic_spot_id BIGINT,
    hotel_id BIGINT,
    route_id BIGINT,
    order_no VARCHAR(50) NOT NULL,
    total_price DECIMAL(10,2) NOT NULL,
    num INT,
    order_date DATE,
    check_in_date DATE,
    check_out_date DATE,
    room_type VARCHAR(50),
    contact_name VARCHAR(50),
    contact_phone VARCHAR(20),
    status VARCHAR(20) DEFAULT '待支付',
    pay_method VARCHAR(20),
    transaction_id VARCHAR(100),
    pay_time DATETIME,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    product_snapshot TEXT,
    FOREIGN KEY (user_id) REFERENCES user(id),
    FOREIGN KEY (main_account_id) REFERENCES user(id),
    FOREIGN KEY (scenic_spot_id) REFERENCES scenic_spot(id),
    FOREIGN KEY (hotel_id) REFERENCES hotel(id),
    FOREIGN KEY (route_id) REFERENCES route(id)
);



-- 旅游线路表
-- 供应商表
CREATE TABLE IF NOT EXISTS supplier (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL,
    contact_name VARCHAR(50),
    contact_phone VARCHAR(20),
    email VARCHAR(100),
    address VARCHAR(200),
    description TEXT,
    status VARCHAR(20) DEFAULT 'active', -- active, inactive
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- 行程景点关联表
CREATE TABLE IF NOT EXISTS route_scenic (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    route_id BIGINT NOT NULL,
    scenic_spot_id BIGINT NOT NULL,
    sequence INT DEFAULT 0, -- 景点顺序
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (route_id) REFERENCES route(id) ON DELETE CASCADE,
    FOREIGN KEY (scenic_spot_id) REFERENCES scenic_spot(id) ON DELETE CASCADE
);

-- 线路表
CREATE TABLE IF NOT EXISTS route (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL,
    days INT NOT NULL, -- 天数
    price DECIMAL(10,2) NOT NULL,
    description TEXT,
    details TEXT, -- 行程安排详情
    scenic_ids TEXT, -- 包含的景点ID，逗号分隔
    images TEXT, -- 线路图片，逗号分隔
    cost_description TEXT, -- 费用说明
    rating DECIMAL(3,1) DEFAULT 0,
    view_count INT DEFAULT 0,
    supplier_id BIGINT, -- 供应商ID
    stock INT DEFAULT 0, -- 库存数量
    departure VARCHAR(100), -- 出发地
    destination VARCHAR(100), -- 目的地
    min_group_size INT DEFAULT 1, -- 最小成团人数
    departure_date DATETIME, -- 出发日期
    status VARCHAR(20) DEFAULT 'active', -- active, inactive, sold_out
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (supplier_id) REFERENCES supplier(id) ON DELETE SET NULL
);

-- 为route表添加索引
CREATE INDEX idx_route_supplier_id ON route(supplier_id);
CREATE INDEX idx_route_status ON route(status);
CREATE INDEX idx_route_departure ON route(departure);
CREATE INDEX idx_route_destination ON route(destination);

-- 为route_scenic表添加索引
CREATE INDEX idx_route_scenic_route_id ON route_scenic(route_id);
CREATE INDEX idx_route_scenic_scenic_spot_id ON route_scenic(scenic_spot_id);

-- 酒店/餐饮表
CREATE TABLE IF NOT EXISTS hotel (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL,
    type VARCHAR(50) NOT NULL, -- 酒店或餐饮
    address VARCHAR(200),
    region VARCHAR(50),
    description TEXT,
    images TEXT, -- 图片，逗号分隔
    facilities TEXT, -- 设施服务
    min_price DECIMAL(10,2) DEFAULT 0, -- 最低价格
    max_price DECIMAL(10,2) DEFAULT 0, -- 最高价格
    rating DECIMAL(3,1) DEFAULT 0,
    review_count INT DEFAULT 0, -- 评价数量
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- 插入测试数据
-- 密码均为：123456
INSERT INTO user (username, password, phone, email, role) VALUES
('admin', '$2a$10$D9WqP4aQ3eR2t5y7u9i8o7p6q5r4s3t2u1v0w9x8y7z6A5B4C', '13800138000', 'admin@example.com', 'admin'),
('user1', '$2a$10$D9WqP4aQ3eR2t5y7u9i8o7p6q5r4s3t2u1v0w9x8y7z6A5B4C', '13800138001', 'user1@example.com', 'user'),
('user2', '$2a$10$D9WqP4aQ3eR2t5y7u9i8o7p6q5r4s3t2u1v0w9x8y7z6A5B4C', '13800138002', 'user2@example.com', 'user'),
('user3', '$2a$10$D9WqP4aQ3eR2t5y7u9i8o7p6q5r4s3t2u1v0w9x8y7z6A5B4C', '13800138003', 'user3@example.com', 'user');

-- 插入角色数据
INSERT INTO role (name, code, description, status) VALUES
('超级管理员', 'super_admin', '拥有系统所有权限', 1),
('管理员', 'admin', '拥有管理权限', 1),
('普通用户', 'user', '拥有基本用户权限', 1);

-- 插入权限数据
INSERT INTO permission (name, code, type, url, parent_id, icon, sort, status) VALUES
('系统管理', 'system_manage', 'menu', '/system', 0, 'Setting', 1, 1),
('用户管理', 'user_manage', 'menu', '/system/user', 1, 'User', 2, 1),
('角色管理', 'role_manage', 'menu', '/system/role', 1, 'Avatar', 3, 1),
('权限管理', 'permission_manage', 'menu', '/system/permission', 1, 'Lock', 4, 1),
('资源管理', 'resource_manage', 'menu', '/resource', 0, 'Collection', 2, 1),
('景点管理', 'scenic_spot_manage', 'menu', '/resource/scenic-spot', 5, 'Map', 1, 1),
('线路管理', 'route_manage', 'menu', '/resource/route', 5, 'Path', 2, 1),
('酒店管理', 'hotel_manage', 'menu', '/resource/hotel', 5, 'Home', 3, 1),
('订单管理', 'order_manage', 'menu', '/order', 0, 'ShoppingCart', 3, 1),
('评论管理', 'comment_manage', 'menu', '/comment', 0, 'ChatLineRound', 4, 1),
('内容管理', 'content_manage', 'menu', '/content', 0, 'Document', 5, 1),
('数据分析', 'data_analysis', 'menu', '/data', 0, 'DataAnalysis', 6, 1);

-- 插入角色权限关联数据
INSERT INTO role_permission (role_id, permission_id) VALUES
(1, 1), (1, 2), (1, 3), (1, 4), (1, 5), (1, 6), (1, 7), (1, 8), (1, 9), (1, 10), (1, 11), (1, 12),
(2, 1), (2, 2), (2, 5), (2, 6), (2, 7), (2, 8), (2, 9), (2, 10), (2, 11),
(3, 9), (3, 10);

-- 插入用户角色关联数据
INSERT INTO user_role (user_id, role_id) VALUES
(1, 1), (2, 3), (3, 3), (4, 3);

INSERT INTO scenic_spot (name, description, price, address, region, type, image_url, stock, rating, view_count) VALUES
('故宫博物院', '中国明清两代的皇家宫殿，世界上现存规模最大、保存最为完整的木质结构古建筑之一。', 60.00, '北京市东城区景山前街4号', '北京', '文化古迹', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Forbidden%20City%20Beijing%20China%20scenic%20view&image_size=landscape_16_9', 1000, 4.9, 12500),
('八达岭长城', '明长城中保存最好的一段，也是最具代表性的一段。', 40.00, '北京市延庆区G6京藏高速58出口', '北京', '文化古迹', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Great%20Wall%20of%20China%20Badaling%20scenic%20view&image_size=landscape_16_9', 2000, 4.8, 9800),
('颐和园', '中国古典园林，是保存最完整的一座皇家行宫御苑。', 30.00, '北京市海淀区新建宫门路19号', '北京', '园林', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Summer%20Palace%20Beijing%20China%20scenic%20view&image_size=landscape_16_9', 1500, 4.7, 8500),
('黄山', '世界文化与自然双重遗产，以奇松、怪石、云海、温泉、冬雪"五绝"著称于世。', 230.00, '安徽省黄山市黄山区汤口镇', '安徽', '自然风光', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Huangshan%20Mountain%20Anhui%20China%20scenic%20view&image_size=landscape_16_9', 3000, 4.9, 15600),
('西湖', '中国首批国家重点风景名胜区和中国十大风景名胜之一，2011年被列入世界遗产名录。', 80.00, '浙江省杭州市西湖区龙井路1号', '浙江', '自然风光', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=West%20Lake%20Hangzhou%20China%20scenic%20view&image_size=landscape_16_9', 5000, 4.8, 20300),
('上海迪士尼乐园', '中国内地首座迪士尼主题乐园，拥有七大主题园区。', 399.00, '上海市浦东新区川沙新镇黄赵路310号', '上海', '主题公园', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Shanghai%20Disneyland%20China%20scenic%20view&image_size=landscape_16_9', 4000, 4.6, 18900),
('秦始皇兵马俑', '世界文化遗产，被誉为"世界第八大奇迹"。', 120.00, '陕西省西安市临潼区秦始皇陵以东1.5公里处', '陕西', '文化古迹', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Terracotta%20Army%20Xian%20China%20scenic%20view&image_size=landscape_16_9', 2500, 4.7, 13200),
('三亚亚龙湾', '被誉为"天下第一湾"，拥有7公里长的银白色海滩。', 128.00, '海南省三亚市亚龙湾国家旅游度假区', '海南', '自然风光', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Yalong%20Bay%20Sanya%20China%20scenic%20view&image_size=landscape_16_9', 3500, 4.6, 11800),
('成都大熊猫繁育研究基地', '世界著名的大熊猫迁地保护研究机构。', 58.00, '四川省成都市成华区熊猫大道1375号', '四川', '动物园', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Giant%20Panda%20Base%20Chengdu%20China%20scenic%20view&image_size=landscape_16_9', 2000, 4.8, 14500),
('苏州园林', '中国古典园林的代表作，2000年被列入世界遗产名录。', 90.00, '江苏省苏州市姑苏区东北街178号', '江苏', '园林', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Suzhou%20Classical%20Gardens%20China%20scenic%20view&image_size=landscape_16_9', 1800, 4.7, 9200),
('张家界国家森林公园', '中国第一个国家森林公园，以张家界奇峰三千而闻名。', 248.00, '湖南省张家界市武陵源区', '湖南', '自然风光', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Zhangjiajie%20National%20Forest%20Park%20China%20scenic%20view&image_size=landscape_16_9', 3200, 4.9, 16700),
('鼓浪屿', '世界文化遗产，有"海上花园"之称。', 80.00, '福建省厦门市思明区鼓浪屿', '福建', '文化古迹', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Gulangyu%20Island%20Xiamen%20China%20scenic%20view&image_size=landscape_16_9', 2800, 4.6, 10500),
('九寨沟', '世界自然遗产，以翠海、叠瀑、彩林、雪峰、藏情、蓝冰"六绝"著称。', 220.00, '四川省阿坝藏族羌族自治州九寨沟县', '四川', '自然风光', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Jiuzhaigou%20Valley%20Sichuan%20China%20scenic%20view&image_size=landscape_16_9', 2500, 4.9, 17800),
('乐山大佛', '世界文化与自然双重遗产，是世界上最大的石刻佛像。', 90.00, '四川省乐山市市中区凌云路2435号', '四川', '文化古迹', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Leshan%20Giant%20Buddha%20Sichuan%20China%20scenic%20view&image_size=landscape_16_9', 2000, 4.7, 11200),
('华山', '中国五岳之一，以奇险著称，有"奇险天下第一山"之美誉。', 160.00, '陕西省渭南市华阴市玉泉路', '陕西', '自然风光', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Huashan%20Mountain%20Shaanxi%20China%20scenic%20view&image_size=landscape_16_9', 2800, 4.8, 13500),
('西湖断桥', '西湖十景之一，是西湖最具代表性的景点之一。', 0.00, '浙江省杭州市西湖区白堤', '浙江', '文化古迹', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Broken%20Bridge%20West%20Lake%20Hangzhou%20China%20scenic%20view&image_size=landscape_16_9', 10000, 4.6, 18200),
('上海环球金融中心', '上海地标建筑之一，拥有世界最高的观光厅之一。', 120.00, '上海市浦东新区世纪大道100号', '上海', '现代建筑', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Shanghai%20World%20Financial%20Center%20China%20scenic%20view&image_size=landscape_16_9', 3000, 4.5, 8900),
('三亚蜈支洲岛', '被誉为"中国的马尔代夫"，拥有清澈的海水和洁白的沙滩。', 168.00, '海南省三亚市海棠湾镇蜈支洲岛', '海南', '自然风光', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Wuzhizhou%20Island%20Sanya%20China%20scenic%20view&image_size=landscape_16_9', 2000, 4.8, 12300),
('广州长隆欢乐世界', '中国南方最大的主题乐园，拥有多项世界顶级游乐设施。', 280.00, '广东省广州市番禺区迎宾路长隆旅游度假区', '广东', '主题公园', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Chimelong%20Paradise%20Guangzhou%20China%20scenic%20view&image_size=landscape_16_9', 3500, 4.7, 14800),
('深圳世界之窗', '集世界奇观、历史遗迹、自然风光、民俗风情于一体的主题公园。', 180.00, '广东省深圳市南山区深南大道9037号', '广东', '主题公园', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Window%20of%20the%20World%20Shenzhen%20China%20scenic%20view&image_size=landscape_16_9', 4000, 4.5, 11500),
('杭州宋城', '以宋代文化为主题的大型主题公园，有"给我一天，还你千年"的美誉。', 320.00, '浙江省杭州市西湖区之江路148号', '浙江', '主题公园', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Songcheng%20Hangzhou%20China%20scenic%20view&image_size=landscape_16_9', 3000, 4.6, 13900),
('武汉黄鹤楼', '中国四大名楼之一，享有"天下江山第一楼"的美誉。', 80.00, '湖北省武汉市武昌区蛇山西坡特1号', '湖北', '文化古迹', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Yellow%20Crane%20Tower%20Wuhan%20China%20scenic%20view&image_size=landscape_16_9', 2000, 4.7, 9800),
('西安大雁塔', '玄奘取经归来后翻译佛经的地方，是西安的标志性建筑。', 50.00, '陕西省西安市雁塔区大雁塔南广场', '陕西', '文化古迹', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Giant%20Wild%20Goose%20Pagoda%20Xian%20China%20scenic%20view&image_size=landscape_16_9', 2500, 4.6, 10200),
('桂林山水', '以山青、水秀、洞奇、石美"四绝"著称，素有"桂林山水甲天下"的美誉。', 190.00, '广西壮族自治区桂林市象山区滨江路', '广西', '自然风光', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Guilin%20Landscape%20Guangxi%20China%20scenic%20view&image_size=landscape_16_9', 3000, 4.8, 15600),
('庐山', '世界文化遗产，以雄、奇、险、秀闻名于世，有"匡庐奇秀甲天下"的美誉。', 180.00, '江西省九江市庐山市牯岭镇', '江西', '自然风光', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Lushan%20Mountain%20Jiangxi%20China%20scenic%20view&image_size=landscape_16_9', 2800, 4.7, 12800),
('承德避暑山庄', '世界文化遗产，是中国现存最大的皇家园林。', 145.00, '河北省承德市双桥区山庄东路6号', '河北', '园林', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Chengde%20Mountain%20Resort%20Hebei%20China%20scenic%20view&image_size=landscape_16_9', 2000, 4.6, 8700),
('敦煌莫高窟', '世界文化遗产，是世界上现存规模最大、内容最丰富的佛教艺术地。', 200.00, '甘肃省酒泉市敦煌市莫高镇', '甘肃', '文化古迹', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Mogao%20Caves%20Dunhuang%20China%20scenic%20view&image_size=landscape_16_9', 1500, 4.9, 14200),
('长白山', '世界自然遗产，以天池、瀑布、温泉、雪雕、林海"五绝"著称。', 125.00, '吉林省延边朝鲜族自治州安图县', '吉林', '自然风光', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Changbai%20Mountain%20Jilin%20China%20scenic%20view&image_size=landscape_16_9', 2500, 4.8, 11900),
('丽江古城', '世界文化遗产，是中国保存最完好的四大古城之一。', 80.00, '云南省丽江市古城区', '云南', '文化古迹', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Lijiang%20Ancient%20Town%20Yunnan%20China%20scenic%20view&image_size=landscape_16_9', 3000, 4.7, 13400),
('稻城亚丁', '被誉为"最后的香格里拉"，以壮丽的雪山、辽阔的草甸、清澈的海子著称。', 270.00, '四川省甘孜藏族自治州稻城县', '四川', '自然风光', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Daocheng%20Yading%20Sichuan%20China%20scenic%20view&image_size=landscape_16_9', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Daocheng%20Yading%20mountains%20China%20scenic%20view&image_size=landscape_16_9,https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Daocheng%20Yading%20lakes%20China%20scenic%20view&image_size=landscape_16_9', 1500, 4.9, 16800, '07:00-18:00', '可从成都乘坐飞机或汽车前往稻城县，再转乘景区班车到达亚丁景区。');

-- 插入旅游线路测试数据
INSERT INTO route (name, days, price, description, details, scenic_ids, images, cost_description, rating, view_count) VALUES
('北京经典5日游', 5, 2980.00, '游览北京著名景点，感受古都文化魅力。', '第一天：故宫博物院、景山公园\n第二天：八达岭长城、颐和园\n第三天：天坛、恭王府\n第四天：圆明园、奥林匹克公园\n第五天：雍和宫、南锣鼓巷', '1,2,3', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Beijing%20tour%20route%20China&image_size=landscape_16_9,https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Forbidden%20City%20tour%20Beijing&image_size=landscape_16_9', '包含景点门票、住宿、餐饮、导游服务，不含往返交通', 4.8, 5600),
('华东五市6日游', 6, 3680.00, '游览上海、南京、杭州、苏州、无锡五大城市，感受江南水乡风情。', '第一天：上海（外滩、东方明珠）\n第二天：南京（中山陵、夫子庙）\n第三天：无锡（灵山大佛、鼋头渚）\n第四天：苏州（拙政园、寒山寺）\n第五天：杭州（西湖、灵隐寺）\n第六天：上海（豫园、南京路）', '5,16,17,20,21', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=East%20China%20tour%20route&image_size=landscape_16_9,https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=West%20Lake%20Hangzhou%20tour&image_size=landscape_16_9', '包含景点门票、住宿、餐饮、导游服务，不含往返交通', 4.7, 4800),
('四川成都-九寨沟4日游', 4, 3280.00, '体验成都美食，欣赏九寨沟绝美自然风光。', '第一天：成都（宽窄巷子、锦里）\n第二天：成都（大熊猫基地）\n第三天：九寨沟（火花海、五花海）\n第四天：九寨沟（长海、五彩池）', '9,13,14', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Sichuan%20tour%20route&image_size=landscape_16_9,https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Jiuzhaigou%20tour%20Sichuan&image_size=landscape_16_9', '包含景点门票、住宿、餐饮、导游服务，不含往返交通', 4.9, 6200),
('海南三亚5日游', 5, 3980.00, '享受三亚阳光沙滩，体验热带海岛风情。', '第一天：三亚湾、椰梦长廊\n第二天：亚龙湾、蜈支洲岛\n第三天：南山文化旅游区、天涯海角\n第四天：分界洲岛、呀诺达雨林\n第五天：鹿回头、大东海', '8,18', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Sanya%20tour%20route%20Hainan&image_size=landscape_16_9,https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Yalong%20Bay%20Sanya%20tour&image_size=landscape_16_9', '包含景点门票、住宿、餐饮、导游服务，不含往返交通', 4.6, 5100),
('陕西西安-华山4日游', 4, 2680.00, '感受古都西安历史文化，挑战华山险峻。', '第一天：西安（兵马俑、华清宫）\n第二天：西安（大雁塔、明城墙）\n第三天：华山（西峰、南峰）\n第四天：华山（东峰、中峰）', '7,15,19', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Xian%20tour%20route%20Shaanxi&image_size=landscape_16_9,https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Huashan%20Mountain%20tour&image_size=landscape_16_9', '包含景点门票、住宿、餐饮、导游服务，不含往返交通', 4.7, 4300);

-- 插入酒店/餐饮测试数据
INSERT INTO hotel (name, type, address, region, description, images, facilities, min_price, max_price, rating, review_count) VALUES
('北京王府井希尔顿酒店', '酒店', '北京市东城区王府井东街8号', '北京', '位于王府井商圈核心位置，交通便利，设施豪华。', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Hilton%20Hotel%20Beijing%20luxury&image_size=landscape_16_9,https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=hotel%20room%20interior%20luxury&image_size=landscape_16_9', '免费WiFi、健身房、游泳池、餐厅、商务中心、停车场', 888.00, 2888.00, 4.8, 1250),
('上海外滩华尔道夫酒店', '酒店', '上海市黄浦区中山东一路2号', '上海', '位于外滩核心位置，俯瞰黄浦江，历史悠久。', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Waldorf%20Astoria%20Shanghai%20Bund&image_size=landscape_16_9,https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=luxury%20hotel%20room%20Shanghai&image_size=landscape_16_9', '免费WiFi、健身房、游泳池、餐厅、SPA、商务中心、停车场', 1288.00, 3888.00, 4.9, 1890),
('杭州西湖国宾馆', '酒店', '浙江省杭州市西湖区杨公堤18号', '浙江', '位于西湖边，环境优美，是杭州顶级园林式酒店。', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=West%20Lake%20State%20Guest%20House%20Hangzhou&image_size=landscape_16_9,https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=garden%20hotel%20Hangzhou&image_size=landscape_16_9', '免费WiFi、健身房、游泳池、餐厅、SPA、商务中心、停车场', 988.00, 2988.00, 4.8, 980),
('成都宽窄巷子火锅', '餐饮', '四川省成都市青羊区宽窄巷子28号', '四川', '位于宽窄巷子景区内，提供正宗四川火锅。', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Sichuan%20hotpot%20restaurant%20Chengdu&image_size=landscape_16_9,https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=hotpot%20ingredients%20Chinese&image_size=landscape_16_9', '免费WiFi、空调、停车位、包间', 88.00, 388.00, 4.7, 2350),
('广州陶陶居', '餐饮', '广东省广州市越秀区第十甫路20号', '广东', '百年老字号，提供正宗粤菜，点心尤为出名。', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Cantonese%20restaurant%20Guangzhou&image_size=landscape_16_9,https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=dim%20sum%20Chinese%20food&image_size=landscape_16_9', '免费WiFi、空调、停车位、包间', 68.00, 288.00, 4.6, 1890),
('三亚亚特兰蒂斯酒店', '酒店', '海南省三亚市海棠湾海棠北路36号', '海南', '豪华度假酒店，拥有水上乐园和水族馆。', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Atlantis%20Hotel%20Sanya%20Hainan&image_size=landscape_16_9,https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=aquarium%20hotel%20Sanya&image_size=landscape_16_9', '免费WiFi、健身房、游泳池、水上乐园、水族馆、餐厅、SPA、商务中心、停车场', 1688.00, 5888.00, 4.9, 2150),
('西安老孙家饭庄', '餐饮', '陕西省西安市碑林区东大街364号', '陕西', '百年老字号，提供正宗西安羊肉泡馍。', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Xi%20an%20restaurant%20Chinese&image_size=landscape_16_9,https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Yangrou%20Paomo%20Xi%20an%20food&image_size=landscape_16_9', '免费WiFi、空调、停车位、包间', 48.00, 188.00, 4.5, 1560),
('深圳海底捞火锅', '餐饮', '广东省深圳市南山区海岸城购物中心', '广东', '全国连锁火锅品牌，服务一流，味道正宗。', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Haidilao%20hotpot%20restaurant%20Shenzhen&image_size=landscape_16_9,https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=hotpot%20restaurant%20interior&image_size=landscape_16_9', '免费WiFi、空调、停车位、包间、美甲服务', 78.00, 298.00, 4.7, 2890);

-- 插入订单测试数据
INSERT INTO `order` (user_id, scenic_spot_id, hotel_id, route_id, order_no, total_price, num, order_date, check_in_date, check_out_date, room_type, contact_name, contact_phone, status, pay_method, transaction_id, pay_time) VALUES
(2, 1, NULL, NULL, 'ORD202401010001', 120.00, 2, '2024-01-15', NULL, NULL, NULL, '张三', '13800138001', '已支付', '微信支付', 'WX1234567890', '2024-01-10 10:30:00'),
(2, NULL, 1, NULL, 'ORD202401010002', 1776.00, 1, NULL, '2024-01-20', '2024-01-22', '豪华大床房', '张三', '13800138001', '待支付', NULL, NULL, NULL),
(3, 2, NULL, NULL, 'ORD202401010003', 80.00, 2, '2024-01-18', NULL, NULL, NULL, '李四', '13800138002', '已支付', '支付宝', 'ALI9876543210', '2024-01-10 14:20:00'),
(3, NULL, NULL, 1, 'ORD202401010004', 2980.00, 1, '2024-02-01', NULL, NULL, NULL, '李四', '13800138002', '已支付', '微信支付', 'WX0987654321', '2024-01-10 16:45:00'),
(4, NULL, 2, NULL, 'ORD202401010005', 2576.00, 1, NULL, '2024-01-25', '2024-01-27', '行政套房', '王五', '13800138003', '待支付', NULL, NULL, NULL);

-- 创建游记表
CREATE TABLE IF NOT EXISTS travel_note (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    user_id BIGINT NOT NULL,
    title VARCHAR(100) NOT NULL,
    content TEXT NOT NULL,
    images TEXT,
    tags VARCHAR(255),
    likes INT DEFAULT 0,
    comments INT DEFAULT 0,
    views INT DEFAULT 0,
    status VARCHAR(20) DEFAULT 'published',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES user(id)
);

-- 创建评论表
CREATE TABLE IF NOT EXISTS comment (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    user_id BIGINT NOT NULL,
    scenic_spot_id BIGINT,
    hotel_id BIGINT,
    route_id BIGINT,
    travel_note_id BIGINT,
    answer_id BIGINT,
    parent_id BIGINT DEFAULT 0,
    content TEXT NOT NULL,
    rating INT,
    images TEXT,
    status VARCHAR(20) DEFAULT 'approved',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES user(id),
    FOREIGN KEY (scenic_spot_id) REFERENCES scenic_spot(id),
    FOREIGN KEY (hotel_id) REFERENCES hotel(id),
    FOREIGN KEY (route_id) REFERENCES route(id),
    FOREIGN KEY (travel_note_id) REFERENCES travel_note(id),
    FOREIGN KEY (answer_id) REFERENCES answer(id)
);

-- 创建景点评价表(review)
CREATE TABLE IF NOT EXISTS review (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    scenic_spot_id BIGINT NOT NULL,
    user_id BIGINT NOT NULL,
    username VARCHAR(50),
    score_overall DECIMAL(3,1) DEFAULT 5.0,
    score_scenery DECIMAL(3,1) DEFAULT 5.0,
    score_fun DECIMAL(3,1) DEFAULT 5.0,
    score_value DECIMAL(3,1) DEFAULT 5.0,
    content TEXT NOT NULL,
    images TEXT,
    status VARCHAR(20) DEFAULT 'approved',
    parent_id BIGINT NULL,
    like_count INT NOT NULL DEFAULT 0,
    reply_count INT NOT NULL DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (scenic_spot_id) REFERENCES scenic_spot(id),
    FOREIGN KEY (user_id) REFERENCES user(id)
);

-- 创建review表索引
CREATE INDEX idx_review_scenic_spot_id ON review(scenic_spot_id);
CREATE INDEX idx_review_user_id ON review(user_id);
CREATE INDEX idx_review_created_at ON review(created_at);
CREATE INDEX idx_review_parent_id ON review(parent_id);

-- 创建评论点赞表
CREATE TABLE IF NOT EXISTS review_like (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    review_id BIGINT NOT NULL,
    user_id BIGINT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (review_id) REFERENCES review(id),
    FOREIGN KEY (user_id) REFERENCES user(id),
    UNIQUE KEY idx_review_user (review_id, user_id)
);

-- 创建评论审核表
CREATE TABLE IF NOT EXISTS review_audit (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    review_id BIGINT NOT NULL,
    admin_id BIGINT NOT NULL,
    status VARCHAR(20) NOT NULL,
    reason TEXT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (review_id) REFERENCES review(id),
    FOREIGN KEY (admin_id) REFERENCES user(id)
);

-- 创建评论点赞表索引
CREATE INDEX idx_review_like_review_id ON review_like(review_id);
CREATE INDEX idx_review_like_user_id ON review_like(user_id);

-- 创建评论审核表索引
CREATE INDEX idx_review_audit_review_id ON review_audit(review_id);
CREATE INDEX idx_review_audit_admin_id ON review_audit(admin_id);
CREATE INDEX idx_review_audit_status ON review_audit(status);

-- 创建问答表
CREATE TABLE IF NOT EXISTS qa (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    user_id BIGINT NOT NULL,
    title VARCHAR(100) NOT NULL,
    content TEXT NOT NULL,
    views INT DEFAULT 0,
    answers INT DEFAULT 0,
    accepted_answer_id BIGINT,
    status VARCHAR(20) DEFAULT 'published',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES user(id)
);

-- 创建回答表
CREATE TABLE IF NOT EXISTS answer (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    user_id BIGINT NOT NULL,
    qa_id BIGINT NOT NULL,
    content TEXT NOT NULL,
    likes INT DEFAULT 0,
    comments INT DEFAULT 0,
    is_accepted BOOLEAN DEFAULT FALSE,
    status VARCHAR(20) DEFAULT 'approved',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES user(id),
    FOREIGN KEY (qa_id) REFERENCES qa(id)
);

-- 插入游记测试数据
INSERT INTO travel_note (user_id, title, content, images, tags, likes, comments, views, status) VALUES
(2, '故宫博物院一日游', '今天参观了故宫博物院，感受到了中国古代文化的博大精深。故宫的建筑宏伟壮观，每一个宫殿都有其独特的历史故事。特别是太和殿，金色的屋顶在阳光下闪闪发光，非常震撼。', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Forbidden%20City%20Beijing%20tour%20photo&image_size=landscape_4_3,https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Forbidden%20City%20太和殿&image_size=landscape_4_3', '北京,文化古迹,故宫', 128, 32, 1560, 'published'),
(3, '黄山云海奇观', '黄山的云海真的太美了！我们凌晨4点起床去看日出，当太阳从云海中升起的那一刻，整个世界都变得金黄，仿佛置身仙境。黄山的奇松怪石也非常有特色，值得一去。', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Huangshan%20Mountain%20云海&image_size=landscape_4_3,https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Huangshan%20Mountain%20sunrise&image_size=landscape_4_3', '安徽,自然风光,黄山', 256, 48, 2340, 'published'),
(4, '西湖十景之旅', '西湖的风景真的名不虚传，我们沿着苏堤漫步，欣赏了西湖十景中的多个景点。最喜欢的是断桥残雪和三潭印月，特别是傍晚时分，夕阳西下，湖面波光粼粼，非常浪漫。', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=West%20Lake%20Hangzhou%20scenic&image_size=landscape_4_3,https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=West%20Lake%20断桥&image_size=landscape_4_3', '浙江,自然风光,西湖', 189, 25, 1890, 'published');

-- 插入评论测试数据
INSERT INTO comment (user_id, scenic_spot_id, content, rating, status) VALUES
(3, 1, '故宫真的很值得一去，历史感很强，建议请个导游讲解，否则很多历史背景都不知道。', 5, 'approved'),
(4, 1, '人太多了，建议早上开门就去，否则会很拥挤。不过建筑确实很壮观。', 4, 'approved'),
(2, 2, '八达岭长城很雄伟，爬上去有点累，但是风景很好。建议穿舒适的鞋子。', 5, 'approved'),
(3, 2, '长城的历史感很强，站在上面可以想象古代士兵守卫边疆的场景，很有意义。', 4, 'approved');

-- 插入问答测试数据
INSERT INTO qa (user_id, title, content, views, answers, status) VALUES
(2, '故宫博物院需要提前预约吗？', '计划下周去北京旅游，想参观故宫博物院，不知道是否需要提前预约门票？如果需要的话，在哪里预约比较方便？', 560, 2, 'published'),
(3, '黄山最佳旅游季节是什么时候？', '想去黄山旅游，不知道哪个季节去最好？听说云海很漂亮，什么时候能看到云海的概率比较大？', 890, 3, 'published'),
(4, '西湖周边有哪些值得推荐的餐厅？', '计划在西湖边住几天，想找一些当地特色餐厅，有什么推荐的吗？最好是离景区近一些的。', 450, 1, 'published');

-- 插入回答测试数据
INSERT INTO answer (user_id, qa_id, content, likes, is_accepted, status) VALUES
(3, 1, '故宫博物院需要提前1-7天在官网或官方APP预约，现场不售票。建议提前预约，特别是节假日，门票很紧张。', 25, TRUE, 'approved'),
(4, 1, '是的，必须提前预约。可以在故宫博物院官网、微信公众号或者携程等平台预约，建议提前3-5天预约。', 18, FALSE, 'approved'),
(2, 2, '黄山最佳旅游季节是春季（3-5月）和秋季（9-11月）。春季山花烂漫，秋季云海概率高，天气也比较舒适。', 42, TRUE, 'approved'),
(4, 2, '我是10月份去的，看到了壮观的云海，非常震撼。建议选择雨后初晴的天气去，云海概率最大。', 35, FALSE, 'approved'),
(3, 2, '冬季也不错，人少，而且如果运气好可以看到雾凇和雪景，非常漂亮。', 12, FALSE, 'approved'),
(2, 3, '西湖周边推荐楼外楼、知味观、外婆家，都是杭州特色餐厅，菜品正宗，环境也不错。', 28, TRUE, 'approved');

-- 景区地图表
CREATE TABLE IF NOT EXISTS scenic_map (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  scenic_id BIGINT NOT NULL,
  name VARCHAR(255) NOT NULL,
  map_url VARCHAR(255),
  center_lng DOUBLE,
  center_lat DOUBLE,
  zoom INT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (scenic_id) REFERENCES scenic_spot(id)
);

-- 兴趣点表
CREATE TABLE IF NOT EXISTS poi (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  scenic_id BIGINT NOT NULL,
  name VARCHAR(255) NOT NULL,
  lng DOUBLE NOT NULL,
  lat DOUBLE NOT NULL,
  type INT NOT NULL,
  description TEXT,
  image_url VARCHAR(255),
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (scenic_id) REFERENCES scenic_spot(id)
);

-- 人流数据表
CREATE TABLE IF NOT EXISTS crowd_data (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  scenic_id BIGINT NOT NULL,
  area_id BIGINT,
  current_count INT NOT NULL,
  max_capacity INT NOT NULL,
  crowd_level INT NOT NULL,
  data_time DATETIME NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (scenic_id) REFERENCES scenic_spot(id)
);

-- 插入景区地图测试数据
INSERT INTO scenic_map (scenic_id, name, map_url, center_lng, center_lat, zoom) VALUES
(1, '故宫博物院地图', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Forbidden%20City%20map%20Beijing%20China&image_size=landscape_16_9', 116.3972, 39.9163, 16),
(2, '八达岭长城地图', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Great%20Wall%20map%20Badaling%20China&image_size=landscape_16_9', 116.0204, 40.3598, 14),
(4, '黄山景区地图', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Huangshan%20Mountain%20map%20China&image_size=landscape_16_9', 118.1784, 30.1333, 14),
(5, '西湖景区地图', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=West%20Lake%20map%20Hangzhou%20China&image_size=landscape_16_9', 120.1485, 30.2428, 15);

-- 插入兴趣点测试数据
INSERT INTO poi (scenic_id, name, lng, lat, type, description, image_url) VALUES
(1, '太和殿', 116.3970, 39.9165, 1, '故宫正殿，明清皇帝举行大典的地方', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Forbidden%20City%20太和殿&image_size=landscape_4_3'),
(1, '乾清宫', 116.3975, 39.9155, 1, '清代皇帝居住的正宫', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Forbidden%20City%20乾清宫&image_size=landscape_4_3'),
(1, '御花园', 116.3980, 39.9145, 2, '皇家园林，供皇帝和后妃游乐', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Forbidden%20City%20御花园&image_size=landscape_4_3'),
(2, '北门锁钥', 116.0190, 40.3600, 1, '八达岭长城北门入口', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Great%20Wall%20Badaling%20entrance&image_size=landscape_4_3'),
(2, '好汉坡', 116.0210, 40.3610, 1, '八达岭长城最陡的一段', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Great%20Wall%20steep%20section&image_size=landscape_4_3'),
(4, '迎客松', 118.1800, 30.1350, 1, '黄山著名景点，位于玉屏楼左侧', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Huangshan%20Mountain%20迎客松&image_size=landscape_4_3'),
(4, '光明顶', 118.1750, 30.1400, 1, '黄山第二高峰，视野开阔', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Huangshan%20Mountain%20peak&image_size=landscape_4_3'),
(5, '断桥', 120.1460, 30.2590, 1, '西湖十景之一，白娘子与许仙相遇的地方', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=West%20Lake%20断桥&image_size=landscape_4_3'),
(5, '三潭印月', 120.1480, 30.2300, 1, '西湖十景之一，由三座石塔组成', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=West%20Lake%20三潭印月&image_size=landscape_4_3');

-- 插入人流数据测试数据
INSERT INTO crowd_data (scenic_id, current_count, max_capacity, crowd_level, data_time) VALUES
(1, 8500, 10000, 2, NOW()),
(2, 5200, 8000, 2, NOW()),
(4, 3800, 5000, 2, NOW()),
(5, 12000, 15000, 2, NOW());

-- 插入票种测试数据（为景点创建默认票种）
-- 票种分配逻辑：成人票50%，学生票25%，老人票25%
INSERT INTO ticket_type (scenic_spot_id, name, original_price, price, stock, notes) VALUES
(1, '成人票', 72.00, 60.00, 500, '需实名，不可退改'),
(1, '学生票', 60.00, 30.00, 250, '需持学生证，不可退改'),
(1, '老人票', 60.00, 30.00, 250, '需持身份证，不可退改'),
(2, '成人票', 48.00, 40.00, 1000, '需实名，不可退改'),
(2, '学生票', 40.00, 20.00, 500, '需持学生证，不可退改'),
(2, '老人票', 40.00, 20.00, 500, '需持身份证，不可退改'),
(3, '成人票', 36.00, 30.00, 750, '需实名，不可退改'),
(3, '学生票', 30.00, 15.00, 375, '需持学生证，不可退改'),
(3, '老人票', 30.00, 15.00, 375, '需持身份证，不可退改'),
(4, '成人票', 276.00, 230.00, 1500, '需实名，不可退改'),
(4, '学生票', 230.00, 115.00, 750, '需持学生证，不可退改'),
(4, '老人票', 230.00, 115.00, 750, '需持身份证，不可退改'),
(5, '成人票', 96.00, 80.00, 2500, '需实名，不可退改'),
(5, '学生票', 80.00, 40.00, 1250, '需持学生证，不可退改'),
(5, '老人票', 80.00, 40.00, 1250, '需持身份证，不可退改');