-- 选择数据库
USE travel_db;

-- 创建收藏表
CREATE TABLE IF NOT EXISTS collection (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    user_id BIGINT NOT NULL,
    scenic_spot_id BIGINT,
    hotel_id BIGINT,
    route_id BIGINT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES user(id),
    FOREIGN KEY (scenic_spot_id) REFERENCES scenic_spot(id),
    FOREIGN KEY (hotel_id) REFERENCES hotel(id),
    FOREIGN KEY (route_id) REFERENCES route(id)
);

-- 插入收藏测试数据
INSERT INTO collection (user_id, scenic_spot_id) VALUES
(2, 1), (2, 2), (2, 3),
(3, 4), (3, 5), (3, 6),
(4, 7), (4, 8), (4, 9);

-- 为线路表添加更多测试数据
INSERT INTO route (name, days, price, description, details, scenic_ids, images, cost_description, rating, view_count) VALUES
('云南昆明-大理-丽江6日游', 6, 4280.00, '探索云南多彩民族文化，欣赏大理洱海和丽江古城风光。', '第一天：昆明（滇池、石林）\n第二天：大理（洱海、崇圣寺三塔）\n第三天：大理（大理古城、蝴蝶泉）\n第四天：丽江（丽江古城、黑龙潭）\n第五天：丽江（玉龙雪山、蓝月谷）\n第六天：丽江（束河古镇）', '22,23', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Yunnan%20tour%20route%20China&image_size=landscape_16_9,https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Lijiang%20Ancient%20Town%20tour&image_size=landscape_16_9', '包含景点门票、住宿、餐饮、导游服务，不含往返交通', 4.8, 3200),
('广西桂林-阳朔4日游', 4, 2880.00, '欣赏桂林山水甲天下的绝美风光，体验阳朔田园风情。', '第一天：桂林（象鼻山、靖江王城）\n第二天：桂林（漓江游船）\n第三天：阳朔（遇龙河漂流、西街）\n第四天：阳朔（十里画廊、银子岩）', '24', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Guilin%20tour%20route%20Guangxi&image_size=landscape_16_9,https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Li%20River%20Guilin%20tour&image_size=landscape_16_9', '包含景点门票、住宿、餐饮、导游服务，不含往返交通', 4.7, 2800),
('江西庐山-景德镇3日游', 3, 1980.00, '感受庐山的雄奇险峻，体验景德镇陶瓷文化。', '第一天：庐山（牯岭街、如琴湖）\n第二天：庐山（三叠泉、五老峰）\n第三天：景德镇（古窑民俗博览区、御窑厂）', '25', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Lushan%20tour%20route%20Jiangxi&image_size=landscape_16_9,https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Jingdezhen%20ceramic%20tour&image_size=landscape_16_9', '包含景点门票、住宿、餐饮、导游服务，不含往返交通', 4.6, 2100),
('河北承德避暑山庄3日游', 3, 1880.00, '游览中国现存最大的皇家园林，感受皇家避暑胜地的魅力。', '第一天：承德（避暑山庄、外八庙）\n第二天：承德（普宁寺、普陀宗乘之庙）\n第三天：承德（磬锤峰、双塔山）', '26', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Chengde%20tour%20route%20Hebei&image_size=landscape_16_9,https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Summer%20Resort%20Chengde%20tour&image_size=landscape_16_9', '包含景点门票、住宿、餐饮、导游服务，不含往返交通', 4.5, 1800),
('甘肃敦煌莫高窟2日游', 2, 2380.00, '领略敦煌莫高窟的艺术瑰宝，感受丝绸之路的历史文化。', '第一天：敦煌（莫高窟、鸣沙山月牙泉）\n第二天：敦煌（玉门关、雅丹魔鬼城）', '27', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Dunhuang%20tour%20route%20Gansu&image_size=landscape_16_9,https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Mogao%20Caves%20Dunhuang%20tour&image_size=landscape_16_9', '包含景点门票、住宿、餐饮、导游服务，不含往返交通', 4.9, 2500),
('吉林长白山3日游', 3, 2680.00, '欣赏长白山天池的绝美风光，体验东北冰雪文化。', '第一天：长白山（北坡、天池）\n第二天：长白山（西坡、大峡谷）\n第三天：长白山（温泉、地下森林）', '28', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Changbai%20Mountain%20tour%20route%20Jilin&image_size=landscape_16_9,https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Changbai%20Mountain%20Heaven%20Lake&image_size=landscape_16_9', '包含景点门票、住宿、餐饮、导游服务，不含往返交通', 4.8, 2300),
('湖南张家界-凤凰古城5日游', 5, 3680.00, '游览张家界奇峰三千，感受凤凰古城的湘西风情。', '第一天：张家界（国家森林公园、金鞭溪）\n第二天：张家界（袁家界、天子山）\n第三天：张家界（天门山、玻璃栈道）\n第四天：凤凰古城（沱江、吊脚楼）\n第五天：凤凰古城（沈从文故居、虹桥）', '12', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Zhangjiajie%20tour%20route%20Hunan&image_size=landscape_16_9,https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Fenghuang%20Ancient%20Town%20tour&image_size=landscape_16_9', '包含景点门票、住宿、餐饮、导游服务，不含往返交通', 4.9, 3500),
('福建厦门-鼓浪屿3日游', 3, 2180.00, '感受厦门的海滨风光，游览鼓浪屿的欧式建筑。', '第一天：厦门（鼓浪屿、日光岩）\n第二天：厦门（厦门大学、南普陀寺）\n第三天：厦门（环岛路、曾厝垵）', '11', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt/Xiamen%20tour%20route%20Fujian&image_size=landscape_16_9,https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Gulangyu%20Island%20Xiamen%20tour&image_size=landscape_16_9', '包含景点门票、住宿、餐饮、导游服务，不含往返交通', 4.6, 2700),
('湖北武汉-三峡4日游', 4, 3280.00, '游览武汉黄鹤楼，体验长江三峡的壮丽风光。', '第一天：武汉（黄鹤楼、东湖）\n第二天：宜昌（三峡大坝、西陵峡）\n第三天：三峡（巫峡、神女峰）\n第四天：重庆（白帝城、瞿塘峡）', '20', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Wuhan%20tour%20route%20Hubei&image_size=landscape_16_9,https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Three%20Gorges%20tour%20Yangtze%20River&image_size=landscape_16_9', '包含景点门票、住宿、餐饮、导游服务，不含往返交通', 4.7, 3100),
('广东广州-深圳3日游', 3, 2380.00, '感受广州的岭南文化，体验深圳的现代都市魅力。', '第一天：广州（广州塔、陈家祠）\n第二天：广州（长隆欢乐世界）\n第三天：深圳（世界之窗、红树林）', '19,21', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Guangzhou%20tour%20route%20Guangdong&image_size=landscape_16_9,https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Shenzhen%20tour%20route%20Guangdong&image_size=landscape_16_9', '包含景点门票、住宿、餐饮、导游服务，不含往返交通', 4.6, 2900),
('四川稻城亚丁5日游', 5, 4980.00, '探索最后的香格里拉，欣赏稻城亚丁的绝美风光。', '第一天：成都（准备出发）\n第二天：康定（折多山、新都桥）\n第三天：稻城（海子山、红草地）\n第四天：亚丁（牛奶海、五色海）\n第五天：亚丁（珍珠海、冲古寺）', '23', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Daocheng%20Yading%20tour%20route%20Sichuan&image_size=landscape_16_9,https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Yading%20lakes%20Sichuan%20tour&image_size=landscape_16_9', '包含景点门票、住宿、餐饮、导游服务，不含往返交通', 4.9, 3800),
('北京-天津3日游', 3, 1880.00, '游览北京的历史文化，感受天津的欧式建筑。', '第一天：北京（故宫、天安门）\n第二天：北京（长城、颐和园）\n第三天：天津（五大道、意式风情街）', '1,2,3', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Beijing%20Tianjin%20tour%20route&image_size=landscape_16_9,https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Tianjin%20European%20architecture&image_size=landscape_16_9', '包含景点门票、住宿、餐饮、导游服务，不含往返交通', 4.7, 2400),
('上海-苏州2日游', 2, 1680.00, '感受上海的现代都市魅力，体验苏州的古典园林风情。', '第一天：上海（外滩、东方明珠）\n第二天：苏州（拙政园、虎丘）', '6,20', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Shanghai%20Suzhou%20tour%20route&image_size=landscape_16_9,https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Suzhou%20Garden%20tour&image_size=landscape_16_9', '包含景点门票、住宿、餐饮、导游服务，不含往返交通', 4.6, 2200),
('海南海口-三亚4日游', 4, 3680.00, '感受海口的椰风海韵，享受三亚的阳光沙滩。', '第一天：海口（骑楼老街、万绿园）\n第二天：三亚（亚龙湾、蜈支洲岛）\n第三天：三亚（南山文化旅游区、天涯海角）\n第四天：三亚（鹿回头、大东海）', '8,18', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Haikou%20Sanya%20tour%20route%20Hainan&image_size=landscape_16_9,https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Sanya%20beach%20tour&image_size=landscape_16_9', '包含景点门票、住宿、餐饮、导游服务，不含往返交通', 4.7, 3000),
('陕西西安-延安3日游', 3, 2480.00, '感受西安的古都文化，体验延安的革命历史。', '第一天：西安（兵马俑、华清宫）\n第二天：西安（大雁塔、明城墙）\n第三天：延安（枣园、杨家岭）', '7,15', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Xian%20Yan%27an%20tour%20route%20Shaanxi&image_size=landscape_16_9,https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Yan%27an%20revolutionary%20sites&image_size=landscape_16_9', '包含景点门票、住宿、餐饮、导游服务，不含往返交通', 4.6, 2600);

-- 为酒店/餐饮表添加更多测试数据
INSERT INTO hotel (name, type, address, region, description, images, facilities, min_price, max_price, rating, review_count) VALUES
('广州白天鹅宾馆', '酒店', '广东省广州市荔湾区沙面南街1号', '广东', '位于沙面岛上，环境优美，是广州的标志性酒店。', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=White%20Swan%20Hotel%20Guangzhou&image_size=landscape_16_9,https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=luxury%20hotel%20room%20Guangzhou&image_size=landscape_16_9', '免费WiFi、健身房、游泳池、餐厅、SPA、商务中心、停车场', 788.00, 2688.00, 4.7, 1650),
('深圳福田香格里拉大酒店', '酒店', '广东省深圳市福田区益田路4088号', '广东', '位于福田中心区，交通便利，设施豪华。', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Shangri%20La%20Hotel%20Shenzhen&image_size=landscape_16_9,https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=luxury%20hotel%20room%20Shenzhen&image_size=landscape_16_9', '免费WiFi、健身房、游泳池、餐厅、SPA、商务中心、停车场', 988.00, 2988.00, 4.8, 1450),
('武汉光谷希尔顿酒店', '酒店', '湖北省武汉市洪山区花山生态新城春和路9号', '湖北', '位于光谷科技园区，环境优美，设施齐全。', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Hilton%20Hotel%20Wuhan&image_size=landscape_16_9,https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=modern%20hotel%20Wuhan&image_size=landscape_16_9', '免费WiFi、健身房、游泳池、餐厅、SPA、商务中心、停车场', 688.00, 1988.00, 4.6, 1250),
('西安曲江希尔顿酒店', '酒店', '陕西省西安市雁塔区曲江池东路300号', '陕西', '位于曲江新区，靠近大雁塔，环境优美。', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Hilton%20Hotel%20Xian&image_size=landscape_16_9,https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=luxury%20hotel%20Xian&image_size=landscape_16_9', '免费WiFi、健身房、游泳池、餐厅、SPA、商务中心、停车场', 788.00, 2288.00, 4.7, 1350),
('成都环球中心天堂洲际大饭店', '酒店', '四川省成都市武侯区天府大道北段1700号', '四川', '位于环球中心内，拥有室内海洋乐园，设施齐全。', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=InterContinental%20Hotel%20Chengdu&image_size=landscape_16_9,https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=hotel%20indoor%20water%20park&image_size=landscape_16_9', '免费WiFi、健身房、游泳池、室内海洋乐园、餐厅、SPA、商务中心、停车场', 888.00, 2688.00, 4.8, 1750),
('杭州西溪悦榕庄', '酒店', '浙江省杭州市西湖区西溪天堂国际旅游综合体1号', '浙江', '位于西溪湿地公园内，环境优美，是杭州顶级度假酒店。', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt/Banyan%20Tree%20Hangzhou&image_size=landscape_16_9,https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=resort%20hotel%20Hangzhou&image_size=landscape_16_9', '免费WiFi、健身房、游泳池、餐厅、SPA、商务中心、停车场', 1288.00, 3288.00, 4.9, 980),
('北京全聚德烤鸭店', '餐饮', '北京市东城区前门大街30号', '北京', '百年老字号，以烤鸭闻名，是北京的标志性餐厅。', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Quanjude%20Roast%20Duck%20Beijing&image_size=landscape_16_9,https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Peking%20duck%20Chinese%20food&image_size=landscape_16_9', '免费WiFi、空调、停车位、包间', 128.00, 588.00, 4.7, 3250),
('上海豫园南翔小笼包', '餐饮', '上海市黄浦区豫园路85号', '上海', '百年老字号，以小笼包闻名，是上海的标志性餐厅。', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt/Nanxiang%20Xiaolongbao%20Shanghai&image_size=landscape_16_9,https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=xiaolongbao%20Chinese%20food&image_size=landscape_16_9', '免费WiFi、空调、停车位、包间', 68.00, 288.00, 4.6, 2890),
('杭州楼外楼', '餐饮', '浙江省杭州市西湖区孤山路30号', '浙江', '百年老字号，位于西湖边，以西湖醋鱼闻名。', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt/Lou%20Wai%20Lou%20Hangzhou&image_size=landscape_16_9,https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=West%20Lake%20vinegar%20fish&image_size=landscape_16_9', '免费WiFi、空调、停车位、包间', 88.00, 388.00, 4.7, 2560),
('成都龙抄手', '餐饮', '四川省成都市锦江区春熙路58号', '四川', '百年老字号，以抄手闻名，是成都的标志性餐厅。', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Long%20Chaoshou%20Chengdu&image_size=landscape_16_9,https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=chaoshou%20Chinese%20food&image_size=landscape_16_9', '免费WiFi、空调、停车位、包间', 48.00, 188.00, 4.5, 1980),
('西安肉夹馍', '餐饮', '陕西省西安市碑林区回民街', '陕西', '西安特色美食，以肉夹馍闻名。', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Rougamo%20Xi%20an&image_size=landscape_16_9,https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Chinese%20burger%20rougamo&image_size=landscape_16_9', '免费WiFi、空调、停车位', 28.00, 88.00, 4.4, 1750),
('三亚海鲜排档', '餐饮', '海南省三亚市海棠湾海棠北路', '海南', '三亚特色美食，以新鲜海鲜闻名。', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Seafood%20restaurant%20Sanya&image_size=landscape_16_9,https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=fresh%20seafood%20Chinese&image_size=landscape_16_9', '免费WiFi、空调、停车位、包间', 98.00, 488.00, 4.6, 2150);

-- 为更多景点添加评论
INSERT INTO comment (user_id, scenic_spot_id, content, rating, status) VALUES
(2, 3, '颐和园真的很美丽，特别是昆明湖，湖水清澈，周围的建筑也很壮观。建议春天去，百花盛开，非常漂亮。', 5, 'approved'),
(3, 3, '颐和园很大，建议租个电瓶车，否则会走得很累。不过风景确实很好，值得一去。', 4, 'approved'),
(4, 4, '黄山真的太美了，云海、奇松、怪石，大自然的杰作。建议多住几天，感受不同天气下的美景。', 5, 'approved'),
(2, 4, '黄山的风景确实很棒，但是爬山真的很累，建议提前做好准备，穿舒适的鞋子，带足够的水。', 4, 'approved'),
(3, 5, '西湖的风景真的名不虚传，特别是断桥和三潭印月，非常漂亮。建议租个自行车环湖游览。', 5, 'approved'),
(4, 5, '西湖人很多，建议早上或傍晚去，人少一些，风景也更漂亮。', 4, 'approved'),
(2, 6, '上海迪士尼乐园非常好玩，项目很刺激，演出也很精彩。建议工作日去，人会少一些。', 5, 'approved'),
(3, 6, '迪士尼乐园人很多，建议提前下载APP，查看排队时间，合理安排行程。', 4, 'approved'),
(4, 7, '秦始皇兵马俑真的很震撼，感受到了古代中国的强大。建议请个导游讲解，了解更多历史背景。', 5, 'approved'),
(2, 7, '兵马俑很值得一去，但是人很多，建议早上开门就去，否则会很拥挤。', 4, 'approved'),
(3, 8, '三亚亚龙湾的沙滩真的很美丽，海水清澈，沙子细腻。建议住附近的酒店，方便随时去海滩。', 5, 'approved'),
(4, 8, '亚龙湾的风景很棒，但是价格也比较高，建议提前预订酒店。', 4, 'approved'),
(2, 9, '成都大熊猫繁育研究基地非常可爱，看到了很多大熊猫，有的在吃竹子，有的在睡觉，非常萌。', 5, 'approved'),
(3, 9, '大熊猫基地人很多，建议早上开门就去，这个时候大熊猫最活跃。', 4, 'approved'),
(4, 10, '苏州园林真的很精致，体现了中国传统园林的精髓。建议请个导游讲解，了解更多园林文化。', 5, 'approved'),
(2, 10, '苏州园林很小巧精致，但是门票有点贵，建议买联票，可以参观多个园林。', 4, 'approved');

-- 为酒店添加评论
INSERT INTO comment (user_id, hotel_id, content, rating, status) VALUES
(2, 1, '北京王府井希尔顿酒店位置很好，就在王府井商圈，交通便利，房间也很舒适。', 5, 'approved'),
(3, 1, '希尔顿酒店的服务很好，早餐也很丰富，就是价格有点贵。', 4, 'approved'),
(4, 2, '上海外滩华尔道夫酒店的位置绝佳，俯瞰黄浦江，房间豪华，服务一流。', 5, 'approved'),
(2, 2, '华尔道夫酒店的历史感很强，房间装饰典雅，但是价格确实很高。', 4, 'approved'),
(3, 3, '杭州西湖国宾馆的环境真的很棒，就在西湖边，风景优美，服务也很好。', 5, 'approved'),
(4, 3, '西湖国宾馆是园林式酒店，环境优美，但是价格也比较高。', 4, 'approved'),
(2, 4, '成都宽窄巷子火锅味道很正宗，服务也很好，就是人很多，需要排队。', 5, 'approved'),
(3, 4, '宽窄巷子火锅的味道不错，但是价格有点贵，建议点套餐会更划算。', 4, 'approved'),
(4, 5, '广州陶陶居的点心真的很美味，品种丰富，环境也很好。', 5, 'approved'),
(2, 5, '陶陶居的点心确实不错，但是人很多，需要排队。', 4, 'approved');

-- 为线路添加评论
INSERT INTO comment (user_id, route_id, content, rating, status) VALUES
(2, 1, '北京经典5日游的行程安排很合理，导游服务也很好，玩得很开心。', 5, 'approved'),
(3, 1, '北京5日游的行程有点紧张，但是景点都很值得一去。', 4, 'approved'),
(4, 2, '华东五市6日游的行程安排很好，覆盖了主要景点，导游讲解也很详细。', 5, 'approved'),
(2, 2, '华东五市的行程有点赶，但是每个城市都很有特色，值得一去。', 4, 'approved'),
(3, 3, '四川成都-九寨沟4日游的风景真的很美，九寨沟的水清澈见底，非常震撼。', 5, 'approved'),
(4, 3, '成都-九寨沟的行程安排合理，导游服务也很好，就是路程有点远。', 4, 'approved');
