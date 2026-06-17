SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- 创建标签表
CREATE TABLE IF NOT EXISTS tag (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(50) NOT NULL,
    type VARCHAR(50) NOT NULL,
    description VARCHAR(255),
    parent_id BIGINT DEFAULT 0,
    level INT DEFAULT 1,
    sort INT DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- 创建标签项目关联表
CREATE TABLE IF NOT EXISTS tag_item (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    tag_id BIGINT NOT NULL,
    item_type VARCHAR(50) NOT NULL,
    item_id BIGINT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (tag_id) REFERENCES tag(id)
);

-- 插入标签数据
-- 景点标签
INSERT INTO tag (name, type, description, parent_id, level, sort) VALUES
('景点类型', 'scenic', '景点类型标签', 0, 1, 1),
('文化古迹', 'scenic', '历史文化古迹', 1, 2, 1),
('自然风光', 'scenic', '自然景观', 1, 2, 2),
('主题公园', 'scenic', '主题乐园', 1, 2, 3),
('博物馆', 'scenic', '博物馆', 1, 2, 4),
('园林', 'scenic', '园林景观', 1, 2, 5),
('寺庙', 'scenic', '宗教场所', 1, 2, 6),
('城市地标', 'scenic', '城市标志性建筑', 1, 2, 7),
('海滩', 'scenic', '海滩景点', 3, 3, 1),
('山岳', 'scenic', '山岳景点', 3, 3, 2),
('湖泊', 'scenic', '湖泊景点', 3, 3, 3),
('森林', 'scenic', '森林景点', 3, 3, 4),
('瀑布', 'scenic', '瀑布景点', 3, 3, 5);

-- 酒店标签
INSERT INTO tag (name, type, description, parent_id, level, sort) VALUES
('酒店类型', 'hotel', '酒店类型标签', 0, 1, 1),
('豪华酒店', 'hotel', '豪华星级酒店', 14, 2, 1),
('商务酒店', 'hotel', '商务型酒店', 14, 2, 2),
('度假酒店', 'hotel', '度假型酒店', 14, 2, 3),
('民宿', 'hotel', '民宿', 14, 2, 4),
('快捷酒店', 'hotel', '经济型快捷酒店', 14, 2, 5),
('酒店设施', 'hotel', '酒店设施标签', 0, 1, 2),
('免费WiFi', 'hotel', '提供免费WiFi', 20, 2, 1),
('停车场', 'hotel', '提供停车场', 20, 2, 2),
('游泳池', 'hotel', '提供游泳池', 20, 2, 3),
('健身房', 'hotel', '提供健身房', 20, 2, 4),
('餐厅', 'hotel', '提供餐厅', 20, 2, 5),
('会议室', 'hotel', '提供会议室', 20, 2, 6);

-- 餐饮标签
INSERT INTO tag (name, type, description, parent_id, level, sort) VALUES
('菜系', 'food', '餐饮菜系标签', 0, 1, 1),
('中餐', 'food', '中式菜系', 23, 2, 1),
('西餐', 'food', '西式菜系', 23, 2, 2),
('快餐', 'food', '快餐', 23, 2, 3),
('咖啡', 'food', '咖啡饮品', 23, 2, 4),
('川菜', 'food', '四川菜系', 24, 3, 1),
('粤菜', 'food', '广东菜系', 24, 3, 2),
('鲁菜', 'food', '山东菜系', 24, 3, 3),
('苏菜', 'food', '江苏菜系', 24, 3, 4),
('浙菜', 'food', '浙江菜系', 24, 3, 5),
('闽菜', 'food', '福建菜系', 24, 3, 6),
('湘菜', 'food', '湖南菜系', 24, 3, 7),
('徽菜', 'food', '安徽菜系', 24, 3, 8),
('餐饮特色', 'food', '餐饮特色标签', 0, 1, 2),
('老字号', 'food', '历史悠久的餐饮品牌', 36, 2, 1),
('连锁', 'food', '连锁餐饮品牌', 36, 2, 2),
('特色', 'food', '地方特色餐饮', 36, 2, 3),
('服务好', 'food', '服务质量好', 36, 2, 4);

-- 线路标签
INSERT INTO tag (name, type, description, parent_id, level, sort) VALUES
('线路类型', 'route', '旅游线路类型标签', 0, 1, 1),
('国内游', 'route', '国内旅游线路', 40, 2, 1),
('出境游', 'route', '出境旅游线路', 40, 2, 2),
('周边游', 'route', '周边旅游线路', 40, 2, 3),
('主题游', 'route', '主题旅游线路', 40, 2, 4),
('文化游', 'route', '文化主题旅游', 44, 3, 1),
('生态游', 'route', '生态主题旅游', 44, 3, 2),
('亲子游', 'route', '亲子主题旅游', 44, 3, 3),
('蜜月游', 'route', '蜜月主题旅游', 44, 3, 4),
('摄影游', 'route', '摄影主题旅游', 44, 3, 5),
('线路天数', 'route', '旅游线路天数标签', 0, 1, 2),
('1-3天', 'route', '短期旅游线路', 49, 2, 1),
('4-7天', 'route', '中期旅游线路', 49, 2, 2),
('8-15天', 'route', '长期旅游线路', 49, 2, 3),
('15天以上', 'route', '超长期旅游线路', 49, 2, 4);

SET FOREIGN_KEY_CHECKS = 1;