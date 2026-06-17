USE travel_db;

UPDATE `order` SET status = '待支付' WHERE status = 'Pending';
UPDATE `order` SET status = '已支付' WHERE status = 'Paid';

SELECT * FROM `order` ORDER BY id DESC;