USE travel_db;

CREATE TABLE IF NOT EXISTS `order` (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    user_id BIGINT NOT NULL,
    main_account_id BIGINT,
    scenic_spot_id BIGINT,
    hotel_id BIGINT,
    route_id BIGINT,
    order_no VARCHAR(50) NOT NULL,
    total_price DECIMAL(10,2) NOT NULL,
    num INT,
    order_date DATE,
    check_in_date DATE,
    check_out_date DATE,
    room_type VARCHAR(50),
    contact_name VARCHAR(50),
    contact_phone VARCHAR(20),
    status VARCHAR(20) DEFAULT '待支付',
    pay_method VARCHAR(20),
    transaction_id VARCHAR(100),
    pay_time DATETIME,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES user(id),
    FOREIGN KEY (main_account_id) REFERENCES user(id),
    FOREIGN KEY (scenic_spot_id) REFERENCES scenic_spot(id),
    FOREIGN KEY (hotel_id) REFERENCES hotel(id),
    FOREIGN KEY (route_id) REFERENCES route(id)
);

INSERT INTO `order` (user_id, scenic_spot_id, hotel_id, route_id, order_no, total_price, num, order_date, check_in_date, check_out_date, room_type, contact_name, contact_phone, status, pay_method, transaction_id, pay_time) VALUES 
(2, 1, NULL, NULL, 'ORD202603110001', 120.00, 2, '2026-03-15', NULL, NULL, NULL, 'Zhang San', '13800138001', '已支付', 'WeChat Pay', 'WX1234567890', '2026-03-11 10:30:00'),
(2, NULL, 1, NULL, 'ORD202603110002', 1776.00, 1, NULL, '2026-03-20', '2026-03-22', 'Deluxe Room', 'Zhang San', '13800138001', '待支付', NULL, NULL, NULL),
(3, 2, NULL, NULL, 'ORD202603110003', 80.00, 2, '2026-03-18', NULL, NULL, NULL, 'Li Si', '13800138002', '已支付', 'Alipay', 'ALI9876543210', '2026-03-11 14:20:00'),
(3, NULL, NULL, 1, 'ORD202603110004', 2980.00, 1, '2026-03-25', NULL, NULL, NULL, 'Li Si', '13800138002', '已支付', 'WeChat Pay', 'WX0987654321', '2026-03-11 16:45:00'),
(4, NULL, 2, NULL, 'ORD202603110005', 2576.00, 1, NULL, '2026-03-28', '2026-03-30', 'Executive Suite', 'Wang Wu', '13800138003', '待支付', NULL, NULL, NULL);

SELECT * FROM `order` ORDER BY id DESC;