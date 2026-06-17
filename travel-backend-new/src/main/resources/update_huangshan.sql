USE travel_db;

UPDATE products 
SET name = '黄山风景区', 
    cover_image = 'https://images.unsplash.com/photo-1545569341-9eb8b30979d9?w=800&q=80'
WHERE slug = 'huangshan';

UPDATE attraction_details 
SET description = '黄山位于安徽省南部，是中国十大名山之一，以奇松、怪石、云海、温泉、冬雪"五绝"著称于世。黄山原名黟山，因峰岩青黑，遥望苍黛而名。传说轩辕黄帝曾在此炼丹，故改名为黄山。黄山风景区面积160.6平方千米，有72峰，主峰莲花峰海拔1864米，与光明顶、天都峰并称三大黄山主峰。',
    images = '["https://images.unsplash.com/photo-1545569341-9eb8b30979d9?w=800&q=80", "https://images.unsplash.com/photo-1513415756790-2ac1db1297d0?w=800&q=80", "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&q=80"]'
WHERE product_id = 2230;

SELECT p.id, p.name, p.slug, p.cover_image, a.description FROM products p LEFT JOIN attraction_details a ON p.id = a.product_id WHERE p.slug = 'huangshan';
