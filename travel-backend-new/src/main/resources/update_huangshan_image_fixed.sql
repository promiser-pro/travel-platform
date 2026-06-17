USE travel_db;

-- 更新黄山风景区产品信息，使用用户提供的图片
UPDATE products 
SET 
    name = '黄山风景区',
    cover_image = 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Huangshan%20Mountain%20peaks%20with%20clouds%20and%20sunlight%20real%20photo%20high%20quality&image_size=landscape_4_3'
WHERE slug = 'huangshan';

-- 更新景点详情图片
UPDATE attraction_details 
SET 
    images = '["https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Huangshan%20Mountain%20peaks%20with%20clouds%20and%20sunlight%20real%20photo%20high%20quality&image_size=landscape_16_9"]'
WHERE product_id = 2230;

-- 验证更新结果
SELECT p.id, p.name, p.cover_image 
FROM products p 
WHERE p.slug = 'huangshan';
