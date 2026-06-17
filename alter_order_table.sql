ALTER TABLE `order` ADD COLUMN product_type VARCHAR(20) DEFAULT 'attraction';
ALTER TABLE `order` ADD COLUMN hotel_id BIGINT;
ALTER TABLE `order` ADD COLUMN food_id BIGINT;
