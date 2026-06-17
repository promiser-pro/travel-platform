USE travel_db;

-- 为 scenic_spot 表添加新字段
ALTER TABLE scenic_spot ADD COLUMN IF NOT EXISTS category VARCHAR(100) COMMENT '详细分类';
ALTER TABLE scenic_spot ADD COLUMN IF NOT EXISTS latitude DECIMAL(10,6) COMMENT '纬度';
ALTER TABLE scenic_spot ADD COLUMN IF NOT EXISTS longitude DECIMAL(10,6) COMMENT '经度';
ALTER TABLE scenic_spot ADD COLUMN IF NOT EXISTS contact_phone VARCHAR(50) COMMENT '联系电话';
ALTER TABLE scenic_spot ADD COLUMN IF NOT EXISTS contact_email VARCHAR(100) COMMENT '联系邮箱';
ALTER TABLE scenic_spot ADD COLUMN IF NOT EXISTS website VARCHAR(255) COMMENT '官方网站';
ALTER TABLE scenic_spot ADD COLUMN IF NOT EXISTS wheelchair_accessible BOOLEAN DEFAULT FALSE COMMENT '轮椅无障碍';
ALTER TABLE scenic_spot ADD COLUMN IF NOT EXISTS parking_available BOOLEAN DEFAULT FALSE COMMENT '停车场';
ALTER TABLE scenic_spot ADD COLUMN IF NOT EXISTS restrooms BOOLEAN DEFAULT FALSE COMMENT '洗手间';
ALTER TABLE scenic_spot ADD COLUMN IF NOT EXISTS restaurants BOOLEAN DEFAULT FALSE COMMENT '餐厅';
ALTER TABLE scenic_spot ADD COLUMN IF NOT EXISTS gift_shop BOOLEAN DEFAULT FALSE COMMENT '礼品店';
ALTER TABLE scenic_spot ADD COLUMN IF NOT EXISTS ticket_info TEXT COMMENT '门票信息';
ALTER TABLE scenic_spot ADD COLUMN IF NOT EXISTS nearby_attractions TEXT COMMENT '附近景点，逗号分隔的ID';
ALTER TABLE scenic_spot ADD COLUMN IF NOT EXISTS transportation_options TEXT COMMENT '交通选项';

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