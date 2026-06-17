USE travel_db;
SELECT id, user_id, order_no, product_id, status, total_price, created_at FROM `order` ORDER BY id DESC LIMIT 10;
