USE travel_db;
ALTER TABLE `order` ADD COLUMN expire_at DATETIME AFTER pay_time;
