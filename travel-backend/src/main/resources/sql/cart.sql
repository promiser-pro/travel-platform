-- 购物车表
CREATE TABLE IF NOT EXISTS `cart` (
  `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键ID',
  `user_id` BIGINT NOT NULL COMMENT '用户ID',
  `item_type` VARCHAR(20) NOT NULL COMMENT '商品类型：scenic/hotel/restaurant',
  `item_id` BIGINT NOT NULL COMMENT '商品ID',
  `item_name` VARCHAR(100) NOT NULL COMMENT '商品名称',
  `item_image` VARCHAR(500) DEFAULT NULL COMMENT '商品图片',
  `price` DECIMAL(10, 2) NOT NULL COMMENT '单价',
  `quantity` INT NOT NULL DEFAULT 1 COMMENT '数量',
  `subtotal` DECIMAL(10, 2) DEFAULT NULL COMMENT '小计',
  `visit_date` DATETIME DEFAULT NULL COMMENT '游玩日期',
  `specs` VARCHAR(200) DEFAULT NULL COMMENT '规格信息JSON',
  `selected` TINYINT(1) DEFAULT 1 COMMENT '是否选中',
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  KEY `idx_user_id` (`user_id`),
  KEY `idx_user_item` (`user_id`, `item_type`, `item_id`),
  UNIQUE KEY `uk_user_item` (`user_id`, `item_type`, `item_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='购物车表';
