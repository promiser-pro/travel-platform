USE travel_db;

-- ============================================
-- 餐馆表结构扩展迁移脚本
-- 版本: v1.0
-- 日期: 2026-04-16
-- 说明: 扩展restaurant_details表，添加地址、联系方式、经纬度等字段
-- ============================================

-- 1. 检查并添加新字段到restaurant_details表
ALTER TABLE restaurant_details
ADD COLUMN IF NOT EXISTS address VARCHAR(255) COMMENT '餐馆地址' AFTER description,
ADD COLUMN IF NOT EXISTS contact_phone VARCHAR(50) COMMENT '联系电话' AFTER address,
ADD COLUMN IF NOT EXISTS latitude DECIMAL(10, 6) COMMENT '纬度' AFTER contact_phone,
ADD COLUMN IF NOT EXISTS longitude DECIMAL(10, 6) COMMENT '经度' AFTER latitude,
ADD COLUMN IF NOT EXISTS specialty_dishes JSON COMMENT '招牌菜列表' AFTER opening_hours,
ADD COLUMN IF NOT EXISTS features JSON COMMENT '特色标签' AFTER specialty_dishes,
ADD COLUMN IF NOT EXISTS environment VARCHAR(100) COMMENT '环境类型' AFTER features,
ADD COLUMN IF NOT EXISTS capacity INT DEFAULT 50 COMMENT '容纳人数' AFTER environment,
ADD COLUMN IF NOT EXISTS has_private_room TINYINT DEFAULT 0 COMMENT '是否有包间' AFTER capacity,
ADD COLUMN IF NOT EXISTS has_parking TINYINT DEFAULT 0 COMMENT '是否有停车位' AFTER has_private_room,
ADD COLUMN IF NOT EXISTS accepts_reservation TINYINT DEFAULT 1 COMMENT '是否接受预订' AFTER has_parking;

-- 2. 添加索引以优化查询
CREATE INDEX IF NOT EXISTS idx_restaurant_cuisine_type ON restaurant_details(cuisine_type);
CREATE INDEX IF NOT EXISTS idx_restaurant_address ON restaurant_details(address);

-- 3. 验证表结构
DESCRIBE restaurant_details;

-- 迁移完成提示
SELECT 'Restaurant details table migration completed successfully!' AS status;
