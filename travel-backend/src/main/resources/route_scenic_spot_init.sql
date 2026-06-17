-- 景点-路线关联表
CREATE TABLE IF NOT EXISTS route_scenic_spot (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    route_id BIGINT NOT NULL,
    scenic_spot_id BIGINT NOT NULL,
    day_index INT DEFAULT 1,
    visit_order INT DEFAULT 1,
    visit_duration INT DEFAULT 120,
    visit_note VARCHAR(500),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (route_id) REFERENCES route(id),
    FOREIGN KEY (scenic_spot_id) REFERENCES scenic_spot(id),
    UNIQUE KEY uk_route_scenic (route_id, scenic_spot_id)
);

-- 添加project_id字段到route表（如果不存在）
ALTER TABLE route ADD COLUMN IF NOT EXISTS project_id VARCHAR(50) UNIQUE;

-- 为scenic_spot表添加project_id字段（如果不存在）
ALTER TABLE scenic_spot ADD COLUMN IF NOT EXISTS project_id VARCHAR(50) UNIQUE;

-- 更新现有数据的project_id
UPDATE scenic_spot SET project_id = CONCAT('SP', LPAD(id, 6, '0')) WHERE project_id IS NULL;
UPDATE route SET project_id = CONCAT('RT', LPAD(id, 6, '0')) WHERE project_id IS NULL;

-- 插入景点-路线关联数据
-- 北京经典5日游
INSERT INTO route_scenic_spot (route_id, scenic_spot_id, day_index, visit_order, visit_duration, visit_note) VALUES
(1, 1, 1, 1, 180, '故宫博物院深度游览，建议预留半天时间'),
(1, 2, 2, 1, 240, '八达岭长城，建议全天游览'),
(1, 3, 3, 1, 180, '颐和园皇家园林'),
(1, 22, 4, 1, 120, '天坛公园'),
(1, 23, 5, 1, 120, '大雁塔文化之旅');

-- 上海迪士尼3日游
INSERT INTO route_scenic_spot (route_id, scenic_spot_id, day_index, visit_order, visit_duration, visit_note) VALUES
(2, 6, 1, 1, 480, '上海迪士尼乐园全天游玩'),
(2, 17, 2, 1, 120, '上海环球金融中心观光'),
(2, 16, 3, 1, 180, '外滩观光');

-- 三亚海岛5日游
INSERT INTO route_scenic_spot (route_id, scenic_spot_id, day_index, visit_order, visit_duration, visit_note) VALUES
(3, 8, 1, 1, 240, '亚龙湾海滩休闲'),
(3, 18, 2, 1, 300, '蜈支洲岛一日游'),
(3, 8, 3, 1, 180, '亚龙湾热带天堂森林公园');

-- 成都+九寨沟6日游
INSERT INTO route_scenic_spot (route_id, scenic_spot_id, day_index, visit_order, visit_duration, visit_note) VALUES
(4, 9, 1, 1, 180, '成都大熊猫繁育研究基地'),
(4, 13, 2, 1, 300, '九寨沟风景区'),
(4, 14, 3, 1, 180, '乐山大佛'),
(4, 9, 4, 1, 120, '宽窄巷子');

-- 西安文化4日游
INSERT INTO route_scenic_spot (route_id, scenic_spot_id, day_index, visit_order, visit_duration, visit_note) VALUES
(5, 7, 1, 1, 240, '秦始皇兵马俑博物馆'),
(5, 23, 2, 1, 120, '大雁塔'),
(5, 7, 3, 1, 180, '华清宫');

-- 杭州西湖3日游
INSERT INTO route_scenic_spot (route_id, scenic_spot_id, day_index, visit_order, visit_duration, visit_note) VALUES
(6, 5, 1, 1, 300, '西湖环湖游览'),
(6, 15, 2, 1, 120, '西湖断桥'),
(6, 21, 3, 1, 180, '杭州宋城');

-- 黄山5日游
INSERT INTO route_scenic_spot (route_id, scenic_spot_id, day_index, visit_order, visit_duration, visit_note) VALUES
(7, 4, 1, 1, 360, '黄山风景区全天游览'),
(7, 4, 2, 1, 240, '黄山日出观景'),
(7, 4, 3, 1, 180, '宏村古村落');

-- 桂林山水4日游
INSERT INTO route_scenic_spot (route_id, scenic_spot_id, day_index, visit_order, visit_duration, visit_note) VALUES
(8, 24, 1, 1, 300, '漓江竹筏漂流'),
(8, 24, 2, 1, 240, '阳朔西街'),
(8, 24, 3, 1, 180, '象鼻山');

-- 更新路线的region和type字段
UPDATE route SET region = '北京', type = '文化古迹' WHERE id = 1;
UPDATE route SET region = '上海', type = '主题公园' WHERE id = 2;
UPDATE route SET region = '海南', type = '自然风光' WHERE id = 3;
UPDATE route SET region = '四川', type = '自然风光' WHERE id = 4;
UPDATE route SET region = '陕西', type = '文化古迹' WHERE id = 5;
UPDATE route SET region = '浙江', type = '自然风光' WHERE id = 6;
UPDATE route SET region = '安徽', type = '自然风光' WHERE id = 7;
UPDATE route SET region = '广西', type = '自然风光' WHERE id = 8;
