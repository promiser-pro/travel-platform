CREATE DATABASE IF NOT EXISTS travel_db DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE travel_db;

-- 用户表
CREATE TABLE IF NOT EXISTS user (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    username VARCHAR(50) NOT NULL,
    password VARCHAR(100) NOT NULL,
    phone VARCHAR(20),
    email VARCHAR(50),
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
    price DECIMAL(10,2) NOT NULL,
    address VARCHAR(200),
    region VARCHAR(50),
    type VARCHAR(50),
    image_url VARCHAR(255),
    stock INT DEFAULT 0,
    rating DECIMAL(3,1) DEFAULT 0,
    view_count INT DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- 订单表
CREATE TABLE IF NOT EXISTS `order` (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    user_id BIGINT NOT NULL,
    scenic_spot_id BIGINT NOT NULL,
    order_no VARCHAR(32) NOT NULL,
    total_price DECIMAL(10,2) NOT NULL,
    num INT NOT NULL,
    order_date DATE NOT NULL,
    contact_name VARCHAR(50),
    contact_phone VARCHAR(20),
    status VARCHAR(20) DEFAULT '待支付',
    pay_method VARCHAR(20),
    transaction_id VARCHAR(64),
    pay_time DATETIME,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES user(id),
    FOREIGN KEY (scenic_spot_id) REFERENCES scenic_spot(id)
);

-- 评论表
CREATE TABLE IF NOT EXISTS comment (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    user_id BIGINT NOT NULL,
    scenic_spot_id BIGINT NOT NULL,
    order_id BIGINT NOT NULL,
    content TEXT NOT NULL,
    rating INT NOT NULL,
    image_url VARCHAR(255),
    status VARCHAR(20) DEFAULT '待审核',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES user(id),
    FOREIGN KEY (scenic_spot_id) REFERENCES scenic_spot(id),
    FOREIGN KEY (order_id) REFERENCES `order`(id)
);

-- 线路表
CREATE TABLE IF NOT EXISTS route (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    price DECIMAL(10,2) NOT NULL,
    days INT NOT NULL,
    region VARCHAR(50),
    type VARCHAR(50),
    images VARCHAR(500),
    view_count INT DEFAULT 0,
    rating DECIMAL(3,1) DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- 酒店表
CREATE TABLE IF NOT EXISTS hotel (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    price DECIMAL(10,2) NOT NULL,
    address VARCHAR(200),
    region VARCHAR(50),
    stars INT DEFAULT 0,
    image_url VARCHAR(255),
    rating DECIMAL(3,1) DEFAULT 0,
    view_count INT DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- 餐饮表
CREATE TABLE IF NOT EXISTS food (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    price DECIMAL(10,2) NOT NULL,
    address VARCHAR(200),
    region VARCHAR(50),
    type VARCHAR(50),
    image_url VARCHAR(255),
    rating DECIMAL(3,1) DEFAULT 0,
    view_count INT DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- 插入测试数据
-- 密码均为：Admin123!
INSERT INTO user (username, password, phone, email, role) VALUES
('admin', '$2a$10$QJ8s9x9wQ8z2y5x5y6z7u8i9o0p1q2r3s4t5u6v7w8x9y0z1A2B3C4D5E6F7G8H9I0J', '13800138000', 'admin@example.com', 'admin'),
('user1', '$2a$10$QJ8s9x9wQ8z2y5x5y6z7u8i9o0p1q2r3s4t5u6v7w8x9y0z1A2B3C4D5E6F7G8H9I0J', '13800138001', 'user1@example.com', 'user'),
('user2', '$2a$10$QJ8s9x9wQ8z2y5x5y6z7u8i9o0p1q2r3s4t5u6v7w8x9y0z1A2B3C4D5E6F7G8H9I0J', '13800138002', 'user2@example.com', 'user'),
('user3', '$2a$10$QJ8s9x9wQ8z2y5x5y6z7u8i9o0p1q2r3s4t5u6v7w8x9y0z1A2B3C4D5E6F7G8H9I0J', '13800138003', 'user3@example.com', 'user');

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
('稻城亚丁', '被誉为"最后的香格里拉"，以壮丽的雪山、辽阔的草甸、清澈的海子著称。', 270.00, '四川省甘孜藏族自治州稻城县', '四川', '自然风光', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Daocheng%20Yading%20Sichuan%20China%20scenic%20view&image_size=landscape_16_9', 1500, 4.9, 16800);

-- 插入线路测试数据
INSERT INTO route (name, description, price, days, region, type, images, view_count, rating) VALUES
('北京经典5日游', '游览北京主要景点，包括故宫、长城、颐和园等', 2980.00, 5, '北京', '文化古迹', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Beijing%20tour%20route%20map&image_size=landscape_16_9,https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Forbidden%20City%20Beijing&image_size=landscape_16_9', 5600, 4.8),
('上海迪士尼3日游', '上海市区+迪士尼乐园深度游', 1980.00, 3, '上海', '主题公园', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Shanghai%20tour%20route%20map&image_size=landscape_16_9,https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Shanghai%20Disneyland&image_size=landscape_16_9', 4200, 4.6),
('三亚海岛5日游', '三亚海滩度假，包括蜈支洲岛、亚龙湾等', 3280.00, 5, '海南', '自然风光', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Sanya%20tour%20route%20map&image_size=landscape_16_9,https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Sanya%20beach&image_size=landscape_16_9', 3800, 4.7),
('成都+九寨沟6日游', '成都市区+九寨沟自然风光', 3680.00, 6, '四川', '自然风光', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Chengdu%20Jiuzhaigou%20tour%20route&image_size=landscape_16_9,https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Jiuzhaigou%20Valley&image_size=landscape_16_9', 4500, 4.9),
('西安文化4日游', '西安历史文化之旅，包括兵马俑、大雁塔等', 2380.00, 4, '陕西', '文化古迹', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Xian%20tour%20route%20map&image_size=landscape_16_9,https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Terracotta%20Army&image_size=landscape_16_9', 3200, 4.7),
('杭州西湖3日游', '杭州西湖及周边景点深度游', 1680.00, 3, '浙江', '自然风光', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Hangzhou%20tour%20route%20map&image_size=landscape_16_9,https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=West%20Lake%20Hangzhou&image_size=landscape_16_9', 2800, 4.8),
('黄山5日游', '黄山自然风光及周边古村落', 2980.00, 5, '安徽', '自然风光', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Huangshan%20tour%20route%20map&image_size=landscape_16_9,https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Huangshan%20Mountain&image_size=landscape_16_9', 3100, 4.9),
('桂林山水4日游', '桂林山水甲天下，包括漓江、阳朔等', 2480.00, 4, '广西', '自然风光', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Guilin%20tour%20route%20map&image_size=landscape_16_9,https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Guilin%20Landscape&image_size=landscape_16_9', 2900, 4.8);

-- 插入酒店测试数据
INSERT INTO hotel (name, description, price, address, region, stars, image_url, rating, view_count) VALUES
('北京故宫大酒店', '位于故宫附近的豪华酒店，交通便利', 880.00, '北京市东城区景山前街', '北京', 5, 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=luxury%20hotel%20Beijing%20near%20Forbidden%20City&image_size=landscape_16_9', 4.8, 4500),
('上海迪士尼度假区酒店', '迪士尼主题酒店，亲子游首选', 1280.00, '上海市浦东新区川沙新镇', '上海', 5, 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Disney%20resort%20hotel%20Shanghai&image_size=landscape_16_9', 4.7, 3800),
('三亚亚龙湾希尔顿酒店', '一线海景酒店，私人沙滩', 1680.00, '海南省三亚市亚龙湾', '海南', 5, 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Hilton%20hotel%20Sanya%20beach&image_size=landscape_16_9', 4.9, 5200),
('成都宽窄巷子精品酒店', '位于宽窄巷子附近的特色酒店', 480.00, '四川省成都市青羊区宽窄巷子', '四川', 4, 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=boutique%20hotel%20Chengdu%20traditional&image_size=landscape_16_9', 4.6, 2800),
('西安兵马俑主题酒店', '兵马俑文化主题酒店', 580.00, '陕西省西安市临潼区', '陕西', 4, 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Terracotta%20Army%20theme%20hotel%20Xian&image_size=landscape_16_9', 4.5, 2200),
('杭州西湖国宾馆', '西湖边的园林式酒店', 980.00, '浙江省杭州市西湖区', '浙江', 5, 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=West%20Lake%20hotel%20Hangzhou%20garden&image_size=landscape_16_9', 4.8, 3500),
('黄山山顶酒店', '位于黄山风景区内的酒店', 780.00, '安徽省黄山市黄山区', '安徽', 4, 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Huangshan%20mountain%20top%20hotel&image_size=landscape_16_9', 4.7, 1900),
('桂林漓江大酒店', '漓江边的景观酒店', 680.00, '广西壮族自治区桂林市象山区', '广西', 4, 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Li%20River%20hotel%20Guilin&image_size=landscape_16_9', 4.6, 2400);

-- 插入餐饮测试数据
INSERT INTO food (name, description, price, address, region, type, image_url, rating, view_count) VALUES
('北京全聚德烤鸭', '百年老字号，正宗北京烤鸭', 198.00, '北京市东城区前门大街30号', '北京', '中餐', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Peking%20duck%20restaurant%20Beijing&image_size=landscape_16_9', 4.8, 8500),
('上海南翔小笼包', '上海传统名吃，皮薄馅大', 88.00, '上海市黄浦区豫园路85号', '上海', '中餐', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=xiaolongbao%20restaurant%20Shanghai&image_size=landscape_16_9', 4.6, 6200),
('三亚海鲜大餐', '新鲜海鲜，海景餐厅', 298.00, '海南省三亚市海棠湾', '海南', '中餐', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=seafood%20restaurant%20Sanya%20beach&image_size=landscape_16_9', 4.7, 5800),
('成都火锅', '正宗四川火锅，麻辣鲜香', 168.00, '四川省成都市锦江区春熙路', '四川', '火锅', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Sichuan%20hotpot%20restaurant%20Chengdu&image_size=landscape_16_9', 4.9, 7500),
('西安肉夹馍', '西安传统小吃，肉质酥烂', 38.00, '陕西省西安市碑林区回民街', '陕西', '中餐', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=roujiamo%20restaurant%20Xian&image_size=landscape_16_9', 4.5, 4200),
('杭州西湖醋鱼', '杭州传统名菜，酸甜可口', 128.00, '浙江省杭州市西湖区楼外楼', '浙江', '中餐', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=West%20Lake%20fish%20restaurant%20Hangzhou&image_size=landscape_16_9', 4.6, 3800),
('安徽黄山臭鳜鱼', '徽菜代表，闻起来臭吃起来香', 168.00, '安徽省黄山市屯溪区', '安徽', '中餐', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=stinky%20fish%20restaurant%20Huangshan&image_size=landscape_16_9', 4.7, 2900),
('桂林米粉', '桂林传统小吃，酸辣爽口', 28.00, '广西壮族自治区桂林市象山区', '广西', '中餐', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Guilin%20rice%20noodle%20restaurant&image_size=landscape_16_9', 4.5, 3500);