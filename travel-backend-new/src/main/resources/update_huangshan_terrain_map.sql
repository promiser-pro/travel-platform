USE travel_db;

-- 黄山风景区地形地图数据更新脚本
-- 执行此脚本确保黄山风景区拥有正确的经纬度数据，以支持高德地形地图显示

-- 1. 更新产品基本信息
UPDATE products 
SET 
    name = '黄山风景区',
    city = '黄山市',
    country = '中国',
    region = 'domestic',
    rating = 4.9,
    review_count = 2345,
    price_start = 230.00,
    tags = '["自然风光", "山岳", "世界遗产", "5A景区"]',
    status = 1,
    stock = 1000
WHERE slug = 'huangshan';

-- 2. 获取产品ID
SET @huangshan_id = (SELECT id FROM products WHERE slug = 'huangshan' LIMIT 1);

-- 3. 更新或插入景点详情（包含经纬度）
INSERT INTO attraction_details (
    product_id, 
    description, 
    best_season, 
    opening_hours, 
    address, 
    latitude, 
    longitude, 
    images, 
    duration,
    ticket_price,
    contact_phone,
    traffic_guide,
    notice,
    accessibility,
    pet_policy
) 
VALUES (
    @huangshan_id,
    '黄山位于安徽省南部，是中国十大名山之一，以奇松、怪石、云海、温泉、冬雪"五绝"著称于世。黄山原名黟山，因峰岩青黑，遥望苍黛而名。传说轩辕黄帝曾在此炼丹，故改名为黄山。黄山风景区面积160.6平方千米，有72峰，主峰莲花峰海拔1864米，与光明顶、天都峰并称三大黄山主峰。黄山是世界文化与自然双重遗产，世界地质公园，国家AAAAA级旅游景区。',
    '春季（3-5月）、秋季（9-11月）',
    '平日：6:30-16:30；旺季：6:00-17:00；淡季：7:00-16:00',
    '安徽省黄山市黄山区汤口镇',
    30.1333,
    118.1750,
    '["https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Huangshan%20Mountain%20peaks%20with%20pine%20trees%20and%20clouds&image_size=landscape_16_9", "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Huangshan%20Mountain%20sunrise%20view%20with%20sea%20of%20clouds&image_size=landscape_16_9", "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Huangshan%20Mountain%20Yuping%20Pavilion%20with%20Guest-Greeting%20Pine&image_size=landscape_16_9"]',
    '2-3天',
    '旺季（3月-11月）：190元/人；淡季（12月-2月）：150元/人',
    '0559-5580302',
    '1. 飞机：抵达黄山屯溪国际机场，距市区约5公里，可乘坐机场大巴或出租车前往市区。\n2. 高铁：抵达黄山北站，可乘坐旅游专线巴士直达黄山风景区（约50分钟）。\n3. 汽车：黄山汽车站有直达风景区的班车，约1小时车程。\n4. 自驾：导航至黄山风景区汤口镇，景区内禁止私家车进入，需换乘景区环保车。\n5. 景区内交通：云谷寺索道、玉屏索道、太平索道可直达山顶各主要景区。',
    '1. 开放时间：平日6:30-16:30，旺季6:00-17:00，淡季7:00-16:00。\n2. 门票：旺季（3月-11月）190元/人，淡季（12月-2月）150元/人；索道单程80-90元/人。\n3. 预约：建议提前在官方平台预约门票，旺季需提前3-7天。\n4. 住宿：山顶酒店需提前预订，价格较高但可看日出日落。\n5. 装备：建议穿登山鞋，带雨衣、手电筒、保暖衣物。\n6. 安全：雨天路滑注意安全，不要攀爬未开放区域。\n7. 环保：请勿乱扔垃圾，保护自然环境。',
    '1. 景区设有无障碍通道，但山路较多，轮椅通行有一定困难。\n2. 索道可直达山顶，适合行动不便的游客。\n3. 山顶部分观景台设有无障碍设施。\n4. 景区入口处可租赁轮椅。\n5. 建议老年人和行动不便游客选择索道上下山。',
    '1. 禁止携带宠物进入黄山风景区。\n2. 导盲犬等服务型动物需持相关证件，经工作人员同意后可进入。\n3. 景区入口处设有宠物寄养点，可临时寄养。'
)
ON DUPLICATE KEY UPDATE
    description = VALUES(description),
    best_season = VALUES(best_season),
    opening_hours = VALUES(opening_hours),
    address = VALUES(address),
    latitude = VALUES(latitude),
    longitude = VALUES(longitude),
    images = VALUES(images),
    duration = VALUES(duration),
    ticket_price = VALUES(ticket_price),
    contact_phone = VALUES(contact_phone),
    traffic_guide = VALUES(traffic_guide),
    notice = VALUES(notice),
    accessibility = VALUES(accessibility),
    pet_policy = VALUES(pet_policy);

-- 4. 验证更新结果
SELECT 
    p.id, 
    p.name, 
    p.slug, 
    p.city,
    p.rating,
    p.price_start,
    a.latitude, 
    a.longitude,
    a.address
FROM products p 
LEFT JOIN attraction_details a ON p.id = a.product_id 
WHERE p.slug = 'huangshan';

-- 执行说明：
-- 1. 此脚本确保黄山风景区拥有正确的经纬度数据（latitude: 30.1333, longitude: 118.1750）
-- 2. 经纬度数据用于高德地形地图显示
-- 3. 黄山风景区会被自动识别为山岳类景点，优先使用地形地图
-- 4. 需要配置高德地图API密钥才能显示地形地图
