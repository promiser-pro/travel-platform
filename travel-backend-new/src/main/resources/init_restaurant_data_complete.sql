USE travel_db;

-- ============================================
-- 餐馆实体数据初始化脚本
-- 版本: v1.0
-- 日期: 2026-04-16
-- 说明: 创建5个不同特色的餐馆示例数据，包含完整的产品信息和详情
-- ============================================

-- 清理现有测试数据（保留现有数据，仅清理本次要插入的）
DELETE FROM restaurant_details WHERE product_id IN (
    SELECT id FROM products WHERE slug IN (
        'huangshan-xianguo', 'hangzhou-xihulou', 'chengdu-mapo',
        'beijing-quanjude-qianmen', 'shanghai-dintaifung-yuyuan'
    )
);
DELETE FROM products WHERE slug IN (
    'huangshan-xianguo', 'hangzhou-xihulou', 'chengdu-mapo',
    'beijing-quanjude-qianmen', 'shanghai-dintaifung-yuyuan'
);

-- ============================================
-- 餐馆1: 黄山仙菇农家菜馆（徽菜特色）
-- ============================================
INSERT INTO products (
    type, name, slug, cover_image, city, country, region,
    rating, review_count, price_start, tags, status, stock, sold_count
) VALUES (
    'restaurant',
    '黄山仙菇农家菜馆',
    'huangshan-xianguo',
    'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Traditional%20Anhui%20cuisine%20restaurant%20rustic%20farmhouse%20style%20with%20bamboo%20decor%20mountain%20view&image_size=landscape_4_3',
    '黄山市',
    '中国',
    'domestic',
    4.7,
    1256,
    88.00,
    '["徽菜", "农家菜", "山珍", "野生菌"]',
    1,
    999,
    567
);

SET @restaurant1_id = LAST_INSERT_ID();

INSERT INTO restaurant_details (
    product_id, description, address, contact_phone, latitude, longitude,
    cuisine_type, average_price, opening_hours, specialty_dishes, images,
    features, environment, capacity, has_private_room, has_parking, accepts_reservation
) VALUES (
    @restaurant1_id,
    '黄山仙菇农家菜馆坐落于黄山脚下，是一家传承徽菜精髓的特色餐厅。餐厅以黄山野生菌菇、山珍野味为特色，采用传统徽菜烹饪技法，为游客呈现地道的徽州风味。招牌菜包括黄山野生菌煲、徽州臭鳜鱼、毛豆腐等，食材新鲜，口味正宗。餐厅环境古朴典雅，可远眺黄山美景，是用餐观景的绝佳选择。',
    '安徽省黄山市黄山区汤口镇寨西村88号',
    '0559-5566789',
    30.1256,
    118.1689,
    '徽菜',
    88.00,
    '午餐: 11:00-14:00; 晚餐: 17:00-21:00',
    '["黄山野生菌煲", "徽州臭鳜鱼", "毛豆腐", "石耳炖鸡", "笋干烧肉"]',
    '["https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Anhui%20cuisine%20wild%20mushroom%20hot%20pot%20traditional%20clay%20pot&image_size=landscape_4_3", "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Traditional%20Huizhou%20style%20fermented%20mandarin%20fish%20dish&image_size=landscape_4_3"]',
    '["山景餐厅", "农家风味", "野生食材", "家庭聚餐"]',
    '农家田园风格',
    80,
    1,
    1,
    1
);

-- ============================================
-- 餐馆2: 杭州西湖楼外楼（杭帮菜老字号）
-- ============================================
INSERT INTO products (
    type, name, slug, cover_image, city, country, region,
    rating, review_count, price_start, tags, status, stock, sold_count
) VALUES (
    'restaurant',
    '杭州西湖楼外楼',
    'hangzhou-xihulou',
    'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Historic%20Chinese%20restaurant%20by%20West%20Lake%20traditional%20architecture%20elegant%20dining%20room%20with%20lake%20view&image_size=landscape_4_3',
    '杭州市',
    '中国',
    'domestic',
    4.9,
    8567,
    198.00,
    '["杭帮菜", "老字号", "西湖醋鱼", "百年名店"]',
    1,
    999,
    3456
);

SET @restaurant2_id = LAST_INSERT_ID();

