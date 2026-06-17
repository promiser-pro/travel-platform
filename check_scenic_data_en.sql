-- Scenic spot data check and fix SQL script

-- Select database
USE travel_db;

-- 1. Check scenic spot data issues
SELECT id, name, 
       CASE 
           WHEN name IS NULL OR name = '' THEN 'Name is empty'
           WHEN LENGTH(name) > 100 THEN 'Name is too long'
           ELSE NULL
       END AS name_issue,
       CASE 
           WHEN price IS NULL OR price < 0 THEN 'Price is invalid'
           ELSE NULL
       END AS price_issue,
       CASE 
           WHEN stock IS NULL OR stock < 0 THEN 'Stock is invalid'
           ELSE NULL
       END AS stock_issue,
       CASE 
           WHEN rating IS NOT NULL AND (rating < 0 OR rating > 5) THEN 'Rating is invalid'
           ELSE NULL
       END AS rating_issue,
       CASE 
           WHEN view_count IS NULL OR view_count < 0 THEN 'View count is invalid'
           ELSE NULL
       END AS view_count_issue,
       CASE 
           WHEN address IS NOT NULL AND LENGTH(address) > 200 THEN 'Address is too long'
           ELSE NULL
       END AS address_issue,
       CASE 
           WHEN region IS NOT NULL AND LENGTH(region) > 50 THEN 'Region is too long'
           ELSE NULL
       END AS region_issue,
       CASE 
           WHEN type IS NOT NULL AND LENGTH(type) > 50 THEN 'Type is too long'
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

-- 2. Fix scenic spot data
-- Fix empty name
UPDATE scenic_spot 
SET name = CONCAT('ScenicSpot', id)
WHERE name IS NULL OR name = '';

-- Fix invalid price
UPDATE scenic_spot 
SET price = 0
WHERE price IS NULL OR price < 0;

-- Fix invalid stock
UPDATE scenic_spot 
SET stock = 0
WHERE stock IS NULL OR stock < 0;

-- Fix invalid rating
UPDATE scenic_spot 
SET rating = 0
WHERE rating IS NOT NULL AND (rating < 0 OR rating > 5);

-- Fix invalid view count
UPDATE scenic_spot 
SET view_count = 0
WHERE view_count IS NULL OR view_count < 0;

-- Fix long name
UPDATE scenic_spot 
SET name = SUBSTRING(name, 1, 100)
WHERE LENGTH(name) > 100;

-- Fix long address
UPDATE scenic_spot 
SET address = SUBSTRING(address, 1, 200)
WHERE address IS NOT NULL AND LENGTH(address) > 200;

-- Fix long region
UPDATE scenic_spot 
SET region = SUBSTRING(region, 1, 50)
WHERE region IS NOT NULL AND LENGTH(region) > 50;

-- Fix long type
UPDATE scenic_spot 
SET type = SUBSTRING(type, 1, 50)
WHERE type IS NOT NULL AND LENGTH(type) > 50;

-- 3. Verification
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

-- 4. Check fixed data
SELECT id, name, price, stock, rating, view_count, address, region, type
FROM scenic_spot
LIMIT 10;
