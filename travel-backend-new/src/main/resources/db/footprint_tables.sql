-- 旅行足迹系统数据库表结构
-- 创建时间: 2026-04-17

-- 用户足迹表
CREATE TABLE IF NOT EXISTS `user_footprint` (
  `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键ID',
  `user_id` BIGINT NOT NULL COMMENT '用户ID',
  `attraction_name` VARCHAR(200) NOT NULL COMMENT '景点名称',
  `attraction_slug` VARCHAR(100) DEFAULT NULL COMMENT '景点标识',
  `province` VARCHAR(50) DEFAULT NULL COMMENT '省份',
  `city` VARCHAR(50) DEFAULT NULL COMMENT '城市',
  `latitude` DOUBLE DEFAULT NULL COMMENT '纬度',
  `longitude` DOUBLE DEFAULT NULL COMMENT '经度',
  `visit_date` DATETIME DEFAULT NULL COMMENT '访问日期',
  `travel_miles` INT DEFAULT 0 COMMENT '旅行里程(公里)',
  `notes` TEXT DEFAULT NULL COMMENT '旅行笔记',
  `rating` INT DEFAULT NULL COMMENT '评分(1-5)',
  `photos` TEXT DEFAULT NULL COMMENT '照片URL列表(JSON)',
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`id`),
  KEY `idx_user_id` (`user_id`),
  KEY `idx_attraction_slug` (`attraction_slug`),
  KEY `idx_province` (`province`),
  KEY `idx_city` (`city`),
  KEY `idx_visit_date` (`visit_date`),
  UNIQUE KEY `uk_user_attraction` (`user_id`, `attraction_slug`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='用户足迹表';

-- 用户徽章表
CREATE TABLE IF NOT EXISTS `user_badge` (
  `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键ID',
  `user_id` BIGINT NOT NULL COMMENT '用户ID',
  `badge_code` VARCHAR(50) NOT NULL COMMENT '徽章代码',
  `badge_name` VARCHAR(100) NOT NULL COMMENT '徽章名称',
  `badge_icon` VARCHAR(10) DEFAULT NULL COMMENT '徽章图标',
  `badge_description` VARCHAR(500) DEFAULT NULL COMMENT '徽章描述',
  `badge_level` VARCHAR(20) DEFAULT 'bronze' COMMENT '徽章等级(bronze/silver/gold/diamond)',
  `badge_points` INT DEFAULT 0 COMMENT '徽章积分',
  `earned_at` DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '获得时间',
  `is_displayed` TINYINT(1) DEFAULT 1 COMMENT '是否展示',
  PRIMARY KEY (`id`),
  KEY `idx_user_id` (`user_id`),
  KEY `idx_badge_code` (`badge_code`),
  UNIQUE KEY `uk_user_badge` (`user_id`, `badge_code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='用户徽章表';

-- 用户旅行统计表
CREATE TABLE IF NOT EXISTS `user_travel_stats` (
  `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键ID',
  `user_id` BIGINT NOT NULL COMMENT '用户ID',
  `total_cities` INT DEFAULT 0 COMMENT '访问城市总数',
  `total_provinces` INT DEFAULT 0 COMMENT '访问省份总数',
  `total_attractions` INT DEFAULT 0 COMMENT '访问景点总数',
  `total_miles` INT DEFAULT 0 COMMENT '总旅行里程(公里)',
  `total_days` INT DEFAULT 0 COMMENT '总旅行天数',
  `user_level` INT DEFAULT 1 COMMENT '用户等级',
  `current_exp` INT DEFAULT 0 COMMENT '当前经验值',
  `next_level_exp` INT DEFAULT 100 COMMENT '下一级所需经验值',
  `title` VARCHAR(50) DEFAULT '旅行小白' COMMENT '用户称号',
  `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_user_id` (`user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='用户旅行统计表';

-- 初始化徽章定义数据
INSERT INTO `user_badge` (`user_id`, `badge_code`, `badge_name`, `badge_icon`, `badge_description`, `badge_level`, `badge_points`) VALUES
(0, 'first_step', '第一步', '🚀', '记录第一个足迹', 'bronze', 10),
(0, 'city_explorer_5', '城市探索者', '🏙️', '打卡5个城市', 'bronze', 20),
(0, 'city_explorer_10', '城市达人', '🌆', '打卡10个城市', 'silver', 50),
(0, 'city_explorer_25', '城市大师', '🌃', '打卡25个城市', 'gold', 100),
(0, 'province_master_5', '省份探索者', '🗺️', '探索5个省份', 'bronze', 30),
(0, 'province_master_10', '省份达人', '🇨🇳', '探索10个省份', 'silver', 60),
(0, 'province_master_all', '走遍中国', '🏆', '探索所有省份', 'diamond', 500),
(0, 'mileage_100', '百公里', '🚗', '累计旅行100公里', 'bronze', 15),
(0, 'mileage_1000', '千里之行', '✈️', '累计旅行1000公里', 'silver', 40),
(0, 'mileage_10000', '万里长征', '🛫', '累计旅行10000公里', 'gold', 80),
(0, 'nature_lover', '自然爱好者', '🌲', '打卡5个自然景点', 'bronze', 25),
(0, 'history_buff', '历史迷', '🏛️', '打卡5个历史景点', 'bronze', 25),
(0, 'foodie', '美食家', '🍜', '打卡5个美食城市', 'bronze', 25),
(0, 'photographer', '摄影师', '📷', '上传10张照片', 'silver', 35),
(0, 'weekend_warrior', '周末战士', '📅', '连续4周有旅行记录', 'silver', 45);
