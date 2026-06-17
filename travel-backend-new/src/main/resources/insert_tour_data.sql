-- 插入旅行线路数据
USE travel_db;

-- 插入线路产品
INSERT INTO products (name, type, slug, cover_image, city, rating, review_count, price_start, status, tags, description, stock, sold_count, created_at, updated_at) VALUES
('黄山-宏村-西递3日游', 'tour', 'huangshan-hongcun-xidi-3day', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Huangshan%20Mountain%20with%20traditional%20Hui%20style%20architecture%20ancient%20villages&image_size=landscape_4_3', '黄山', 4.9, 856, 1280, 1, '["世界遗产", "古村落", "自然风光"]', '探索黄山奇松怪石，漫步宏村水墨画卷，感受徽派建筑之美', 100, 234, NOW(), NOW()),
('黄山日出云海2日游', 'tour', 'huangshan-sunrise-2day', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Huangshan%20Mountain%20sunrise%20sea%20of%20clouds%20dramatic%20landscape&image_size=landscape_4_3', '黄山', 4.8, 623, 680, 1, '["日出", "云海", "摄影"]', '登顶观日出云海，入住山顶酒店，深度体验黄山之美', 50, 189, NOW(), NOW()),
('北京故宫-长城经典2日游', 'tour', 'beijing-forbidden-city-great-wall-2day', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Beijing%20Forbidden%20City%20and%20Great%20Wall%20classic%20tour&image_size=landscape_4_3', '北京', 4.9, 1234, 598, 1, '["世界遗产", "历史文化", "经典路线"]', '探访故宫紫禁城，登临长城好汉坡，感受千年古都魅力', 100, 567, NOW(), NOW()),
('北京颐和园-圆明园皇家园林1日游', 'tour', 'beijing-summer-palace-1day', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Beijing%20Summer%20Palace%20imperial%20garden%20with%20lake%20and%20pavilions&image_size=landscape_4_3', '北京', 4.7, 456, 298, 1, '["皇家园林", "历史文化"]', '漫步颐和园长廊，探寻圆明园遗址，感受皇家园林之美', 80, 234, NOW(), NOW()),
('杭州西湖-灵隐寺-宋城2日游', 'tour', 'hangzhou-westlake-lingyin-2day', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Hangzhou%20West%20Lake%20with%20pagoda%20and%20traditional%20Chinese%20gardens&image_size=landscape_4_3', '杭州', 4.8, 789, 458, 1, '["自然风光", "佛教文化", "古镇"]', '环湖骑行西湖，参拜灵隐古刹，穿越宋城千年', 60, 345, NOW(), NOW()),
('上海外滩-迪士尼3日游', 'tour', 'shanghai-bund-disney-3day', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Shanghai%20Bund%20skyline%20and%20Disneyland%20castle&image_size=landscape_4_3', '上海', 4.9, 1567, 1280, 1, '["都市", "主题乐园", "夜景"]', '漫步外滩万国建筑，畅玩迪士尼乐园，感受魔都魅力', 100, 678, NOW(), NOW()),
('三亚亚龙湾-天涯海角4日游', 'tour', 'sanya-yalong-bay-4day', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Sanya%20Yalong%20Bay%20tropical%20beach%20with%20palm%20trees%20and%20blue%20water&image_size=landscape_4_3', '三亚', 4.9, 2345, 1580, 1, '["海滩", "度假", "热带风光"]', '畅游亚龙湾碧海蓝天，打卡天涯海角，享受热带度假', 80, 890, NOW(), NOW()),
('丽江古城-玉龙雪山-泸沽湖5日游', 'tour', 'lijiang-yulong-lugu-5day', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Lijiang%20ancient%20town%20with%20Jade%20Dragon%20Snow%20Mountain%20and%20Lugu%20Lake&image_size=landscape_4_3', '丽江', 4.8, 987, 2380, 1, '["古镇", "雪山", "湖泊", "民族文化"]', '漫步丽江古城，登顶玉龙雪山，探秘泸沽湖摩梭文化', 60, 456, NOW(), NOW());

SELECT '旅行线路数据插入成功！' AS status;
