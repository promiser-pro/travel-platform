USE travel_db;

INSERT INTO products (type, name, slug, cover_image, city, country, region, rating, review_count, price_start, tags, status, stock, sold_count, version)
VALUES ('attraction', 'Huangshan Scenic Area', 'huangshan', 'https://example.com/huangshan.jpg', 'Huangshan', 'China', 'domestic', 4.9, 2345, 230.00, '["nature", "mountain", "world heritage"]', 1, 1000, 0, 1)
ON DUPLICATE KEY UPDATE name='Huangshan Scenic Area', status=1, stock=1000;

SELECT p.id, p.name, p.slug, p.city, p.price_start, p.status, p.stock FROM products p WHERE p.slug = 'huangshan';
