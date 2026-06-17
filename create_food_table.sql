SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- 创建餐饮表
CREATE TABLE IF NOT EXISTS `food` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT,
  `name` varchar(255) NOT NULL COMMENT '餐厅名称',
  `type` varchar(100) NOT NULL COMMENT '餐厅类型',
  `address` varchar(255) NOT NULL COMMENT '地址',
  `region` varchar(100) NOT NULL COMMENT '地区',
  `description` text COMMENT '描述',
  `images` varchar(500) COMMENT '图片',
  `specialties` varchar(500) COMMENT '特色菜',
  `price_range` varchar(100) COMMENT '价格范围',
  `opening_hours` varchar(200) COMMENT '营业时间',
  `rating` double(3,1) DEFAULT '0.0' COMMENT '评分',
  `review_count` int(11) DEFAULT '0' COMMENT '评论数',
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=1 DEFAULT CHARSET=utf8mb4 COMMENT='餐饮表';

SET FOREIGN_KEY_CHECKS = 1;