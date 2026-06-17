USE travel_db;

-- 添加必要的字段（忽略错误如果已存在）
ALTER TABLE products ADD COLUMN country VARCHAR(50) DEFAULT '中国';
ALTER TABLE products ADD COLUMN region VARCHAR(20) DEFAULT 'domestic';
ALTER TABLE products ADD COLUMN stock INT DEFAULT 1000;
ALTER TABLE products ADD COLUMN sold_count INT DEFAULT 0;
ALTER TABLE products ADD COLUMN version INT DEFAULT 1;

-- 如果存在则更新，不存在则插入
INSERT INTO products (type, name, slug, cover_image, city, country, region, rating, review_count, price_start, tags, status, stock, sold_count, version)
VALUES (
    'attraction',
    '黄山风景区',
    'huangshan',
    'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Huangshan%20Mountain%20peaks%20with%20pine%20trees%20and%20clouds&image_size=landscape_4_3',
    '黄山',
    '中国',
    'domestic',
    4.9,
    2345,
    230.00,
    '["自然风光", "山岳", "世界遗产"]',
    1,
    1000,
    0,
    1
)
ON DUPLICATE KEY UPDATE
    name = '黄山风景区',
    cover_image = VALUES(cover_image),
    city = VALUES(city),
    rating = VALUES(rating),
    price_start = VALUES(price_start),
    status = 1,
    stock = VALUES(stock);

-- 获取产品ID
SET @huangshan_id = (SELECT id FROM products WHERE slug = 'huangshan' LIMIT 1);

-- 删除旧的详情记录
DELETE FROM attraction_details WHERE product_id = @huangshan_id;

-- 插入黄山景点详情
INSERT INTO attraction_details (product_id, description, best_season, opening_hours, address, latitude, longitude, images, duration)
VALUES (
    @huangshan_id,
    '黄山位于安徽省南部，是中国十大名山之一，以奇松、怪石、云海、温泉、冬雪"五绝"著称于世。黄山原名黟山，因峰岩青黑，遥望苍黛而名。传说轩辕黄帝曾在此炼丹，故改名为黄山。黄山风景区面积160.6平方千米，有72峰，主峰莲花峰海拔1864米，与光明顶、天都峰并称三大黄山主峰。',
    '春季、秋季',
    '全天开放',
    '安徽省黄山市黄山区汤口镇',
    30.1333,
    118.1750,
    '["https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Huangshan%20Mountain%20peaks%20with%20pine%20trees%20and%20clouds&image_size=landscape_16_9", "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Huangshan%20Mountain%20sunrise%20view&image_size=landscape_16_9"]',
    '2-3天'
);

-- 验证插入结果
SELECT p.id, p.name, p.slug, p.city, p.price_start, p.status, p.stock, a.description 
FROM products p 
LEFT JOIN attraction_details a ON p.id = a.product_id 
WHERE p.slug = 'huangshan';