INSERT INTO restaurant_details (
    product_id, description, address, contact_phone, latitude, longitude,
    cuisine_type, average_price, opening_hours, specialty_dishes, images,
    features, environment, capacity, has_private_room, has_parking, accepts_reservation
) VALUES (
    @restaurant2_id,
    '楼外楼创建于清道光二十八年（1848年），是杭州历史最悠久的杭帮菜老字号餐厅。餐厅坐落于风景秀丽的孤山南麓，面临西湖，背靠孤山，环境优雅，被誉为"西湖第一名菜馆"。招牌菜西湖醋鱼、龙井虾仁、东坡肉等享誉海内外，曾接待过无数中外名人政要。餐厅建筑古朴典雅，临湖而建，用餐时可欣赏西湖美景。',
    '浙江省杭州市西湖区孤山路30号',
    '0571-87969682',
    30.2431,
    120.1412,
    '杭帮菜',
    198.00,
    '午餐: 11:00-14:00; 晚餐: 17:00-21:00; 节假日延长营业',
    '["西湖醋鱼", "龙井虾仁", "东坡肉", "叫化童鸡", "宋嫂鱼羹"]',
    '["https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=West%20Lake%20vinegar%20fish%20traditional%20Hangzhou%20dish%20elegant%20presentation&image_size=landscape_4_3", "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Longjing%20shrimp%20with%20tea%20leaves%20delicate%20Chinese%20dish&image_size=landscape_4_3"]',
    '["百年老店", "湖景餐厅", "名人到访", "商务宴请"]',
    '古典中式风格',
    200,
    1,
    1,
    1
);

-- ============================================
-- 餐馆3: 成都陈麻婆豆腐旗舰店（川菜经典）
-- ============================================
INSERT INTO products (
    type, name, slug, cover_image, city, country, region,
    rating, review_count, price_start, tags, status, stock, sold_count
) VALUES (
    'restaurant',
    '成都陈麻婆豆腐旗舰店',
    'chengdu-mapo',
    'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Spicy%20Mapo%20Tofu%20Sichuan%20cuisine%20authentic%20restaurant%20red%20chili%20oil%20traditional%20clay%20pot&image_size=landscape_4_3',
    '成都市',
    '中国',
    'domestic',
    4.8,
    6789,
    58.00,
    '["川菜", "麻婆豆腐", "老字号", "中华名小吃"]',
    1,
    999,
    2890
);

SET @restaurant3_id = LAST_INSERT_ID();

INSERT INTO restaurant_details (
    product_id, description, address, contact_phone, latitude, longitude,
    cuisine_type, average_price, opening_hours, specialty_dishes, images,
    features, environment, capacity, has_private_room, has_parking, accepts_reservation
) VALUES (
    @restaurant3_id,
    '陈麻婆豆腐始创于清朝同治初年（1862年），是成都最具代表性的川菜老字号之一。麻婆豆腐以其"麻、辣、烫、香、酥、嫩、鲜、活"八字特色闻名于世，被誉为"中华名小吃"。旗舰店位于成都市中心，环境整洁明亮，服务热情周到。除了招牌麻婆豆腐，还有回锅肉、宫保鸡丁、水煮牛肉等经典川菜，是品尝正宗川菜的必去之地。',
    '四川省成都市青羊区西玉龙街197号',
    '028-86666888',
    30.6678,
    104.0654,
    '川菜',
    58.00,
    '午餐: 11:00-14:30; 晚餐: 17:00-21:30',
    '["麻婆豆腐", "回锅肉", "宫保鸡丁", "水煮牛肉", "夫妻肺片"]',
    '["https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Authentic%20Mapo%20Tofu%20spicy%20red%20oil%20Sichuan%20peppercorn%20in%20clay%20pot&image_size=landscape_4_3", "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Twice%20cooked%20pork%20Sichuan%20style%20with%20green%20peppers&image_size=landscape_4_3"]',
    '["百年老店", "地道川味", "性价比高", "人气火爆"]',
    '现代简约风格',
    150,
    1,
    0,
    1
);

-- ============================================
-- 餐馆4: 北京全聚德前门店（烤鸭老字号）
-- ============================================
INSERT INTO products (
    type, name, slug, cover_image, city, country, region,
    rating, review_count, price_start, tags, status, stock, sold_count
) VALUES (
    'restaurant',
    '北京全聚德前门店',
    'beijing-quanjude-qianmen',
    'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Peking%20roast%20duck%20golden%20crispy%20skin%20traditional%20Chinese%20restaurant%20historic%20dining%20hall&image_size=landscape_4_3',
    '北京市',
    '中国',
    'domestic',
    4.8,
    12345,
    258.00,
    '["烤鸭", "京菜", "老字号", "中华老字号"]',
    1,
    999,
    5678
);

SET @restaurant4_id = LAST_INSERT_ID();

