USE travel_db;

INSERT INTO `order` (user_id, scenic_spot_id, hotel_id, route_id, order_no, total_price, num, order_date, check_in_date, check_out_date, room_type, contact_name, contact_phone, status, pay_method, transaction_id, pay_time) VALUES 
(2, 3, NULL, NULL, 'ORD202603110001', 90.00, 3, '2026-03-15', NULL, NULL, NULL, 'Zhang San', '13800138001', 'Paid', 'WeChat Pay', 'WX202603110001', '2026-03-11 10:00:00'), 
(3, NULL, 3, NULL, 'ORD202603110002', 1976.00, 1, NULL, '2026-03-20', '2026-03-22', 'Deluxe Room', 'Li Si', '13800138002', 'Pending', NULL, NULL, NULL), 
(4, 4, NULL, NULL, 'ORD202603110003', 460.00, 2, '2026-03-18', NULL, NULL, NULL, 'Wang Wu', '13800138003', 'Paid', 'Alipay', 'ALI202603110003', '2026-03-11 14:00:00');

SELECT * FROM `order` ORDER BY id DESC LIMIT 10;