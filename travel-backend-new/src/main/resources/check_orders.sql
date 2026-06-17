USE travel_db;
SELECT id, user_id, product_id, product_slug, total_price, status, created_at FROM `order` ORDER BY id DESC LIMIT 10;
