-- 预订表
CREATE TABLE IF NOT EXISTS `booking` (
  `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键ID',
  `booking_no` VARCHAR(30) NOT NULL COMMENT '预订编号',
  `user_id` BIGINT NOT NULL COMMENT '用户ID',
  `item_type` VARCHAR(20) NOT NULL COMMENT '商品类型：scenic/hotel/restaurant',
  `item_id` BIGINT NOT NULL COMMENT '商品ID',
  `item_name` VARCHAR(100) NOT NULL COMMENT '商品名称',
  `visit_date` DATE NOT NULL COMMENT '游玩日期',
  `adult_count` INT NOT NULL DEFAULT 1 COMMENT '成人数量',
  `child_count` INT NOT NULL DEFAULT 0 COMMENT '儿童数量',
  `unit_price` DECIMAL(10, 2) NOT NULL COMMENT '单价',
  `total_price` DECIMAL(10, 2) NOT NULL COMMENT '总价',
  `status` VARCHAR(20) NOT NULL DEFAULT 'pending' COMMENT '状态：pending/confirmed/paid/cancelled/completed',
  `contact_name` VARCHAR(50) DEFAULT NULL COMMENT '联系人姓名',
  `contact_phone` VARCHAR(20) DEFAULT NULL COMMENT '联系电话',
  `contact_email` VARCHAR(100) DEFAULT NULL COMMENT '联系邮箱',
  `remark` VARCHAR(500) DEFAULT NULL COMMENT '备注',
  `cancel_reason` VARCHAR(200) DEFAULT NULL COMMENT '取消原因',
  `cancelled_at` DATETIME DEFAULT NULL COMMENT '取消时间',
  `confirmed_at` DATETIME DEFAULT NULL COMMENT '确认时间',
  `paid_at` DATETIME DEFAULT NULL COMMENT '支付时间',
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_booking_no` (`booking_no`),
  KEY `idx_user_id` (`user_id`),
  KEY `idx_item` (`item_type`, `item_id`),
  KEY `idx_visit_date` (`visit_date`),
  KEY `idx_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='预订表';

-- 库存表
CREATE TABLE IF NOT EXISTS `inventory` (
  `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键ID',
  `item_type` VARCHAR(20) NOT NULL COMMENT '商品类型：scenic/hotel/restaurant',
  `item_id` BIGINT NOT NULL COMMENT '商品ID',
  `date` DATE NOT NULL COMMENT '日期',
  `total_stock` INT NOT NULL DEFAULT 100 COMMENT '总库存',
  `booked_count` INT NOT NULL DEFAULT 0 COMMENT '已预订数量',
  `available_stock` INT NOT NULL DEFAULT 100 COMMENT '可用库存',
  `price` DECIMAL(10, 2) DEFAULT NULL COMMENT '当日价格',
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_item_date` (`item_type`, `item_id`, `date`),
  KEY `idx_date` (`date`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='库存表';
