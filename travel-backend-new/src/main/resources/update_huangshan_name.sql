USE travel_db;

UPDATE products 
SET name = '黄山风景区'
WHERE slug = 'huangshan';

SELECT id, name, slug, cover_image FROM products WHERE slug = 'huangshan';
