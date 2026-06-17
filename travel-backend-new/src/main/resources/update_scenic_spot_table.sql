USE travel_db;

-- 为 scenic_spot 表添加新字段（如果不存在）

-- 检查并添加 category 字段
SET @exist := (SELECT COUNT(*) FROM information_schema.columns WHERE table_schema = 'travel_db' AND table_name = 'scenic_spot' AND column_name = 'category');
SET @sql := IF(@exist = 0, 'ALTER TABLE scenic_spot ADD COLUMN category VARCHAR(100) COMMENT \'详细分类\';', 'SELECT \'category column already exists\';');
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- 检查并添加 latitude 字段
SET @exist := (SELECT COUNT(*) FROM information_schema.columns WHERE table_schema = 'travel_db' AND table_name = 'scenic_spot' AND column_name = 'latitude');
SET @sql := IF(@exist = 0, 'ALTER TABLE scenic_spot ADD COLUMN latitude DECIMAL(10,6) COMMENT \'纬度\';', 'SELECT \'latitude column already exists\';');
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- 检查并添加 longitude 字段
SET @exist := (SELECT COUNT(*) FROM information_schema.columns WHERE table_schema = 'travel_db' AND table_name = 'scenic_spot' AND column_name = 'longitude');
SET @sql := IF(@exist = 0, 'ALTER TABLE scenic_spot ADD COLUMN longitude DECIMAL(10,6) COMMENT \'经度\';', 'SELECT \'longitude column already exists\';');
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- 检查并添加 contact_phone 字段
SET @exist := (SELECT COUNT(*) FROM information_schema.columns WHERE table_schema = 'travel_db' AND table_name = 'scenic_spot' AND column_name = 'contact_phone');
SET @sql := IF(@exist = 0, 'ALTER TABLE scenic_spot ADD COLUMN contact_phone VARCHAR(50) COMMENT \'联系电话\';', 'SELECT \'contact_phone column already exists\';');
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- 检查并添加 contact_email 字段
SET @exist := (SELECT COUNT(*) FROM information_schema.columns WHERE table_schema = 'travel_db' AND table_name = 'scenic_spot' AND column_name = 'contact_email');
SET @sql := IF(@exist = 0, 'ALTER TABLE scenic_spot ADD COLUMN contact_email VARCHAR(100) COMMENT \'联系邮箱\';', 'SELECT \'contact_email column already exists\';');
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- 检查并添加 website 字段
SET @exist := (SELECT COUNT(*) FROM information_schema.columns WHERE table_schema = 'travel_db' AND table_name = 'scenic_spot' AND column_name = 'website');
SET @sql := IF(@exist = 0, 'ALTER TABLE scenic_spot ADD COLUMN website VARCHAR(255) COMMENT \'官方网站\';', 'SELECT \'website column already exists\';');
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- 检查并添加 wheelchair_accessible 字段
SET @exist := (SELECT COUNT(*) FROM information_schema.columns WHERE table_schema = 'travel_db' AND table_name = 'scenic_spot' AND column_name = 'wheelchair_accessible');
SET @sql := IF(@exist = 0, 'ALTER TABLE scenic_spot ADD COLUMN wheelchair_accessible BOOLEAN DEFAULT FALSE COMMENT \'轮椅无障碍\';', 'SELECT \'wheelchair_accessible column already exists\';');
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- 检查并添加 parking_available 字段
SET @exist := (SELECT COUNT(*) FROM information_schema.columns WHERE table_schema = 'travel_db' AND table_name = 'scenic_spot' AND column_name = 'parking_available');
SET @sql := IF(@exist = 0, 'ALTER TABLE scenic_spot ADD COLUMN parking_available BOOLEAN DEFAULT FALSE COMMENT \'停车场\';', 'SELECT \'parking_available column already exists\';');
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- 检查并添加 restrooms 字段
SET @exist := (SELECT COUNT(*) FROM information_schema.columns WHERE table_schema = 'travel_db' AND table_name = 'scenic_spot' AND column_name = 'restrooms');
SET @sql := IF(@exist = 0, 'ALTER TABLE scenic_spot ADD COLUMN restrooms BOOLEAN DEFAULT FALSE COMMENT \'洗手间\';', 'SELECT \'restrooms column already exists\';');
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- 检查并添加 restaurants 字段
SET @exist := (SELECT COUNT(*) FROM information_schema.columns WHERE table_schema = 'travel_db' AND table_name = 'scenic_spot' AND column_name = 'restaurants');
SET @sql := IF(@exist = 0, 'ALTER TABLE scenic_spot ADD COLUMN restaurants BOOLEAN DEFAULT FALSE COMMENT \'餐厅\';', 'SELECT \'restaurants column already exists\';');
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- 检查并添加 gift_shop 字段
SET @exist := (SELECT COUNT(*) FROM information_schema.columns WHERE table_schema = 'travel_db' AND table_name = 'scenic_spot' AND column_name = 'gift_shop');
SET @sql := IF(@exist = 0, 'ALTER TABLE scenic_spot ADD COLUMN gift_shop BOOLEAN DEFAULT FALSE COMMENT \'礼品店\';', 'SELECT \'gift_shop column already exists\';');
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- 检查并添加 ticket_info 字段
SET @exist := (SELECT COUNT(*) FROM information_schema.columns WHERE table_schema = 'travel_db' AND table_name = 'scenic_spot' AND column_name = 'ticket_info');
SET @sql := IF(@exist = 0, 'ALTER TABLE scenic_spot ADD COLUMN ticket_info TEXT COMMENT \'门票信息\';', 'SELECT \'ticket_info column already exists\';');
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- 检查并添加 nearby_attractions 字段
SET @exist := (SELECT COUNT(*) FROM information_schema.columns WHERE table_schema = 'travel_db' AND table_name = 'scenic_spot' AND column_name = 'nearby_attractions');
SET @sql := IF(@exist = 0, 'ALTER TABLE scenic_spot ADD COLUMN nearby_attractions TEXT COMMENT \'附近景点，逗号分隔的ID\';', 'SELECT \'nearby_attractions column already exists\';');
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- 检查并添加 transportation_options 字段
SET @exist := (SELECT COUNT(*) FROM information_schema.columns WHERE table_schema = 'travel_db' AND table_name = 'scenic_spot' AND column_name = 'transportation_options');
SET @sql := IF(@exist = 0, 'ALTER TABLE scenic_spot ADD COLUMN transportation_options TEXT COMMENT \'交通选项\';', 'SELECT \'transportation_options column already exists\';');
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- 更新现有数据的新字段值
UPDATE scenic_spot SET 
  category = CASE 
    WHEN type = '文化古迹' THEN '历史遗迹'
    WHEN type = '自然风光' THEN '自然景观'
    WHEN type = '园林' THEN '古典园林'
    WHEN type = '主题公园' THEN '娱乐休闲'
    WHEN type = '动物园' THEN '动物观赏'
    WHEN type = '现代建筑' THEN '城市地标'
    ELSE '其他'
  END,
  latitude = CASE id
    WHEN 1 THEN 39.9163
    WHEN 2 THEN 40.3598
    WHEN 3 THEN 39.9997
    WHEN 4 THEN 30.1333
    WHEN 5 THEN 30.2428
    WHEN 6 THEN 31.1444
    WHEN 7 THEN 34.3892
    WHEN 8 THEN 18.2065
    WHEN 9 THEN 30.7365
    WHEN 10 THEN 31.2990
    WHEN 11 THEN 29.1342
    WHEN 12 THEN 24.4478
    WHEN 13 THEN 33.2649
    WHEN 14 THEN 29.5442
    WHEN 15 THEN 34.4996
    WHEN 16 THEN 30.2590
    WHEN 17 THEN 31.2304
    WHEN 18 THEN 18.2179
    WHEN 19 THEN 23.1200
    WHEN 20 THEN 22.5431
    WHEN 21 THEN 30.2428
    WHEN 22 THEN 30.5433
    WHEN 23 THEN 34.2308
    WHEN 24 THEN 25.2744
    WHEN 25 THEN 29.5565
    WHEN 26 THEN 40.9756
    WHEN 27 THEN 40.0274
    WHEN 28 THEN 39.9163
    WHEN 29 THEN 34.2308
    WHEN 30 THEN 28.6772
    ELSE 0
  END,
  longitude = CASE id
    WHEN 1 THEN 116.3972
    WHEN 2 THEN 116.0204
    WHEN 3 THEN 116.2755
    WHEN 4 THEN 118.1784
    WHEN 5 THEN 120.1485
    WHEN 6 THEN 121.6578
    WHEN 7 THEN 109.2765
    WHEN 8 THEN 109.6316
    WHEN 9 THEN 104.1089
    WHEN 10 THEN 120.5853
    WHEN 11 THEN 110.4784
    WHEN 12 THEN 118.0431
    WHEN 13 THEN 103.9226
    WHEN 14 THEN 103.7781
    WHEN 15 THEN 110.0998
    WHEN 16 THEN 120.1460
    WHEN 17 THEN 121.4737
    WHEN 18 THEN 109.6995
    WHEN 19 THEN 113.3249
    WHEN 20 THEN 114.0579
    WHEN 21 THEN 120.1485
    WHEN 22 THEN 114.3100
    WHEN 23 THEN 108.9541
    WHEN 24 THEN 110.2087
    WHEN 25 THEN 115.9983
    WHEN 26 THEN 117.4179
    WHEN 27 THEN 117.9422
    WHEN 28 THEN 116.3972
    WHEN 29 THEN 103.7617
    WHEN 30 THEN 115.8167
    ELSE 0
  END,
  contact_phone = '400-123-4567',
  contact_email = 'info@example.com',
  website = 'https://www.example.com',
  wheelchair_accessible = TRUE,
  parking_available = TRUE,
  restrooms = TRUE,
  restaurants = TRUE,
  gift_shop = TRUE,
  ticket_info = '成人票：原价，儿童票：半价，老人票：半价',
  nearby_attractions = CASE id
    WHEN 1 THEN '2,3'
    WHEN 2 THEN '1,3'
    WHEN 3 THEN '1,2'
    WHEN 4 THEN '5,6'
    WHEN 5 THEN '4,6'
    WHEN 6 THEN '4,5'
    ELSE ''
  END,
  transportation_options = '公交、地铁、出租车、自驾',
  project_id = CONCAT('PROJ-', id);

-- 提交事务
COMMIT;