INSERT INTO restaurant_details (
    product_id, description, address, contact_phone, latitude, longitude,
    cuisine_type, average_price, opening_hours, specialty_dishes, images,
    features, environment, capacity, has_private_room, has_parking, accepts_reservation
) VALUES (
    @restaurant4_id,
    '全聚德创建于清同治三年（1864年），是中国最著名的烤鸭品牌，被誉为"中华第一吃"。前门店是全聚德的起源店，拥有150多年的历史。全聚德烤鸭选用优质北京填鸭，采用挂炉烤制工艺，烤出的鸭子色泽红润、皮脆肉嫩、肥而不腻。片鸭师傅现场片鸭，刀工精湛，是北京必打卡的美食地标。',
    '北京市东城区前门大街30号',
    '010-65112418',
    39.8997,
    116.4012,
    '京菜',
    258.00,
    '午餐: 11:00-14:00; 晚餐: 17:00-21:00; 节假日延长营业',
    '["全聚德烤鸭", "鸭架汤", "芥末鸭掌", "火燎鸭心", "盐水鸭肝"]',
    '["https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Peking%20duck%20golden%20crispy%20skin%20chef%20carving%20at%20tableside&image_size=landscape_4_3", "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Traditional%20Beijing%20roast%20duck%20feast%20with%20pancakes%20scallions%20sauce&image_size=landscape_4_3"]',
    '["百年老店", "非遗技艺", "名人到访", "旅游必去"]',
    '古典宫廷风格',
    300,
    1,
    1,
    1
);

-- ============================================
-- 餐馆5: 上海鼎泰丰豫园店（小笼包名店）
-- ============================================
INSERT INTO products (
    type, name, slug, cover_image, city, country, region,
    rating, review_count, price_start, tags, status, stock, sold_count
) VALUES (
    'restaurant',
    '上海鼎泰丰豫园店',
    'shanghai-dintaifung-yuyuan',
    'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Delicious%20xiao%20long%20bao%20soup%20dumplings%20in%20bamboo%20steamers%20modern%20Taiwanese%20restaurant&image_size=landscape_4_3',
    '上海市',
    '中国',
    'domestic',
    4.9,
    9876,
    128.00,
    '["小笼包", "台湾菜", "米其林", "精致点心"]',
    1,
    999,
    4567
);

SET @restaurant5_id = LAST_INSERT_ID();

INSERT INTO restaurant_details (
    product_id, description, address, contact_phone, latitude, longitude,
    cuisine_type, average_price, opening_hours, specialty_dishes, images,
    features, environment, capacity, has_private_room, has_parking, accepts_reservation
) VALUES (
    @restaurant5_id,
    '鼎泰丰是享誉国际的台湾小笼包品牌，曾连续多年获得米其林一星荣誉。豫园店位于上海著名景点豫园商圈，交通便利，环境优雅。鼎泰丰小笼包以"黄金18褶"闻名，皮薄馅大汁多，每一只都是师傅手工包制。招牌蟹粉小笼、鲜肉小笼、松露小笼等深受食客喜爱。餐厅服务专业，是用餐体验极佳的高端餐厅。',
    '上海市黄浦区豫园旧校场路99号',
    '021-63289878',
    31.2278,
    121.4892,
    '台湾菜',
    128.00,
    '周一至周五: 10:00-21:00; 周末及节假日: 09:00-22:00',
    '["蟹粉小笼包", "鲜肉小笼包", "松露小笼包", "虾仁烧卖", "芋泥包"]',
    '["https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Xiao%20long%20bao%20soup%20dumplings%20in%20bamboo%20steamer%20golden%20crab%20roe&image_size=landscape_4_3", "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Chef%20making%20delicate%20soup%20dumplings%20with%20precise%20folds&image_size=landscape_4_3"]',
    '["米其林推荐", "手工现做", "服务优质", "国际品牌"]',
    '现代简约风格',
    120,
    1,
    0,
    1
);

-- ============================================
-- 验证数据插入结果
-- ============================================
SELECT 
    p.id AS product_id,
    p.name AS restaurant_name,
    p.city,
    p.rating,
    p.price_start,
    rd.address,
    rd.contact_phone,
    rd.cuisine_type,
    rd.average_price,
    rd.opening_hours,
    rd.capacity,
    rd.has_private_room AS has_private,
    rd.has_parking,
    rd.accepts_reservation AS accepts_resv
FROM products p
JOIN restaurant_details rd ON p.id = rd.product_id
WHERE p.slug IN (
    'huangshan-xianguo', 'hangzhou-xihulou', 'chengdu-mapo',
    'beijing-quanjude-qianmen', 'shanghai-dintaifung-yuyuan'
)
ORDER BY p.rating DESC;

-- 统计信息
SELECT 
    '餐馆数据初始化完成' AS status,
    COUNT(*) AS total_restaurants
FROM products 
WHERE type = 'restaurant';

-- ============================================
-- 数据完整性验证
-- ============================================
-- 检查所有餐馆是否有对应的详情记录
SELECT 
    p.id,
    p.name,
    CASE WHEN rd.id IS NULL THEN '缺少详情数据' ELSE '数据完整' END AS data_status
FROM products p
LEFT JOIN restaurant_details rd ON p.id = rd.product_id
WHERE p.type = 'restaurant'
HAVING data_status = '缺少详情数据';

SELECT '餐馆实体数据初始化脚本执行完成！' AS completion_status;
