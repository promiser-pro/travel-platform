-- 插入餐饮产品数据
USE travel_db;

-- 清空现有餐饮数据（如果存在）
DELETE FROM products WHERE type = 'restaurant';

-- 插入餐饮产品
INSERT INTO products (type, name, slug, cover_image, city, country, region, rating, review_count, price_start, tags, status, stock, sold_count, created_at, updated_at) VALUES
-- 北京餐饮
('restaurant', '全聚德烤鸭店', 'quanjude-beijing', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Peking%20roast%20duck%20traditional%20Chinese%20restaurant%20golden%20crispy%20duck%20elegant%20dining&image_size=landscape_4_3', '北京', '中国', 'domestic', 4.8, 3567, 188, '["北京菜", "烤鸭", "老字号"]', 1, 999, 1256, NOW(), NOW()),
('restaurant', '东来顺饭庄', 'donglaishun-beijing', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Traditional%20Chinese%20hot%20pot%20with%20thinly%20sliced%20lamb%20meat%20copper%20pot%20dining&image_size=landscape_4_3', '北京', '中国', 'domestic', 4.7, 2890, 158, '["涮羊肉", "老字号", "清真"]', 1, 999, 987, NOW(), NOW()),
('restaurant', '便宜坊烤鸭店', 'bianyifang-beijing', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Traditional%20Chinese%20roast%20duck%20restaurant%20historic%20dining%20hall%20elegant%20interior&image_size=landscape_4_3', '北京', '中国', 'domestic', 4.6, 1890, 168, '["烤鸭", "老字号", "焖炉"]', 1, 999, 756, NOW(), NOW()),

-- 上海餐饮
('restaurant', '鼎泰丰', 'dintaifung-shanghai', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Delicious%20xiao%20long%20bao%20soup%20dumplings%20bamboo%20steamer%20Taiwanese%20restaurant&image_size=landscape_4_3', '上海', '中国', 'domestic', 4.9, 5678, 128, '["小笼包", "台湾菜", "米其林"]', 1, 999, 2345, NOW(), NOW()),
('restaurant', '南翔馒头店', 'nanxiang-shanghai', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Traditional%20Shanghai%20xiao%20long%20bao%20steamed%20buns%20historic%20shop%20Yu%20Garden&image_size=landscape_4_3', '上海', '中国', 'domestic', 4.7, 4230, 68, '["小笼包", "老字号", "豫园"]', 1, 999, 1876, NOW(), NOW()),
('restaurant', '老正兴菜馆', 'laozhengxing-shanghai', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Traditional%20Shanghai%20cuisine%20restaurant%20elegant%20Chinese%20dining%20historic%20interior&image_size=landscape_4_3', '上海', '中国', 'domestic', 4.6, 2156, 138, '["本帮菜", "老字号", "红烧肉"]', 1, 999, 890, NOW(), NOW()),

-- 成都餐饮
('restaurant', '陈麻婆豆腐', 'chenmapo-chengdu', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Spicy%20Mapo%20Tofu%20Sichuan%20cuisine%20red%20chili%20oil%20traditional%20Chinese%20dish&image_size=landscape_4_3', '成都', '中国', 'domestic', 4.8, 3456, 58, '["川菜", "麻婆豆腐", "老字号"]', 1, 999, 1567, NOW(), NOW()),
('restaurant', '小龙坎火锅', 'xiaolongkan-chengdu', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Sichuan%20hot%20pot%20restaurant%20spicy%20broth%20red%20chili%20modern%20dining&image_size=landscape_4_3', '成都', '中国', 'domestic', 4.7, 5678, 98, '["火锅", "川菜", "网红店"]', 1, 999, 2890, NOW(), NOW()),
('restaurant', '蜀九香火锅', 'shujiuxiang-chengdu', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Traditional%20Sichuan%20hot%20pot%20spicy%20broth%20fresh%20ingredients%20dining%20table&image_size=landscape_4_3', '成都', '中国', 'domestic', 4.8, 4321, 108, '["火锅", "川菜", "连锁"]', 1, 999, 2134, NOW(), NOW()),

-- 广州餐饮
('restaurant', '陶陶居', 'taotaoju-guangzhou', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Traditional%20Cantonese%20dim%20sum%20restaurant%20elegant%20dining%20hall%20tea%20house&image_size=landscape_4_3', '广州', '中国', 'domestic', 4.9, 6789, 88, '["粤菜", "早茶", "老字号"]', 1, 999, 3456, NOW(), NOW()),
('restaurant', '点都德', 'diandude-guangzhou', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Cantonese%20dim%20sum%20restaurant%20bamboo%20steamers%20variety%20of%20dumplings%20modern%20dining&image_size=landscape_4_3', '广州', '中国', 'domestic', 4.7, 4567, 68, '["早茶", "粤菜", "连锁"]', 1, 999, 2345, NOW(), NOW()),
('restaurant', '广州酒家', 'guangzhou-jiujia', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Historic%20Cantonese%20restaurant%20grand%20dining%20hall%20traditional%20Chinese%20architecture&image_size=landscape_4_3', '广州', '中国', 'domestic', 4.8, 5432, 128, '["粤菜", "老字号", "月饼"]', 1, 999, 2678, NOW(), NOW()),

-- 西安餐饮
('restaurant', '老孙家羊肉泡馍', 'laosunjia-xian', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Traditional%20Xian%20yangrou%20paomo%20lamb%20soup%20with%20bread%20crumbles%20Chinese%20cuisine&image_size=landscape_4_3', '西安', '中国', 'domestic', 4.7, 3456, 48, '["羊肉泡馍", "老字号", "清真"]', 1, 999, 1567, NOW(), NOW()),
('restaurant', '回民街贾三灌汤包', 'jiasan-xian', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Traditional%20Chinese%20soup%20dumplings%20Muslim%20quarter%20street%20food%20Xian&image_size=landscape_4_3', '西安', '中国', 'domestic', 4.6, 2890, 38, '["灌汤包", "清真", "回民街"]', 1, 999, 1234, NOW(), NOW()),

-- 杭州餐饮
('restaurant', '楼外楼', 'louwailou-hangzhou', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Historic%20Chinese%20restaurant%20by%20West%20Lake%20traditional%20Hangzhou%20cuisine%20elegant%20dining&image_size=landscape_4_3', '杭州', '中国', 'domestic', 4.8, 4567, 198, '["杭帮菜", "西湖醋鱼", "老字号"]', 1, 999, 1890, NOW(), NOW()),
('restaurant', '知味观', 'zhiweiguan-hangzhou', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Traditional%20Hangzhou%20restaurant%20variety%20of%20Chinese%20dishes%20elegant%20interior%20dining&image_size=landscape_4_3', '杭州', '中国', 'domestic', 4.7, 3456, 88, '["杭帮菜", "小吃", "老字号"]', 1, 999, 1567, NOW(), NOW()),

-- 重庆餐饮
('restaurant', '小天鹅火锅', 'xiaotiane-chongqing', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Chongqing%20hot%20pot%20spicy%20broth%20modern%20restaurant%20dining%20experience&image_size=landscape_4_3', '重庆', '中国', 'domestic', 4.8, 5678, 88, '["火锅", "川菜", "连锁"]', 1, 999, 2890, NOW(), NOW()),
('restaurant', '德庄火锅', 'dezhuang-chongqing', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Traditional%20Chongqing%20hot%20pot%20restaurant%20spicy%20red%20broth%20fresh%20ingredients&image_size=landscape_4_3', '重庆', '中国', 'domestic', 4.7, 4321, 78, '["火锅", "川菜", "毛肚"]', 1, 999, 2134, NOW(), NOW()),

-- 三亚餐饮
('restaurant', '三亚海鲜大排档', 'sanya-seafood', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Fresh%20seafood%20restaurant%20tropical%20beach%20grilled%20fish%20lobster%20outdoor%20dining&image_size=landscape_4_3', '三亚', '中国', 'domestic', 4.6, 2345, 158, '["海鲜", "大排档", "热带"]', 1, 999, 1234, NOW(), NOW());

-- 查看插入结果
SELECT id, name, city, rating, price_start, LEFT(cover_image, 50) as cover_image FROM products WHERE type = 'restaurant';
