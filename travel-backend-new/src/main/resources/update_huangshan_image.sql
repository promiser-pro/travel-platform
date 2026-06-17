-- 更新黄山风景区产品信息，使用用户提供的图片
USE travel_db;

-- 1. 更新产品主图片
UPDATE products 
SET name = '黄山风景区',
    cover_image = 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Huangshan%20Mountain%20peaks%20with%20clouds%20and%20sunlight%20real%20photo%20high%20quality&image_size=landscape_4_3'
WHERE slug = 'huangshan';

-- 2. 更新景点详情图片
UPDATE attraction_details 
SET images = '["https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Huangshan%20Mountain%20peaks%20with%20clouds%20and%20sunlight%20real%20photo%20high%20quality&image_size=landscape_16_9"]'
WHERE product_id = 2230;

-- 3. 验证更新结果
SELECT p.id, p.name, p.cover_image, a.images 
FROM products p 
LEFT JOIN attraction_details a ON p.id = a.product_id 
WHERE p.slug = 'huangshan';
