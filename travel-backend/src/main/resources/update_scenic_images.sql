-- 更新景点图片数据
-- 为所有没有图片的景点添加默认图片

UPDATE scenic_spot SET image_url = 'https://images.unsplash.com/photo-1508804185872-d7badad00f7d?w=800' WHERE name LIKE '%故宫%' AND image_url IS NULL;
UPDATE scenic_spot SET image_url = 'https://images.unsplash.com/photo-1547981609-4b6bfe67ca0b?w=800' WHERE name LIKE '%长城%' AND image_url IS NULL;
UPDATE scenic_spot SET image_url = 'https://images.unsplash.com/photo-1599571234909-29ed5d1321d6?w=800' WHERE name LIKE '%颐和园%' AND image_url IS NULL;
UPDATE scenic_spot SET image_url = 'https://images.unsplash.com/photo-1545569341-9eb8b30979d9?w=800' WHERE name LIKE '%西湖%' AND image_url IS NULL;
UPDATE scenic_spot SET image_url = 'https://images.unsplash.com/photo-1545893835-abaa50cbe628?w=800' WHERE name LIKE '%黄山%' AND image_url IS NULL;
UPDATE scenic_spot SET image_url = 'https://images.unsplash.com/photo-1529921879218-f99546d03a32?w=800' WHERE name LIKE '%兵马俑%' OR name LIKE '%秦始皇%' AND image_url IS NULL;
UPDATE scenic_spot SET image_url = 'https://images.unsplash.com/photo-1537531383496-f4749b8032cf?w=800' WHERE name LIKE '%迪士尼%' AND image_url IS NULL;
UPDATE scenic_spot SET image_url = 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800' WHERE name LIKE '%三亚%' OR name LIKE '%亚龙湾%' OR name LIKE '%蜈支洲%' AND image_url IS NULL;
UPDATE scenic_spot SET image_url = 'https://images.unsplash.com/photo-1513415756790-2ac1db1297d0?w=800' WHERE name LIKE '%华山%' AND image_url IS NULL;
UPDATE scenic_spot SET image_url = 'https://images.unsplash.com/photo-1547981609-4b6bfe67ca0b?w=800' WHERE name LIKE '%泰山%' AND image_url IS NULL;
UPDATE scenic_spot SET image_url = 'https://images.unsplash.com/photo-1545569341-9eb8b30979d9?w=800' WHERE name LIKE '%断桥%' AND image_url IS NULL;
UPDATE scenic_spot SET image_url = 'https://images.unsplash.com/photo-1474181487882-5abf3f0ba6c2?w=800' WHERE name LIKE '%环球金融中心%' OR name LIKE '%东方明珠%' AND image_url IS NULL;
UPDATE scenic_spot SET image_url = 'https://images.unsplash.com/photo-1533929736458-ca588d08c8be?w=800' WHERE name LIKE '%长隆%' AND image_url IS NULL;
UPDATE scenic_spot SET image_url = 'https://images.unsplash.com/photo-1518998055556-3e8a5b7c2ea6?w=800' WHERE name LIKE '%世界之窗%' AND image_url IS NULL;
UPDATE scenic_spot SET image_url = 'https://images.unsplash.com/photo-1545893835-abaa50cbe628?w=800' WHERE name LIKE '%宋城%' AND image_url IS NULL;
UPDATE scenic_spot SET image_url = 'https://images.unsplash.com/photo-1547981609-4b6bfe67ca0b?w=800' WHERE name LIKE '%黄鹤楼%' AND image_url IS NULL;
UPDATE scenic_spot SET image_url = 'https://images.unsplash.com/photo-1545569341-9eb8b30979d9?w=800' WHERE name LIKE '%大雁塔%' AND image_url IS NULL;
UPDATE scenic_spot SET image_url = 'https://images.unsplash.com/photo-1545893835-abaa50cbe628?w=800' WHERE name LIKE '%乐山大佛%' AND image_url IS NULL;
UPDATE scenic_spot SET image_url = 'https://images.unsplash.com/photo-1508804185872-d7badad00f7d?w=800' WHERE name LIKE '%埃菲尔%' AND image_url IS NULL;
UPDATE scenic_spot SET image_url = 'https://images.unsplash.com/photo-1545893835-abaa50cbe628?w=800' WHERE name LIKE '%伊瓜苏%' AND image_url IS NULL;

-- 为其他没有图片的景点设置默认图片
UPDATE scenic_spot SET image_url = CONCAT('https://source.unsplash.com/800x600/?', REPLACE(LOWER(name), ' ', ','), ',travel,scenic') 
WHERE image_url IS NULL;

-- 查看更新结果
SELECT id, name, image_url FROM scenic_spot LIMIT 10;
