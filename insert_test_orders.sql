INSERT INTO travel_db.`order` (user_id, scenic_spot_id, hotel_id, route_id, order_no, total_price, num, order_date, check_in_date, check_out_date, room_type, contact_name, contact_phone, status, pay_method, transaction_id, pay_time) VALUES
(2, 1, NULL, NULL, 'ORD202603110001', 120.00, 2, '2026-03-15', NULL, NULL, NULL, '张三', '13800138001', '已支付', '微信支付', 'WX1234567890', '2026-03-11 10:15:00'),
(2, 4, NULL, NULL, 'ORD202603110002', 230.00, 1, '2026-03-18', NULL, NULL, NULL, '李四', '13900139001', '待支付', NULL, NULL, NULL),
(2, NULL, NULL, 2, 'ORD202603110003', 3680.00, 1, '2026-04-01', NULL, NULL, NULL, '王五', '13700137001', '已支付', '支付宝', 'ALI1234567890', '2026-03-11 12:30:00');
