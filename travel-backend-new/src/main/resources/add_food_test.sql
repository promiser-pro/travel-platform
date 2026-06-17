SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- 插入测试餐饮数据
INSERT INTO restaurant (name, type, address, region, description, images, average_price, rating, review_count, created_at, updated_at) VALUES
('全聚德烤鸭店', '中餐', '北京市东城区前门大街30号', '北京', '全聚德是中国著名的烤鸭品牌，以传统挂炉烤鸭闻名于世，至今已有150多年历史。店内环境典雅，服务周到，是品尝正宗北京烤鸭的首选之地。', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Quanjude%20Roast%20Duck%20Restaurant%20in%20Beijing%2C%20traditional%20Chinese%20architecture%2C%20elegant%20interior&image_size=landscape_16_9', 150.00, 4.8, 12500, NOW(), NOW()),
('海底捞火锅', '中餐', '上海市黄浦区南京东路88号', '上海', '海底捞以优质的服务和美味的火锅闻名，提供多种锅底和食材选择，店内环境舒适，是朋友聚会的理想场所。', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Haidilao%20Hotpot%20Restaurant%20in%20Shanghai%2C%20modern%20interior%2C%20people%20enjoying%20hotpot&image_size=landscape_16_9', 120.00, 4.7, 8900, NOW(), NOW()),
('广州酒家', '中餐', '广州市越秀区文德路2号', '广东', '广州酒家是广州老字号粤菜餐厅，以正宗粤菜和点心闻名，环境优雅，是品尝广式美食的好去处。', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Guangzhou%20Restaurant%20in%20Guangzhou%2C%20Cantonese%20style%20interior%2C%20dim%20sum%20display&image_size=landscape_16_9', 90.00, 4.6, 7800, NOW(), NOW());

SET FOREIGN_KEY_CHECKS = 1;