USE travel_db;

-- 清空产品相关表
DELETE FROM restaurant_details;
DELETE FROM hotel_details;
DELETE FROM attraction_details;
DELETE FROM products;

-- 函数：生成 slug
DROP FUNCTION IF EXISTS generate_slug;
DELIMITER //
CREATE FUNCTION generate_slug(name VARCHAR(100)) RETURNS VARCHAR(100) DETERMINISTIC
BEGIN
    DECLARE slug VARCHAR(100);
    -- 转换为小写
    SET slug = LOWER(name);
    -- 替换空格为连字符
    SET slug = REPLACE(slug, ' ', '-');
    -- 移除特殊字符
    SET slug = REGEXP_REPLACE(slug, '[^a-z0-9-]', '');
    -- 移除重复的连字符
    SET slug = REGEXP_REPLACE(slug, '-+', '-');
    -- 移除首尾连字符
    SET slug = TRIM(BOTH '-' FROM slug);
    -- 如果 slug 为空，使用默认值
    IF slug = '' THEN
        SET slug = CONCAT('product-', UNIX_TIMESTAMP(), '-', FLOOR(RAND() * 1000));
    END IF;
    RETURN slug;
END //
DELIMITER ;

-- 导入酒店数据到产品表（包括餐饮数据）
INSERT INTO products (type, name, slug, cover_image, city, rating, review_count, price_start, tags, status)
SELECT 
    'hotel' as type,
    name,
    CONCAT(generate_slug(name), '-', UNIX_TIMESTAMP(), '-', FLOOR(RAND() * 1000)) as slug, -- 使用时间戳和随机数确保唯一
    MAX(SUBSTRING_INDEX(images, ',', 1)) as cover_image, -- 取第一张图片作为封面
    MAX(region) as city,
    MAX(rating) as rating,
    MAX(review_count) as review_count,
    MIN(min_price) as price_start,
    JSON_ARRAY('酒店', '住宿') as tags,
    1 as status
FROM hotel
GROUP BY name;

-- 导入景点数据到产品表
INSERT INTO products (type, name, slug, cover_image, city, rating, review_count, price_start, tags, status)
SELECT
    'attraction' as type,
    name,
    CONCAT(generate_slug(name), '-', MIN(id)) as slug, -- 添加最小 ID 确保唯一
    MAX(image_url) as cover_image,
    MAX(region) as city,
    MAX(rating) as rating,
    0 as review_count, -- 暂设为0，后续可根据评论表更新
    MIN(price) as price_start,
    JSON_ARRAY('文化古迹', '自然风光') as tags, -- 示例标签，实际应根据类型设置
    1 as status
FROM scenic_spot
GROUP BY name;

-- 导入景点详情
-- INSERT INTO attraction_details (product_id, description, best_season, opening_hours, address, latitude, longitude, images, duration)
-- SELECT 
--     p.id as product_id,
--     s.description,
--     '春季' as best_season, -- 示例值，实际应根据景点设置
--     s.opening_hours,
--     s.address,
--     0.0 as latitude, -- 示例值，实际应根据景点设置
--     0.0 as longitude, -- 示例值，实际应根据景点设置
--     JSON_ARRAY(s.images) as images,
--     '2-3小时' as duration -- 示例值，实际应根据景点设置
-- FROM scenic_spot s
-- JOIN products p ON p.name = s.name AND p.type = 'attraction';

-- 导入酒店详情
-- INSERT INTO hotel_details (product_id, description, star_level, facilities, check_in_time, check_out_time, images, room_types)
-- SELECT 
--     p.id as product_id,
--     h.description,
--     4 as star_level, -- 示例值，实际应根据酒店设置
--     JSON_ARRAY('WiFi', '游泳池', '健身房', '餐厅') as facilities, -- 示例值，实际应根据酒店设置
--     '14:00' as check_in_time, -- 示例值，实际应根据酒店设置
--     '12:00' as check_out_time, -- 示例值，实际应根据酒店设置
--     JSON_ARRAY(h.images) as images,
--     JSON_ARRAY('标准间', '大床房', '套房') as room_types -- 示例值，实际应根据酒店设置
-- FROM hotel h
-- JOIN products p ON p.name = h.name AND p.type = 'hotel'
-- WHERE h.type = '酒店';

-- 导入餐饮详情
-- INSERT INTO restaurant_details (product_id, description, cuisine_type, average_price, opening_hours, images)
-- SELECT 
--     p.id as product_id,
--     h.description,
--     '中餐' as cuisine_type, -- 示例值，实际应根据餐厅设置
--     (h.min_price + h.max_price) / 2 as average_price,
--     '10:00-22:00' as opening_hours, -- 示例值，实际应根据餐厅设置
--     JSON_ARRAY(h.images) as images
-- FROM hotel h
-- JOIN products p ON p.name = h.name AND p.type = 'restaurant'
-- WHERE h.type = '餐饮';

-- 清理函数
DROP FUNCTION IF EXISTS generate_slug;
