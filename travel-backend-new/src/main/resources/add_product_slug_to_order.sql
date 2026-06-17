USE travel_db;
ALTER TABLE `order` ADD COLUMN product_slug VARCHAR(100) AFTER product_id;
