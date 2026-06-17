USE travel_db;

INSERT INTO products (type, name, slug, cover_image, city, country, region, rating, review_count, price_start, tags, status, stock, sold_count, version)
VALUES ('attraction', '黄山风景区', 'huangshan', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Huangshan%20Mountain%20peaks%20with%20pine%20trees%20and%20clouds&image_size=landscape_4_3', '黄山', '中国', 'domestic', 4.9, 2345, 230.00, '["自然风光", "山岳", "世界遗产"]', 1, 1000, 0, 1)
ON DUPLICATE KEY UPDATE name='黄山风景区', status=1, stock=1000;

SELECT @huangshan_id := id FROM products WHERE slug = 'huangshan';

DELETE FROM attraction_details WHERE product_id = @huangshan_id;

INSERT INTO attraction_details (product_id, description, best_season, opening_hours, address, latitude, longitude, images, duration)
VALUES (@huangshan_id, '黄山位于安徽省南部，是中国十大名山之一，以奇松、怪石、云海、温泉、冬雪著称于世。', '春季、秋季', '全天开放', '安徽省黄山市黄山区汤口镇', 30.1333, 118.1750, '["https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Huangshan%20Mountain%20peaks%20with%20pine%20trees%20and%20clouds&image_size=landscape_16_9"]', '2-3天');

SELECT p.id, p.name, p.slug, p.city, p.price_start, p.status, p.stock FROM products p WHERE p.slug = 'huangshan';
