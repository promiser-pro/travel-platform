-- 景点数据核查与修正SQL脚本

-- 1. 检查景点数据问题
SELECT id, name, 
       CASE 
           WHEN name IS NULL OR name = '' THEN '景点名称为空'
           WHEN LENGTH(name) > 100 THEN '景点名称过长'
           ELSE NULL
       END AS name_issue,
       CASE 
           WHEN price IS NULL OR price < 0 THEN '价格无效'
           ELSE NULL
       END AS price_issue,
       CASE 
           WHEN stock IS NULL OR stock < 0 THEN '库存无效'
           ELSE NULL
       END AS stock_issue,
       CASE 
           WHEN rating IS NOT NULL AND (rating < 0 OR rating > 5) THEN '评分无效'
           ELSE NULL
       END AS rating_issue,
       CASE 
           WHEN view_count IS NULL OR view_count < 0 THEN '浏览量无效'
           ELSE NULL
       END AS view_count_issue,
       CASE 
           WHEN address IS NOT NULL AND LENGTH(address) > 200 THEN '地址过长'
           ELSE NULL
       END AS address_issue,
       CASE 
           WHEN region IS NOT NULL AND LENGTH(region) > 50 THEN '地区过长'
           ELSE NULL
       END AS region_issue,
       CASE 
           WHEN type IS NOT NULL AND LENGTH(type) > 50 THEN '类型过长'
           ELSE NULL
       END AS type_issue
FROM scenic_spot
WHERE name IS NULL OR name = ''
   OR LENGTH(name) > 100
   OR price IS NULL OR price < 0
   OR stock IS NULL OR stock < 0
   OR (rating IS NOT NULL AND (rating < 0 OR rating > 5))
   OR view_count IS NULL OR view_count < 0
   OR (address IS NOT NULL AND LENGTH(address) > 200)
   OR (region IS NOT NULL AND LENGTH(region) > 50)
   OR (type IS NOT NULL AND LENGTH(type) > 50);

-- 2. 修正景点数据
-- 修正景点名称为空的情况
UPDATE scenic_spot 
SET name = CONCAT('景点', id)
WHERE name IS NULL OR name = '';

-- 修正价格无效的情况
UPDATE scenic_spot 
SET price = 0
WHERE price IS NULL OR price < 0;

-- 修正库存无效的情况
UPDATE scenic_spot 
SET stock = 0
WHERE stock IS NULL OR stock < 0;

-- 修正评分无效的情况
UPDATE scenic_spot 
SET rating = 0
WHERE rating IS NOT NULL AND (rating < 0 OR rating > 5);

-- 修正浏览量无效的情况
UPDATE scenic_spot 
SET view_count = 0
WHERE view_count IS NULL OR view_count < 0;

-- 修正景点名称过长的情况
UPDATE scenic_spot 
SET name = SUBSTRING(name, 1, 100)
WHERE LENGTH(name) > 100;

-- 修正地址过长的情况
UPDATE scenic_spot 
SET address = SUBSTRING(address, 1, 200)
WHERE address IS NOT NULL AND LENGTH(address) > 200;

-- 修正地区过长的情况
UPDATE scenic_spot 
SET region = SUBSTRING(region, 1, 50)
WHERE region IS NOT NULL AND LENGTH(region) > 50;

-- 修正类型过长的情况
UPDATE scenic_spot 
SET type = SUBSTRING(type, 1, 50)
WHERE type IS NOT NULL AND LENGTH(type) > 50;

-- 3. 二次验证
SELECT COUNT(*) AS total_spots,
       COUNT(CASE 
               WHEN name IS NOT NULL AND name != '' 
               AND LENGTH(name) <= 100 
               AND price IS NOT NULL AND price >= 0 
               AND stock IS NOT NULL AND stock >= 0 
               AND (rating IS NULL OR (rating >= 0 AND rating <= 5)) 
               AND view_count IS NOT NULL AND view_count >= 0 
               AND (address IS NULL OR LENGTH(address) <= 200) 
               AND (region IS NULL OR LENGTH(region) <= 50) 
               AND (type IS NULL OR LENGTH(type) <= 50) 
               THEN 1 END) AS valid_spots
FROM scenic_spot;

-- 4. 检查修正后的数据
SELECT id, name, price, stock, rating, view_count, address, region, type
FROM scenic_spot
LIMIT 10;
